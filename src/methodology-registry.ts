import { evaluateQualitativeRegistry, type QualitativeReport } from './methodology-v2-policy';
import type { QualitativeRecord } from './methodology-v2-types';
import { validateMethodologyRecord } from './methodology';
import { methodologyContextErrors } from './methodology-context';
import { methodologyTimestampPattern, type MethodologyRecord } from './methodology-types';

export type MethodologyRegistryReport = {
  valid: boolean;
  checked: number;
  errors: string[];
  targets: {
    id: string;
    revision: string;
    disposition: 'CONTEXT_CHECKS_PASSED' | 'PENDING_REVIEW' | 'CONTEXT_INVALID';
    issues: string[];
  }[];
};

export function validateLegacyMethodologyRegistry(
  input: unknown,
  options: { at: string; targetId?: string; targetRevision?: string; decisionUse?: boolean }
): MethodologyRegistryReport {
  const report: MethodologyRegistryReport = {
    valid: false,
    checked: Array.isArray(input) ? input.length : 0,
    errors: [],
    targets: [],
  };
  if (!Array.isArray(input))
    return { ...report, errors: ['Methodology registry must be an array'] };
  if (!methodologyTimestampPattern.test(options.at))
    report.errors.push('An explicit valid --at evaluation timestamp is required');
  const records: MethodologyRecord[] = [];
  for (const [index, item] of input.entries()) {
    const result = validateMethodologyRecord(item);
    if (!result.valid)
      report.errors.push(...result.errors.map((error) => `records.${index}: ${error}`));
    else records.push(result.data as unknown as MethodologyRecord);
  }
  const keys = records.map((record) => `${record.id}\0${record.revision}`);
  if (new Set(keys).size !== keys.length) report.errors.push('Duplicate record ID/revision');
  if (options.targetRevision && !options.targetId)
    report.errors.push('--revision requires --target');
  const targets = records.filter((record) =>
    options.targetId
      ? record.id === options.targetId &&
        (!options.targetRevision || record.revision === options.targetRevision)
      : record.kind === 'ASSESSMENT' || record.kind === 'THRESHOLD_POLICY'
  );
  if (!targets.length) report.errors.push('No assessment or threshold-policy target selected');
  if (options.targetId && !options.targetRevision && targets.length > 1)
    report.errors.push('Ambiguous target: select --revision explicitly');
  if (report.errors.length) return report;
  for (const target of targets) {
    if (target.kind !== 'ASSESSMENT' && target.kind !== 'THRESHOLD_POLICY') {
      report.errors.push(
        `${target.id}: decision-use targets must be assessments or threshold policies`
      );
      continue;
    }
    const lifecycle = target.kind === 'ASSESSMENT' ? target.lifecycle : target.review;
    const issues = methodologyContextErrors(target, records, options.at);
    const disposition =
      lifecycle.status !== 'APPROVED'
        ? 'PENDING_REVIEW'
        : issues.length
          ? 'CONTEXT_INVALID'
          : 'CONTEXT_CHECKS_PASSED';
    report.targets.push({ id: target.id, revision: target.revision, disposition, issues });
    if (
      disposition === 'CONTEXT_INVALID' ||
      (options.decisionUse && disposition !== 'CONTEXT_CHECKS_PASSED')
    )
      report.errors.push(`${target.id}@${target.revision}: ${disposition}`);
  }
  report.valid = report.errors.length === 0;
  return report;
}

export type CombinedMethodologyReport = {
  valid: boolean;
  checked: number;
  policy: 'PROFILE_AWARE';
  errors: string[];
  targets: Array<
    MethodologyRegistryReport['targets'][number] | QualitativeReport['targets'][number]
  >;
  profiles: Array<{ profile: string; valid: boolean }>;
};

export function validateMethodologyRegistry(
  input: unknown,
  options: {
    at?: string;
    targetId?: string;
    targetRevision?: string;
    decisionUse?: boolean;
    use?: 'qualitative' | 'claims';
    requiredClaims?: string[];
    catalogueRiskIds?: string[];
    catalogueMeasureIds?: string[];
  } = {}
): MethodologyRegistryReport | QualitativeReport | CombinedMethodologyReport {
  if (!Array.isArray(input))
    return {
      valid: false,
      checked: 0,
      errors: ['Methodology registry must be an array'],
      targets: [],
    };
  const v2 = input.filter(
    (item) => item && typeof item === 'object' && item.profile === 'risk-methodology/v2'
  );
  if (!v2.length) {
    if (options.use || options.requiredClaims?.length)
      return {
        valid: false,
        checked: input.length,
        errors: ['v2 use/claim policies cannot silently reinterpret legacy v1 records'],
        targets: [],
      };
    return validateLegacyMethodologyRegistry(input, { ...options, at: options.at ?? '' });
  }
  const legacy = input.filter((item) => !v2.includes(item));
  const errors: string[] = [];
  const records: QualitativeRecord[] = [];
  for (const [index, item] of v2.entries()) {
    const result = validateMethodologyRecord(item);
    if (!result.valid) errors.push(...result.errors.map((error) => `records.${index}: ${error}`));
    else records.push(result.data as unknown as QualitativeRecord);
  }
  for (const item of legacy) {
    const result = validateMethodologyRecord(item);
    if (!result.valid) errors.push(...result.errors);
  }
  const keys = input
    .filter((item) => item && typeof item === 'object')
    .map((item) => `${item.id}\0${item.revision}`);
  if (new Set(keys).size !== keys.length)
    errors.push('Duplicate record ID/revision across registry');
  if (errors.length)
    return {
      valid: false,
      checked: input.length,
      policy: 'qualitative-v2',
      evaluatedAt: options.at ?? new Date().toISOString(),
      structuralStatus: 'INVALID',
      errors,
      targets: [],
    };
  if (!legacy.length) return evaluateQualitativeRegistry(records, options);
  const combined: CombinedMethodologyReport = {
    valid: false,
    checked: input.length,
    policy: 'PROFILE_AWARE',
    errors: [],
    targets: [],
    profiles: [],
  };
  const selects = (item: { id: string; revision: string; kind: string }): boolean =>
    options.targetId
      ? item.id === options.targetId &&
        (!options.targetRevision || item.revision === options.targetRevision)
      : item.kind === 'ASSESSMENT' || item.kind === 'THRESHOLD_POLICY';
  const targets = input.filter(selects);
  if (!targets.length || (options.targetId && !options.targetRevision && targets.length > 1)) {
    combined.errors.push('Missing or ambiguous target: select exact revision');
    return combined;
  }
  if (records.some(selects)) {
    const report = evaluateQualitativeRegistry(records, options);
    combined.targets.push(...report.targets);
    combined.errors.push(...report.errors);
    combined.profiles.push({ profile: 'risk-methodology/v2', valid: report.valid });
  }
  if (legacy.some(selects)) {
    if (options.use || options.requiredClaims?.length)
      combined.errors.push(
        'Select v2 targets explicitly when requiring a v2 use/claim policy in a mixed registry'
      );
    const report = validateLegacyMethodologyRegistry(legacy, { ...options, at: options.at ?? '' });
    combined.targets.push(...report.targets);
    combined.errors.push(...report.errors);
    combined.profiles.push({ profile: 'risk-methodology/v1', valid: report.valid });
  }
  combined.valid = combined.errors.length === 0;
  return combined;
}
