import { contextPresets } from './context-presets';
import {
  qualitativeTimestampPattern,
  type QualitativeRecord,
  type QualitativeAssessment,
  type QualitativeObservation,
} from './methodology-v2-types';

type Finding = QualitativeAssessment['findings'][number];
type Claim = NonNullable<Finding['claims']>[number];
type Ref = { id: string; revision: string };
export type QualitativeIssue = {
  severity: 'ERROR' | 'WARNING' | 'INFO';
  path: string;
  message: string;
};
export type QualitativeTarget = {
  id: string;
  revision: string;
  disposition: 'QUALITATIVE_VALID' | 'CONTEXT_INVALID';
  structuralStatus: 'VALID';
  contextStatus: 'CONSISTENT' | 'UNRESOLVED' | 'CONTRADICTORY';
  completion: string;
  reviewStatus: string;
  supportBasis: string[];
  claimChecks: { finding: string; kind: string; passed: boolean }[];
  issues: QualitativeIssue[];
};
export type QualitativeReport = {
  valid: boolean;
  checked: number;
  policy: 'qualitative-v2';
  evaluatedAt: string;
  structuralStatus: 'VALID' | 'INVALID';
  errors: string[];
  targets: QualitativeTarget[];
};
export type QualitativeOptions = {
  at?: string;
  targetId?: string;
  targetRevision?: string;
  decisionUse?: boolean;
  use?: 'qualitative' | 'claims';
  requiredClaims?: string[];
  catalogueRiskIds?: string[];
  catalogueMeasureIds?: string[];
};

function sameRef(left: Ref, right: Ref): boolean {
  return left.id === right.id && left.revision === right.revision;
}
function sameSubject(
  left: QualitativeAssessment['subject'],
  right: QualitativeAssessment['subject']
): boolean {
  if (left.kind !== right.kind) return false;
  if (left.reference || right.reference) {
    if (left.reference !== right.reference) return false;
  } else if (left.label !== right.label) return false;
  for (const key of ['network', 'contract', 'deployment', 'version', 'snapshot'] as const)
    if (left[key] && right[key] && left[key] !== right[key]) return false;
  return true;
}
function knownClaim(kind: string): boolean {
  return [
    'SOURCE_CITATION',
    'CURRENT_MEASUREMENT',
    'CONFIGURATION_ASSERTION',
    'EMPIRICAL_PROBABILITY',
    'VERIFIED_TREATMENT',
    'INDEPENDENT_REVIEW',
    'LIVE_POSITION',
  ].includes(kind);
}

export function evaluateQualitativeRegistry(
  input: QualitativeRecord[],
  options: QualitativeOptions = {}
): QualitativeReport {
  const at = options.at ?? new Date().toISOString();
  const report: QualitativeReport = {
    valid: false,
    checked: input.length,
    policy: 'qualitative-v2',
    evaluatedAt: at,
    structuralStatus: 'VALID',
    errors: [],
    targets: [],
  };
  if (!qualitativeTimestampPattern.test(at))
    report.errors.push('Valid evaluation timestamp required');
  if (options.decisionUse && !options.use)
    report.errors.push('v2 --decision-use requires explicit --use qualitative or --use claims');
  if (options.use && !['qualitative', 'claims'].includes(options.use))
    report.errors.push('Unknown v2 use policy');
  if (options.use === 'claims' && !options.requiredClaims?.length)
    report.errors.push('Claims use requires an explicit required claim');
  if (options.targetRevision && !options.targetId)
    report.errors.push('Revision selection requires target ID');
  if (options.requiredClaims?.some((kind) => !knownClaim(kind)))
    report.errors.push('Unknown required claim');
  const keys = input.map((record) => `${record.id}\0${record.revision}`);
  if (new Set(keys).size !== keys.length) report.errors.push('Duplicate record ID/revision');
  const records = [...input];
  for (const preset of contextPresets) {
    const supplied = records.find((record) => sameRef(record, preset));
    if (!supplied) records.push(preset);
    else if (
      supplied.kind !== 'CONTEXT_PRESET' ||
      supplied.label !== preset.label ||
      supplied.role !== preset.role ||
      supplied.leverage !== preset.leverage ||
      JSON.stringify(supplied.assumptions) !== JSON.stringify(preset.assumptions) ||
      JSON.stringify(supplied.exclusions) !== JSON.stringify(preset.exclusions)
    )
      report.errors.push(
        `Built-in preset ${preset.id}@${preset.revision} cannot be silently replaced; use context overrides`
      );
  }
  const selected = input.filter((record) =>
    options.targetId
      ? record.id === options.targetId &&
        (!options.targetRevision || record.revision === options.targetRevision)
      : record.kind === 'ASSESSMENT'
  );
  if (!selected.length) report.errors.push('No qualitative assessment target selected');
  if (options.targetId && !options.targetRevision && selected.length > 1)
    report.errors.push('Ambiguous target: select revision explicitly');
  if (report.errors.length) return report;
  const find = (ref: Ref): QualitativeRecord | undefined =>
    records.find((record) => sameRef(record, ref));
  for (const record of selected) {
    if (record.kind !== 'ASSESSMENT') {
      report.errors.push(`${record.id}: target must be an assessment`);
      continue;
    }
    const target: QualitativeTarget = {
      id: record.id,
      revision: record.revision,
      disposition: 'QUALITATIVE_VALID',
      structuralStatus: 'VALID',
      contextStatus: 'CONSISTENT',
      completion: record.completion,
      reviewStatus: record.review?.status ?? 'UNREVIEWED',
      supportBasis: [
        ...new Set(record.findings.flatMap((finding) => finding.basis.map((basis) => basis.kind))),
      ],
      claimChecks: [],
      issues: [],
    };
    const issue = (
      path: string,
      message: string,
      severity: QualitativeIssue['severity'] = 'ERROR'
    ): void => {
      target.issues.push({ path, message, severity });
    };
    const source = (ref: Ref, path: string): boolean => {
      const entry = find(ref);
      if (!entry || entry.kind !== 'SOURCE') {
        issue(path, `Unresolved source ${ref.id}@${ref.revision}`);
        return false;
      }
      if (entry.retrievedAt && Date.parse(entry.retrievedAt) > Date.parse(record.asOf))
        issue(path, 'Source retrieval is after assessment cutoff');
      return true;
    };
    const observation = (
      ref: Ref,
      finding: Finding,
      path: string,
      current: boolean
    ): QualitativeObservation | undefined => {
      const entry = find(ref);
      if (!entry || entry.kind !== 'OBSERVATION') {
        issue(path, `Unresolved observation ${ref.id}@${ref.revision}`);
        return;
      }
      if (!sameSubject(entry.subject, record.subject)) {
        const binding = finding.dependencyBindings?.find(
          (binding) =>
            sameRef(binding.observation, ref) &&
            binding.observedSubjectReference === entry.subject.reference
        );
        if (!binding)
          issue(
            path,
            'Other-object observation requires an explicit scoped dependency binding; incompatible direct identity cannot be reused'
          );
        else if (entry.subject.reference === record.subject.reference)
          issue(
            path,
            'Dependency binding cannot override a configuration/version mismatch on the same object'
          );
      }
      if (entry.observedAt && Date.parse(entry.observedAt) > Date.parse(record.asOf))
        issue(path, 'Observation is after assessment cutoff');
      if (current) {
        if (entry.subject.identityStatus !== 'RESOLVED' || !entry.subject.reference)
          issue(path, 'Current observation requires resolved observed-subject identity');
        if (entry.status !== 'VALID' || entry.value === undefined)
          issue(
            path,
            'Missing, stale, invalid or conflicting observation is not a current measurement'
          );
        if (!entry.observedAt || !entry.freshnessSeconds)
          issue(path, 'Current measurement requires observation time and freshness policy');
        else if (
          Date.parse(entry.observedAt) > Date.parse(record.asOf) ||
          Date.parse(at) - Date.parse(entry.observedAt) > entry.freshnessSeconds * 1000
        )
          issue(path, 'Asserted-current observation is future-dated or stale');
        if (
          entry.measurementMode === 'WINDOWED' &&
          (!entry.window || !entry.sampling || !entry.calendar)
        )
          issue(path, 'Windowed current measurement requires its window, sampling and calendar');
        if (
          entry.window &&
          (Date.parse(entry.window.end) <= Date.parse(entry.window.start) ||
            !entry.observedAt ||
            Date.parse(entry.window.end) > Date.parse(entry.observedAt))
        )
          issue(path, 'Observation window must have positive duration and end by observation time');
        if (!entry.sourceRefs.length) issue(path, 'Current measurement requires source provenance');
        for (const ref of entry.sourceRefs) source(ref, path);
      } else if (entry.status !== 'VALID')
        issue(
          path,
          `Background observation retained as ${entry.status}; no current measurement asserted`,
          'INFO'
        );
      return entry;
    };
    if (Date.parse(record.asOf) > Date.parse(at))
      issue('asOf', 'Assessment cutoff is after evaluation time');
    if (!record.context.preset && !record.context.assumptions.length)
      issue('context', 'Choose a preset or state usage assumptions');
    let preset: Extract<QualitativeRecord, { kind: 'CONTEXT_PRESET' }> | undefined;
    if (record.context.preset) {
      const entry = find(record.context.preset);
      if (!entry || entry.kind !== 'CONTEXT_PRESET')
        issue('context.preset', 'Unresolved context preset revision');
      else preset = entry;
    }
    if (new Set(record.findings.map((finding) => finding.id)).size !== record.findings.length)
      issue('findings', 'Duplicate finding IDs');
    for (const finding of record.findings) {
      const path = `findings.${finding.id}`;
      if (options.catalogueRiskIds && !options.catalogueRiskIds.includes(finding.risk.id))
        issue(path + '.risk', `Unknown catalogue risk ${finding.risk.id}`);
      if (finding.applicability === 'NOT_APPLICABLE' && (finding.severity || finding.likelihood))
        issue(path, 'Not-applicable finding cannot carry a risk grade');
      if (finding.applicability === 'UNRESOLVED' || finding.materialUnknowns?.length)
        issue(
          path,
          'Material unknowns remain; assess whether they change the conclusion',
          'WARNING'
        );
      for (const measure of finding.suggestedMeasures ?? [])
        if (options.catalogueMeasureIds && !options.catalogueMeasureIds.includes(measure.measureId))
          issue(path + '.suggestedMeasures', `Unknown catalogue measure ${measure.measureId}`);
      for (const basis of finding.basis) {
        if (basis.kind === 'SOURCE') {
          if (!basis.reference) issue(path + '.basis', 'Source basis needs its source reference');
          else source(basis.reference, path + '.basis');
        }
        if (basis.kind === 'OBSERVATION') {
          if (!basis.reference)
            issue(path + '.basis', 'Observation basis needs its observation reference');
          else observation(basis.reference, finding, path + '.basis', false);
        }
      }
      for (const model of finding.models ?? []) {
        const mpath = path + '.models.' + model.id;
        if (model.basis === 'ASSUMED' && !model.assumptions.length)
          issue(mpath, 'Hypothetical model inputs need explicit assumptions');
        const expected =
          model.inputs.debtValue === null
            ? 'UNKNOWN'
            : model.inputs.debtValue === 0
              ? 'NOT_APPLICABLE'
              : 'CALCULATED';
        if (model.result.status !== expected)
          issue(
            mpath,
            'Missing debt is UNKNOWN and zero debt is NOT_APPLICABLE; neither is a calculated zero'
          );
        if (expected === 'CALCULATED' && model.result.status === 'CALCULATED') {
          const value =
            (model.inputs.collateralValue * model.inputs.liquidationThreshold) /
            model.inputs.debtValue!;
          if (
            !Number.isFinite(value) ||
            Math.abs(model.result.value - value) > 1e-9 * Math.max(1, Math.abs(value))
          )
            issue(mpath, 'Health-factor arithmetic does not match the stated inputs');
          if (model.basis === 'MEASURED') {
            if (!model.observations)
              issue(mpath, 'Measured model inputs require explicit observation bindings');
            else
              for (const [key, inputKey, unit] of [
                ['collateral', 'collateralValue', model.unit],
                ['debt', 'debtValue', model.unit],
                ['threshold', 'liquidationThreshold', 'ratio'],
              ] as const) {
                const entry = observation(model.observations[key], finding, mpath, true);
                if (
                  entry &&
                  (entry.metric !== inputKey ||
                    entry.unit !== unit ||
                    entry.value !== model.inputs[inputKey])
                )
                  issue(mpath, 'Measured input metric, unit or value mismatch');
              }
          }
        }
      }
      for (const [index, claim] of (finding.claims ?? []).entries()) {
        const cpath = path + '.claims.' + index;
        const before = target.issues.filter((item) => item.severity === 'ERROR').length;
        if (claim.kind === 'SOURCE_CITATION') source(claim.source, cpath);
        if (claim.kind === 'CURRENT_MEASUREMENT')
          observation(claim.observation, finding, cpath, true);
        if (claim.kind === 'CONFIGURATION_ASSERTION') {
          source(claim.source, cpath);
          const s = record.subject;
          if (
            s.identityStatus !== 'RESOLVED' ||
            claim.subjectReference !== s.reference ||
            claim.network !== s.network ||
            claim.deploymentOrContract !== (s.deployment ?? s.contract) ||
            claim.version !== s.version ||
            claim.snapshot !== s.snapshot
          )
            issue(
              cpath,
              'Exact configuration assertion does not match a resolved subject snapshot'
            );
          if (/unknown|unresolved|not.pinned/i.test(claim.version + ' ' + claim.snapshot))
            issue(cpath, 'Unresolved placeholders cannot establish verified configuration');
        }
        if (claim.kind === 'EMPIRICAL_PROBABILITY') {
          if (Date.parse(claim.horizon.end) <= Date.parse(claim.horizon.start))
            issue(cpath, 'Probability horizon must have positive duration');
          for (const ref of claim.dataSources) source(ref, cpath);
        }
        if (claim.kind === 'VERIFIED_TREATMENT') {
          if (options.catalogueMeasureIds && !options.catalogueMeasureIds.includes(claim.measureId))
            issue(cpath, `Unknown catalogue measure ${claim.measureId}`);
          if (
            Date.parse(claim.implementedAt) > Date.parse(claim.verifiedAt) ||
            Date.parse(claim.verifiedAt) > Date.parse(record.asOf)
          )
            issue(
              cpath,
              'Treatment verification must follow implementation and precede assessment cutoff'
            );
          for (const ref of claim.verificationSources) source(ref, cpath);
        }
        if (claim.kind === 'INDEPENDENT_REVIEW') {
          const review = record.review;
          if (!review || review.status !== 'INDEPENDENT')
            issue(cpath, 'Independent review claim needs actual review metadata');
          else if (
            review.reviewer.trim().toLowerCase() === record.author.trim().toLowerCase() ||
            review.disposition !== 'SUPPORTED' ||
            Date.parse(review.reviewedAt) > Date.parse(at) ||
            !review.scope.includes(finding.id)
          )
            issue(
              cpath,
              'Independent review requires a distinct reviewer, supported finding scope and valid review time'
            );
        }
        if (claim.kind === 'LIVE_POSITION') {
          if (
            record.subject.identityStatus !== 'RESOLVED' ||
            claim.subjectReference !== record.subject.reference
          )
            issue(cpath, 'Live-position claim needs the resolved subject identity');
          if (
            Date.parse(claim.observedAt) > Date.parse(record.asOf) ||
            Date.parse(at) - Date.parse(claim.observedAt) > claim.freshnessSeconds * 1000
          )
            issue(cpath, 'Live-position snapshot is future-dated or stale');
          for (const ref of claim.sources) source(ref, cpath);
          if (claim.role === 'BORROWER' && (claim.debt.status !== 'KNOWN' || claim.debt.value <= 0))
            issue(
              cpath,
              'Borrower applicability needs known positive debt; unknown debt is not zero'
            );
          if (
            preset?.leverage === 'UNLEVERED' &&
            claim.debt.status === 'KNOWN' &&
            claim.debt.value > 0 &&
            !record.context.overrides?.length
          )
            issue(
              cpath,
              'Actual positive debt contradicts the unlevered preset; record the context override'
            );
          if (preset && preset.role !== claim.role && !record.context.overrides?.length)
            issue(
              cpath,
              'Actual position role differs from the preset; record the context override'
            );
          if (claim.debt.status === 'UNKNOWN')
            issue(
              cpath,
              'Debt remains unknown; no borrower calculation or zero-debt inference follows',
              'WARNING'
            );
        }
        target.claimChecks.push({
          finding: finding.id,
          kind: claim.kind,
          passed: target.issues.filter((item) => item.severity === 'ERROR').length === before,
        });
      }
    }
    if (
      record.review?.status === 'INDEPENDENT' &&
      !record.findings.some((finding) =>
        finding.claims?.some((claim) => claim.kind === 'INDEPENDENT_REVIEW')
      )
    )
      issue(
        'review',
        'Independent review metadata must declare its checked finding scope through an independent-review claim'
      );
    for (const kind of options.requiredClaims ?? [])
      if (!target.claimChecks.some((check) => check.kind === kind))
        issue('claims', `Required claim ${kind} was not asserted`);
    if (options.decisionUse && record.completion !== 'COMPLETED')
      issue(
        'completion',
        'Selected use requires a completed assessment, not an independent reviewer'
      );
    const errors = target.issues.filter((item) => item.severity === 'ERROR');
    target.contextStatus = errors.length
      ? 'CONTRADICTORY'
      : target.issues.some((item) => item.severity === 'WARNING')
        ? 'UNRESOLVED'
        : 'CONSISTENT';
    if (errors.length) {
      target.disposition = 'CONTEXT_INVALID';
      report.errors.push(...errors.map((error) => `${record.id}.${error.path}: ${error.message}`));
    }
    report.targets.push(target);
  }
  report.valid = report.errors.length === 0;
  return report;
}
