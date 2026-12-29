// node tools/genlevels.mjs [id ...]
import fs from 'node:fs';
import { ready } from './kit.mjs';
import { LEVELS } from './levels.mjs';
import './levels2.mjs';
import './levels3.mjs';
if (fs.existsSync(new URL('./levels4.mjs', import.meta.url))) await import('./levels4.mjs');
await ready;
for (const f of fs.readdirSync(new URL('arenas/', import.meta.url))) if (f.endsWith('.mjs')) await import(`./arenas/${f}`); // freestyle maps, one file each
fs.mkdirSync(new URL('../assets/levels/', import.meta.url), { recursive: true });
const only = process.argv.slice(2);
for (const d of LEVELS) {
  if (only.length && !only.includes(d.id)) continue;
  const t = Date.now(), L = d.make(), r = L.write(new URL(`../assets/levels/${d.id}.bin`, import.meta.url));
  console.log(d.id.padEnd(16), r, ((Date.now() - t) / 1000).toFixed(1) + 's');
}
