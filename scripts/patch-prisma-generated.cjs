/**
 * Prisma 7 client.ts sets __dirname via import.meta.url (ESM).
 * Nest compiles to CommonJS; leftover import.meta breaks `nest start` / `node dist/main`.
 * Run after every `prisma generate`.
 */
const fs = require('fs');
const path = require('path');

const clientPath = path.join(__dirname, '..', 'generated', 'prisma', 'client.ts');
let s = fs.readFileSync(clientPath, 'utf8');

const fromPrisma = `import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
globalThis['__dirname'] = path.dirname(fileURLToPath(import.meta.url))`;

const patchedBlock = `// Patched for Nest + CommonJS (see scripts/patch-prisma-generated.cjs)
declare const __dirname: string
globalThis['__dirname'] = __dirname`;

let changed = false;

if (s.includes(fromPrisma)) {
  s = s.replace(fromPrisma, patchedBlock);
  changed = true;
} else if (
  s.includes('declare const __dirname') &&
  s.includes("scripts/patch-prisma-generated")
) {
  console.log('[patch-prisma-generated] Already patched.');
  process.exit(0);
} else {
  console.warn(
    '[patch-prisma-generated] Expected Prisma snippet not found; client.ts format may have changed.',
  );
  process.exit(0);
}

if (changed) {
  fs.writeFileSync(clientPath, s);
  console.log('[patch-prisma-generated] OK');
}
