# Indicator specification and interpretation v1

An indicator is an observation procedure, not a risk rating. Use [methodology](methodology.md). Existing catalogue metadata remains a legacy definition; v1 specifications reference its ID and immutable revision without rewriting the entry.

## Numeric specification

Declare metric, domain, unit, scaling, algorithm, source-selection policy, window, sampling, timezone, observation calendar, aggregation, direction, freshness, quality checks, missing-data and outlier rules. A daily series sampled on every calendar day must declare that calendar; annualization follows the declared sampling basis. Do not apply a universal 252-day factor.

Numeric observations carry the complete subject identity (network, deployment or contract, and operating version as applicable), specification revision, observation time, window, metric/unit/calendar/sampling and evidence IDs. A stable subject ID alone does not authorize reuse after a deployment change. VALID observations alone can be classified. MISSING, STALE, INVALID and CONFLICTING retain reasons and produce unknown, never a default zero or LOW.

## Qualitative specification

Use explicit questions, required evidence, coding rules, limitations and freshness. A numeric formula is not required. Preserve the coding rationale with the observed code.

## Threshold policy

Keep interpretation separate from measurement. A policy declares its metric/specification revision, context, calibration evidence, unit, domain, explicit bounds/inclusivity and review lifecycle. Only an APPROVED policy with approval recorded by the evaluation time may be used for decision-use classification; drafts remain valid candidates. Exhaustive policies cover their domain once without gaps/overlap; partial policies explicitly return UNKNOWN in gaps. Infinity is an open bound. Missing/stale values are ineligible even if a number is present elsewhere.

Synthetic example only: [0,10), [10,20), [20,infinity) assigns exactly 10 to the second interval. These numbers are tests, not recommended risk thresholds.

## Relationship to risk

Use INDICATOR_RELATIONSHIP with role PRECONDITION, EARLY_WARNING, CONTEMPORANEOUS or CONSEQUENCE; dimension, direction, conditions, mechanism, evidence, limitations, lag and dependency group. Observing a consequence does not prove predictive ability. Source quality and causal relevance must be reviewed separately.

No indicator has 100% influence by default. Multiple correlated signals must not automatically compound an assessment. A later quantitative model requires its own approved aggregation/calibration policy.
