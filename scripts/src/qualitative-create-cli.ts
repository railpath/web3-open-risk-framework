#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createQualitativeCandidate } from '../../dist/qualitative-authoring.js';

const args = process.argv.slice(2);
const value = (flag: string): string | undefined => {
  const index = args.indexOf(flag);
  if (index < 0) return undefined;
  if (!args[index + 1] || args[index + 1].startsWith('--'))
    throw new Error(`Missing value for ${flag}`);
  return args[index + 1];
};
let created: string | undefined;
let descriptor: number | undefined;
try {
  const known = new Set([
    '--input',
    '--author',
    '--output',
    '--registry',
    '--id',
    '--revision',
    '--as-of',
    '--dry-run',
  ]);
  for (const arg of args)
    if (arg.startsWith('--') && !known.has(arg)) throw new Error(`Unknown option ${arg}`);
  const input = value('--input');
  const author = value('--author');
  if (!input || !author)
    throw new Error(
      'Expected --input <brief.json> --author <identity>; default authoring is qualitative v2'
    );
  const registry = value('--registry');
  const supporting: unknown = registry ? JSON.parse(fs.readFileSync(registry, 'utf8')) : [];
  if (!Array.isArray(supporting)) throw new Error('Supporting registry must be a JSON array');
  const result = createQualitativeCandidate(
    JSON.parse(fs.readFileSync(input, 'utf8')),
    {
      id: value('--id') ?? 'A:' + randomUUID().replace(/-/g, '_').toUpperCase(),
      revision: value('--revision') ?? '1',
      author,
      asOf: value('--as-of') ?? new Date().toISOString(),
    },
    supporting
  );
  if (!result.valid || !result.assessment) throw new Error(result.errors.join('\n'));
  const content = JSON.stringify(result.assessment, null, 2) + '\n';
  if (args.includes('--dry-run')) console.log(content);
  else {
    const output = value('--output');
    if (!output)
      throw new Error(
        'Expected --output <new-assessment.json> or --dry-run; existing files are never overwritten'
      );
    fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
    descriptor = fs.openSync(output, 'wx');
    created = output;
    fs.writeFileSync(descriptor, content);
    fs.closeSync(descriptor);
    descriptor = undefined;
    console.log(
      `Created qualitative v2 assessment ${result.assessment.id}: ${path.resolve(output)}`
    );
    created = undefined;
  }
} catch (error) {
  if (descriptor !== undefined) fs.closeSync(descriptor);
  if (created) fs.unlinkSync(created);
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
