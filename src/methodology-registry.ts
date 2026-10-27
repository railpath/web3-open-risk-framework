import { validateMethodologyRecord } from './methodology';
import { methodologyContextErrors } from './methodology-context';
import { methodologyTimestampPattern, type MethodologyRecord } from './methodology-types';

export type MethodologyRegistryReport = {
  valid: boolean;
  checked: number;
  errors: string[];
  targets: { id: string; revision: string; disposition: 'CONTEXT_CHECKS_PASSED' | 'PENDING_REVIEW' | 'CONTEXT_INVALID'; issues: string[] }[];
};

export function validateMethodologyRegistry(
  input: unknown,
  options: { at: string; targetId?: string; targetRevision?: string; decisionUse?: boolean },
): MethodologyRegistryReport {
  const report: MethodologyRegistryReport = { valid: false, checked: Array.isArray(input) ? input.length : 0, errors: [], targets: [] };
  if (!Array.isArray(input)) return { ...report, errors: ['Methodology registry must be an array'] };
  if (!methodologyTimestampPattern.test(options.at)) report.errors.push('An explicit valid --at evaluation timestamp is required');
  const records: MethodologyRecord[] = [];
  for (const [index, item] of input.entries()) {
    const result = validateMethodologyRecord(item);
    if (!result.valid) report.errors.push(...result.errors.map(error => `records.${index}: ${error}`));
    else records.push(result.data as unknown as MethodologyRecord);
  }
  const keys = records.map(record => `${record.id}\0${record.revision}`);
  if (new Set(keys).size !== keys.length) report.errors.push('Duplicate record ID/revision');
  if (options.targetRevision && !options.targetId) report.errors.push('--revision requires --target');
  const targets = records.filter(record => options.targetId
    ? record.id === options.targetId && (!options.targetRevision || record.revision === options.targetRevision)
    : record.kind === 'ASSESSMENT' || record.kind === 'THRESHOLD_POLICY');
  if (!targets.length) report.errors.push('No assessment or threshold-policy target selected');
  if (options.targetId && !options.targetRevision && targets.length > 1) report.errors.push('Ambiguous target: select --revision explicitly');
  if (report.errors.length) return report;
  for (const target of targets) {
    if (target.kind !== 'ASSESSMENT' && target.kind !== 'THRESHOLD_POLICY') {
      report.errors.push(`${target.id}: decision-use targets must be assessments or threshold policies`);
      continue;
    }
    const lifecycle = target.kind === 'ASSESSMENT' ? target.lifecycle : target.review;
    const issues = methodologyContextErrors(target, records, options.at);
    const disposition = lifecycle.status !== 'APPROVED' ? 'PENDING_REVIEW' : issues.length ? 'CONTEXT_INVALID' : 'CONTEXT_CHECKS_PASSED';
    report.targets.push({ id: target.id, revision: target.revision, disposition, issues });
    if (disposition === 'CONTEXT_INVALID' || options.decisionUse && disposition !== 'CONTEXT_CHECKS_PASSED')
      report.errors.push(`${target.id}@${target.revision}: ${disposition}`);
  }
  report.valid = report.errors.length === 0;
  return report;
}
