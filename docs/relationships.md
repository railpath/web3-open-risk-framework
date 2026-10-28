# Catalogue relationships and selection

## One authority

Risk indicators and measures arrays select the current definition relationships. Every selected indicator has exactly one indicatorRoles value and one explanatory bullet in the risk's Indicators section. Every selected measure has one explanatory bullet in Measures. The prose supplies the concrete condition, relevant mechanism and authority limits; a role never establishes evidence truth or causality.

| Indicator role | Meaning |
| --- | --- |
| DIRECT | Describes the explicitly named observable aspect of the selected risk definition. The risk’s indicator bullet identifies that aspect and any additional event conditions. It does not establish that every condition of the risk event holds, its cause, probability or severity. |
| PRECONDITION | Describes a weakness, permission or enabling condition that may permit the event. Presence does not establish occurrence. |
| CONSEQUENCE | Describes an outcome or downstream manifestation. It does not by itself diagnose the initiating cause or supply advance warning. |
| CONTEXT | Helps interpret exposure, scale, constraints or a scenario. It is not a direct event detector. |

DIRECT can describe a necessary aspect without establishing a complete event: authority availability is not its exercise, and gross issuance is not a violation of issuance rules. State that narrow aspect in the existing indicator bullet; no new observation field or live log is required. Use PRECONDITION for an enabling relationship, CONSEQUENCE for a downstream manifestation and CONTEXT for related interpretive information. A role is not an evidence-strength or completeness grade.

The role is specific to the risk link. The same observation may be DIRECT for one risk and CONTEXT for another. Use only links that materially help. No indicator minimum, numeric dataset, causal score or role weighting is imposed. If a direct qualitative account is better than a proxy, leave the indicator list/map empty and explain why.

Measure relatedRisks YAML and Related Risks prose, and indicator Related Risks prose, are derived reverse indexes of those selected risk declarations. They are not separate curated applicability lists. Run npm run sync:relationships --prefix packages/risk-catalogue/scripts after editing forward links. Validation never synchronizes implicitly. Empty reverse indexes mean not currently selected, not invalid or unusable; discuss any future use by reviewing the forward relationship first.

A reverse index adds no treatment effect. Suggestions must respect the linked measure's actual scope, acting authority, prerequisites and trade-offs. Distinguish PREVENT, DETECT, RESPOND, REDUCE_EXPOSURE, TRANSFER and RECOVER; learning and scenario analysis can support assessment without implementing any of those economic effects. Finding no feasible control, or deliberately accepting residual risk, is a legitimate outcome.

## Select mechanisms without counting labels

For a concrete question select a primary mechanism and explain any useful alternate lens. Several labels may describe stages or aspects of the same incident; do not add probabilities, duplicate loss or multiply protection. Unselected related risk prose is a discovery aid, not automatic applicability or propagation.

- Market price versus volatility: adverse repricing versus variability relevant to the objective. The same price loss is not a second volatility loss.
- Price decoupling versus correlation: an intended parity, conversion/convergence or comparable-price reference versus an expected statistical/hedge relationship. A broken statistical relationship belongs to Correlation, even if informally called decoupling. Peg monitoring is only for the stablecoin-peg variant.
- Chain split/history control: the legacy combined entry is an umbrella. Choose adversarial history/resource control or incompatible rule/client adoption. Hash distribution does not diagnose a software split. For a governance-disagreement fork, use the voting-fork lens when that is the initiating question.
- Contract bugs, contract security, contract exploit: intended-logic defect, open harmful path and deliberate use of a weakness are distinct stages/lenses. Name the selected component and stage. An unresolved weakness and its exploitation need not create separate losses.
- Governance weight versus effective control: voting-power distribution and actual decision/veto/executor reliance differ. If one coalition explains both, choose one primary lens and describe the other rather than scoring it again.
- Administrative abuse, unilateral action, protocol intervention and lack of intervention: harmful use, exceptional authority use, overall capability trade-off and an unattainable/missed useful response differ. Legitimate intervention is not abuse; opposite authority states need not be modelled together.
- Provider dependency, provider failure, blocked provider access and blocked service access: reliance, external technical failure, selective denial and downstream application effect can describe one chain. Select the question's boundary; do not invent several independent incidents.
- Market liquidity, contractual lock and delayed settlement: executable exchange terms, unavailable release/control and a missed relevant completion milestone differ. A tradable receipt can have market liquidity while underlying redemption is unavailable.

## Review and validation limits

Check schema/reference validity, complete role coverage, exact forward prose declarations, and reverse-index equality. A declaration cannot prove that the selected indicator is informative or that a measure can work. Review each explanation against both endpoint definitions and actual selected variant/actor. Remove a weak link rather than adding disclaimers indefinitely. Qualitative self-review is not independent approval, current state verification or empirical calibration.
