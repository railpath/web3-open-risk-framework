# Risk methodology v1

Profile identifier: `risk-methodology/v1`. Status: implemented technical contracts; independent methodological acceptance pending. This is a proposed operational methodology, not a standards-compliance certification or empirical calibration.

## Purpose and authority

Support independent assessment of protocols, cryptocurrencies and tokens. UI actions and portfolio education are optional consumers. A reusable event definition is not a contextual assessment. Technical schema validity is not evidence of analytical correctness.

This page and [assessment](assessment.md), [indicator](indicator.md), [measure](measure.md), [rubrics](rubrics.md), [evidence](evidence.md) and [review](review.md) are the normative v1 guidance. Portable contracts live in `../schema/methodology-v1/`. Historical root assessment schemas are legacy read profiles. Existing catalogue records remain unreviewed; adopting this methodology does not validate or change them.

## Objects and workflow

1. Identify the subject, deployment/network/contract as applicable, operating version, affected party, objective, exposure basis, as-of time and bounded horizon.
2. Establish applicability: APPLICABLE, NOT_APPLICABLE or UNDETERMINED, with rationale.
3. Gather reproducible observations; distinguish supported claims from assumptions and document conflicts/coverage.
4. Apply a named approved rubric separately to event likelihood and conditional consequences. Missing evidence remains an explicit unknown dimension.
5. Evaluate current/proposed controls, authority to act, feasibility and residual exposure.
6. Record assessor, independent reviewer, review dates, version references, limitations and re-evaluation triggers.

Keep event definitions, methodology/rubric versions, indicator definitions, observations, contextual assessments, treatment evaluations and educational scenarios separate. Reference a stable ID and immutable revision/content hash for definitions and rules used. Tickers are display labels, not unique asset identities.

## Comparison and aggregation

The default output is a dimension profile plus evidence, uncertainty and treatment state. No default composite score, ordinal multiplication, automatic ranking or indicator weighting exists. Compare only aligned event/objective, subject/exposure basis, horizon, treatment basis and rubric versions. A later aggregation policy requires a separately approved model, dependency handling and sensitivity tests. Shared indicators are not independent evidence by default.

## Educational scenarios

Scenarios are deliberately authored for the concrete situation. The author chooses plausible shocks and declares initial exposures, target mapping, assumptions, ordering and effect basis. No general event-exclusion model, automatic event-combination search or simulation engine is required by this methodology.

Check local arithmetic against the author's chosen interpretation. A fictional holding worth 100 with a 50% price fall is worth 50; temporary access fraction 0 means accessible value 0, not an additional permanent loss of 50. Recovery has its own basis and sequence. Educational magnitudes are assumptions, not estimated probabilities or conversions of catalogue ratings.

## Release boundary

Fictional reference cases, valid/invalid contract tests and a second human's independent rubric application are required before methodological acceptance. See [review](review.md). Passing software tests does not invent human sign-off. Only after that gate should individual risks, indicators, measures and links be reviewed.

References to ISO, COSO and Solvency II in earlier guidance were inspiration, not a verified mapping. No conformance claim or capital model is provided.


The registry validator distinguishes structural candidate validity, pending review and contextual-check success. See the host INTEGRITY guide for `validate:methodology` and `--decision-use`. The same context rules run in standalone tooling and core; no validator output independently authenticates source truth or actual human sign-off.
