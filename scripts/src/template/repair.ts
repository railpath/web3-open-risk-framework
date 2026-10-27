import fs from 'fs';
import path from 'path';
import { extractAndParseYaml } from '../utils/yamlUtils.js';
import { validateAgainstSchema } from '../utils/schemaUtils.js';
import { getFilesFromDirectory } from '../utils/fileUtils.js';
import { validateFileReferences } from '../utils/referenceUtils.js';
import { TemplateInput } from './types.js';

export interface ValidationGateResult { schemaValid: boolean; referenceValid: boolean; errors: string[] }
export function runValidationGates(markdown: string, targetPath: string, schemaPath: string, scriptDir: string, catalogueDir: string): ValidationGateResult {
  const parsed = extractAndParseYaml(markdown);
  if (parsed.error) return { schemaValid: false, referenceValid: false, errors: [parsed.error] };
  const schema = validateAgainstSchema(parsed.data, schemaPath, targetPath, scriptDir);
  const self = path.basename(targetPath, '.md');
  const available = (kind: string, prefix: string): string[] => [...getFilesFromDirectory(path.join(catalogueDir, kind)), ...(self.startsWith(prefix) ? [self] : [])];
  const refs = validateFileReferences(targetPath, available('indicators', 'I:'), available('measures', 'M:'), available('assessments', 'A:'), available('risks', 'R:'), available('actions', 'ACTION:'));
  return { schemaValid: schema.valid, referenceValid: refs.length === 0, errors: [...(schema.error ? [`Schema: ${schema.error}`] : []), ...refs.map(error => `Reference: ${error.message}`)] };
}
export function applyRepairIteration(markdown: string, _input: TemplateInput, _errors: string[], changes: string[]): string {
  changes.push('No semantic repair performed: operator correction is required; references, categories and ratings are preserved.');
  return markdown;
}
export function writeCandidateFile(targetPath: string, markdown: string): void {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, markdown, 'utf8');
}
