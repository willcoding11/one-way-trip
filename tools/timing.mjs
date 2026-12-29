// Finds starting points for the movers of a level that let a clean run through without waiting: node tools/timing.mjs id [tries] [cruises]
// Movers that share a phase stay together. The result goes to timing4.json, then: node tools/genlevels.mjs id
import fs from 'node:fs';
import { load, run } from './bot.mjs';
const [id, tries = 150, cr = '36,40,46'] = process.argv.slice(2), level = load(id), M = level.meta.movers, F = new URL('./timing4.json', import.meta.url), cs = cr.split(',').map(Number);
const groups = Object.values(Object.groupBy(M.map((_, i) => i), i => { const m = M[i]; return m.type === 'spin' || m.type === 'roll' ? i : `${m.type} ${m.phase} ${m.period}`; })), full = m => m.type === 'spin' ? Math.PI * 2 : 1;
let best = Infinity, note = ''; const score = () => { let s = 0; const n = []; for (const c of cs) { const r = run(id, 1, { level, cruise: c, push: 0.5 }); s += (r.done ? r.time : 200) + r.crashes.length * 12; n.push(`${r.time}/${r.crashes.length}`); if (s >= best) return s; } note = n.join(' '); return s; };
best = score(); console.log(id, groups.length, 'groups, start', best.toFixed(1), note); const t0 = Date.now();
for (let k = 0; k < +tries; k++) {
  const old = M.map(m => m.phase || 0), wide = Math.random() < 0.6, pick = new Set([Math.random() * groups.length | 0]); if (Math.random() < 0.3) pick.add(Math.random() * groups.length | 0);
  for (const g of pick) { const d = wide ? Math.random() : (Math.random() - 0.5) * 0.2; for (const i of groups[g]) M[i].phase = +((((old[i] / full(M[i]) + d) % 1) + 1) % 1 * full(M[i])).toFixed(3); }
  const s = score(); if (s < best - 0.05) best = s; else M.forEach((m, i) => { m.phase = old[i]; });
}
const all = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}; all[id] = M.map(m => +(m.phase || 0).toFixed(3)); fs.writeFileSync(F, JSON.stringify(all).replace(/\],/g, '],\n') + '\n');
console.log(id, 'now', best.toFixed(1), note, ((Date.now() - t0) / 1000).toFixed(0) + 's');
