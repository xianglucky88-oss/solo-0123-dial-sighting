import { verifications } from './workflows.js';
const requested = process.argv[2];
if (requested && !Object.hasOwn(verifications, requested)) throw new Error('未知流程');
for (const [name, verify] of Object.entries(verifications)) {
  if (requested && name !== requested) continue;
  await verify();
  console.log(`通过 ${name}`);
}
