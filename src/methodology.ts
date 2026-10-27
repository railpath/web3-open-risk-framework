import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { methodologySemanticErrors, type SemanticRecord } from './methodology-semantics';

const kinds = [
  'ASSESSMENT',
  'RUBRIC',
  'OBSERVATION',
  'INDICATOR_SPECIFICATION',
  'THRESHOLD_POLICY',
  'INDICATOR_RELATIONSHIP',
  'TREATMENT_EVALUATION',
  'EDITORIAL_REVIEW',
];

export type MethodologyValidationResult =
  | { valid: true; data: Record<string, unknown>; errors: [] }
  | { valid: false; errors: string[] };

export function validateMethodologyRecord(input: unknown): MethodologyValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return { valid: false, errors: ['Expected methodology object'] };
  const data = input as Record<string, unknown>;
  if (data.profile !== 'risk-methodology/v1' && data.profile !== 'risk-methodology/v2')
    return { valid: false, errors: ['Unknown or missing methodology profile'] };
  const supported =
    data.profile === 'risk-methodology/v2'
      ? ['ASSESSMENT', 'CONTEXT_PRESET', 'SOURCE', 'OBSERVATION']
      : kinds;
  if (typeof data.kind !== 'string' || !supported.includes(data.kind))
    return { valid: false, errors: ['Unknown methodology kind'] };
  try {
    const schemaPath = path.join(
      __dirname,
      data.profile === 'risk-methodology/v2'
        ? '../schema/methodology-v2'
        : '../schema/methodology-v1',
      data.kind.toLowerCase().replace(/_/g, '-') + '.schema.json'
    );
    const ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(ajv);
    const validate = ajv.compile(JSON.parse(fs.readFileSync(schemaPath, 'utf8')));
    if (!validate(data))
      return {
        valid: false,
        errors: (validate.errors ?? []).map((error) => `${error.instancePath}: ${error.message}`),
      };
    const errors =
      data.profile === 'risk-methodology/v1'
        ? methodologySemanticErrors(data as unknown as SemanticRecord)
        : [];
    return errors.length ? { valid: false, errors } : { valid: true, data, errors: [] };
  } catch (error) {
    return { valid: false, errors: [error instanceof Error ? error.message : String(error)] };
  }
}
