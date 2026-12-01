const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const parser = require('..');
test('declared package and type entries exist and all canonical risks parse', () => {
  const pkg = require('../package.json');
  assert.ok(fs.existsSync(path.resolve(__dirname, '..', pkg.types)));
  const risks = parser.listAllRisks();
  const catalogue = path.resolve(__dirname, '../../catalogue/risks');
  const sourceFiles = fs.readdirSync(catalogue, { recursive: true }).filter(file => file.endsWith('.md'));
  assert.ok(sourceFiles.length > 0);
  assert.equal(risks.length, sourceFiles.length);
  assert.equal(new Set(risks.map(r => r.id)).size, risks.length);
  for (const risk of risks) {
    const parsed = parser.parseRisk(risk.filePath);
    assert.equal(parsed.metadata.id, risk.id);
    assert.ok(parsed.metadata.scopes.length);
    assert.ok(parsed.metadata.owners.length);
  }
  assert.throws(() => parser.parseRisk('risks/DOES_NOT_EXIST.md'), /FILE_NOT_FOUND/);
});
