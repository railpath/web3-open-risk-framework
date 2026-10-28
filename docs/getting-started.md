# Getting started with qualitative risk assessment

Start with a question, explicit assumptions and the few mechanisms that can change the conclusion. A completed qualitative judgement does not require a score, live feed, numerical threshold, independent reviewer or complete dataset. Use [methodology](methodology.md), [assessment](assessment.md) and [relationship selection](relationships.md).

## Two different artifacts

A reusable definition describes a possible mechanism. An assessment references that definition for a stated subject, purpose and assumptions. A definition is not a current protocol/token rating, and a valid example is not verified protection or evidence of a real incident. The framework demo directory contains illustrative fixtures with declared limitations; it is not a production-readiness certificate.

## Read an existing reusable definition

The following is the existing canonical bridge definition, reproduced to show fenced YAML, current taxonomy, per-link indicator roles and explanatory sections. Its unchanged historical grades are explicitly UNREVIEWED compatibility metadata. They are not suggested grades for a new definition or defaults for an assessment. Do not create a duplicate file with this ID.

````markdown
# Bridge Exploit Risk

```yaml
id: R:BRIDGE_EXPLOITS
title: Bridge Exploit Risk
category: DEPENDENCY
type: HYBRID
scopes:
  - NETWORK
  - CUSTODY
  - APPLICATION
owners:
  - TEAM
  - OPERATOR
  - INVESTOR
  - PROVIDER
objectives:
  - type: VALUE
    direction: DECREASE
    goal: INCREASE
  - type: TRUST
    direction: DECREASE
    goal: INCREASE
indicators:
  - I:SIDECHAIN_INTEROPERABILITY
  - I:EXPLOIT
  - I:SECURITY_GAP
indicatorRoles:
  I:SIDECHAIN_INTEROPERABILITY: CONTEXT
  I:EXPLOIT: DIRECT
  I:SECURITY_GAP: PRECONDITION
measures:
  - M:BRIDGE_SECURITY
severity: MEDIUM
probability: MEDIUM
impact: MEDIUM
ratingReviewStatus: UNREVIEWED
ratingReviewNote: >-
  Definition and relationships editorially corrected for qualitative use on 2026-10-28. Required
  legacy rating fields are retained for compatibility only; they are not validated defaults,
  probabilities or a current subject-specific assessment.
```

## Description

An attacker causes a cross-chain bridge to accept an unauthorized message, release/issue assets incorrectly or violate the intended accounting/control rule, harming users with locked assets, representations or dependent operations. The exploited verifier, authority or state transition must be identified or explicitly assumed in a model. Use of a bridge is exposure, not evidence of an exploit.

## Context

Bridges differ: lock/mint, burn/mint, liquidity routing and arbitrary message passing need not share the same escrow or validator model. A valid source transaction alone does not prove authorized destination execution. Key compromise, invalid proof acceptance, replay or state/accounting defects are distinct possible paths; not every bridge suffers all of them. No unsupported historical loss totals or comparative age/security ranking is retained.

## Scope Justification

NETWORK: cross-domain messaging/verification infrastructure is the relevant network surface, not automatic compromise of both chains' consensus. CUSTODY: locked assets or an authorized release path may be exposed where that design holds assets. APPLICATION: a consuming application may accept an invalid message or representation. Select only the surfaces present in the actual scenario.

## Rationale for Action

Ask what authorizes movement and what the user actually holds. A short explanation or explicit unknown supports ordinary qualitative judgement; no mandatory full bridge audit is imposed. A model can assume a specific compromise and conditional loss without claiming an event probability. Limit, avoid, monitor or accept exposure as feasible; stop when detail would not change the choice and revisit after route, version, verifier or authority changes.

## Indicators

- I:SIDECHAIN_INTEROPERABILITY: selected cross-domain path and completion assumptions; high uptime does not prove authentication safety.
- I:EXPLOIT: scoped reported/suspected/confirmed incident distinction, not a calibrated vulnerability score.
- I:SECURITY_GAP: relevant unresolved finding, not proof that an exploit will occur or that no unknown weaknesses remain.

## Measures

- M:BRIDGE_SECURITY: controls or exposure choices matched to the actual verifier/accounting path and actor authority. Multisignatures, delays, audits and insurance do not universally prevent loss.

## Related Risks

- R:L2_BRIDGE_VULNERABILITIES: L1/L2-specific instance where applicable; not an additional independent probability.
- R:BRIDGE_VALIDATOR_ATTACKS: external verifier compromise only for designs relying on it.
- R:CROSS_CHAIN_REENTRANCY: a possible asynchronous state/accounting path, not universal synchronous reentrancy.
- R:PRICE_DECOUPLING: impaired backing/access can affect a representation's price under the actual claim/market mechanism.
````

The schemas describe required metadata: [risk schema](../schema/risk.schema.json), [indicator schema](../schema/indicator.schema.json) and [measure schema](../schema/measure.schema.json). Production relationship checks additionally require explained selected links, exact indicator-role coverage and derived reverse indexes. Empty selections with a reason are valid. A link describes applicability, not calibrated efficacy.

This starter path reuses an existing mechanism and creates a qualitative assessment. New catalogue identities follow the [catalogue authoring contract](../../AGENT.md), including explicit compatibility-field handling; do not copy the displayed historical grades as defaults for a new entry. The ordinary assessment below needs no grades.

## Write a short qualitative assessment

Save this six-block brief as brief.json. Its IDs already exist in the canonical catalogue. These are deliberate teaching assumptions; no exact current deployment, account or occurrence probability is claimed.

```json
{
  "subject": {
    "kind": "PROTOCOL",
    "label": "Illustrative bridge-use review"
  },
  "purpose": {
    "question": "Which bridge dependency matters before relying on a cross-domain claim?",
    "objective": "Understand verification and asset-release reliance without a current rating"
  },
  "context": {
    "assumptions": [
      "A deliberately described bridge use, not a verified live position.",
      "No own borrowing, automatic recovery or universal bridge design is assumed."
    ]
  },
  "findings": [
    {
      "risk": {
        "id": "R:BRIDGE_EXPLOITS"
      },
      "applicability": "APPLICABLE",
      "judgement": "A bridge verification or accounting failure could impair the selected claim; no present exploit is alleged.",
      "rationale": "The review concerns a possible mechanism under explicit assumptions, not an incident forecast.",
      "basis": [
        {
          "kind": "ANALYST_JUDGEMENT",
          "note": "Illustrative qualitative reasoning; no current deployment or implemented protection verified."
        }
      ],
      "suggestedMeasures": [
        {
          "measureId": "M:BRIDGE_SECURITY",
          "rationale": "Match any proposed response to the actual verification/accounting boundary.",
          "feasibility": "A holder can review, accept or limit reliance; deployment changes require the operator’s actual authority."
        }
      ]
    }
  ],
  "balance": {
    "protectiveFactors": [
      "The assumed use introduces no own borrowing."
    ],
    "limitations": [
      "The current deployment, verifier state and feasible exit have not been established."
    ]
  },
  "conclusion": {
    "decision": "WATCH",
    "rationale": "The mechanism and relevant authority are understood for this limited teaching purpose.",
    "stoppingReason": "Further measurements would not change this explanatory conclusion.",
    "revisitTriggers": [
      "A concrete live position, changed verification authority or executable response is being assessed."
    ]
  }
}
```

Keep likelihood, consequence, uncertainty and decision separate. DIRECT refers to the named observable aspect, not proof that the entire risk event has occurred. A possible bridge exposure does not imply an attack or require exhaustive investigation. If an unresolved premise changes the purpose, state it or defer that stronger conclusion.

## Validate without changing definitions

From the Treno monorepo root:

```bash
npm run validate:all --prefix packages/risk-catalogue/scripts
```

That command builds and runs production schema, reference, relationship, quality and methodology checks. Validation does not repair source files. Framework demo validation is separate; from the standalone framework root use npm run validate:demo:all. Its fixtures do not replace the production catalogue checks.

To create the illustrative assessment, build the authoring CLI from the monorepo root and inspect its dry-run output first:

```bash
npm run build --prefix packages/risk-catalogue/web3-open-risk-framework/scripts
node packages/risk-catalogue/web3-open-risk-framework/scripts/dist/risk-cli.js methodology create --input brief.json --author "Example author" --dry-run
```

After reviewing the output, replace --dry-run with --output new-assessment.json to create a new file. Existing files are never overwritten. The authoring command assigns assessment metadata and validates the v2 candidate; it does not generate grades, current measurements or independent review. Supply your actual author identity for real work.

When a forward definition relationship changes, explicitly synchronize its derived indexes before validating:

```bash
npm run sync:relationships --prefix packages/risk-catalogue/scripts
npm run validate:all --prefix packages/risk-catalogue/scripts
```

The synchronization command writes only derived reverse indexes. It does not select new forward links, measure live values or verify semantic truth.

## Add depth only when useful

Use a short qualitative account of a relevant observation or response. Add a numerical metric only for a useful numerical claim, with its units, scope and support. A bridge balance alone is not an attack likelihood or a universal TVL risk band. Current measurements, empirical probabilities and verified treatments have additional requirements only when asserted. Do not copy inactive historical threshold examples into active rules.

See [indicators](indicator.md), [measures](measure.md), [evidence](evidence.md), [review](review.md) and [risk evidence forms](types.md). Stop when more detail would not change the stated conclusion; record what would cause a revisit.
