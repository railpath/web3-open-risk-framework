# Qualitative assessment: default and enrichment

Use `risk-methodology/v2`; the source contracts are core `methodology-v2-contracts.ts` and parity-generated portable schemas in `../schema/methodology-v2/`. Historical full-v1 assessments remain readable; they are not the default authoring form.

## Small default input

Supply subject label/kind and purpose, a context preset or assumptions, selected risk findings with short judgement/rationale/basis, a balance of protective factors/limits, and a conclusion with stopping reason and revisit triggers. The CLI assigns ID, revision, timestamp, focused-coverage label, described-identity status and finding IDs. Author identity is explicitly supplied. It does not generate grades, independent review, confidence, measurements or an exhaustive coverage claim.

An ordinary record can be COMPLETED without independent review. DRAFT is available for a coherent but unfinished record; genuine contradictions fail in either state. Review status is separate: UNREVIEWED, SELF_REVIEWED or INDEPENDENT. Do not treat absence of a reviewer as a global evidence failure.

A finding can be APPLICABLE, NOT_APPLICABLE or UNRESOLVED. NOT_APPLICABLE cannot carry a LOW grade. Unresolved actual applicability may support conditional reasoning under stated assumptions; it is not automatically an alarm. A textual judgement is enough. Separate likelihood/severity grades are optional and use the shared qualitative anchors.

## Context reuse

Built-in presets: P:NATIVE_TOKEN_UNLEVERED, P:PROTOCOL_SUPPLIER and P:COLLATERAL_BORROWER, revision 1. They contain role, leverage assumption, assumptions and exclusions only. An explicit override is required when an asserted actual position contradicts the preset. Unknown debt never becomes zero merely because an unlevered example was selected.

A general described object does not require a version placeholder. A ticker or unresolved label cannot support an exact live deployment claim. Actual configuration statements require the stated network/deployment or contract, version and snapshot with support. No universal 30-day horizon or recovery estimate is required; an empirical event-probability assertion needs its own event and positive-duration horizon.

## Enrich the same record

Keep the assessment ID, advance revision and preserve referenced catalogue IDs when adding detail. Supporting SOURCE and OBSERVATION records can be reused across findings/assessments; a finding points to them by ID/revision. No second risk catalogue is created. Historical and new profiles are explicitly dispatched; no silent v1 downgrade or conversion of inherited catalogue ratings occurs.

Enrichment includes explicit source citations, current observations, configuration assertions, empirical probabilities, verified effects, independently reviewed findings or live-position assertions. A stronger claim must meet its own requirements. Qualitative analyst reasoning does not require a specialist approved rubric or statistical calibration.

The programmatic core API provides parseQualitativeRecord (structure), validateQualitativeAssessment (shared policy, Either Right/Left) and createQualitativeAssessment (short input plus supplied/generated metadata, with validation before completion). CLI candidate creation validates before any exclusive write; use a new file for a later revision.

See [rubrics](rubrics.md), [evidence](evidence.md), [review](review.md) and the package INTEGRITY guide for commands and limits. Software checks declared structure/context; it does not authenticate evidence or certify scientific calibration.
