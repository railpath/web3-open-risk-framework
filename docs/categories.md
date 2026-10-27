# Risk taxonomy v1

Categories aid discovery. They do not represent independent loss buckets, causal proof or score weights. A risk has one primary category and may carry justified secondary categories. IDs remain stable across classification changes. This phase does not reclassify existing records.

| Category | Boundary |
|---|---|
| FINANCIAL | Market/economic mechanisms such as repricing, liquidity stress or yield erosion |
| DEPENDENCY | Failure or influence transmitted through external service/infrastructure reliance |
| TECHNICAL | Base-layer, consensus or network infrastructure mechanisms |
| APPLICATION | User-facing wallet, frontend, interface or interaction mechanisms |
| ORGANIZATIONAL | Team, governance, authority or operating-process mechanisms |
| CONTRACT | Smart-contract logic, execution or upgrade-control mechanisms |
| HUMAN_ERROR | Human execution/handling failures within the stated task and environment |
| COMPLIANCE | Legal/regulatory applicability or enforcement mechanisms; substantive claims need separate verification |

Classify the initiating mechanism at the defined event boundary, not every downstream consequence. Record secondary causal layers explicitly. If several mechanisms are conflated, clarify the event boundary before deciding category. For example, a hypothetical frontend misrepresentation that causes a bad trade is APPLICATION primarily, not FINANCIAL solely because money is lost. A consensus outage is TECHNICAL; an application's reliance on that network may justify a DEPENDENCY relationship. These are illustrative rules, not verdicts on current catalogue records.

Scopes describe relevance surfaces, objectives describe possible harm and actor roles describe affected/acting parties. None substitutes for the others. See [risk](risk.md), [owners](owners.md) and [terminology](terminology.md).
