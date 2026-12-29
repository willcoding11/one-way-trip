// The shop: skins, emotes with the ring of four they are picked from in flight, and explosions.
import { SKINS, EMOTES, skinById, emoteById } from './missile.js';
import { EXPLOSIONS } from './explosions.js';
import { emoteIcon, blastIcon, skinPix, drawRing, SIDES } from './icons.js';

const $ = id => document.getElementById(id);
export function skinIcon(s) { const p = skinPix(s.id); if (p) return p; const c = document.createElement('canvas'), a = document.createElement('canvas'); a.width = 128; a.height = 192; s.paint(a.getContext('2d'), 128, 192); c.width = 14; c.height = 17; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = s.fin; g.fillRect(0, 12, 13, 4); g.drawImage(a, 74, 0, 44, 192, 3, 4, 7, 13); g.fillStyle = s.nose; g.fillRect(3, 2, 7, 3); g.fillRect(4, 1, 5, 1); if (s.noseTip) { g.fillStyle = s.noseTip; } g.fillRect(5, 0, 3, 1); return c; }
export function makeShop({ D, save, missile, fx, snd, num, input, puffAt, look, boom }) {
  const TABS = {
    skins: { list: SKINS, own: () => D.skins, used: () => D.skin, use: id => { D.skin = id; }, icon: skinIcon, show(id) { missile.stop(); missile.setSkin(id); puffAt(); } },
    emotes: { list: [...EMOTES].sort((a, b) => a.price - b.price), own: () => D.emotes, used: () => null, icon: s => emoteIcon(s.id), show: id => missile.play(id) },
    explosions: { list: [...EXPLOSIONS].sort((a, b) => a.price - b.price), own: () => D.explosions, used: () => D.explosion, use: id => { D.explosion = id; }, icon: blastIcon, show: id => boom(id) }, // boom: a tank for show, null ends it
  };
  let tab = 'skins', pick = 'standard', slot = -1, arm = null, back = null; // slot: the one waiting for an emote; arm: the emote waiting for a slot
  const R4 = D.emotes4, T = () => TABS[tab], click = () => snd.play('click', 0.28);

  // the ring is out of the way while an emote plays, and large while it waits for a tap
  const box = $('slotBox'), wait = () => !!arm || slot >= 0; let tip = false;
  function reset() { slot = -1; arm = null; pick = T().used() || (tab === 'emotes' ? D.emote : T().list[0].id); }
  function put(i, id) { const j = R4.indexOf(id); if (j >= 0) R4[j] = R4[i]; R4[i] = id; D.ringTip = 1; slot = -1; arm = null; pick = id; save.write(); snd.play('click', 0.4, 0.8); }
  function tapSlot(i) {
    if (arm) put(i, arm); else if (slot === i) slot = -1; else if (slot >= 0) { const a = R4[slot]; R4[slot] = R4[i]; R4[i] = a; slot = -1; if (a) pick = a; save.write(); snd.play('click', 0.4, 0.8); } else { slot = i; if (R4[i]) { pick = R4[i]; T().show(pick); } click(); }
    fill(); $('slots').children[i]?.focus({ preventScroll: true });
  }
  function tapGood(s) {
    const own = T().own().includes(s.id); pick = s.id; arm = null; if (tab === 'emotes' && slot >= 0 && own) put(slot, s.id);
    fill(); $('goods').querySelector('.sel')?.focus({ preventScroll: true }); T().show(s.id);
  }
  function buy() {
    const t = T(), s = t.list.find(x => x.id === pick), own = t.own(); if (!own.includes(s.id)) { if (D.scrap < s.price) return; D.scrap -= s.price; own.push(s.id); if (tab === 'emotes') { const i = slot >= 0 ? slot : R4.indexOf(null); if (i >= 0) put(i, s.id); else arm = s.id; } }
    else if (tab === 'emotes') { arm = arm === s.id ? null : s.id; if (arm) { missile.stop(); fill(); return click(); } }
    if (t.use) { t.use(s.id); look(); } save.write(); snd.play('click', 0.4, 0.8); fill(); t.show(s.id);
  }
  function fill() {
    const t = T(), G = $('goods'), own = t.own(), used = t.used(), y = G.scrollTop; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); document.querySelectorAll('.scrap').forEach(e => { e.textContent = `${num(D.scrap)} scrap`; }); $('shop').dataset.tab = tab;
    G.textContent = ''; for (const s of t.list) {
      const b = document.createElement('button'), o = own.includes(s.id), i = tab === 'emotes' ? R4.indexOf(s.id) : -1, n = document.createElement('span'), e = document.createElement('em'); b.className = `good${o ? ' own' : ''}${s.id === pick ? ' sel' : ''}${i >= 0 || s.id === used ? ' in' : ''}`; n.textContent = s.name;
      e.textContent = i >= 0 ? SIDES[i] : s.id === used ? 'In use' : o ? 'Owned' : num(s.price); b.append(t.icon(s), n, e); b.onclick = () => tapGood(s); G.append(b);
    }
    G.scrollTop = y; if (!y || G.dataset.t !== tab) G.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); G.dataset.t = tab; const s = t.list.find(x => x.id === pick) || t.list[0], o = own.includes(s.id), B = $('gBuy'), short = !o && D.scrap < s.price; let txt, off = short;
    if (!o) txt = short ? `${num(s.price - D.scrap)} short` : `Buy, ${num(s.price)}`; else if (tab !== 'emotes') { off = s.id === used; txt = off ? 'In use' : 'Use'; } else { off = R4.includes(s.id); txt = off ? 'In the ring' : arm ? 'Cancel' : 'Put in ring'; }
    B.disabled = off; B.textContent = txt; $('gText').firstChild.textContent = s.name; $('gText').lastChild.textContent = s.note;
    box.classList.toggle('wait', wait()); if (tab === 'emotes') { if (!D.ringTip) tip = true; $('slotTip').hidden = !wait() && !!D.ringTip; drawRing($('slots'), R4.map(id => id ? emoteById(id) : null), slot, { tag: 'button', keys: !input.touch, click: tapSlot, mark: i => arm || slot >= 0 && i !== slot }); $('slotTip').textContent = arm ? 'Tap a slot for it' : slot >= 0 ? 'Now tap an emote, or a slot to swap' : input.touch ? 'Hold Emote in flight, slide to one' : 'Hold E in flight, pick with WASD'; }
  }
  document.querySelectorAll('.tabs button').forEach(b => { b.onclick = () => { tab = b.dataset.tab; reset(); boom(null); missile.stop(); missile.setSkin(D.skin); click(); fill(); if (tab === 'explosions') T().show(pick); }; }); $('gBuy').onclick = buy; document.querySelector('[data-tab=explosions]').hidden = EXPLOSIONS.length < 2;
  return {
    // the part of the screen that is free for the preview, in pixels; size: metres to show there, across and up, and the height of the middle
    frame() { const p = $('goods').parentNode.getBoundingClientRect(), h = innerHeight, tall = h > innerWidth, w = tab === 'emotes' && wait() ? box.offsetLeft : innerWidth; return tall ? { x: 0, y: 8, w, h: Math.max(80, p.top - 16) } : { x: p.right, y: 0, w: Math.max(80, w - p.right - (tab === 'emotes' ? 48 : 8)), h }; },
    get size() { return tab === 'explosions' ? EXPLOSIONS.find(e => e.id === pick)?.size || [14, 10.5, 2] : tab === 'emotes' ? wait() ? [2, 4.9, 0.4] : [4.4, 4.9, 0.4] : [3.2, 4.4, 0.05]; },
    busy(on) { box.classList.toggle('busy', on && !wait()); },
    get tab() { return tab; }, get back() { return back; }, open(b = null) { back = b; if (tab === 'explosions') tab = 'skins'; reset(); fill(); },
    left() { if (tip) { D.ringTip = 1; tip = false; save.write(); } back = null; boom(null); missile.stop(); missile.setSkin(D.skin); }, // whatever comes next, the preview ends
  };
}
