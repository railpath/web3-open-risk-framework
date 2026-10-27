import type { QualitativeContextPreset } from './methodology-v2-types';

export const contextPresets: QualitativeContextPreset[] = [
  {
    profile: 'risk-methodology/v2',
    kind: 'CONTEXT_PRESET',
    id: 'P:NATIVE_TOKEN_UNLEVERED',
    revision: '1',
    label: 'Native token holding, unlevered',
    role: 'HOLDER',
    leverage: 'UNLEVERED',
    assumptions: [
      'The example concerns a native token holding without leverage.',
      'Custody is assumed to be self-custody unless overridden.',
    ],
    exclusions: [
      'No statement about an actual account debt balance.',
      'Bridged representations are not included automatically.',
    ],
  },
  {
    profile: 'risk-methodology/v2',
    kind: 'CONTEXT_PRESET',
    id: 'P:PROTOCOL_SUPPLIER',
    revision: '1',
    label: 'Protocol supplier, unlevered example',
    role: 'SUPPLIER',
    leverage: 'UNLEVERED',
    assumptions: [
      'The example is supply-only without own borrowing.',
      'Market and exit-route restrictions remain relevant.',
    ],
    exclusions: ['An actual account with missing debt data is not established to have zero debt.'],
  },
  {
    profile: 'risk-methodology/v2',
    kind: 'CONTEXT_PRESET',
    id: 'P:COLLATERAL_BORROWER',
    revision: '1',
    label: 'Borrowing against collateral',
    role: 'BORROWER',
    leverage: 'COLLATERALIZED_BORROWING',
    assumptions: [
      'Collateral, debt and thresholds must be stated for a calculation.',
      'Teaching parameters are assumptions unless explicitly sourced as current measurements.',
    ],
    exclusions: ['No universal liquidation threshold or safe health factor is assumed.'],
  },
];

for (const preset of contextPresets) {
  Object.freeze(preset.assumptions);
  Object.freeze(preset.exclusions);
  Object.freeze(preset);
}
Object.freeze(contextPresets);
