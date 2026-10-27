import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { assembleQualitativeAssessment, type QualitativeMetadata } from './qualitative-assembly';
import { validateMethodologyRegistry } from './methodology-registry';
import { validateMethodologyRecord } from './methodology';
import type { QualitativeAssessment, QualitativeBrief } from './methodology-v2-types';

export function createQualitativeCandidate(
  input: unknown,
  metadata: QualitativeMetadata,
  supportingRecords: unknown[] = []
): { valid: boolean; errors: string[]; assessment?: QualitativeAssessment } {
  const brief: unknown = structuredClone(input);
  const ajv = new Ajv({ allErrors: true, strict: false, useDefaults: true });
  addFormats(ajv);
  const validate = ajv.compile(
    JSON.parse(
      fs.readFileSync(path.join(__dirname, '../schema/methodology-v2/brief.schema.json'), 'utf8')
    )
  );
  if (!validate(brief))
    return {
      valid: false,
      errors: (validate.errors ?? []).map((error) => `${error.instancePath}: ${error.message}`),
    };
  const assessment = assembleQualitativeAssessment(brief as QualitativeBrief, metadata);
  const structure = validateMethodologyRecord(assessment);
  if (!structure.valid) return { valid: false, errors: structure.errors };
  const report = validateMethodologyRegistry([assessment, ...supportingRecords], {
    at: metadata.asOf,
    targetId: metadata.id,
    targetRevision: metadata.revision,
  });
  return report.valid
    ? { valid: true, errors: [], assessment }
    : { valid: false, errors: report.errors };
}
