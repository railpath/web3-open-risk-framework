# Qualitative-first risk methodology

Default profile: `risk-methodology/v2`. A quick qualitative assessment is a legitimate completed result when its purpose, assumptions, judgement/basis, protective factors/limits and conclusion are clear. It can be enriched later under the same assessment ID with a new revision. There is one catalogue of reusable risks, indicators and measures.

## Five practical questions

1. What object/question and objective are being assessed?
2. Which baseline usage assumptions apply, and what differs here?
3. Which few risks materially affect the conclusion, and why?
4. Which protective factors or feasible responses matter, and what remains uncertain?
5. Is the conclusion ACCEPT, WATCH, LIMIT, AVOID or DEFER, and what would change it?

The authoring input has six short JSON blocks: subject and purpose form the first question, then context, findings, balance and conclusion. Metadata is generated/reused. No universal 28-field evidence dossier, live-data query, implementation revision, specialist rubric, second reviewer or arbitrary future horizon is required. Exact unresolved identity is visible rather than filled with a false version.

## One catalogue and progressive depth

Catalogue entries define reusable mechanisms. Assessments reference their stable IDs; context presets contain assumptions, not copies of risks or ratings. New observations, sources, calculations, treatment claims or review metadata belong to optional enrichment of the same assessment. Enrich only the finding that needs it.

The three built-in context presets are native-token holding without leverage, protocol supplier without own borrowing in the example, and collateral borrowing. They describe assumptions, not facts about a real user's account. Unknown actual debt remains unknown. Native-token assumptions do not automatically include bridged representations.

## Judgement and stopping rule

Qualitative analyst judgement, labelled assumptions and concise reasoning are supported. Shared [anchors](rubrics.md) help interpretation without a separate approved rubric for every case. Likelihood, consequence severity, support/uncertainty and final decision remain distinct. There is no default aggregate score, multiplication of ordinal labels or default indicator weighting.

A material unknown merits targeted attention if it could change the conclusion. Missing optional detail, HIGH severity or low support alone does not demand endless research. Explicitly accepting residual risk is valid. Stop when further detail is unlikely to change the conclusion for the stated purpose; record revisit triggers. Do not invent protective factors if none have been identified.

## Claim-sensitive validation

Ordinary qualitative work needs no independent reviewer. Additional checks apply when specific claims are made: current measurement, exact configuration, empirical probability, verified treatment effect, independent review or live-position applicability. Their requirements apply only to those findings. Removing an unsupported stronger assertion leaves an otherwise coherent qualitative judgement usable.

Validators report structure, context, basis, completion/review state and claim checks separately. Contradictions remain errors even in drafts. Optional missing depth does not automatically become LOW, HIGH, red or a global failure. See [assessment](assessment.md), [indicators](indicator.md), [measures](measure.md), [evidence](evidence.md) and [review](review.md).

## Educational scenarios and Treno

Scenarios are deliberately authored for a concrete learning situation. Declare initial values, selected effects, assumptions, units and sequence. Check the selected arithmetic; no occurrence probability, complete risk grade or universal event-exclusion engine is required. A hypothetical borrower calculation and a live account assertion have different evidence requirements.

A fictional holding worth 100 after a 50% price shock is worth 50; temporary access fraction 0 means accessible value 0, not another permanent price loss of 50. A hypothetical collateral 10000/debt 6000/threshold .80 example has health factor 1.3333; a -30% collateral repricing gives .9333 with debt fixed. These are assumptions, not current protocol settings or execution outcomes.

## Compatibility and scope

`risk-methodology/v2` is the only active contract for authoring and validation. Retired v1 and mixed-profile inputs are rejected; historical reports/code remain archived in Git. Old definition-level MEDIUM ratings are not converted to new assessments. Definition-level qualitative editorial readiness is recorded separately from actual-subject rating/implementation review. Source rating/review labels remain UNREVIEWED for those stronger claims. This methodology makes no standards/compliance certification or empirically calibrated real-object rating claim.

## Internal consistency

Use [relevance surfaces](scopes.md), [evidence forms](types.md) and [relationship selection](relationships.md). Legacy type does not prescribe assessment depth. The risk entry authors selected links; reverse lists are derived. Context, preconditions and consequences do not become event diagnoses or independent losses by being linked.
