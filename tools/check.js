import { verifications } from './workflows.js';
import { analysisChecks } from './analysis-workflows.js';

const checks = { ...verifications, ...analysisChecks };
const requested = process.argv[2];
if (requested && !Object.hasOwn(checks, requested)) throw new Error('未知流程');
for (const [name, verify] of Object.entries(checks)) {
  if (requested && name !== requested) continue;
  await verify();
  console.log(`通过 ${name}`);
}
