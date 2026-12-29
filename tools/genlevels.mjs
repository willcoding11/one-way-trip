// node tools/genlevels.mjs [id ...]
import fs from 'node:fs';
import { ready } from './kit.mjs';
import { LEVELS } from './levels.mjs';
import './levels2.mjs';
for (const f of ['levels3', 'levels4']) if (fs.existsSync(new URL(`./${f}.mjs`, import.meta.url))) await import(`./${f}.mjs`);
await ready;
fs.mkdirSync(new URL('../assets/levels/', import.meta.url), { recursive: true });
const only = process.argv.slice(2);
for (const d of LEVELS) {
  if (only.length && !only.includes(d.id)) continue;
  const t = Date.now(), L = d.make(), r = L.write(new URL(`../assets/levels/${d.id}.bin`, import.meta.url));
  console.log(d.id.padEnd(16), r, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
