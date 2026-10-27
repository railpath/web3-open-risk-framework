import { validateMethodologyRecord } from './methodology';
import {
  evaluateQualitativeRegistry,
  type QualitativeOptions,
  type QualitativeReport,
} from './methodology-v2-policy';
import type { QualitativeRecord } from './methodology-v2-types';

export function validateMethodologyRegistry(
  input: unknown,
  options: QualitativeOptions = {}
): QualitativeReport {
  const errors: string[] = [];
  const records: QualitativeRecord[] = [];
  if (!Array.isArray(input)) errors.push('Methodology registry must be an array');
  else
    for (const [index, item] of input.entries()) {
      const parsed = validateMethodologyRecord(item);
      if (!parsed.valid) errors.push(...parsed.errors.map((error) => `records.${index}: ${error}`));
      else records.push(parsed.data as unknown as QualitativeRecord);
    }
  if (errors.length)
    return {
      valid: false,
      checked: Array.isArray(input) ? input.length : 0,
      policy: 'qualitative-v2',
      evaluatedAt: options.at ?? new Date().toISOString(),
      structuralStatus: 'INVALID',
      errors,
      targets: [],
    };
  return evaluateQualitativeRegistry(records, options);
}
