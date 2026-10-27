# Contextual assessment v1

Use [methodology](methodology.md) and the versioned `ASSESSMENT` contract in `../schema/methodology-v1/assessment.schema.json`. Old `assessment.schema.json` and `contextual-assessment.schema.json` remain legacy profiles. New methodology records must explicitly declare `profile: risk-methodology/v1`, kind, ID and revision. No probability/impact/persistence conversion is defined.

## Context and applicability

Identify protocol deployment, cryptocurrency network or token contract/version; describe the affected party, exposure basis, event, operating state, purpose and horizon. Set as-of, review and validity dates. NOT_APPLICABLE and UNDETERMINED require reasons and prohibit ratings. They do not mean LOW.

## Dimensions

Likelihood is occurrence of the defined event within the stated horizon and assumptions. Categories are UNLIKELY, POSSIBLE, LIKELY and CERTAIN. CERTAIN requires established occurrence under the stated conditions, not merely high concern. Mark an occurring event as OCCURRING rather than implying a prediction.

Severity is the seriousness of consequences conditional on the event. Assess each objective against its explicit baseline/exposure denominator using LOW, MEDIUM, HIGH or CRITICAL and a named approved [rubric](rubrics.md). It is not overall risk. Do not collapse unrelated objectives into an unexplained maximum/average.

Each dimension is ASSESSED with rating, rubric revision, rule ID, evidence IDs and rationale, or INSUFFICIENT_EVIDENCE/NOT_ASSESSED with a reason and no rating. Partial assessment is valid. A rubric that does not fit the exposure cannot justify a category.

Duration/recovery is descriptive: disruption, recovery conditions and reversibility. Event recurrence, consequence duration and investor exposure duration are distinct. Legacy persistence is not automatically translated.

## Evidence, treatments and review

Follow [evidence](evidence.md). Confidence concerns quality/coverage/agreement/model dependence and is not event probability. Assumption-only assessments cannot be presented as evidence-backed comparisons.

Declare CURRENT, PROPOSED or RESIDUAL treatment basis and included control revisions. Current credited effects require verification; proposed effects remain assumptions. A residual result references a different assessment revision as its baseline and explains comparability. It cannot cite itself as its own baseline or use a baseline with a later as-of cutoff. A draft/unreviewed baseline is not eligible; a previously approved archived baseline may still be used for historical comparison when its context aligns. Compare deployment identity, event revision, objective/rubric, exposure basis/affected party, purpose and horizon explicitly. Reassess with the same event/horizon/rubric rather than subtracting ordinal grades. See [measure](measure.md).

Lifecycle is DRAFT, IN_REVIEW, CHANGES_REQUIRED, APPROVED, STALE or SUPERSEDED. Approval needs a reviewer distinct from the assessor, review rationale and time. Re-evaluate when review/validity dates expire, deployment changes, incidents occur or assumptions fail. Historical revisions remain immutable and reproducible.

Structure/semantic parsing does not resolve external evidence or confirm a human review. Core contextual checks additionally resolve rubric/observation/treatment revisions and reject ineligible observations; see the host architecture guide.
