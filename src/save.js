// Progress lives in this browser only. v 2: new flight and new routes, so older best times are dropped, but as many routes stay open.
import { NOW, EMOTES, SKINS } from './missile.js';
import { ROUTE, ARENAS, isArena } from './data.js';
const KEY = 'one-way-trip.v1';
const fresh = () => ({ scrap: 0, best: {}, skins: ['standard'], emotes: ['smoke', 'selfie'], skin: 'standard', emote: 'smoke', emotes4: null, explosion: 'default', explosions: ['default'], name: '', free: { day: '', coins: 0, maps: {} }, play: { mode: 'fly', map: ARENAS[0].id, who: 'solo', bots: 2 }, v: 2, open: 0, set: { vol: 80, voice: 100, mic: false, plane: true, shake: true, guide: true, again: false, sharp: false, gfx: 'auto' }, runs: 0 });
export const save = (() => {
  let d = fresh(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') { d = { ...d, ...s, set: { ...d.set, ...s.set } }; if (s.v !== 2) { d.open = Object.keys(s.best || {}).length; d.best = {}; d.v = 2; } } } catch { /* private mode or damaged data: start fresh */ }
  if (!Array.isArray(d.skins)) d.skins = ['standard']; if (!Array.isArray(d.emotes)) d.emotes = []; if (!Number.isFinite(d.scrap)) d.scrap = 0; if (typeof d.best !== 'object' || !d.best) d.best = {}; if (!Array.isArray(d.explosions)) d.explosions = ['default'];
  for (const [k, b] of Object.entries(d.best)) if (!b || typeof b !== 'object') delete d.best[k]; else if ((b.r || 1) !== (ROUTE[k] || 1)) { delete b.t; delete b.splits; b.r = ROUTE[k] || 1; } // flown on an older route
  // freestyle: bests for each map, and the coins earned there today
  const F = d.free && typeof d.free === 'object' ? d.free : {}, N = v => Number.isFinite(v) ? v : 0, T = v => typeof v === 'string' ? v : ''; d.free = { day: T(F.day), coins: N(F.coins), maps: {} };
  for (const [k, m] of Object.entries(F.maps || {})) if (m && typeof m === 'object') d.free.maps[k] = { combo: N(m.combo), trick: N(m.trick), trickName: T(m.trickName), shot: N(m.shot), shotName: T(m.shotName), found: Array.isArray(m.found) ? m.found.filter(x => typeof x === 'string') : [], start: T(m.start) };
  // the last choices in the Freestyle screen
  const P = d.play && typeof d.play === 'object' ? d.play : {}; d.play = { mode: P.mode === 'tag' ? 'tag' : 'fly', map: isArena(P.map) ? P.map : ARENAS[0].id, who: P.who === 'friends' ? 'friends' : 'solo', bots: [1, 2, 3].includes(P.bots) ? P.bots : 2 };
  // items that were replaced: the owner has the new one. emotes4 is the ring: up, right, down, left; emote is the one used last
  const now = (l, all, free) => [...new Set([...free, ...l.map(x => NOW[x] || x)])].filter(x => all.some(q => q.id === x)); d.skins = now(d.skins, SKINS, ['standard']); d.emotes = now(d.emotes, EMOTES, ['smoke', 'selfie']); d.skin = NOW[d.skin] || d.skin; if (!d.skins.includes(d.skin)) d.skin = 'standard'; if (!d.explosions.includes(d.explosion)) d.explosion = 'default'; d.emote = NOW[d.emote] || d.emote; if (!d.emotes.includes(d.emote)) d.emote = 'smoke';
  const r = Array.isArray(d.emotes4) ? d.emotes4 : [...new Set([d.emote, ...d.emotes])]; d.emotes4 = [0, 1, 2, 3].map(i => d.emotes.includes(r[i]) && r.indexOf(r[i]) === i ? r[i] : null); if (!d.emotes4.some(Boolean)) d.emotes4[0] = 'smoke';
  return { d, write() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* nothing to do */ } }, wipe() { const s = d.set; for (const k in d) delete d[k]; Object.assign(d, fresh(), { set: s }); this.write(); } };
})();
