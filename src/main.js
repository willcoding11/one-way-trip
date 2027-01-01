// Game loop, camera, screens.
import { fmt, num, dec, NO_TIME } from './format.js';
import * as THREE from 'three';
import { Gfx } from './gfx.js';
import { Quality, guess } from './quality.js';
import { Fx, FLAMES } from './fx.js';
import { Skim } from './skim.js';
import { Missile, emoteById, groundSpot, makeTank, skinById } from './missile.js';
import { makeShop, skinIcon } from './shop.js';
import { drawRing } from './icons.js';
import { Sim, DT, T, WET } from './sim.js';
import { parseLevel, World } from './world.js';
import { at } from './route.js';
import { moverBoxes } from './movers.js';
import { Arena, drawMap } from './arena.js';
import { LEVELS, CAMPAIGNS, campOf, ARENAS, isArena, levelOf, WIDE, ROUTE, medalFor, medalTimes, styleScrap } from './data.js';
import { Audio } from './audio.js';
import { Input } from './input.js';
import { save } from './save.js';
import { Race } from './race.js';
import { makePops, trickLine } from './pops.js';
import { Blast } from './blast.js';
import { Launcher } from './launcher.js';
import { makeApp } from './app.js';
import { makeMove } from './move.js';
import { Recorder } from './replay.js';
import { makeClip } from './clip.js';
import { makePlay } from './play.js';
import { TAG } from './tag.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a), D = save.d;

const gfx = new Gfx($('view')), fx = new Fx(gfx.scene, gfx.cam), water = new Skim(gfx.scene, fx), wake = water.wake(), snd = new Audio(), rec = new Recorder();
let screen = 'load', prevScreen = 'home', sim = null, level = null, lv = null, acc = 0, clock = 0, last = performance.now(), paused = false, deadT = 0, doneT = 0, shake = 0, menuT = 0, nextIdle = 5, splits = [], roomT = 0, roomV = 0, nearWas = 99, offT = 9, slow = 1, frozen = false;
const pp = V(), pn = V(), rp = V(), rn = V(), right = V(), tail = V(), lastTail = V(), dir = V(), t1 = V(), t2 = V(), t3 = V(), boomAt = V();

// how much is drawn, in steps. The step Auto found is kept for this device, not with the progress
const STEP = 'one-way-trip.gfx', kept = (() => { try { const v = localStorage.getItem(STEP); return v === null ? NaN : +v; } catch { return NaN; } })();
// The first time on this device the light shader is a trial, in case its graphics driver dies on it: a mark is set and given 8 s to reach the disk, then the shader is used,
// and 300 drawn pictures later it is known to work. A mark that is still there at the start means it did not: then only the picture gets smaller
const TRY = 'one-way-trip.light', note = v => { try { if (v) localStorage.setItem(TRY, v); else localStorage.removeItem(TRY); } catch { /* private mode */ } };
let light = (() => { try { return { ok: 'ok', try: 'died' }[localStorage.getItem(TRY)] || ''; } catch { return 'ok'; } })(), drawn = 0; // '', wait, try, ok or died
const look = () => gfx.use(quality.q.cheap && light !== 'ok' && light !== 'try' ? { ...quality.q, cheap: false } : quality.q);
const trial = () => { light = 'wait'; note('try'); setTimeout(() => { light = 'try'; note('try'); drawn = 0; look(); quality.fresh(); }, 8000); };
const drew = () => { if (light === 'try' && gfx.cheap && !gfx.r.getContext().isContextLost() && ++drawn > 300) { light = 'ok'; note('ok'); } };
const leave = () => { if (light === 'wait' || light === 'try') note(''); }; addEventListener('pagehide', leave); document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
const quality = new Quality(kept >= 0 && kept < 5 ? kept : guess(gfx.name(), navigator, matchMedia('(pointer: coarse)').matches), (q, i) => { quality.q = q; if (q.cheap && !light) trial(); look(); fx.share = q.fx; if (quality.auto) try { localStorage.setItem(STEP, i); } catch { /* private mode */ } });
const missile = new Missile(gfx.scene, {
  cue(s, vol, id) { if (quiet()) return; snd.play(s, vol * (GAIN[s] || 1), 1, 0, 'emote'); },
  puff(p, s) { fx.cig(p, s); }, aim: () => sim ? groundSpot(level.world, rp, sim.vel, t3.set(-Math.sin(sim.view), 0, -Math.cos(sim.view))) : groundSpot(level.world, spot.p, NONE, t3.set(-Math.sin(spot.yaw), 0, -Math.cos(spot.yaw))),
  bang(p) { fx.boom(p, false, p.y); if (!quiet()) snd.play('crash', 0.42, rnd(0.94, 1.05), sim ? pan(p) : 0); if (sim) shake = Math.max(shake, 0.4); },
  end() { if (screen === 'fly' && sim?.landed && !sim.composed) { sim.composed = true; sim.award('COMPOSED', 50); } }, stop() { snd.cut('emote'); }
});
const NONE = V(), quiet = () => ['home', 'free', 'camp', 'board', 'settings', 'room'].includes(screen);
const GAIN = { clap: 3, sip: 2.4, lighter: 1.8, guitar: 1.6, thud: 0.7, crash: 0.7, exhale: 1.4 };
const tank = makeTank(); gfx.scene.add(tank);
const launcher = new Launcher(gfx.scene); launcher.root.visible = false;
const arena = new Arena(gfx);
const blast = new Blast({ gfx, fx, snd, tank, missile, flames: id => FLAMES[id] || FLAMES.fire, world: () => level.world, pan: p => pan(p), shake(k) { shake = Math.max(shake, k); }, hit(own, p, pw, again, sound) { // the missile touches the tank
  const d = p.distanceTo(gfx.cam.position); snd.play(sound || 'blast', own ? 1 : 0.85 * clamp(1 - d / 190, 0.06, 1) ** 2, rnd(0.97, 1.03) - (pw - 1) * 0.08, own ? 0 : pan(p), 'blast'); if (own) { shake = 1.1 + pw * 0.45; if (input.touch && !clip.on) navigator.vibrate?.([70, 40, 160]); } else shake = Math.max(shake, clamp(1.1 - d / 70, 0, 1)); } });
const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 8), new THREE.MeshBasicMaterial({ color: '#0a0f08', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); gfx.scene.add(shadow);

// ---- input
const input = new Input($('view'), {
  key(c) {
    snd.unlock(); if (c === 'KeyV' && race.net.R) return void race.voice.toggle();
    if (screen === 'fly') {
      if (race.key(c)) return; if (sim.state === 'done' && skip(c)) return;
      if (c === 'KeyR') restart(); else if (sim.free && (c === 'KeyM' || c === 'Tab')) go('map'); else if (c === 'Escape' || c === 'KeyP') setPause(true); else if (c === 'KeyE') ringDown(); else if (/^Digit[1-4]$/.test(c)) emote(D.emotes4[+c[5] - 1]);
      return;
    }
    if (screen === 'clip') return clip.key(c);
    if (screen === 'map' && ['Escape', 'KeyM', 'Tab', 'KeyP'].includes(c)) return go('resume');
    if (screen === 'pause' && (c === 'Escape' || c === 'KeyP') && performance.now() - pausedAt > 250) return go('resume');
    if ((screen === 'pause' || screen === 'result') && c === 'KeyR') return go('restart');
    if (screen === 'result' && c === 'Escape') return go('board');
    if (c === 'Escape' && ['camp', 'board', 'shop', 'settings', 'help'].includes(screen) || c === 'Escape' && ['room', 'free'].includes(screen) && !race.net.R) return go(screen === 'settings' || screen === 'help' ? 'back' : screen === 'board' ? 'camp' : 'home');
    if (c === 'ArrowDown' || c === 'ArrowUp' || c === 'ArrowLeft' || c === 'ArrowRight') {
      const b = [...$(screen)?.querySelectorAll('button:not(:disabled),input,a') || []].filter(e => e.offsetParent); if (!b.length || document.activeElement?.type === 'range' && /Left|Right/.test(c)) return;
      const i = b.indexOf(document.activeElement), d = /Down|Right/.test(c) ? 1 : -1, tile = j => b[j]?.classList.contains('good'); b[/Down|Up/.test(c) && tile(i) && tile(i + d * 3) ? i + d * 3 : (i + d + b.length) % b.length].focus(); // the shop's tiles stand in threes
    }
  },
  up() { ringUp(); }, pick(i) { ringPick(i); }, tap() { snd.unlock(); skip(); }, device() { document.body.classList.toggle('touch', input.touch); hints(); }
});
let pausedAt = 0, loads = 0; // rooms with friends; stays out of the way until one is opened
const race = new Race({ launcher, blast, gfx, fx, water, snd, missile, input, save, D, GAIN, fmt, num, msg, show, menu, go, rp, openShop: b => openShop(b), pan: p => pan(p), full, prefetch(id) { if (id) fetchLevel(id).catch(() => {}); }, resume() { setPause(false); }, pause() { setPause(true); }, shake(k) { shake = Math.max(shake, k); }, icon: id => skinIcon(skinById(id)), fetchLevel: id => fetchLevel(id),
  async load(id, meta) { await useLevel(id, levelOf(id).name); sim = new Sim(level.world, meta(level)); restart(true); },
  free: { again: freeAgain, arena, tank }, get sim() { return sim; }, get level() { return level; }, get screen() { return screen; }, get app() { return app; }, get acc() { return acc; } });
const app = makeApp({ screen: () => screen, go, note: s => race.note(s), snd, esc: () => input.on.key('Escape') }); makeMove({ app, D, snd }); // app: only in the Android app
document.body.classList.toggle('touch', input.touch);
addEventListener('pointerdown', () => snd.unlock(), true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (screen === 'fly') setPause(true); snd.suspend(true); } else snd.suspend(false); });

// ---- levels
const cache = new Map();
async function fetchLevel(id) {
  if (cache.has(id)) return cache.get(id);
  const get = () => fetch(`assets/levels/${id}.bin`); const r = await get().catch(() => new Promise(r => setTimeout(r, 900)).then(get)); // one more go on a bad connection
  if (!r.ok) throw new Error('level ' + r.status);
  const { meta, geos } = parseLevel(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const o = { id, meta, geo: geos.solid, world: new World(geos.solid) }; cache.set(id, o);
  if (cache.size > 3) for (const k of cache.keys()) if (k !== id && k !== 'green-halt' && k !== level?.id) { cache.delete(k); break; } return o;
}
const frame = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); setTimeout(r); }); });
async function useLevel(id, name) {
  const n = ++loads; blast.quiet(); quality.rest(); if (level?.id !== id) {
    show('load'); $('lName').textContent = name; $('lErr').textContent = ''; await frame();
    let l; try { l = await fetchLevel(id); } catch (e) { $('lErr').textContent = 'Could not load this route. Check the connection and reload the page.'; throw e; }
    if (n !== loads) throw new Error('stale'); level = l; gfx.setLevel(level.meta, level.geo); const t = level.meta.target; tank.position.set(...t.p); tank.rotation.y = t.yaw || 0;
    const g = level.world.ray(t1.set(t.p[0], t.p[1] + 3, t.p[2]), t2.set(0, -1, 0), 14); if (g) tank.position.y = g.point.y + 1.28;
    await arena.warm(level); if (n !== loads) throw new Error('stale');
  }
  fx.clear(); water.look(gfx.u); blast.reset(); arena.clear(); lv = levelOf(id); document.body.classList.toggle('free', !!level.meta.arena);
}
const isFull = () => !!document.fullscreenElement, canFull = !window.OWT && !!(document.fullscreenEnabled && document.documentElement.requestFullscreen); let keepBars = false; // whoever left full screen by the button does not get it back with every launch
const enterFull = () => document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
function full() { if (input.touch && canFull && !isFull() && !keepBars) enterFull(); }
function toggleFull() { if (isFull()) { keepBars = true; document.exitFullscreen().catch(() => {}); } else { keepBars = false; enterFull(); } }
document.body.classList.toggle('nofull', !canFull);
document.addEventListener('fullscreenchange', () => { document.querySelectorAll('.fs').forEach(b => { b.textContent = isFull() ? 'Exit full screen' : 'Full screen'; }); if (!isFull() && screen === 'fly') setPause(true); }); // Escape leaves full screen without telling the game
async function play(id) {
  const l = levelOf(id), A = isArena(id); full();
  await useLevel(id, l.name); const s = A && level.meta.arena.starts.find(s => s.name === freeBest(id).start); sim = new Sim(level.world, s ? { ...level.meta, start: s } : level.meta); restart(true); launcher.aim(0); if (A) D.lastFree = id; else D.last = id; save.write();
}
function restart(fresh) {
  if (race.on && fresh !== true) return race.reset(); if (!sim) return; if (sim.free && fresh !== true && sim.state !== 'ready') return freeAgain(); sim.reset(); sim.reset(); missile.stop(); fx.clear(); water.clear(); blast.reset(); splits = []; acc = deadT = doneT = 0; shake = 0; slow = 1; relaunch = true; input.clear(); input.ahead(); cam.pitch = cam.side = 0; cam.far = 1; cam.snap = true; offT = 9; nearWas = 99; launcher.hull.scale.x = race.on ? 0.75 : 1; launcher.paint(race.on ? race.hull : '#4f6f86'); launcher.place(level.world, sim.meta.start, sim.meta.id); snap(); rec.on = !race.on; rec.reset(sim.meta.start);
  shownStyle = 0; $('style').lastChild.textContent = '0'; pops.clear(); comboEnd = 0; $('combo').className = ''; arena.set(level, sim, sim.free ? freeBest(level.id).found : null); $('split').textContent = ''; $('split').className = 'px'; msg(''); show('fly');
}
let shownStyle = 0;
// ---- freestyle
const freeBest = id => D.free.maps[id] ||= { combo: 0, trick: 0, trickName: '', shot: 0, shotName: '', found: [], start: '' };
const drain = () => sim.ev.splice(0).forEach(event);
// flying again at once: from the last place, or with start from there
function freeAgain(start) { if (screen !== 'fly') show('fly'); blast.reset(); missile.stop(); input.clear(); relaunch = true; doneT = deadT = 0; skipped = false; acc = 0; msg(''); if (start) { launcher.place(level.world, start, level.id); sim.free.from(start); } else sim.free.again(); cam.snap = true; snap(); rec.tick(sim, true); if (start) rec.add({ type: 'place', start }); drain(); }
function freeStart(s) { freeBest(level.id).start = s.name; save.write(); if (race.on && sim.state === 'ready') return show('fly'); if (sim.state === 'ready') sim.state = 'fly'; freeAgain(race.on ? race.at(s) : s); launcher.aim(1); }
function fillMap() {
  const b = freeBest(level.id), n = level.meta.arena.targets.filter(t => t.secret).length, low = s => s && s[0] + s.slice(1).toLowerCase(), row = (k, v, w) => `<p><span>${k}</span><b>${v ? num(v) : '-'}</b><small>${w || ''}</small></p>`;
  drawMap({ id: level.id, meta: level.meta, sim, best: b, found: b.found, pick: freeStart }); $('mName').textContent = lv.name;
  $('mBest').innerHTML = row('Best combo', b.combo) + row('Best trick', b.trick, low(b.trickName)) + row('Best shot', b.shot, b.shotName) + (n ? `<p><span>Hidden tanks</span><b>${b.found.length} of ${n}</b><small></small></p>` : '');
}
const freestyle = makePlay({ D, save, snd, race, play, go }); race.c.play = freestyle;
// a few coins for flying well, no more than DAILY a day: it is for fun, not for income
const DAILY = 150; function freePay(pts) { const F = D.free, day = new Date().toISOString().slice(0, 10); if (F.day !== day) { F.day = day; F.coins = 0; } const n = Math.min(DAILY - F.coins, Math.floor(pts / 100)); if (n > 0) { F.coins += n; D.scrap += n; } }
let comboEnd = 0, comboN = -1; const comboSay = (n, w, cls) => { const c = $('combo'); c.className = cls; c.children[0].textContent = n; c.children[1].textContent = ''; c.children[2].textContent = w; comboEnd = 1.6; comboN = -1; };
function comboTick(dt) {
  const C = sim.tricks.combo, el = $('combo'); if (!C || !C.pts) { if (comboEnd > 0 && (comboEnd -= dt) <= 0) el.className = ''; return; }
  if (comboEnd > 0 || !el.className) { el.className = 'on'; comboEnd = 0; comboN = -1; el.children[2].textContent = ''; } const p = Math.round(C.pts);
  if (p !== comboN) { if (comboN >= 0 && p - comboN > 40) { el.classList.remove('up'); void el.offsetWidth; el.classList.add('up'); } comboN = p; el.children[0].textContent = num(p); el.children[1].textContent = C.mult > 1 ? 'x' + C.mult : ''; }
  el.children[3].style.transform = `scaleX(${clamp(1 - (sim.time - C.t) / sim.tricks.window, 0, 1).toFixed(3)})`;
}
function freeEvent(e) {
  if (race.tag) return;
  const b = freeBest(level.id), t = sim.tricks.best; if (t && t.pts > b.trick) { b.trick = t.pts; b.trickName = t.name; }
  if (e.type === 'bank') { const rec = e.pts > b.combo && e.n > 1; if (e.pts > b.combo) b.combo = e.pts; if (e.pts >= 60) { comboSay('+' + num(e.pts), rec ? 'Best combo' : '', 'bank'); snd.play('clank2', 0.25, 1.5); } freePay(e.pts); save.write(); }
  else if (e.type === 'lost') { if (e.pts >= 60) comboSay(num(e.pts), 'Lost', 'lost'); }
  else if (e.type === 'target') {
    const q = sim.free.targets[e.i]; effect(e); doneT = 0; skipped = false; let w = '';
    if (e.shot > b.shot) { b.shot = e.shot; b.shotName = q.name; w = 'Best shot'; } if (q.secret && !b.found.includes(q.name)) { b.found.push(q.name); w = 'Hidden tank found'; } if (w) $('combo').children[2].textContent = w; save.write();
  }
  race.freeEvent?.(e);
}
const snap = () => { pp.copy(sim.pos); pn.copy(sim.nose); lastTail.copy(sim.pos).addScaledVector(sim.nose, -1.6); };
function setPause(on) { if (on === (screen === 'pause')) return; if (on) { pausedAt = performance.now(); input.clear(); $('pName').textContent = lv.name; $('pNote').textContent = race.arena ? 'The others fly on.' : 'The race goes on.'; document.querySelector('#pause [data-go=end]').textContent = race.net.local ? 'End round' : race.arena ? 'End round for all' : 'End race for all'; $('pClip').style.display = sim.free && !race.on && rec.n > 240 ? '' : 'none'; show('pause'); snd.hush(); } else { input.clear(); show('fly'); } }
const canEmote = () => screen === 'fly' && sim?.state === 'fly' && !race.watching;
function emote(id) { if (!canEmote() || !D.emotes.includes(id)) return; if (D.emote !== id) { D.emote = id; save.write(); } missile.play(id); rec.add({ type: 'emote', id }); }
// the emote ring: opens while E (or the button) is held, a quick tap plays the last one. The flight goes on meanwhile
const RING = { on: false, down: false, t: 0, i: -1 };
let squeakT = -9; const squeak = () => { if (D.skin === 'duck' && clock - squeakT > 1.4) { squeakT = clock; snd.play('squeak', 0.5, rnd(0.92, 1.1)); } };
function ringDown() { if (!canEmote()) return; Object.assign(RING, { down: true, t: 0, i: D.emotes4.indexOf(D.emote) }); input.ring = true; }
function ringShow() { if (!RING.on) { RING.on = input.still = true; $('ring').classList.add('on'); } drawRing($('ringIn'), D.emotes4.map(e => e && emoteById(e)), RING.i, { keys: !input.touch }); $('ringName').textContent = D.emotes4[RING.i] ? emoteById(D.emotes4[RING.i]).name : ''; }
function ringPick(i) { if (!RING.down || RING.on && RING.i === i) return; if (D.emotes4[i]) RING.i = i; ringShow(); }
function ringUp(play = true) { if (!RING.down) return; const id = D.emotes4[RING.i] || D.emote; RING.down = RING.on = input.ring = input.still = false; $('ring').classList.remove('on'); $('ringKnob').style.transform = ''; if (play) emote(id); }
function ringTick(dt) { if (!RING.down) return; if (!input.ring || !canEmote()) return ringUp(false); if ((RING.t += dt) > 0.17 && !RING.on) ringShow(); }

// ---- screens
for (const b of document.querySelectorAll('.list button')) b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') b.focus({ preventScroll: true }); });
function show(s) { if (screen === 'shop' && s !== 'shop') shop.left(); screen = s; race.halt(s); if (input.touch) document.activeElement?.blur(); document.body.dataset.screen = s; hints(); input.active = s === 'fly' && !race.watching; if (s !== 'fly') { ringUp(false); snd.hush(); } if (s !== 'load' && s !== 'fly' && !input.touch) $(s).querySelector(s === 'shop' ? '.good.sel' : s === 'board' ? '.row.cur' : s === 'camp' ? '.card.cur' : s === 'free' ? '#fGo' : 'button')?.focus({ preventScroll: false }); app?.on(s); }
// the next one without a time, first in the campaign that was played last
const nextLevel = () => { const last = LEVELS.find(l => l.id === D.last), open = LEVELS.filter(l => !D.best[l.id]); return open.find(l => last && campOf(l) === campOf(last)) || open[0] || last || LEVELS[0]; };
async function menu(s) { sim = null; blast.reset(); input.clear(); missile.stop(); if (document.body.dataset.menu !== '1' || level?.id !== 'green-halt') { await useLevel('green-halt', 'One Way Trip'); } fx.clear(); water.clear(); missile.setSkin(D.skin); menuT = 0; camSnap = true; nextIdle = rnd(3, 5); show(s); }
let camSnap = true;
async function go(to) {
  if (screen === 'shop' && to === 'home' && shop.back) { snd.play('click', 0.28); return shop.back(); } if (race.go(to)) return;
  snd.unlock(); if (to !== 'play' && to !== 'resume' && to !== 'restart' && to !== 'next') snd.play('click', 0.28);
  if (to === 'full') return toggleFull(); if (to === 'clip') return void ((screen === 'result' || screen === 'pause') && !race.on && clip.open(screen));
  if (to === 'back') to = prevScreen === 'pause' ? 'pause' : 'home';
  if (to === 'settings' || to === 'help') prevScreen = screen;
  if (to === 'play') return play(nextLevel().id); if (to === 'resume') { if (screen !== 'map') return setPause(false); input.clear(); return show('fly'); } if (to === 'restart') return restart();
  if (to === 'next') { const i = LEVELS.indexOf(lv); return play(LEVELS[(i + 1) % LEVELS.length].id); }
  if (to === 'map') { if (!sim?.free || race.tag) return; if (screen === 'fly') { pausedAt = performance.now(); input.clear(); snd.hush(); } fillMap(); return show('map'); }
  if (to === 'free') freestyle.fill();
  if (to === 'pause') return show('pause');
  if (to === 'camp') fillCamps(); if (to === 'board') fillBoard(campOf(sim && lv || nextLevel())); if (to === 'shop') shop.open(); if (to === 'settings') fillSet(); if (to === 'help') fillKeys(); if (to === 'home') fillHome();
  if (sim && to !== 'settings' && to !== 'help') return menu(to); show(to);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
function fillHome() { $('nextName').textContent = nextLevel().name; }
const delivered = camp => { const all = LEVELS.filter(l => campOf(l) === camp); return [all, all.filter(l => D.best[l.id]).length]; };
let campAt = 0; // the campaign looked at last
function fillCamps() {
  const N = $('cards'), cur = campAt || campOf(nextLevel()); N.textContent = '';
  CAMPAIGNS.forEach((name, i) => { const [all, n] = delivered(i + 1), b = document.createElement('button'); b.className = 'card' + (i + 1 === cur ? ' cur' : ''); b.innerHTML = `<b class="px">${i + 1}</b><span class="px">Campaign ${i + 1}<small>${name}</small></span><i class="px">${n}/${all.length}</i>`; b.prepend(campArt[i]); b.onclick = () => { snd.play('click', 0.28); fillBoard(i + 1); show('board'); }; N.append(b); });
}
function fillBoard(camp) {
  const [all, n] = delivered(campAt = camp); $('bName').innerHTML = `Campaign ${camp}<small>${CAMPAIGNS[camp - 1]}</small>`; $('bCount').textContent = `${n} of ${all.length} delivered`;
  const R = $('rows'); R.textContent = ''; const next = nextLevel(), cur = all.includes(next) ? next : all.find(l => !D.best[l.id]) || all[0];
  R.scrollTop = 0; all.forEach((l, k) => { const i = LEVELS.indexOf(l), b = document.createElement('button'), r = D.best[l.id]; b.className = 'row' + (l === cur ? ' cur' : ''); b.innerHTML = `<span class="no">${i + 1}</span><img class="shot" src="assets/maps/${l.id}-s.jpg" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span class="nm">${l.name}</span><span class="via">${l.via}</span><span class="n best">${r?.t ? fmt(r.t) : NO_TIME}</span><span class="n sty">${r ? num(r.style) : ''}</span><i class="medal m${r?.t ? medalFor(l, r.t) : 0}"></i>`; b.onclick = () => play(l.id); R.append(b); flap(b.querySelector('.nm'), k); });
}
// split-flap letters settling, once per visit
function flap(el, i) { const w = el.textContent, A = 'ABCDEFGHIKLMNOPRSTUW'; let k = -i * 0.8; const f = () => { k += 1.4; if (k >= w.length || !el.isConnected) { el.textContent = w; return; } el.textContent = [...w].map((c, j) => j < k || c === ' ' ? c : A[Math.random() * A.length | 0].toLowerCase()).join(''); setTimeout(f, 28); }; f(); }
const shop = makeShop({ D, save, missile, fx, snd, num, input, boom(id) { if (id) blast.preview(id, t1.copy(spot.p).setY(spot.p.y - 1.4), spot.yaw + 0.7); else { blast.reset(); fx.clear(); } }, look() { race.look?.(); }, puffAt() { fx.puff(t1.copy(spot.p).setY(spot.p.y - 1.4), 7, 3, 0.8, 1); } });
function openShop(back) { shop.open(back); return sim ? menu('shop') : show('shop'); } // Back and Escape call back()
// settings
function apply() { const s = D.set; snd.volume(s.vol / 100); input.plane = s.plane; const n = s.sharp ? 900 : 372; if (gfx.lines !== n) { gfx.lines = n; gfx.resize(); } quality.mode(s.gfx); }
function fillSet() {
  const s = D.set; for (const [i, k, u] of [['sVol', 'vol', ''], ['sVoice', 'voice', '']]) { const e = $(i); e.value = s[k]; e.nextElementSibling.textContent = s[k] + u; e.oninput = () => { s[k] = +e.value; e.nextElementSibling.textContent = s[k] + u; apply(); save.write(); }; }
  document.querySelectorAll('.tg').forEach(b => { const k = b.dataset.set, w = () => { b.lastChild.textContent = s[k] ? 'On' : 'Off'; b.lastChild.className = s[k] ? '' : 'off'; }; w(); b.onclick = () => { s[k] = !s[k]; w(); apply(); save.write(); fillKeys(); snd.play('click', 0.28); }; });
  { const b = $('sGfx'), G = ['auto', 'low', 'high'], w = () => { b.lastChild.textContent = { low: 'Low', high: 'High' }[s.gfx] || 'Auto'; }; w(); b.onclick = () => { s.gfx = G[(G.indexOf(s.gfx) + 1) % 3]; w(); apply(); save.write(); snd.play('click', 0.28); }; } fillKeys();
}
function fillKeys() {
  const p = D.set.plane; $('keys').innerHTML = $('keys2').innerHTML = (input.touch ? [['Left thumb', `turns the nose, pull ${p ? 'down' : 'up'} to raise it`], ['Go', 'hold it to burn'], ['Emote', 'tap: the last one, hold: pick'], ['Restart', 'at once'], ['Microphone', 'on and off in a room']] : [['Left, right', 'turn the nose, A and D too'], [p ? 'Down' : 'Up', `nose up, ${p ? 'S' : 'W'} too`], [p ? 'Up' : 'Down', `nose down, ${p ? 'W' : 'S'} too`], ['Space', 'hold it to burn'], ['E', 'last emote, hold to pick with WASD'], ['R', 'restart at once'], ['M', 'map in freestyle'], ['V', 'mic on and off in a room'], ['Esc', 'pause']]).map(a => `<span><b>${a[0]}</b> ${a[1]}</span>`).join('');
}
// touch corner buttons
$('cMap').onclick = () => go('map'); $('cPause').onclick = () => setPause(true); $('cRestart').onclick = () => restart();
{ const b = $('cEmote'); let id = null, x = 0, y = 0; // hold it and slide the thumb: the dot in the ring follows
  b.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; x = e.clientX; y = e.clientY; try { b.setPointerCapture(id); } catch { /* synthetic */ } b.classList.add('on'); ringDown(); });
  b.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const a = e.clientX - x, c = e.clientY - y, l = Math.hypot(a, c), k = Math.min(1, 30 / (l || 1)); $('ringKnob').style.transform = `translate(${a * k}px,${c * k}px)`; if (l > 18) ringPick(Math.abs(a) > Math.abs(c) ? a > 0 ? 1 : 3 : c > 0 ? 2 : 0); });
  const up = ok => e => { if (e.pointerId !== id) return; id = null; b.classList.remove('on'); ringUp(ok); }; b.addEventListener('pointerup', up(true)); b.addEventListener('pointercancel', up(false)); b.addEventListener('lostpointercapture', up(false)); }
// for whoever never finished a level: a pulse on the control that is needed next, one at a time, until it was used once
const known = { go: false, steer: false };
function hints() {
  const b = document.body.dataset, h = screen !== 'fly' || race.watching || race.on && sim?.state !== 'fly' || Object.keys(D.best).length || D.open ? '' : !known.go ? 'go' : !known.steer ? 'steer' : ''; if ((b.hint || '') === h) return; if (h) b.hint = h; else delete b.hint;
}
function learn(i) { if (known.go && known.steer) return; if (sim.state === 'fly') { if (sim.thrusting) known.go = true; if (known.go && Math.abs(i.x) + Math.abs(i.y) > 0.3) known.steer = true; } hints(); }
let msgT = 0; function msg(s, t = 0, c = '') { const m = $('msg'); if (m.textContent !== s) m.textContent = s; m.className = 'px ' + c; msgT = t; }

// ---- events from the simulation
const WHY = { wall: 'SIGNAL LOST', water: 'SUNK', mover: 'MIND THE GAP', arc: 'ZAPPED', airspace: 'OFF THE MAP', kill: 'SIGNAL LOST' };
const pan = p => t1.copy(p).sub(gfx.cam.position).normalize().dot(right) * 0.7;
// what an event looks and sounds like, also when a clip shows it again
function effect(e) {
  switch (e.type) {
    case 'launch': launcher.fire(); fx.muzzle(launcher.muzzle(t1), t2.copy(sim.vel).normalize()); fx.puff(t1.copy(launcher.home).setY(launcher.home.y + 0.3), 14, 9, 1.3, 1); snd.play('launch', 0.8); shake = 0.7; if (!clip.on) cam.far = 1; break;
    case 'burn': if (offT > 0.35 && sim.time - sim.shot > 0.6) snd.play('ignite', 0.4, rnd(0.95, 1.06)); break;
    case 'takeoff': missile.stop(); if (sim.time > 0.2) fx.puff(t1.copy(sim.pos).setY(sim.pos.y - 1.4), 16, 9, 1.6); break;
    case 'land': fx.puff(t1.copy(sim.pos).setY(sim.pos.y - 1.4), 16, 9, 1.7); snd.play('land', clamp(0.35 + e.hard / 18, 0.35, 1), rnd(0.94, 1.05)); if (e.hard > 2) squeak(); shake = Math.max(shake, e.hard / 40); break;
    case 'bump': if (e.vn > 2) { snd.play('bump' + (1 + Math.random() * 3 | 0), clamp(e.vn / 16, 0.12, 0.85), rnd(0.88, 1.1)); squeak(); fx.bump(t1.copy(sim.pos).addScaledVector(e.n, -0.5), e.n); shake = Math.max(shake, e.vn / 34); } break;
    case 'skip': water.splash(sim.pos, sim.vel, sim.wetY, e.vn, sim.tide); snd.play('splash', clamp(e.vn / 32, 0.1, 0.45), rnd(1.25, 1.5)); shake = Math.max(shake, e.vn / 60); break;
    case 'crash': missile.stop(); boomAt.copy(sim.pos); fx.boom(sim.pos, false, sim.pos.y - 6); snd.play(e.reason === 'water' ? 'splash' : 'crash', 0.75, rnd(0.94, 1.05)); shake = 1; deadT = 0; break;
    case 'door': snd.play('clank' + (1 + Math.random() * 4 | 0), 0.5, 0.7); break;
    case 'emote': missile.play(e.id); break;
    case 'target': arena.put(tank, e.i, sim.time); sim.target.copy(tank.position); // falls through
    case 'win': blast.hit(sim.pos, sim.vel, true, D.explosion); missile.stop(); snd.hush(); break;
    case 'ring': snd.play('click', 0.3, 2); break;
  }
}
function event(e) {
  rec.add(e); switch (e.type) {
    case 'crash': effect(e); msg(race.crashed() ? 'NO MISSILES LEFT' : WHY[e.reason] || WHY.wall, 9); break;
    case 'respawn': input.ahead(); msg(''); snap(); cam.pitch = sim.steady().k ? cam.pitch : 0; break;
    case 'checkpoint': { splits[e.i] = sim.time; const b = D.best[lv.id]?.splits?.[e.i], s = $('split'); if (b) { const d = sim.time - b; s.textContent = `${d < 0 ? '-' : '+'}${dec(Math.abs(d))}`; s.className = 'px ' + (d < 0 ? 'ahead' : 'late'); splitT = 1.6; } break; }
    case 'style': pops.add(e); break;
    case 'win': win(); break;
    case 'bank': case 'lost': case 'target': freeEvent(e); break;
    default: effect(e);
  }
}
let splitT = 0;
const pops = makePops({ snd, num });
let result = null, skipped = false;
// a key or tap ends the view of the wreck; R and N at once, others not in the first moments, when somebody may still be steering
function skip(c) { if (sim?.state !== 'done' || screen !== 'fly' || c === 'KeyR' || c === 'Escape' || c === 'KeyP') return false; if (c === 'KeyN' && !race.on && !sim.free) { go('next'); return true; } if (doneT > 0.7 && (!c || ['Space', 'Enter', 'KeyN'].includes(c))) { if (!skipped) { blast.cut(); blast.quiet(); } skipped = true; } return true; }
function win() {
  effect({ type: 'win' }); msg(''); doneT = 0; skipped = false; if (race.on) return race.finish(); const t = Math.floor(sim.time * 100) / 100, old = D.best[lv.id], md = medalFor(lv, t), om = old?.t ? medalFor(lv, old.t) : 0;
  const got = 40 + styleScrap(sim.style) + (old ? 0 : 100) + Math.max(0, md - om) * 50; D.scrap += got; D.runs++;
  result = { t, md, got, old, style: sim.style, log: { ...sim.log }, best: sim.tricks.best, combo: sim.tricks.bestCombo }; const nb = { t: 1e9, style: 0, ...old, r: ROUTE[lv.id] || 1 }; if (t < nb.t) { nb.t = t; nb.splits = splits.slice(); } nb.style = Math.max(nb.style, sim.style); D.best[lv.id] = nb; save.write();
}
function showResult() {
  const r = result, i = LEVELS.indexOf(lv), m = medalTimes(lv); $('rNo').textContent = `No. ${String(i + 1).padStart(2, '0')}`; $('rName').textContent = lv.name; $('rTime').textContent = fmt(r.t); $('rStyle').textContent = num(r.style);
  const set = (el, a, b, better) => { el.textContent = !r.old ? 'First delivery' : better ? `Best yet, was ${b}` : `Best ${b}`; el.className = better && r.old ? 'new' : ''; }; set($('rBest'), r.t, r.old?.t && fmt(r.old.t), r.old?.t && r.t < r.old.t); if (r.old && !r.old.t) $('rBest').textContent = 'First on the new route'; set($('rBestS'), r.style, r.old && num(r.old.style), r.old && r.style > r.old.style); if (!r.old) $('rBestS').textContent = '';
  $('rLog').innerHTML = Object.entries(r.log).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `<li><span>${k[0] + k.slice(1).toLowerCase()}</span><span>${num(v)}</span></li>`).join('');
  $('rTrick').textContent = trickLine(r.best, r.combo, num); $('rMedal').firstChild.className = 'm' + r.md; $('rMedal').lastChild.textContent = ['No medal', 'Bronze', 'Silver', 'Gold'][r.md]; $('rNext').textContent = r.md < 3 ? `${['Bronze', 'Silver', 'Gold'][r.md]} at ${fmt(m[2 - r.md])}` : ''; $('rScrap').textContent = `+${r.got} scrap`;
  $('aNext').textContent = i < LEVELS.length - 1 ? 'Next' : 'First route'; input.clear(); show('result');
}

// ---- camera
const spot = { p: V(), yaw: 0 };
function setSpot(m) { const s = m.menu || {}; const q = s.p ? s : { p: at(m.route, 300).p, yaw: 0 }; spot.p.set(...q.p); spot.yaw = q.yaw; const h = level.world.ray(t1.copy(spot.p).setY(spot.p.y + 1), t2.set(0, -1, 0), 200); if (h) spot.p.y = h.point.y + T.stand; }
const cam = { pitch: 0, side: 0, d: 9, far: 0, low: 0, roof: 0, snap: false }; // far: 1 behind the launcher, 0 behind the missile
function flyCam(dt) {
  const c = gfx.cam, v = sim.vel, sp = v.length(), hs = Math.hypot(v.x, v.z), ease = k => 1 - Math.exp(-dt * k), l = input.look; right.set(Math.cos(sim.view), 0, -Math.sin(sim.view));
  // looks up and down along the flight, and a little to the side the nose points to
  const { z: hold, k: held } = sim.steady(), el = clamp(Math.atan2(v.y, Math.max(hs, 9)) * Math.min(1, sp / 18) * 0.6, -0.95, 0.65), far = hold ? held * (1 - hold.follow) : 0; cam.pitch += ((el - 0.1) * (1 - far) + (hold?.pitch || 0) * far - cam.pitch) * ease(3.2); cam.side += (rn.dot(right) * 0.17 * (1 - far) - cam.side) * ease(4);
  const { z: wide, k: wk } = sim.steady(WIDE[lv.id] || []), W = k => wk ? wide[k] * wk : 0; gfx.lift = hold?.light * held || 0;
  if ((l.idle += dt) > 0.5) { const k = ease(3); l.x -= l.x * k; l.y -= l.y * k; }
  cam.far = sim.state === 'ready' ? 1 : Math.max(0, cam.far - dt / 0.65); const behind = cam.far * cam.far * (3 - 2 * cam.far);
  const [yaw, p] = input.orbit(sim.view - cam.side - l.x + behind * 0.42, clamp(cam.pitch + W('pitch') + l.y - behind * 0.12, -1.3, 1.1), dt), q = Math.cos(p); dir.set(-Math.sin(yaw) * q, Math.sin(p), -Math.cos(yaw) * q);
  const tall = innerHeight > innerWidth, up = (tall ? 3 : 2.5) + W('up'); t1.copy(rp); if (behind && sim.state === 'fly') t1.addScaledVector(v, (sim.shot - sim.time) * behind * 0.85); t1.y += up; // the shot runs ahead of the picture for a moment
   const roof = level.world.ray(rp, UP, up + 0.5); if (roof) t1.y = rp.y + Math.max(0.2, roof.distance - 0.5);
  let d = (tall ? 11 : 9.5) + W('back') + Math.min(5, sp * 0.03) + behind * 3.6; const h = sim.doors.ray(t1, t2.copy(dir).negate(), d + 0.6); if (h) d = Math.max(1.4, h.distance - 0.6); if (cam.snap) { cam.d = d; cam.snap = false; } cam.d += (d - cam.d) * (d < cam.d && input.turn.on ? 1 : ease(d < cam.d ? 26 : 4)); // turned by hand it meets walls quickly
  c.position.copy(t1).addScaledVector(dir, -cam.d); const w = level.world.closest(c.position, 0.45); if (w) c.position.add(t2.copy(c.position).sub(w.point).normalize().multiplyScalar(0.45 - w.distance));
  under(dt, c.position); c.up.copy(UP); c.lookAt(t1.copy(c.position).add(dir)); c.fov = gfx.baseFov + clamp((sp - 25) / 70, 0, 1) * 11; lens(tall ? 0.12 : 0.04); doShake(dt);
}
// skimming under something that moves: the camera goes under it too
function under(dt, c) {
  let on = false; if (sim.wet > 0) for (const m of level.meta.movers || []) if (m.mat !== 5) for (const b of moverBoxes(m, sim.time)) { const e = k => Math.abs(b.q[0][k]) * b.h[0] + Math.abs(b.q[1][k]) * b.h[1] + Math.abs(b.q[2][k]) * b.h[2], y = b.c[1] - e(1); if (y > rp.y && y < rp.y + 4 && [rp, c].some(p => Math.abs(p.x - b.c[0]) < e(0) + 1 && Math.abs(p.z - b.c[2]) < e(2) + 1)) { cam.roof = on ? Math.min(cam.roof, y) : y; on = true; } }
  cam.low += ((on ? 1 : 0) - cam.low) * (1 - Math.exp(-dt * (on ? 40 : 6))); if (cam.low > 0.01) c.y += (Math.min(c.y, Math.max(rp.y + 0.1, cam.roof - 0.35)) - c.y) * cam.low;
}
// ring: the direction it moves in right now. dots: where it goes from here with the motor off, and what it hits, green where it can stand
const N = 13, dots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false, depthTest: false, transparent: true, opacity: 0.85 }), N + 1); dots.renderOrder = 20; dots.frustumCulled = false; dots.count = 0;
const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 20), new THREE.MeshBasicMaterial({ color: '#ffe21a', fog: false, depthTest: false, transparent: true })); ring.renderOrder = 21; ring.visible = false; gfx.scene.add(dots, ring);
const MX = new THREE.Matrix4(), SC = V(), WHITE = new THREE.Color('#ffffff'), RED = new THREE.Color('#ff4a2a'), GREEN = new THREE.Color('#9dff5a');
function path() {
  dots.count = 0; ring.visible = false; if (!sim || sim.landed || sim.state !== 'fly' || screen !== 'fly') return;
  const p = t1.copy(rp), v = t2.copy(sim.vel), q = gfx.cam.quaternion, eye = gfx.cam.position, h = 1 / 11, l0 = v.length(); let n = 0, skip = 2.6; if (l0 < 2) return;
  ring.visible = l0 > 5; ring.position.copy(p).addScaledVector(v, 45 / l0); ring.quaternion.copy(q); ring.scale.setScalar(eye.distanceTo(ring.position) * 0.019); ring.material.opacity = clamp((l0 - 5) / 10, 0, 1);
  for (let i = 0; i < N; i++) {
    v.multiplyScalar(1 - T.drag * v.length() * h); v.y -= T.gravity * h; const l = v.length() * h, hit = sim.doors.ray(p, t3.copy(v).normalize(), l + 0.5);
    if (hit) { const ok = hit.mat === 5 ? sim.carries(v, hit.normal) : hit.normal.y > 0.7 && -v.dot(hit.normal) < T.land; dots.setMatrixAt(n, MX.compose(t3.copy(hit.point).addScaledVector(hit.normal, 0.2), q, SC.setScalar(clamp(eye.distanceTo(hit.point) * 0.035, 0.5, 5)))); dots.setColorAt(n++, ok ? GREEN : RED); break; }
    p.addScaledVector(v, h); if ((skip -= l) > 0) continue; dots.setMatrixAt(n, MX.compose(p, q, SC.setScalar(eye.distanceTo(p) * (0.013 - i * 0.0004)))); dots.setColorAt(n++, WHITE);
  }
  dots.count = n; dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
}
// moves the picture up without turning the camera, so the missile clears the thumbs on a phone
function lens(k) { const w = gfx.vw, h = gfx.vh; gfx.cam.setViewOffset(w, h, 0, Math.round(h * k), w, h); }
function doShake(dt) { shake = Math.max(0, shake - dt * (1.6 + shake)); if (!D.set.shake || shake <= 0) return; const s = shake * shake * 0.35 + shake * 0.06, t = clock * 40; gfx.cam.position.x += Math.sin(t * 1.3) * s; gfx.cam.position.y += Math.sin(t * 1.7 + 2) * s; gfx.cam.rotateZ(Math.sin(t) * s * 0.05); }
const mc = { p: V(), l: V(), P: V(), L: V(), x: 0, y: 0 };
function menuCam(dt) {
  const c = gfx.cam, y = spot.yaw, f = t1.set(-Math.sin(y), 0, -Math.cos(y)), r = right.set(Math.cos(y), 0, -Math.sin(y)), tall = innerHeight > innerWidth, sh = screen === 'shop'; const sway = Math.sin(clock * 0.11), F = sh && shop.frame(), k = sh ? Math.max(shop.size[1] * innerHeight / F.h, shop.size[0] * innerHeight / F.w) / 2 / Math.tan(gfx.baseFov * 0.8 * Math.PI / 360) : tall ? 11 : 8.5;
  mc.P.copy(spot.p).addScaledVector(f, -k).addScaledVector(r, sh ? 0 : sway * 1.3).add(t2.set(0, (sh ? 0.8 : 1.5) + Math.sin(clock * 0.17) * 0.2, 0));
  mc.L.copy(spot.p).addScaledVector(r, sh ? 0 : tall ? -0.8 : innerHeight < 480 ? -4.3 : -3.1).add(t2.set(0, sh ? shop.size[2] : tall ? 1.1 : 1.4, 0));
  const q = camSnap ? 1 : 1 - Math.exp(-dt * 5); camSnap = false; mc.p.lerp(mc.P, q); mc.l.lerp(mc.L, q); mc.x += ((sh ? innerWidth / 2 - F.x - F.w / 2 : 0) - mc.x) * q; mc.y += ((sh ? innerHeight / 2 - F.y - F.h / 2 : 0) - mc.y) * q; c.setViewOffset(innerWidth, innerHeight, mc.x, mc.y, innerWidth, innerHeight); c.position.copy(mc.p); // in the shop the missile stands in the middle of the room the panel leaves
  const g = level.world.ray(t1.copy(c.position).setY(c.position.y + 6), t2.set(0, -1, 0), 8); if (g && g.distance < 6.8) c.position.y += 6.8 - g.distance; c.lookAt(mc.l); c.fov = gfx.baseFov * 0.8; c.updateProjectionMatrix();
}

// ---- sound that follows the flight
function flightSound(dt) {
  const v = sim.vel.length(), th = sim.thrusting && sim.state === 'fly', k = clamp((v - 8) / 85, 0, 1);
  snd.loop('engine', th ? 0.5 : 0, 0.96 + k * 0.14, th ? 9000 : 900, th ? 0.012 : 0.035); snd.loop('rumble', th ? 0.42 : 0, 0.95 + k * 0.1, 18000, th ? 0.02 : 0.06);
  const near = sim.near < 6 ? 1 - sim.near / 6 : 0; snd.loop('wind', sim.landed ? 0.05 : Math.pow(k, 1.5) * (0.75 + near * 0.5) + 0.02, 0.72 + k * 0.6, 700 + k * 9000 + near * 4000, 0.09); snd.loop('scrape', sim.contact > 0 && v > 8 ? 0.4 : 0, 0.8 + k * 0.5, 9000, 0.03);
  if (sim.wet > 0) water.hiss(v); snd.loop('spray', water.hear * 0.75, 0.8 + water.hear * 0.45, 3500 + water.hear * 12000, 0.05); water.hear = 0;
  let tr = 0; for (const m of level.meta.movers || []) if (m.type === 'train') for (const q of moverBoxes(m, sim.time)) tr = Math.max(tr, 1 - Math.hypot(q.c[0] - rp.x, q.c[1] - rp.y, q.c[2] - rp.z) / 95); snd.loop('train', tr > 0 ? tr * tr * 0.8 : 0, 1, 1200 + tr * 12000, 0.1);
  if (nearWas > 6 && sim.near < 4.5 && v > 32) { snd.play('whoosh', clamp((v - 20) / 70, 0.2, 0.75), rnd(0.9, 1.2), sim.nearPoint ? pan(sim.nearPoint) : 0); nearWas = sim.near; } else if (sim.near > 8) nearWas = 99; else if (sim.near < 4.5) nearWas = sim.near;
  if ((roomT -= dt) < 0) { roomT = 0.15; let n = 0; for (const d of [[0, 1, 0], [1, 0.3, 0], [-1, 0.3, 0], [0, 0.3, 1], [0, 0.3, -1]]) { const h = level.world.ray(rp, t1.set(...d).normalize(), 26); if (h) n += (d[1] === 1 ? 2 : 1) * (1 - h.distance / 40); } roomV += (clamp((n - 1.6) / 3, 0, 1) - roomV) * 0.4; snd.room(roomV * 0.7); }
}

// ---- frame
function update(dt) {
  if (clip.on) return clip.frame(dt); clock += dt; ringTick(dt);
  if (sim && screen !== 'load') {
    const on = race.on && !race.held, live = (screen === 'fly' || on) && !frozen; if (live) {
      const i = race.on && screen !== 'fly' ? {} : pilot ? pilot() : input.read(); if (!pilot && !race.on) { if (!i.go) relaunch = false; else if (relaunch) i.go = false; if (sim.state === 'ready' && i.go) { sim.launch(); rec.tick(sim); } } if (screen === 'fly' && !pilot) learn(i);
      acc += race.on ? race.clock(dt) : Math.min(dt, 0.1) * slow; while (acc >= DT) { acc -= DT; pp.copy(sim.pos); pn.copy(sim.nose); sim.step(i); if (sim.state !== 'ready') rec.tick(sim); if (pilot) Object.assign(i, pilot()); for (const e of sim.ev.splice(0)) event(e); offT = sim.thrusting ? 0 : offT + DT; }
      for (const e of sim.ev.splice(0)) event(e);
      if (sim.state === 'dead') { deadT += dt; if (race.spent) { if (deadT > 1.4) race.retire(); } else if (D.set.again && !race.on && !sim.free) { if (deadT > 1.1) restart(); } /* Auto restart: from the start, not from the checkpoint */ else if (deadT > 0.75) sim.respawn(), rec.tick(sim, true), sim.ev.splice(0).forEach(event); }
      if (sim.state === 'done') { doneT += dt; if (sim.free) { if (doneT > (blast.S1?.show || 0) + 1.5 || skipped) freeBack(); } else if (doneT > blast.view || skipped) race.on ? race.watch() : showResult(); }
    } else if (screen === 'result') doneT += dt;
    const k = clamp(acc / DT, 0, 1); rp.lerpVectors(pp, sim.pos, k); rn.lerpVectors(pn, sim.nose, k).normalize(); if (on) race.frame(dt, clock); if (on || !['pause', 'map', 'settings', 'help'].includes(screen)) { gfx.updateMovers(sim.time); gfx.updateDoors(sim.doors, dt); fly(dt); if (live && (sim.state === 'fly' || sim.state === 'dead')) rec.frame(k, gfx.cam, gfx.baseFov, rp); if (arena.on) { if (!blast.on) tank.visible = false; arena.update(clock); } } hud(dt); if (live) flightSound(dt); if (sim.state === 'done' || sim.state === 'watch') snd.hush(); if (on || !['pause', 'map', 'settings', 'help'].includes(screen)) blast.sound();
  } else if (screen !== 'load') {
    menuT += dt; launcher.root.visible = false; right.set(Math.cos(spot.yaw), 0, -Math.sin(spot.yaw)); missile.root.visible = true; dots.count = 0; ring.visible = false; missile.finMat.emissiveIntensity = 0; missile.update(dt, spot.p, UP, right, clock); if (screen === 'shop') { shop.busy(!!missile.emote); missile.root.visible = shop.tab !== 'explosions'; } if (!missile.emote && screen !== 'shop' && menuT > nextIdle) { missile.play(Math.random() < 0.6 ? 'smoke' : D.emotes[Math.random() * D.emotes.length | 0]); nextIdle = menuT + rnd(13, 19); }
    menuCam(dt); shadowAt(spot.p); if (!missile.root.visible) { shadow.visible = false; blast.previewUpdate(dt); gfx.updateMovers(clock); fx.update(dt); return; } const g = missile.glowK; gfx.flame.intensity = g * 6; gfx.flame.position.copy(spot.p).add(t1.set(0, 0.6, 0)).addScaledVector(gfx.cam.getWorldDirection(t2), -1); fx.tips(missile.tips(), false); gfx.updateMovers(clock); fx.update(dt);
  }
}
let relaunch = false, pilot = null;
function freeBack() { blast.reset(); doneT = 0; skipped = false; sim.respawn(); cam.snap = true; rec.tick(sim, true); drain(); }
function fly(dt) {
  const s = sim, on = s.state === 'fly' || s.state === 'ready', bt = blast.update(dt); missile.root.visible = on; document.body.classList.toggle('hit', s.state === 'done'); launcher.update(dt); dots.count = 0; ring.visible = false;
  wake.step(dt, s.state === 'fly' && s.wet > 0, rp, s.vel, s.wetY, s.wet > 0 ? s.tide : null, s.time); water.update(dt, s.time);
  if (s.state === 'watch') { shadow.visible = false; gfx.flame.intensity = 0; race.follow(dt); doShake(dt); blast.lamp(gfx.flame); fx.tips(missile.tips(), false); fx.update(dt); return; }
  if (s.state === 'done') { // the last metres into the tank, then the view of the wreck
    if (blast.held) { missile.root.visible = true; if (blast.state === 'show') blast.pose(missile, dt, clock); else missile.update(dt, blast.mp, blast.mn, right, clock); } if (!clip.on || !clip.wreck(dt)) blast.camera(dt, s.view, screen === 'result'); if (!blast.still) doShake(dt); gfx.flame.intensity = 0; blast.lamp(gfx.flame); shadow.visible = false; fx.tips(missile.tips(), false); fx.update(bt); return;
  }
  if (s.state === 'dead') { if (clip.on) clip.eye(dt); else doShake(dt); shadow.visible = false; gfx.flame.position.copy(boomAt); gfx.flame.intensity = Math.max(0, 400 * (1 - deadT * 3)); fx.tips(missile.tips(), false); fx.update(dt); return; }
  if (s.state === 'ready' && launcher.k < 1) { launcher.aim(launcher.k + dt / 0.9); launcher.pose(rp, rn); } // rolls up and raises the barrel
  if (clip.on) clip.eye(dt); else flyCam(dt); path();
  missile.update(dt, rp, rn, right, clock); missile.root.updateMatrixWorld(); missile.tail(tail); const th = s.thrusting;
  if (th) fx.exhaust(lastTail, tail, rn, s.vel, missile.skin.flame || 'fire', dt); lastTail.copy(tail); if (s.burn && th) fx.scorch(s.burn);
  const f = missile.finMat; f.emissiveIntensity += ((th ? 1 : 0) - f.emissiveIntensity) * (1 - Math.exp(-dt * 20)); gfx.flame.position.copy(tail); gfx.flame.intensity = th ? 46 * rnd(0.8, 1.15) : 0; if (missile.glowK && !th) { gfx.flame.intensity = missile.glowK * 6; gfx.flame.position.copy(rp).add(t1.set(0, 0.6, 0)).addScaledVector(dir, -1); }
  fx.tips(missile.tips(), !s.landed && s.vel.length() > 45); if (s.state === 'ready') shadow.visible = false; else shadowAt(rp); fx.update(dt);
}
function shadowAt(p) { const S = t2.copy(gfx.u.uSun.value).negate(), h = level.world.ray(p, S, 70); shadow.visible = !!h; if (!h) return; shadow.position.copy(h.point).addScaledVector(h.normal, 0.06); t1.copy(h.point).add(h.normal); shadow.up.copy(UP); shadow.lookAt(t1); const k = 1 - h.distance / 70; shadow.scale.set(0.65, sim ? 0.9 : 1.3, 1); shadow.material.opacity = 0.42 * k; }
const blocked = p => { t1.set(...p).sub(sim.pos); const l = t1.length(); return !!level.world.ray(sim.pos, t1.divideScalar(l || 1), l); };
const put = (e, s) => { if (e.textContent !== s) e.textContent = s; }; // the same text again costs a layout too
const S3 = V(), guideP = V(); let guide = 0, guideT = 0;
function hud(dt) {
  if (screen !== 'fly') return; const s = sim; if (s.free) comboTick(dt); if (race.on) race.tags(); put($('time'), fmt(race.on ? race.face(s.time) : s.time)); if (shownStyle !== s.style) { shownStyle = Math.min(s.style, shownStyle + Math.max(1, Math.ceil((s.style - shownStyle) * Math.min(1, dt * 14)))); $('style').lastChild.textContent = num(shownStyle); }
  put($('speed').firstChild, String(Math.round(s.vel.length()))); $('speed').classList.toggle('low', s.wet > 0 && s.vel.length() < WET.speed + 6);
  if (splitT > 0 && (splitT -= dt) <= 0) $('split').textContent = ''; if (s.free?.out && s.state === 'fly') msg('EDGE OF THE MAP', 0.3); else if (s.warn > 0.1 && s.state === 'fly') msg(`TURN BACK ${dec(Math.max(0, T.outside - s.warn), 1)}`, 0.1, 'warn'); else if (msgT > 0 && (msgT -= dt) <= 0) msg('');
  // marker: the furthest point of the route it can see from here without a gap in between, then the tank. The number is the way still to go
  const m = $('mark'), R = level.meta.route, len = R.at(-1).s; if (!D.set.guide || s.state !== 'fly' || s.free) { m.style.display = 'none'; return; }
  if ((guideT -= dt) < 0) { guideT = 0.12; const doors = s.doors.list.length; let q = Math.min(len, s.progS + 26); if (doors) while (q > s.progS + 5 && blocked(at(R, q).p)) q -= 4; /* round a corner only as far as it can see */ for (let k = q, miss = 0; k < Math.min(len, s.progS + 320) && miss < 2; k += 11) { t1.set(...at(R, k).p).sub(s.pos); const l = t1.length(); if (level.world.ray(s.pos, t1.divideScalar(l || 1), l)) miss += doors ? 2 : 1; else { miss = 0; q = k; } } guide = q > len - 14 ? len : q; }
  const lastLeg = guide >= len, P = lastLeg ? s.target : t1.set(...at(R, guide).p); if (guideP.distanceToSquared(P) > 160 * 160) guideP.copy(P); const d = guideP.lerp(P, 1 - Math.exp(-dt * 9)).distanceTo(s.pos); S3.copy(guideP); gfx.cam.updateMatrixWorld(); S3.applyMatrix4(gfx.cam.matrixWorldInverse); const back = S3.z > 0; S3.applyMatrix4(gfx.cam.projectionMatrix); let x = S3.x, y = S3.y; if (back) { x = -x; y = -y; const l = Math.max(Math.abs(x), Math.abs(y), 1e-3); x /= l; y /= l; } x = clamp(x, -0.9, 0.9); y = clamp(y, input.touch ? -0.15 : -0.78, innerHeight < 480 ? 0.4 : 0.6);
  t2.copy(rp).addScaledVector(rn, 1.6).project(gfx.cam); const up = t2.y + 0.16; if (y < up && y > t2.y - 0.9) y += (up - y) * clamp(2 - Math.abs(x - t2.x) / 0.09, 0, 1); // sits above the nose, not on the body
  m.style.display = lastLeg && d < 24 ? 'none' : 'block'; if (m.className !== (lastLeg ? 'tgt' : '')) m.className = lastLeg ? 'tgt' : ''; m.style.transform = `translate(${Math.round((x + 1) / 2 * innerWidth)}px,${Math.round((1 - y) / 2 * innerHeight)}px)`; put(m.lastChild, `${Math.round(lastLeg ? d : len - s.progS)} m`);
}
function loop(now) { requestAnimationFrame(loop); const ms = now - last, dt = Math.min(0.1, ms / 1000); last = now; if (manual || clip.busy) return; update(dt);
  const idle = gfx.q.cheap && sim && !race.on && !clip.on && STILL.includes(screen) && !gfx.stale; // nothing moves behind these: slow devices draw it once
  if (level && !idle) { gfx.render(clock); drew(); gfx.stale = !STILL.includes(screen); if (!clip.on && screen !== 'load' && light !== 'wait') quality.tick(ms); } race.draw(dt); }
const STILL = ['pause', 'map', 'settings', 'help'];
let manual = false;
const clip = makeClip({ gfx, water, fx, snd, missile, launcher, arena, blast, rec, D, app, rp, rn, right, dir, lastTail, show, effect, fly, flightSound, lens, doShake, found: () => freeBest(level.id).found, get lv() { return lv; }, get level() { return level; }, get sim() { return sim; }, set sim(v) { sim = v; }, get clock() { return clock; },
  still() { shake = deadT = 0; offT = 9; nearWas = 99; roomT = 0; }, tick(dt) { clock += dt; if (sim.state === 'dead') deadT += dt; }, row() { offT = sim.thrusting ? 0 : offT + DT; },
  back(to) { snap(); acc = 0; if (to === 'pause') { doneT = 99; cam.snap = true; rp.copy(sim.pos); rn.copy(sim.nose); fly(0); } show(to); } });

// ---- start
const campArt = CAMPAIGNS.map((_, i) => Object.assign(new Image(), { alt: '', decoding: 'sync', src: `assets/campaigns/${i + 1}.webp` })); // there before Departures is opened
apply(); snd.preload();
(async () => { const s = await fetchLevel('green-halt'); level = null; await useLevel('green-halt', 'One Way Trip'); setSpot(s.meta); missile.setSkin(D.skin); fillHome(); const code = new URLSearchParams(location.search).get('room'); if (code === 'new') { race.url(''); go('room'); } else if (code) race.open(code); else show('home'); })().catch(e => { console.error(e); app?.failed(); if (!$('lErr').textContent) $('lErr').textContent = window.DecompressionStream ? 'Something went wrong while loading. Reload the page to try again.' : 'This browser is too old for the game. Please update it.'; });
requestAnimationFrame(loop);
// handle for the automated flight test
window.owt = { TAG, quality, clip, rec, race, launcher, get s() { return { sim, screen, level, D }; }, play, go, menu, gfx, missile, fx, blast, spot, setSpot, input, snd, step(dt) { update(dt); gfx.render(clock); race.draw(dt); }, set manual(v) { manual = v; }, set pilot(f) { pilot = f; }, set frozen(v) { frozen = v; }, arena, freeStart, view(p, l) { gfx.cam.position.set(...p); gfx.cam.lookAt(...l); gfx.render(clock); } };
