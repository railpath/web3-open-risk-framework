import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateAgainstSchema } from '../dist/utils/schemaUtils.js';
const scripts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schema = path.resolve(scripts, '../schema/risk.schema.json');
const base = { id: 'R:STRUCTURAL_FIXTURE.FIDLEG', title: 'Structural fixture', category: 'FINANCIAL', scopes: ['ASSET'], owners: ['INVESTOR'], severity: 'LOW', probability: 'LOW', impact: 'LOW', objectives: [] };
test('FIDLEG validation preserves both base and extension constraints', () => {
  const data = { ...base, extensions: ['fidleg'], regulatoryExtensions: { fidleg: { fidlegImpactCategory: 'MARKET_INTEGRITY_CONCERN', triggeredFidlegActions: [] } } };
  const validate = value => validateAgainstSchema(value, schema, 'R:STRUCTURAL_FIXTURE.FIDLEG.md', path.join(scripts, 'dist'));
  assert.equal(validate(data).valid, true);
  assert.equal(validate({ ...data, regulatoryExtensions: { fidleg: { unexpected: true } } }).valid, false);
  assert.equal(validate({ ...data, owners: ['NOT_A_ROLE'] }).valid, false);
});
test('legacy profile status cannot conceal active regulatory metadata', () => {
  const validate = value => validateAgainstSchema(value, schema, 'R:STRUCTURAL_FIXTURE.FIDLEG.md', path.join(scripts, 'dist'));
  assert.equal(validate({ ...base, profileStatus: 'UNREVIEWED_LEGACY', extensions: [] }).valid, true);
  assert.equal(validate({ ...base, profileStatus: 'UNREVIEWED_LEGACY', extensions: ['fidleg'] }).valid, false);
});
