const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { validateMethodologyRecord } = require('../dist/methodology.js');
const records = require('./fixtures/methodology-v1.json');
for (const record of records) {
  test(`portable methodology accepts synthetic ${record.kind}`, () => {
    assert.deepEqual(validateMethodologyRecord(record).errors, []);
    assert.equal(validateMethodologyRecord({ profile: record.profile, kind: record.kind }).valid, false);
  });
}
test('portable validation rejects unknown profile, inconsistent evidence and threshold semantics', () => {
  const assessment = records.find(record => record.kind === 'ASSESSMENT');
  const policy = records.find(record => record.kind === 'THRESHOLD_POLICY');
  assert.equal(validateMethodologyRecord({ ...assessment, profile: 'unsupported' }).valid, false);
  assert.equal(validateMethodologyRecord({ ...assessment, evidenceBasis: 'SOURCE_SUPPORTED' }).valid, false);
  assert.equal(validateMethodologyRecord({ ...assessment, likelihood: { status: 'NOT_ASSESSED', reason: 'missing', rating: 'LOW' } }).valid, false);
  const bands = structuredClone(policy.bands);
  bands[0].upperInclusive = true;
  assert.equal(validateMethodologyRecord({ ...policy, bands }).valid, false);
});
test('authored scenario example separates value from availability without an exclusion engine', () => {
  const initialValue = 100;
  const relativeChange = -0.5;
  const accessFraction = 0;
  const value = initialValue * (1 + relativeChange);
  const accessibleValue = value * accessFraction;
  assert.equal(value, 50);
  assert.equal(accessibleValue, 0);
  assert.equal(initialValue - value, 50);
});

test('portable validation rejects residual self-reference and incomplete observation identity', () => {
  const assessment = records.find(record => record.kind === 'ASSESSMENT');
  const observation = records.find(record => record.kind === 'OBSERVATION');
  const selfReferenced = { ...assessment, treatmentState: { ...assessment.treatmentState, basis: 'RESIDUAL', comparisonAssessment: { id: assessment.id, revision: assessment.revision } } };
  assert.equal(validateMethodologyRecord(selfReferenced).valid, false);
  const { subject, ...withoutSubject } = observation;
  assert.equal(validateMethodologyRecord({ ...withoutSubject, subjectId: subject.id }).valid, false);
});
