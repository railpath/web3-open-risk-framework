#!/usr/bin/env node
import os from 'node:os';
import { getFilesFromDirectory } from './utils/fileUtils.js';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateMarkdown, getTargetPath } from './template/generator.js';
import { runValidationGates, writeCandidateFile } from './template/repair.js';
import { TemplateInput, TemplateOptions, TemplateProfile, TemplateResult } from './template/types.js';

interface CliArgs {
  inputPath: string;
  dryRun: boolean;
  maxRepairIterations: number;
}

function parseArgs(argv: string[]): CliArgs {
  const args = argv.slice(2);
  const getArg = (name: string): string | undefined => {
    const flagIndex = args.indexOf(name);
    if (flagIndex === -1) return undefined;
    return args[flagIndex + 1];
  };

  const inputPath = getArg('--input');
  if (!inputPath) {
    throw new Error('Missing required --input <path-to-json>');
  }

  const dryRun = args.includes('--dry-run');
  const maxRepairRaw = getArg('--max-repair-iterations');
  const maxRepairIterations = maxRepairRaw ? Number(maxRepairRaw) : 3;

  if (!Number.isInteger(maxRepairIterations) || maxRepairIterations < 0) {
    throw new Error('--max-repair-iterations must be a non-negative number');
  }

  return { inputPath, dryRun, maxRepairIterations };
}

function assertEnglishInput(input: TemplateInput): void {
  if (/[äöüßÄÖÜ]/.test(input.title) || /[äöüßÄÖÜ]/.test(input.description)) {
    throw new Error('Input title/description must be English-only text in V1 (no German umlauts/ß).');
  }
}

function readInput(inputPath: string): TemplateInput {
  const raw = fs.readFileSync(inputPath, 'utf8');
  const parsed = JSON.parse(raw) as TemplateInput;

  if (!parsed.entity || !parsed.id || !parsed.title || !parsed.description) {
    throw new Error('Input JSON must include: entity, id, title, description');
  }

  assertEnglishInput(parsed);
  return parsed;
}

function getSchemaPath(frameworkRoot: string, input: TemplateInput): string {
  const schemaDir = path.join(frameworkRoot, 'schema');
  if (input.entity === 'risk') return path.join(schemaDir, 'risk.schema.json');
  if (input.entity === 'indicator') return path.join(schemaDir, 'indicator.schema.json');
  return path.join(schemaDir, 'measure.schema.json');
}

function resolveProfile(input: TemplateInput): TemplateProfile {
  return input.profile === 'fidleg' ? 'fidleg' : 'core';
}

function runTemplate(input: TemplateInput, options: TemplateOptions): TemplateResult {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const frameworkRoot = path.resolve(scriptDir, '..', '..');
  const catalogueDir = process.env.RISK_CATALOGUE_ROOT || path.join(frameworkRoot, '..', 'catalogue');
  const profile = resolveProfile(input);
  const markdown = generateMarkdown(input, { nowDate: new Date().toISOString().split('T')[0], profile });
  const targetPath = getTargetPath(catalogueDir, input);
  const id = path.basename(targetPath, '.md');
  const manifestPath = path.join(catalogueDir, 'migration-manifest.json');
  const aliases = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')).aliases ?? {} : {};
  if (getFilesFromDirectory(catalogueDir).includes(id) || aliases[id]) throw new Error('ID already exists or is an alias; template generation never overwrites catalogue entries');
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'risk-template-'));
  const candidate = path.join(staging, path.basename(targetPath));
  const changes = ['Generated an explicitly unreviewed operator draft; no estimated fields or semantic repairs'];
  try {
    writeCandidateFile(candidate, markdown);
    const validation = runValidationGates(markdown, candidate, getSchemaPath(frameworkRoot, input), scriptDir, catalogueDir);
    if (!validation.schemaValid || !validation.referenceValid) return { success: false, outputPath: targetPath, iterations: 0, changes, errors: validation.errors };
    if (!options.dryRun) {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      const descriptor = fs.openSync(targetPath, 'wx');
      try { fs.writeFileSync(descriptor, markdown, 'utf8'); }
      catch (error) { fs.unlinkSync(targetPath); throw error; }
      finally { fs.closeSync(descriptor); }
    }
    return { success: true, outputPath: targetPath, iterations: 0, changes, errors: [] };
  } finally { fs.rmSync(staging, { recursive: true, force: true }); }
}

function printResult(result: TemplateResult): void {
  if (result.success) {
    console.log('Template CLI run completed successfully.');
    console.log(`Output: ${result.outputPath}`);
    console.log(`Repair iterations: ${result.iterations}`);
    if (result.changes.length > 0) {
      console.log('Applied changes:');
      for (const entry of result.changes) {
        console.log(`- ${entry}`);
      }
    }
    return;
  }

  console.error('Template CLI run failed to produce a valid artifact.');
  console.error(`Output candidate: ${result.outputPath}`);
  console.error(`Repair iterations: ${result.iterations}`);
  if (result.errors.length > 0) {
    console.error('Validation errors:');
    for (const entry of result.errors) {
      console.error(`- ${entry}`);
    }
  }
}

function main(): void {
  try {
    const args = parseArgs(process.argv);
    const input = readInput(path.resolve(args.inputPath));
    const result = runTemplate(input, {
      dryRun: args.dryRun,
      maxRepairIterations: args.maxRepairIterations
    });
    printResult(result);
    process.exit(result.success ? 0 : 1);
  } catch (error) {
    console.error('Template execution failed:', error);
    process.exit(1);
  }
}

main();
