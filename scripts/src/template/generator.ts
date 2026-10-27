import path from 'path';
import yaml from 'js-yaml';
import { GenerationContext, TemplateInput } from './types.js';

const directories: Record<string, string> = { FINANCIAL: '1_FINANCIAL', DEPENDENCY: '2_DEPENDENCY', TECHNICAL: '3_TECHNICAL', APPLICATION: '4_ APPLICATION', ORGANIZATIONAL: '5_ORGANIZATIONAL', CONTRACT: '6_CONTRACT', HUMAN_ERROR: '7_HUMAN_ERROR', COMPLIANCE: '8_COMPLIANCE' };
const prefixes = { risk: 'R', indicator: 'I', measure: 'M' };
const note = 'Operator-supplied draft; not a verified subject-specific assessment. Contextual evidence and review are required before decision use.';

function requireText(value: unknown, name: string): void {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Explicit operator input required: ${name}`);
}
function requireArray(value: unknown, name: string): void {
  if (!Array.isArray(value) || !value.length) throw new Error(`Explicit nonempty operator input required: ${name}`);
}
function qualifiedId(input: TemplateInput): string {
  const prefix = prefixes[input.entity];
  if (!prefix || typeof input.id !== 'string' || !new RegExp(`^${prefix}:[A-Z0-9_.]+$`).test(input.id)) throw new Error('ID must match the entity and contain no path separators');
  if (input.profile !== undefined && !['core', 'fidleg'].includes(input.profile)) throw new Error('Unsupported profile');
  if (input.id.endsWith('.FIDLEG') && input.profile !== 'fidleg') throw new Error('Qualified FIDLEG identifiers require an explicit fidleg profile');
  return input.profile === 'fidleg' && !input.id.endsWith('.FIDLEG') ? `${input.id}.FIDLEG` : input.id;
}
export function getTargetPath(catalogueDir: string, input: TemplateInput): string {
  const id = qualifiedId(input);
  if (input.entity === 'risk') {
    if (!input.category || !directories[input.category]) throw new Error('Explicit canonical category required; no automatic category coercion');
    return path.join(catalogueDir, 'risks', directories[input.category], `${id}.md`);
  }
  return path.join(catalogueDir, input.entity === 'indicator' ? 'indicators' : 'measures', `${id}.md`);
}
function list(items: { name: string; description?: string }[]): string {
  return items.map(item => {
    requireText(item.name, 'list entry name');
    return `- **${item.name}:** ${item.description ?? ''}`;
  }).join('\n');
}
export function generateMarkdown(input: TemplateInput, ctx: GenerationContext): string {
  const id = qualifiedId(input);
  requireText(input.title, 'title');
  requireText(input.description, 'description');
  const data: Record<string, unknown> = { id, title: input.title };
  let body = `## Description\n\n${input.description}\n`;
  if (input.entity === 'risk') {
    for (const key of ['category', 'riskType', 'severity', 'probability', 'impact', 'systemContext', 'riskEvent', 'decisionPurpose', 'horizon', 'scopeJustification', 'rationaleForAction'] as const) requireText(input[key], key);
    if (!directories[input.category!]) throw new Error('Unknown category; operator correction required');
    for (const key of ['scopes', 'owners', 'affectedParties', 'evidence', 'objectives', 'measures'] as const) requireArray(input[key], key);
    if (input.riskType !== 'QUALITATIVE') requireArray(input.indicators, 'indicators');
    Object.assign(data, { category: input.category, type: input.riskType, scopes: input.scopes, owners: input.owners, severity: input.severity, probability: input.probability, impact: input.impact, objectives: input.objectives, indicators: input.indicators ?? [], measures: input.measures, ratingReviewStatus: 'UNREVIEWED', ratingReviewNote: note });
    body = `## Description\n\n${input.riskEvent}\n\n${input.description}\n\n## Context\n\n${input.systemContext}\n\nDecision purpose: ${input.decisionPurpose}\n\nHorizon: ${input.horizon}\n\nAffected parties: ${input.affectedParties!.join(', ')}\n\n## Scope Justification\n\n${input.scopeJustification}\n\n## Rationale for Action\n\n${input.rationaleForAction}\n\n## Evidence and Assumptions\n\n${input.evidence!.map(value => `- ${value}`).join('\n')}\n`;
  } else {
    Object.assign(data, { version: '1.0', lastUpdate: (input.date ?? ctx.nowDate).split('T')[0], reviewStatus: 'UNREVIEWED', reviewNote: note });
    if (input.entity === 'indicator') {
      for (const key of ['preconditions', 'methodology', 'limitations'] as const) requireArray(input[key], key);
      Object.assign(data, { preconditions: input.preconditions, methodology: input.methodology, limitations: input.limitations });
      body += `\n## Preconditions\n\n${list(input.preconditions!)}\n\n## Methodology\n\n${list(input.methodology!)}\n\n## Limitations\n\n${list(input.limitations!)}\n`;
    } else {
      requireArray(input.implementation, 'implementation');
      Object.assign(data, { type: 'Measure', implementation: input.implementation });
      for (const key of ['impactPotential', 'difficulty', 'riskReductionScope', 'prerequisites'] as const) if (input[key] !== undefined) data[key] = input[key];
      body += `\n## Implementation\n\n${input.implementation!.map(value => `- ${value}`).join('\n')}\n`;
    }
  }
  if (ctx.profile === 'fidleg') {
    if (!input.regulatoryExtensions) throw new Error('Regulatory metadata must be supplied explicitly; no compliance actions or triggers are invented');
    data.extensions = ['fidleg'];
    data.regulatoryExtensions = input.regulatoryExtensions;
  }
  return `# ${input.title}\n\n\`\`\`yaml\n${yaml.dump(data, { noRefs: true, lineWidth: 100 }).trimEnd()}\n\`\`\`\n\n${body}`;
}
