# Risk: Governance Attack

```yaml
id: R:GOVERNANCE_ATTACK
title: Governance Attack
category: ORGANIZATIONAL
type: QUALITATIVE
scopes:
  - GOVERNANCE
owners:
  - COMMUNITY
objectives:
  - type: TRUST
    direction: DECREASE
    goal: PREVENT
  - type: VALUE
    direction: DECREASE
    goal: PREVENT
indicators:
  - I:VOTING_CONCENTRATION
measures:
  - M:GOVERNANCE_SAFEGUARDS
severity: HIGH
probability: MEDIUM
impact: CATASTROPHIC
```

## Description

Governance attacks occur when malicious actors exploit voting mechanisms to pass proposals that benefit themselves at the expense of the protocol or its users. This can include parameter changes, treasury drains, or malicious code upgrades.

Common attack vectors include:
- **Vote buying** - Acquiring governance tokens to control decisions
- **Flash loan governance** - Temporary voting power through borrowed tokens
- **Proposal spam** - Overwhelming governance with meaningless proposals
- **Cartel formation** - Coordinated voting blocks
- **Admin key compromise** - Exploiting centralized control points

## Context

Governance attacks are particularly concerning because:
- **Legitimate appearance**: Attacks can pass through "proper" governance channels
- **Irreversibility**: Malicious proposals become binding protocol changes
- **Low participation**: Many token holders don't vote, lowering attack threshold
- **Plutocracy risk**: Whale dominance enables unilateral decisions
- **Short-term incentives**: Voters may support extractive proposals

Historical examples include Beanstalk ($181M), Build Finance, and Tornado Cash governance manipulation.

## Scope Justification

**[PROTOCOL]**:
The Protocol scope applies because governance attacks can fundamentally alter protocol parameters and operation.

**[GOVERNANCE]**:
The Governance scope applies as this risk directly targets the decision-making mechanisms of the protocol.

## Rationale for Action

Governance attacks require protection because:
- **Protocol capture**: Attackers can redirect value to themselves
- **User trust erosion**: Legitimate users lose faith in protocol
- **Irreversible damage**: Malicious upgrades may be permanent
- **Economic exploitation**: Treasury and user funds at risk

Time-locks, multi-signature requirements, and voting thresholds are critical safeguards.

## Indicators

Indicators for governance attack risk:

- **I:VOTING_CONCENTRATION**: Gini coefficient of token distribution
- **PROPOSAL VELOCITY (unmodelled demo concept)**: Rate of governance proposals
- **VOTER PARTICIPATION (unmodelled demo concept)**: Percentage of tokens participating in votes
- **WHALE DOMINANCE (unmodelled demo concept)**: Percentage controlled by top holders

## Measures

Potential mitigation strategies:

- **M:GOVERNANCE_SAFEGUARDS**: Time-locks and voting thresholds
- **TIME LOCKS (unmodelled demo concept)**: Mandatory delay before proposal execution
- **MULTI SIG CONTROL (unmodelled demo concept)**: Multi-party approval for critical actions
- **QUADRATIC VOTING (unmodelled demo concept)**: Reduce whale influence through voting curves
- **VETO POWER (unmodelled demo concept)**: Emergency abort mechanisms for malicious proposals

## Related Risks

- **FLASH LOAN ATTACKS (unmodelled demo concept)**: Flash loans can boost temporary voting power
- **R:SMART_CONTRACT_VULNERABILITY**: Governance contract exploits
- **R:REGULATORY_CHANGE**: Regulatory pressure on governance decisions
