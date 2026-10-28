# Indicators and optional observations

Indicators remain shared catalogue definitions. A qualitative assessment may reason about a mechanism without constructing an indicator dataset or fetching a current observation. Add an observation only when it helps the question or supports an explicit measurement claim.

## Background versus current claim

A v2 observation identifies its subject, metric, unit, measurement mode and status, with optional value/time/freshness metadata and reusable source references. A stale/missing/invalid/conflicting observation can be retained as explicitly labelled background. It cannot establish an asserted current measurement or turn missing data into zero/LOW.

CURRENT_MEASUREMENT requires a VALID numeric observation, resolved observed-subject identity, value/unit, observation time, a freshness policy and source provenance. POINT measurements do not need an invented rolling window. WINDOWED measurements additionally require a positive-duration window ending by observation time, sampling and calendar. Choose units/scaling consistently; annualisation follows the declared sampling basis, not a universal 252-day factor.

## Dependencies

For direct measurements, identity/configuration must match what is being assessed. Other-object evidence requires an explicit binding with observed-subject reference, relationship role, mechanism, affected exposure and support note. Token issuer conditions can inform a protocol exposure without pretending to measure that protocol's free reserve liquidity. A binding cannot conceal a version mismatch on the same object. No automatic transitive propagation or score aggregation is supplied.

A described-object observation can support qualitative background when its object matches the described context. A current-measurement assertion needs resolved observed identity. Document durable source facts with source/version information and revisit triggers rather than inventing frequent numeric samples.

## Detailed interpretation when needed

For active numerical thresholds use explicit metric/unit/domain, non-overlapping intervals, boundaries, context and support. The previous v1 threshold-policy runtime has been retired; historical examples remain archived. No threshold table, 100% influence or indicator weighting is mandatory for a quick qualitative judgement. Repeated dashboards sharing one feed do not automatically double the evidence or likelihood.

## Catalogue link roles

Risk indicatorRoles distinguish DIRECT, PRECONDITION, CONSEQUENCE and CONTEXT at each selected link. These are optional to the assessment input, not compulsory observations or scoring weights. Indicator Related Risks prose is a derived reverse index. See [relationships](relationships.md).
