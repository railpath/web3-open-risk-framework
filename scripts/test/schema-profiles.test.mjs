import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { validateAgainstSchema } from '../dist/utils/schemaUtils.js';

const framework = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const records = JSON.parse(fs.readFileSync(path.join(framework, 'test/fixtures/methodology-v2.json'), 'utf8'));

test('demo and authoring validation selects explicit profiles before any legacy schema', () => {
  const entry = records.find(record => record.kind === 'ASSESSMENT');
  assert.equal(validateAgainstSchema(entry, '/missing-legacy-schema', 'A:SYNTHETIC.md', framework).valid, true);
  assert.equal(validateAgainstSchema({ ...entry, profile: 'risk-methodology/v1' }, '/missing-legacy-schema', 'A:SYNTHETIC.md', framework).valid, false);
});

test('methodology candidate CLI validates without writing production artifacts', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'methodology-candidate-'));
  try {
    const file = path.join(temporary, 'candidate.json');
    const entry = records.find(record => record.kind === 'ASSESSMENT');
    fs.writeFileSync(file, JSON.stringify(entry));
    const cli = path.join(framework, 'scripts/dist/risk-cli.js');
    const valid = spawnSync(process.execPath, [cli, 'methodology', 'validate', '--input', file], { encoding: 'utf8' });
    assert.equal(valid.status, 0, valid.stdout + valid.stderr);
    assert.deepEqual(fs.readdirSync(temporary), ['candidate.json']);
    fs.writeFileSync(file, JSON.stringify({ ...entry, likelihood: { status: 'NOT_ASSESSED', reason: 'unknown', rating: 'LOW' } }));
    const invalid = spawnSync(process.execPath, [cli, 'methodology', 'validate', '--input', file], { encoding: 'utf8' });
    assert.equal(invalid.status, 1);
    assert.deepEqual(fs.readdirSync(temporary), ['candidate.json']);
  } finally { fs.rmSync(temporary, { recursive: true, force: true }); }
});

test('unified risk-cli dispatches the methodology registry validator', () => {
  const cli = path.join(framework, 'scripts/dist/risk-cli.js');
  const input = path.join(framework, 'test/fixtures/methodology-v2.json');
  const result = spawnSync(process.execPath, [cli, 'methodology', 'validate-registry', '--input', input, '--at', '2026-10-27T12:00:00Z', '--decision-use', '--use', 'qualitative'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /QUALITATIVE_VALID/);
});
