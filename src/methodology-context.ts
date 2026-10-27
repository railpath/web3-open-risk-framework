import { methodologySemanticErrors } from './methodology-semantics';
import { methodologyTimestampPattern, type MethodologyRecord, type MethodologyAssessment } from './methodology-types';

function sameRevision(
  left: { id: string; revision: string },
  right: { id: string; revision: string },
): boolean {
  return left.id === right.id && left.revision === right.revision;
}

function sameSubject(left: MethodologyAssessment['subject'], right: MethodologyAssessment['subject']): boolean {
  if (
    left.kind !== right.kind ||
    left.id !== right.id ||
    left.network !== right.network ||
    left.version !== right.version
  )
    return false;
  if (left.kind === 'TOKEN' && right.kind === 'TOKEN') return left.contract === right.contract;
  if (left.kind === 'PROTOCOL' && right.kind === 'PROTOCOL')
    return left.deployment === right.deployment;
  return true;
}

function sameRubric(
  left: MethodologyAssessment['likelihood'],
  right: MethodologyAssessment['likelihood'],
): boolean {
  if (left.status !== 'ASSESSED' || right.status !== 'ASSESSED')
    return left.status === right.status;
  return sameRevision(left.rubric, right.rubric);
}

export function methodologyContextErrors(
  record: MethodologyRecord,
  records: MethodologyRecord[],
  at: string,
): string[] {
  const errors = methodologySemanticErrors(record);
  if (!methodologyTimestampPattern.test(at))
    return [...errors, 'at: valid evaluation timestamp required'];
  const keys = records.map((entry) => `${entry.id}\0${entry.revision}`);
  if (new Set(keys).size !== keys.length) errors.push('records: duplicate ID/revision');
  const find = (ref: { id: string; revision: string }): MethodologyRecord | undefined =>
    records.find((item) => item.id === ref.id && item.revision === ref.revision);
  if (record.kind === 'ASSESSMENT') {
    const evidenceIds = new Set(record.evidence.map((item) => item.id));
    const judgements = [
      { value: record.likelihood, dimension: 'LIKELIHOOD', objective: 'EVENT_OCCURRENCE' },
      ...record.consequences.map((item) => ({
        value: item.judgement,
        dimension: 'CONSEQUENCE',
        objective: item.objective,
      })),
    ];
    for (const { value, dimension, objective } of judgements) {
      if (value.status !== 'ASSESSED') continue;
      const rubric = find(value.rubric);
      if (
        !rubric ||
        rubric.kind !== 'RUBRIC' ||
        rubric.status !== 'APPROVED' ||
        rubric.review.status !== 'APPROVED'
      ) {
        errors.push(`rubric: missing approved revision ${value.rubric.id}`);
        continue;
      }
      if (
        rubric.dimension !== dimension ||
        rubric.objective !== objective ||
        rubric.exposureClass !== record.exposure.basis
      )
        errors.push(`rubric: context mismatch ${rubric.id}`);
      if (Date.parse(rubric.review.reviewedAt) > Date.parse(at))
        errors.push(`rubric: approval is after evaluation time ${rubric.id}`);
      if (!rubric.rules.some((rule) => rule.id === value.ruleId && rule.category === value.rating))
        errors.push(`ruleId: category does not match rubric ${value.ruleId}`);
    }
    for (const ref of record.observationRefs) {
      const observation = find(ref);
      if (!observation || observation.kind !== 'OBSERVATION') {
        errors.push(`observationRefs: unresolved ${ref.id}`);
        continue;
      }
      if (!sameSubject(observation.subject, record.subject))
        errors.push(`observationRefs: subject or deployment mismatch ${ref.id}`);
      if (observation.result.status !== 'VALID')
        errors.push(`observationRefs: ineligible ${observation.result.status} ${ref.id}`);
      errors.push(...methodologyContextErrors(observation, records, record.asOf));
      for (const id of observation.evidenceIds)
        if (!evidenceIds.has(id))
          errors.push(`observationRefs: evidence ${id} missing from assessment`);
    }
    if (
      Date.parse(at) > Date.parse(record.validUntil) ||
      Date.parse(at) >= Date.parse(record.reviewAt)
    )
      errors.push('lifecycle: re-evaluation due; assessment is not current');
    if (record.lifecycle.status !== 'APPROVED')
      errors.push('lifecycle: assessment is not approved for decision use');
    else if (Date.parse(record.lifecycle.reviewedAt) > Date.parse(at))
      errors.push('lifecycle: approval is after evaluation time');
    for (const ref of record.treatmentState.includedTreatments) {
      const treatment = find(ref);
      if (!treatment || treatment.kind !== 'TREATMENT_EVALUATION')
        errors.push(`includedTreatments: unresolved ${ref.id}`);
      else if (
        record.treatmentState.basis === 'CURRENT' &&
        treatment.effectiveness.status !== 'VERIFIED_EFFECTIVE'
      )
        errors.push(`includedTreatments: unverified current effect ${ref.id}`);
      else if (treatment.applicability.status !== 'APPLICABLE')
        errors.push(`includedTreatments: treatment not applicable ${ref.id}`);
      else if (
        treatment.effectiveness.status === 'VERIFIED_EFFECTIVE' &&
        Date.parse(treatment.effectiveness.verifiedAt) > Date.parse(record.asOf)
      )
        errors.push(`includedTreatments: verification after assessment cutoff ${ref.id}`);
      if (treatment && treatment.kind === 'TREATMENT_EVALUATION') {
        const target = treatment.assessment;
        const baseline = record.treatmentState.comparisonAssessment;
        if (!sameRevision(target, record) && (!baseline || !sameRevision(target, baseline)))
          errors.push(`includedTreatments: assessment context mismatch ${ref.id}`);
        if (treatment.effectiveness.status === 'INEFFECTIVE')
          errors.push(
            `includedTreatments: ineffective treatment cannot receive effect credit ${ref.id}`,
          );
        if (
          treatment.effectiveness.status !== 'VERIFIED_EFFECTIVE' &&
          record.treatmentState.basis !== 'CURRENT' &&
          (!record.treatmentState.assumptions.length ||
            !record.evidence.some((entry) => entry.kind === 'ASSUMPTION'))
        )
          errors.push(
            `includedTreatments: assumed effect requires explicit treatment assumptions and assumption evidence ${ref.id}`,
          );
      }
    }
    const ref = record.treatmentState.comparisonAssessment;
    if (ref) {
      const baseline = find(ref);
      if (!baseline || baseline.kind !== 'ASSESSMENT')
        errors.push('comparisonAssessment: unresolved baseline');
      else if (
        !sameSubject(baseline.subject, record.subject) ||
        baseline.risk.id !== record.risk.id ||
        baseline.risk.revision !== record.risk.revision ||
        baseline.methodology.revision !== record.methodology.revision ||
        baseline.horizon.start !== record.horizon.start ||
        baseline.horizon.end !== record.horizon.end ||
        baseline.exposure.basis !== record.exposure.basis ||
        baseline.exposure.affectedParty !== record.exposure.affectedParty ||
        baseline.decisionPurpose !== record.decisionPurpose ||
        !sameRubric(baseline.likelihood, record.likelihood) ||
        JSON.stringify(
          baseline.consequences.map((entry) => ({
            objective: entry.objective,
            rubric: entry.judgement.status === 'ASSESSED' ? entry.judgement.rubric : null,
          })),
        ) !==
          JSON.stringify(
            record.consequences.map((entry) => ({
              objective: entry.objective,
              rubric: entry.judgement.status === 'ASSESSED' ? entry.judgement.rubric : null,
            })),
          )
      )
        errors.push('comparisonAssessment: incompatible baseline; rebase the comparison');
      if (baseline && baseline.kind === 'ASSESSMENT') {
        errors.push(
          ...methodologySemanticErrors(baseline).map((error) => `comparisonAssessment: ${error}`),
        );
        if (Date.parse(baseline.asOf) > Date.parse(record.asOf))
          errors.push('comparisonAssessment: baseline is later than assessment cutoff');
        if (
          baseline.lifecycle.status === 'DRAFT' ||
          baseline.lifecycle.status === 'IN_REVIEW' ||
          baseline.lifecycle.status === 'CHANGES_REQUIRED'
        )
          errors.push('comparisonAssessment: baseline is not approved');
        else if ('reviewedAt' in baseline.lifecycle && Date.parse(baseline.lifecycle.reviewedAt) > Date.parse(at))
          errors.push('comparisonAssessment: baseline approval is after evaluation time');
      }
    }
  }
  if (record.kind === 'OBSERVATION' || record.kind === 'THRESHOLD_POLICY') {
    const specification = find(record.indicatorSpecification);
    if (!specification || specification.kind !== 'INDICATOR_SPECIFICATION')
      return [...errors, 'indicatorSpecification: unresolved revision'];
    const spec = specification.specification;
    if (record.kind === 'THRESHOLD_POLICY') {
      if (record.review.status !== 'APPROVED')
        errors.push('review: threshold policy is not approved');
      else if (Date.parse(record.review.reviewedAt) > Date.parse(at))
        errors.push('review: threshold approval is after evaluation time');
    }
    if (record.kind === 'OBSERVATION' && record.result.status === 'VALID') {
      if (Date.parse(record.window.end) > Date.parse(record.observedAt))
        errors.push('window: cannot end after observation timestamp');
      if (
        Date.parse(record.observedAt) > Date.parse(at) ||
        Date.parse(at) - Date.parse(record.observedAt) > spec.freshnessSeconds * 1000
      )
        errors.push('result: observation is future-dated or stale');
      const value = record.result.value;
      if (spec.type !== value.type) errors.push('result: observation type mismatch');
      if (spec.type === 'NUMERIC' && value.type === 'NUMERIC') {
        if (
          value.metric !== spec.metric ||
          value.unit !== spec.unit ||
          value.calendar !== spec.calendar ||
          value.sampling !== spec.sampling
        )
          errors.push('result: metric, unit, calendar or sampling mismatch');
        if (
          value.value < spec.domain.minimum ||
          (spec.domain.maximum !== null && value.value > spec.domain.maximum)
        )
          errors.push('result: value outside domain');
        if (
          (Date.parse(record.window.end) - Date.parse(record.window.start)) / 1000 !==
          spec.windowSeconds
        )
          errors.push('window: observation window mismatch');
      }
    }
    if (
      record.kind === 'THRESHOLD_POLICY' &&
      (spec.type !== 'NUMERIC' ||
        spec.metric !== record.metric ||
        spec.unit !== record.unit ||
        spec.domain.minimum !== record.domain.minimum ||
        spec.domain.maximum !== record.domain.maximum)
    )
      errors.push('indicatorSpecification: threshold policy metric, unit or domain mismatch');
  }
  return errors;
}

