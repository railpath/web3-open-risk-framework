import fs from 'fs';
import path from 'path';
import { Ajv2020 } from 'ajv/dist/2020';

const schema = JSON.parse(fs.readFileSync(path.join(__dirname, '../../schema/risk.schema.json'), 'utf8')) as object;
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);

export function validateRiskMetadata(metadata: unknown): void {
  if (!validate(metadata)) throw new Error(`Invalid risk metadata: ${JSON.stringify(validate.errors)}`);
}
