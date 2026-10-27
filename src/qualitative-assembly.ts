import type { QualitativeAssessment, QualitativeBrief } from './methodology-v2-types';

export type QualitativeMetadata = { id: string; revision: string; author: string; asOf: string };

export function assembleQualitativeAssessment(
  brief: QualitativeBrief,
  metadata: QualitativeMetadata
): QualitativeAssessment {
  return {
    ...brief,
    ...metadata,
    profile: 'risk-methodology/v2',
    kind: 'ASSESSMENT',
    subject: { ...brief.subject, identityStatus: brief.subject.identityStatus ?? 'DESCRIBED' },
    findings: brief.findings.map((finding, index) => ({
      ...finding,
      id: finding.id ?? `F:${index + 1}`,
    })),
    coverage: 'FOCUSED_SELECTED_RISKS',
    completion: 'COMPLETED',
  };
}
