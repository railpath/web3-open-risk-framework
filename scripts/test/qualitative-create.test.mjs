import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const framework=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const fixture=JSON.parse(fs.readFileSync(path.join(framework,'test/fixtures/qualitative-v2.json'),'utf8'));
test('authoring defaults to v2, validates before write, preserves existing files and supports dry-run',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'quick-author-'));
 try {
  const input=path.join(dir,'brief.json');fs.writeFileSync(input,JSON.stringify(fixture.briefs[0]));
  const output=path.join(dir,'assessment.json');
  const run=extra=>spawnSync(process.execPath,[path.join(framework,'scripts/dist/risk-cli.js'),'methodology','create','--input',input,'--author','synthetic CLI author',...extra],{encoding:'utf8'});
  const preview=run(['--dry-run','--output',output]);assert.equal(preview.status,0,preview.stderr);assert.equal(fs.existsSync(output),false);
  const candidate=JSON.parse(preview.stdout);assert.equal(candidate.profile,'risk-methodology/v2');assert.equal(candidate.completion,'COMPLETED');assert.equal(candidate.review,undefined);
  const created=run(['--output',output]);assert.equal(created.status,0,created.stderr);
  const before=fs.readFileSync(output,'utf8');assert.equal(run(['--output',output]).status,1);assert.equal(fs.readFileSync(output,'utf8'),before);
  const invalid={...fixture.briefs[0],findings:[{...fixture.briefs[0].findings[0],applicability:'NOT_APPLICABLE',severity:'LOW'}]};
  fs.writeFileSync(input,JSON.stringify(invalid));const bad=path.join(dir,'bad.json');assert.equal(run(['--output',bad]).status,1);assert.equal(fs.existsSync(bad),false);
 } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
