// The small style notes at the side of the picture. A flip that keeps turning counts up in its own note instead of adding new ones.
const $ = id => document.getElementById(id), LOW = 15, SHOWN = 1.4; // below LOW points nothing is written, the counter still moves. SHOWN: seconds
const tier = p => p >= 170 ? 3 : p >= 60 ? 2 : 1, plain = s => s[0] + s.slice(1).toLowerCase();
export function makePops({ snd, num }) {
  const live = new Map(); let ticked = 0;
  const drop = (k, now) => { const q = live.get(k); if (!q) return; live.delete(k); clearTimeout(q.t); if (now) return q.d.remove(); q.d.classList.add('out'); setTimeout(() => q.d.remove(), 260); };
  const count = (q, to) => { clearInterval(q.c); const from = q.n, t0 = performance.now(); q.n = to; const f = () => { const k = Math.min(1, (performance.now() - t0) / 220); q.b.textContent = `+${num(from + (to - from) * k)}`; if (k === 1) clearInterval(q.c); }; f(); if (from < to) q.c = setInterval(f, 30); };
  return {
    clear() { for (const k of [...live.keys()]) drop(k, true); $('pops').textContent = ''; },
    add(e) {
      if (e.pts < LOW) return; const key = e.key ?? e.name; let q = live.get(key);
      if (!q) { // new: the oldest makes room
        const d = document.createElement('div'), b = document.createElement('span'), s = document.createElement('small'), m = document.createElement('i'); d.append(b, s); if (e.mult > 1) { m.textContent = `x${e.mult}`; d.append(m); } q = { d, b, s, n: e.pts }; live.set(key, q); $('pops').append(d); while (live.size > 3) drop(live.keys().next().value, true);
      } else { q.d.classList.remove('up'); void q.d.offsetWidth; }
      q.d.className = `pp t${tier(e.pts)}${q.n < e.pts ? ' up' : ''}`; q.s.textContent = plain(e.name); count(q, e.pts); clearTimeout(q.t); q.t = setTimeout(() => drop(key), (e.name.endsWith('FLIP') ? 1.75 : SHOWN) * 1000); // a flip takes 1.4 s, its note waits for the next turn
      const now = performance.now(); if (!e.loose && now - ticked > 250) { ticked = now; snd.play('click', 0.12, 1.5); }
      if (e.pts >= 60) { const c = $('style'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    }
  };
}
// one line for the result: the best trick and the best combo of the run
export const trickLine = (best, combo, num) => best ? `Best: ${plain(best.name)} +${num(best.pts)}${combo ? `, combo +${num(combo.pts)}` : ''}` : '';
