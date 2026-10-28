# Relevance surfaces

Scopes identify where a selected mechanism can affect reliance or an objective. They are neither sufficient usage triggers nor exclusive causal categories. Holding, borrowing, voting and operating are context/role assumptions; a scope tag alone does not establish applicability.

| Scope | Meaning |
| --- | --- |
| APPLICATION | Application, contract-consumer or integration behaviour, state or permissions are relevant. A frontend interaction is not required. |
| ASSET | A holding, claim, pledged/owed position or its economic entitlement is affected under stated usage assumptions. This does not imply that passive unlevered holding activates every tagged risk. |
| NETWORK | Base-network, consensus, sequencing, communication or state-observation infrastructure is a material part of the mechanism. Name the boundary; an endpoint failure does not establish chain-wide failure. |
| TRADE | Preparation, execution or completion of a selected exchange or trade-related action is relevant. A trade need not successfully execute for the exposure to matter. |
| CUSTODY | Actual safekeeping, signing, withdrawal, release or asset-control arrangements are relevant. A wallet brand or displayed balance is not proof of custody authority. |
| GOVERNANCE | Proposal, decision, veto, administration, execution or intervention authority is relevant. A passive affected party need not vote; token ownership does not automatically grant every power. |

Select the causal surfaces that the definition explains. Multiple tags are possible; an assessment uses only the applicable path. Category classifies the mechanism/event boundary, scope identifies its relevance surface, and roles identify exposed/acting parties. Do not infer one axis from another.

For example, collateral liquidation can concern ASSET and APPLICATION, but its borrower path requires debt and accepted collateral. Administrative misuse can concern GOVERNANCE while harming a holder who never voted. A cross-domain accounting fault can affect APPLICATION and CUSTODY while both chains follow their own rules; NETWORK requires a separately explained infrastructure boundary.

See [categories](categories.md), [roles](owners.md), [relationships](relationships.md) and [methodology](methodology.md).
