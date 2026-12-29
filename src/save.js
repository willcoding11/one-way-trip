// Progress lives in this browser only.
const KEY = 'one-way-trip.v1';
const fresh = () => ({ scrap: 0, best: {}, skins: ['standard'], emotes: ['smoke', 'wave'], skin: 'standard', emote: 'smoke', name: '', set: { vol: 80, sens: 100, invert: false, auto: false, shake: true, guide: true, sharp: false }, runs: 0 });
export const save = (() => {
  let d = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') { d = { ...d, ...s, set: { ...d.set, ...s.set } }; } } catch { /* private mode or damaged data: start fresh */ }
  if (!Array.isArray(d.skins)) d.skins = ['standard']; if (!Array.isArray(d.emotes)) d.emotes = ['smoke', 'wave']; if (!Number.isFinite(d.scrap)) d.scrap = 0; if (typeof d.best !== 'object' || !d.best) d.best = {};
  return { d, write() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* nothing to do */ } }, wipe() { const s = d.set; for (const k in d) delete d[k]; Object.assign(d, fresh(), { set: s }); this.write(); } };
})();
