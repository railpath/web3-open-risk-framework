#!/usr/bin/env node
import fs from 'node:fs';
import { validateMethodologyRecord } from '../../dist/methodology.js';

const index = process.argv.indexOf('--input');
try {
  if (index < 0 || !process.argv[index + 1]) throw new Error('Expected --input <methodology-v1.json>; validation never writes catalogue files');
  const result = validateMethodologyRecord(JSON.parse(fs.readFileSync(process.argv[index + 1], 'utf8')));
  if (!result.valid) throw new Error(result.errors.join('\n'));
  console.log('Declared-profile structure valid. Use validate-registry for contextual and scoped claim checks. No independent-review status is inferred. No file written.');
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
