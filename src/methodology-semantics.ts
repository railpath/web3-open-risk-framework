type Revision = { id: string; revision: string };
type Lifecycle = { status: 'DRAFT' | 'IN_REVIEW' | 'CHANGES_REQUIRED'; reason: string } | { status: 'APPROVED' | 'STALE' | 'SUPERSEDED'; reviewedBy: string; reviewedAt: string; reviewRationale: string };
type Judgement = { status: 'ASSESSED'; evidenceIds: string[] } | { status: 'INSUFFICIENT_EVIDENCE' | 'NOT_ASSESSED' };
type Domain = { minimum: number; maximum: number | null };
type Evidence = { id: string; kind: 'SOURCE'; observedAt: string; retrievedAt: string } | { id: string; kind: 'ASSUMPTION' };
export type SemanticRecord =
  | { kind: 'ASSESSMENT'; id: string; revision: string; horizon: { start: string; end: string }; asOf: string; validUntil: string; reviewAt: string; lifecycle: Lifecycle; assessor: string; evidence: Evidence[]; evidenceBasis: string; likelihood: Judgement; consequences: { judgement: Judgement }[]; applicability: { status: string }; treatmentState: { basis: string; comparisonAssessment?: Revision } }
  | { kind: 'OBSERVATION'; window: { start: string; end: string } }
  | { kind: 'RUBRIC'; dimension: string; rules: { id: string; category: string }[]; status: string; review: Lifecycle }
  | { kind: 'INDICATOR_SPECIFICATION'; specification: { type: 'NUMERIC'; domain: Domain } | { type: 'QUALITATIVE' } }
  | { kind: 'THRESHOLD_POLICY'; domain: Domain; exhaustive: boolean; bands: { label: string; lower: number; upper: number | null; lowerInclusive: boolean; upperInclusive: boolean }[] }
  | { kind: 'INDICATOR_RELATIONSHIP' | 'TREATMENT_EVALUATION' | 'EDITORIAL_REVIEW' };

export function methodologySemanticErrors(record: SemanticRecord): string[] {
  const errors: string[] = [];
  const chronological = (start: string, end: string, field: string): void => {
    if (Date.parse(start) > Date.parse(end)) errors.push(`${field}: start must not follow end`);
  };
  if (record.kind === 'ASSESSMENT') {
    chronological(record.horizon.start, record.horizon.end, 'horizon');
    chronological(record.asOf, record.validUntil, 'validUntil');
    chronological(record.asOf, record.reviewAt, 'reviewAt');
    chronological(record.reviewAt, record.validUntil, 'reviewAt');
    if (record.lifecycle.status === 'APPROVED' && record.lifecycle.reviewedBy === record.assessor)
      errors.push('lifecycle.reviewedBy: independent reviewer required');
    const ids = new Set(record.evidence.map((entry) => entry.id));
    if (ids.size !== record.evidence.length) errors.push('evidence: duplicate IDs');
    const hasSource = record.evidence.some((entry) => entry.kind === 'SOURCE');
    const hasAssumption = record.evidence.some((entry) => entry.kind === 'ASSUMPTION');
    const expected = hasSource ? hasAssumption ? 'MIXED' : 'SOURCE_SUPPORTED' : hasAssumption ? 'ASSUMPTION_BASED' : 'INSUFFICIENT';
    if (record.evidenceBasis !== expected) errors.push('evidenceBasis: inconsistent with evidence');
    for (const [index, entry] of record.evidence.entries()) {
      if (entry.kind === 'SOURCE') {
        chronological(entry.observedAt, entry.retrievedAt, `evidence.${index}`);
        chronological(entry.retrievedAt, record.asOf, `evidence.${index}.retrievedAt`);
      }
    }
    const dimensions = [record.likelihood, ...record.consequences.map((entry) => entry.judgement)];
    for (const dimension of dimensions) {
      if (dimension.status !== 'ASSESSED') continue;
      if (record.applicability.status !== 'APPLICABLE') errors.push('applicability: non-applicable or undetermined assessments cannot carry ratings');
      for (const id of dimension.evidenceIds) if (!ids.has(id)) errors.push(`evidenceIds: unresolved ${id}`);
    }
    if (record.treatmentState.basis === 'RESIDUAL' && !record.treatmentState.comparisonAssessment)
      errors.push('treatmentState.comparisonAssessment: residual state requires a baseline reference');
    const baseline = record.treatmentState.comparisonAssessment;
    if (baseline && baseline.id === record.id && baseline.revision === record.revision)
      errors.push('treatmentState.comparisonAssessment: an assessment cannot be its own baseline');
  }
  if (record.kind === 'OBSERVATION') chronological(record.window.start, record.window.end, 'window');
  if (record.kind === 'RUBRIC') {
    const allowed = record.dimension === 'LIKELIHOOD' ? ['UNLIKELY', 'POSSIBLE', 'LIKELY', 'CERTAIN'] : ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    if (record.rules.some((rule) => !allowed.includes(rule.category))) errors.push('rules: invalid category for dimension');
    if (new Set(record.rules.map((rule) => rule.id)).size !== record.rules.length) errors.push('rules: duplicate rule IDs');
    if (record.status === 'APPROVED' && record.review.status !== 'APPROVED') errors.push('review: approved rubric requires approved review');
  }
  if (record.kind === 'INDICATOR_SPECIFICATION' && record.specification.type === 'NUMERIC') {
    const domain = record.specification.domain;
    if (domain.maximum !== null && domain.maximum <= domain.minimum) errors.push('domain: maximum must exceed minimum');
  }
  if (record.kind === 'THRESHOLD_POLICY') {
    const { bands, domain } = record;
    if (domain.maximum !== null && domain.maximum <= domain.minimum) errors.push('domain: maximum must exceed minimum');
    for (const [index, band] of bands.entries()) {
      if (band.lower < domain.minimum || domain.maximum !== null && (band.upper === null || band.upper > domain.maximum)) errors.push(`bands.${index}: outside domain`);
      if (band.upper !== null && band.upper <= band.lower) errors.push(`bands.${index}: empty or reversed interval`);
      if (band.upper === null && band.upperInclusive) errors.push(`bands.${index}: infinity cannot be inclusive`);
      const previous = bands[index - 1];
      if (!previous) continue;
      if (previous.upper === null || previous.upper > band.lower || previous.upper === band.lower && previous.upperInclusive && band.lowerInclusive) errors.push(`bands.${index}: overlap or unsorted intervals`);
      if (record.exhaustive && (previous.upper !== band.lower || previous.upperInclusive === band.lowerInclusive)) errors.push(`bands.${index}: incomplete boundary coverage`);
    }
    const first = bands[0]!;
    const last = bands[bands.length - 1]!;
    if (record.exhaustive && (first.lower !== domain.minimum || !first.lowerInclusive || last.upper !== domain.maximum || domain.maximum !== null && !last.upperInclusive)) errors.push('bands: exhaustive policy must cover the domain endpoints');
    if (new Set(bands.map((band) => band.label)).size !== bands.length) errors.push('bands: duplicate labels');
  }
  return errors;
}

