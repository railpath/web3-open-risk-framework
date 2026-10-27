const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createQualitativeCandidate } = require('../dist/qualitative-authoring.js');
const { validateMethodologyRecord } = require('../dist/methodology.js');
const { validateMethodologyRegistry } = require('../dist/methodology-registry.js');
const fixture = require('./fixtures/qualitative-v2.json');
const old = require('./fixtures/methodology-v1.json');
const at = fixture.metadata.asOf;
const make = index => {
  const result = createQualitativeCandidate(fixture.briefs[index],fixture.metadata);
  assert.equal(result.valid,true,result.errors.join('\n'));
  return result.assessment;
};
for (const index of [0,1,2]) test(`quick pilot ${index} completes without a reviewer, live measurements or specialist rubric`,()=>{
  const record=make(index);
  const report=validateMethodologyRegistry([record]);
  assert.equal(report.valid,true,JSON.stringify(report));
  assert.equal(report.policy,'qualitative-v2');
  assert.equal(report.targets[0].reviewStatus,'UNREVIEWED');
  assert.equal(report.targets[0].completion,'COMPLETED');
  assert.equal(record.subject.identityStatus,'DESCRIBED');
});
test('candidate factory does not invent grades, accepts valid input and rejects incomplete/contradictory input',()=>{
  assert.equal(createQualitativeCandidate({},fixture.metadata).valid,false);
  const record=make(0);
  assert.equal('severity' in record.findings[0],false);
  const brief=structuredClone(fixture.briefs[0]);brief.findings[0].applicability='NOT_APPLICABLE';brief.findings[0].severity='LOW';
  assert.equal(createQualitativeCandidate(brief,fixture.metadata).valid,false);
});
test('draft review state cannot hide a contradictory context',()=>{
  const record=make(0);record.completion='DRAFT';record.findings[0].applicability='NOT_APPLICABLE';record.findings[0].severity='LOW';
  const report=validateMethodologyRegistry([record],{at});
  assert.equal(report.valid,false);assert.equal(report.targets[0].completion,'DRAFT');
  assert.equal(report.targets[0].structuralStatus,'VALID');assert.equal(report.targets[0].contextStatus,'CONTRADICTORY');
});
test('v2 decision-use needs an explicit policy but qualitative completion needs no independent review',()=>{
  assert.equal(validateMethodologyRegistry([make(0)],{at,decisionUse:true}).valid,false);
  assert.equal(validateMethodologyRegistry([make(0)],{at,decisionUse:true,use:'qualitative'}).valid,true);
  assert.equal(validateMethodologyRegistry([make(0)],{at,use:'claims',requiredClaims:['CURRENT_MEASUREMENT']}).valid,false);
});
test('the same record can be enriched without a new catalogue or new assessment identity',()=>{
  const before=make(0);const after=structuredClone(before);after.revision='2';
  after.findings[0].basis=[{kind:'SOURCE',note:'Source added',reference:{id:'E:PILOT_DOC',revision:'1'}}];
  assert.equal(validateMethodologyRegistry([before,after,...fixture.supportingRecords],{at,targetId:after.id,targetRevision:'2'}).valid,true);
  assert.equal(after.id,before.id);assert.deepEqual(after.findings[0].risk,before.findings[0].risk);
});
test('legacy v1 stays strict and mixed profile validation reports each profile explicitly',()=>{
  assert.equal(validateMethodologyRegistry(old,{at:'2026-10-27T11:00:00Z',decisionUse:true}).valid,true);
  assert.equal(validateMethodologyRegistry(old,{at,use:'qualitative'}).valid,false);
  const record=make(0);record.id='A:QUICK_MIXED';
  const report=validateMethodologyRegistry([...old,record],{at:'2026-10-27T12:00:00Z'});
  assert.equal(report.policy,'PROFILE_AWARE');assert.equal(report.targets.length,3);
  assert.deepEqual(report.profiles.map(profile=>profile.profile),['risk-methodology/v2','risk-methodology/v1']);
  assert.equal(validateMethodologyRegistry([...old,record],{at,targetId:record.id,use:'qualitative',decisionUse:true}).valid,true);
  assert.equal(validateMethodologyRegistry([...old,record],{at,targetId:old.find(record=>record.kind==='ASSESSMENT').id}).targets.length,1);
});
test('strong claims do not succeed just because the base qualitative judgement is valid',()=>{
  const record=make(0);record.findings[0].claims=[{kind:'INDEPENDENT_REVIEW'}];
  assert.equal(validateMethodologyRecord(record).valid,true);
  const report=validateMethodologyRegistry([record],{at});
  assert.equal(report.valid,false);assert.equal(report.targets[0].claimChecks[0].passed,false);
});
test('unknown profiles and absent required data fail explicitly',()=>{
  const record=make(0);
  assert.equal(validateMethodologyRecord({...record,profile:'risk-methodology/unknown'}).valid,false);
  assert.equal(validateMethodologyRegistry([{...record,subject:undefined}],{at}).structuralStatus,'INVALID');
});
