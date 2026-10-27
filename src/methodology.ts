import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
export type MethodologyValidationResult =
  | { valid: true; data: Record<string, unknown>; errors: [] }
  | { valid: false; errors: string[] };

export function validateMethodologyRecord(input: unknown): MethodologyValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return { valid: false, errors: ['Expected methodology object'] };
  const data = input as Record<string, unknown>;
  if (data.profile !== 'risk-methodology/v2')
    return {
      valid: false,
      errors: [
        'Unsupported methodology profile: only risk-methodology/v2 is accepted; v1 is retired',
      ],
    };
  const supported = ['ASSESSMENT', 'CONTEXT_PRESET', 'SOURCE', 'OBSERVATION'];
  if (typeof data.kind !== 'string' || !supported.includes(data.kind))
    return { valid: false, errors: ['Unknown methodology kind'] };
  try {
    const schemaPath = path.join(
      __dirname,
      '../schema/methodology-v2',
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
    return { valid: true, data, errors: [] };
  } catch (error) {
    return { valid: false, errors: [error instanceof Error ? error.message : String(error)] };
  }
}
