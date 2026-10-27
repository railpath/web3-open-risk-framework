export type EntityType = 'risk' | 'indicator' | 'measure';

export type TemplateProfile = 'core' | 'fidleg';

export interface TemplateInput {
  entity: EntityType;
  id: string;
  title: string;
  description: string;
  profile?: TemplateProfile;
  category?: string;
  indicators?: string[];
  measures?: string[];
  owners?: string[];
  scopes?: string[];
  impactPotential?: 'LOW' | 'MEDIUM' | 'HIGH';
  difficulty?: 'LOW' | 'MEDIUM' | 'HIGH';
  date?: string;
  riskType?: 'QUALITATIVE' | 'QUANTITATIVE' | 'HYBRID';
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  probability?: 'VERY_LOW' | 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  impact?: 'NEGLIGIBLE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CATASTROPHIC';
  systemContext?: string;
  riskEvent?: string;
  affectedParties?: string[];
  decisionPurpose?: string;
  horizon?: string;
  evidence?: string[];
  scopeJustification?: string;
  rationaleForAction?: string;
  objectives?: { type: string; direction: string; goal: string }[];
  preconditions?: { name: string; description?: string }[];
  methodology?: { name: string; description?: string }[];
  limitations?: { name: string; description?: string }[];
  implementation?: string[];
  prerequisites?: string[];
  riskReductionScope?: { severity: boolean; likelihood: boolean; persistence: boolean };
  regulatoryExtensions?: Record<string, unknown>;
}

export interface TemplateOptions {
  dryRun: boolean;
  maxRepairIterations: number;
}

export interface TemplateResult {
  success: boolean;
  outputPath: string;
  iterations: number;
  changes: string[];
  errors: string[];
}

export interface GenerationContext {
  nowDate: string;
  profile: TemplateProfile;
}
