const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateMethodologyRegistry } = require('../dist/methodology-registry.js');
const fixtures = require('./fixtures/methodology-v1.json');
const at = '2026-10-27T11:00:00Z';
const assessment = fixtures.find(record => record.kind === 'ASSESSMENT');
const update = replacement => fixtures.map(record => record.id === replacement.id ? replacement : record);

test('registry validates synthetic approved candidates using the shared context rules', () => {
  const report = validateMethodologyRegistry(fixtures, { at, decisionUse: true });
  assert.equal(report.valid, true, JSON.stringify(report));
  assert.equal(report.targets.length, 2);
  assert.ok(report.targets.every(target => target.disposition === 'CONTEXT_CHECKS_PASSED'));
});
test('drafts remain valid candidates but fail the decision-use gate', () => {
  const draft = { ...assessment, lifecycle: { status: 'DRAFT', reason: 'Not reviewed' } };
  const options = { at, targetId: assessment.id };
  const report = validateMethodologyRegistry(update(draft), options);
  assert.equal(report.valid, true);
  assert.equal(report.targets[0].disposition, 'PENDING_REVIEW');
  assert.equal(validateMethodologyRegistry(update(draft), { ...options, decisionUse: true }).valid, false);
});
test('approved records with incompatible deployment evidence fail contextual validation', () => {
  const changed = { ...assessment, subject: { ...assessment.subject, version: 'different-deployment' } };
  const report = validateMethodologyRegistry(update(changed), { at });
  assert.equal(report.valid, false);
  assert.ok(report.targets.find(target => target.id === assessment.id).issues.some(issue => issue.includes('deployment')));
});
test('missing approved rubric, stale data and invalid interval policy cannot pass the gate', () => {
  assert.equal(validateMethodologyRegistry(fixtures.filter(record => record.kind !== 'RUBRIC'), { at }).valid, false);
  assert.equal(validateMethodologyRegistry(fixtures, { at: '2026-12-01T00:00:00Z' }).valid, false);
  const policy = fixtures.find(record => record.kind === 'THRESHOLD_POLICY');
  const bands = structuredClone(policy.bands);
  bands[0].upperInclusive = true;
  assert.equal(validateMethodologyRegistry(update({ ...policy, bands }), { at }).valid, false);
});
test('exact revision selection prevents accidental use of another assessment version', () => {
  const secondRevision = { ...assessment, revision: 'synthetic-2' };
  const input = [...fixtures, secondRevision];
  assert.equal(validateMethodologyRegistry(input, { at, targetId: assessment.id }).valid, false);
  assert.equal(validateMethodologyRegistry(input, { at, targetId: assessment.id, targetRevision: assessment.revision }).valid, true);
  assert.equal(validateMethodologyRegistry([...fixtures, assessment], { at }).valid, false);
});
test('unknown profile, malformed record, missing timestamp and empty inventory fail explicitly', () => {
  assert.equal(validateMethodologyRegistry(update({ ...assessment, profile: 'unknown' }), { at }).valid, false);
  assert.equal(validateMethodologyRegistry([{}], { at }).valid, false);
  assert.equal(validateMethodologyRegistry(fixtures, { at: '' }).valid, false);
  assert.equal(validateMethodologyRegistry([], { at }).valid, false);
  assert.equal(validateMethodologyRegistry({}, { at }).valid, false);
});
