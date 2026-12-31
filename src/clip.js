// The screen that makes a video of the last run: plays the recording in the game itself, cuts it, looks at it from other places and saves it.
// All times are rows of the recording, 120 a second. After the last row the time goes on over the wreck.
import { Vector3 } from 'three';
import { Ghost } from './replay.js';
import { moverBoxes } from './movers.js';
import { BACK } from './free.js';
import { fmt, num } from './format.js';
import { exportClip, saveClip, shareClip, canShare, copyClip, canCopy } from './export.js';

const $ = id => document.getElementById(id), V = () => new Vector3(), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), SEC = 120, MOST = 180 * SEC, UP = new Vector3(0, 1, 0), t1 = V(), t2 = V(), t3 = V(), u = V();
const CAMS = [['normal', 'Normal'], ['close', 'Close'], ['side', 'Side'], ['tank', 'Tank']], SHAPES = [['wide', 'Wide'], ['tall', 'Tall']], SHOW = [['time', 'Time'], ['style', 'Style'], ['sound', 'Sound']];
const o = { cam: 'normal', shape: 'wide', fin: true, slow: 1, time: true, style: true, sound: true }; // stays as it was for the next clip
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), plain = s => s[0] + s.slice(1).toLowerCase();

// c: what the game lends, see main.js
export function makeClip(c) {
  const { gfx, water, fx, snd, missile, launcher, arena, blast, rec, D, rp, rn, right, dir, lastTail } = c, view = gfx.r.domElement, over = $('cOver'), og = over.getContext('2d');
  let on = false, busy = false, from = '', real = null, ghost = null, t = 0, row = 0, e = 0, a = 0, b = 0, lo = 0, hi = 0, whole = false, sa = 0, sb = 0, play = true, drag = null, want = null, hits = [], seats = new Map(), job = null, file = null, frames = 0;
  const last = () => rec.n - 1, segOf = n => { let s = rec.from; for (const x of rec.starts) if (x <= n) s = x; return s; };

  // ---- time. rate: how fast the world goes at row x
  const dip = (x, p, q, v) => v + (1 - v) * clamp(Math.max(p - x, x - q) / 12, 0, 1), finish = () => { let h = null; for (const x of hits) if (x.n > a && x.n < b) h = x; return h; };
  function rate(x, h) { return Math.min(o.slow < 1 ? dip(x, sa, sb, o.slow) : 1, o.fin && h ? dip(x, h.n - 66, h.n + 18, 0.25) : 1); }
  function count(fps) { let n = 1; const h = finish(); for (let x = a; x < b; n++) x += rate(x, h) * SEC / fps; return n; }

  function fire(x) {
    if (['style', 'bank', 'lost', 'checkpoint', 'respawn', 'composed'].includes(x.type)) return; if (x.type === 'place') return launcher.place(c.level.world, x.start, c.level.id);
    c.effect(x); if (x.type === 'target') ghost.free.targets[x.i].back = ghost.t1 + BACK;
  }
  function advance(dt) {
    t += dt * SEC; c.tick(dt); const to = Math.min(last(), Math.floor(t) + 1);
    while (row < to) { ghost.load(++row); if (ghost.cut) { if (blast.on) blast.reset(); missile.stop(); tail(); eye.snap = true; } while (rec.ev[e]?.n <= row) fire(rec.ev[e++].e); c.row(); }
    ghost.between(t >= last() || ghost.cut ? 1 : t - row + 1, rp, rn); gfx.updateMovers(ghost.time); gfx.updateDoors(ghost.doors, dt); c.fly(dt); if (arena.on) { if (!blast.on) blast.tank.visible = false; arena.update(c.clock); }
    if (ghost.state === 'done') snd.hush(); else c.flightSound(dt); blast.sound();
  }
  const tail = () => lastTail.copy(ghost.pos).addScaledVector(ghost.nose, -1.6);
  // to another time: a moment of the flight before it runs unseen, so that smoke and wreck are there. quick: while a finger drags
  function seek(to, quick) {
    snd.tape = null; snd.slow = 1; snd.mute = true; snd.hush(); snd.cut('emote'); c.still(); blast.reset(); missile.stop(); fx.clear(); water.clear(); eye.snap = true;
    const s = segOf(to + 1); let h = null; for (const x of hits) if (x.n <= to && x.n >= s) h = x; const p = clamp(h ? h.n - 3 : quick ? to : to - 144, s, Math.max(s, last() - 1)) | 0, step = quick ? 0.1 : 1 / 30;
    let start = rec.start; for (const x of rec.ev) if (x.n < p && x.e.type === 'place') start = x.e.start; launcher.place(c.level.world, start, c.level.id);
    if (ghost.free) { for (const q of ghost.free.targets) q.back = 0; for (const x of hits) if (x.n < p && x.e.i !== undefined) ghost.free.targets[x.e.i].back = rec.get(x.n, 10) + BACK; }
    ghost.load(p); tail(); gfx.updateDoors(ghost.doors, 9); row = p - 1; t = p; e = rec.ev.findIndex(x => x.n >= p); if (e < 0) e = rec.ev.length; advance(0); while (t < to - 0.01) advance(Math.min(step, (to - t) / SEC)); snd.mute = !o.sound || !play;
  }

  // ---- cameras
  const eye = { snap: true, p: V(), q: null, d: 5, yaw: 0, ang: 90, to: 90, w: 0, h: 0 }; let boxes = [], boxT = -1;
  const movers = time => { if (boxT !== time) { boxT = time; boxes = (c.level.meta.movers || []).flatMap(m => moverBoxes(m, time)); } return boxes; };
  // how far something can go from p along d, walls, shut doors and moving things included
  function room(p, d, max, time = ghost.time, gap = 0.5) {
    const h = ghost.doors.ray(p, d, max + gap); let l = h ? h.distance : max + gap;
    for (const x of movers(time)) { let i = -1e9, j = 1e9; for (let k = 0; k < 3; k++) { const q = x.q[k], v = d.x * q[0] + d.y * q[1] + d.z * q[2], f = (p.x - x.c[0]) * q[0] + (p.y - x.c[1]) * q[1] + (p.z - x.c[2]) * q[2]; if (Math.abs(v) < 1e-9) { if (Math.abs(f) > x.h[k]) j = -1e9; continue; } const m = (-Math.sign(v) * x.h[k] - f) / v, n = (Math.sign(v) * x.h[k] - f) / v; i = Math.max(i, m); j = Math.min(j, n); } if (i > 0 && i < j && i < l) l = i; }
    return Math.max(0, l - gap);
  }
  const push = p => { const w = c.level.world.closest(p, 0.45); if (w) p.add(t3.copy(p).sub(w.point).normalize().multiplyScalar(0.45 - w.distance)); };
  function look(dt) {
    const C = gfx.cam, s = ghost, tall = gfx.tall, ease = k => 1 - Math.exp(-dt * k), snap = eye.snap; right.set(Math.cos(s.view), 0, -Math.sin(s.view)); const { z, k: zk } = s.steady(); gfx.lift = z?.light * zk || 0; C.up.copy(UP);
    if (s.state === 'dead' && o.cam !== 'normal' && o.cam !== 'tank' && eye.q && !snap) { C.position.copy(eye.p); C.quaternion.copy(eye.q); c.lens(tall ? 0.06 : 0.04); return c.doShake(dt); }
    C.fov = gfx.baseFov + rec.look(t, s.seg, C, rp); C.getWorldDirection(dir); let mode = o.cam; const seat = mode === 'tank' && s.state === 'fly' && seatOf(hits.find(h => h.n >= t && h.n - t < 320 && segOf(h.n) === segOf(row)));
    if (seat && t >= seat.from) { C.position.copy(seat.p); t1.copy(rp).sub(seat.p).normalize().multiplyScalar(0.62).add(t2.copy(seat.P).sub(seat.p).normalize().multiplyScalar(0.38)); C.lookAt(t1.add(seat.p)); C.fov = gfx.baseFov * 0.86; C.getWorldDirection(dir); }
    else if (mode === 'close') { // the same way it was flown, nearer. It comes out of the barrel first
      const k = clamp((s.time - s.shot) / 0.9, 0, 1), near = k * k * (3 - 2 * k); t1.copy(rp).y += Math.max(0.2, room(t3.copy(rp), UP, 1.3)); const d = room(t1, t2.copy(dir).negate(), tall ? 6.4 : 5.2); eye.d = snap || d < eye.d ? d : eye.d + (d - eye.d) * ease(4); C.position.lerp(t1.addScaledVector(dir, -eye.d), near); push(C.position);
    } else if (mode === 'side') { // flies along beside it, where there is room, otherwise behind it
      const D0 = tall ? 12 : 9.5, v = s.vel, hs = Math.hypot(v.x, v.z), y = hs > 6 ? Math.atan2(-v.x, -v.z) : s.view; eye.yaw = snap ? y : eye.yaw + turnTo(eye.yaw, y) * ease(4); const way = g => u.set(Math.sin(eye.yaw + g), 0.2, Math.cos(eye.yaw + g)).normalize();
      const far = Math.min(last(), row + 40), soon = rec.get(far, 26) === s.seg ? rec.pos(far, V()) : rp; if (snap || (eye.w -= dt) < 0) { eye.w = 0.2; let best = -9; for (const g of [90, -90, 60, -60, 30, -30, 0]) { const k = way(g * Math.PI / 180), q = Math.min(room(rp, k, D0), room(soon, k, D0)) / D0 + (g === eye.to && !snap ? 0.22 : 0) - (90 - Math.abs(g)) / 90 * 0.3; if (q > best) { best = q; eye.next = g; } } eye.to = eye.next; if (snap) eye.ang = eye.to; }
      eye.ang += (eye.to - eye.ang) * ease(2.4); const k = way(eye.ang * Math.PI / 180), d = room(rp, k, D0), later = Math.min(d, room(soon, k, D0)); eye.d = snap ? d : Math.min(d, eye.d + (later - eye.d) * ease(later < eye.d ? 7 : 2)); C.position.copy(rp).addScaledVector(k, eye.d); push(C.position); t1.copy(rp).addScaledVector(v, 0.02); if (!s.free) t1.add(t2.copy(s.target).sub(rp).multiplyScalar(0.4 * clamp(1.4 - rp.distanceTo(s.target) / 16, 0, 1))); C.lookAt(t1); C.getWorldDirection(dir); C.fov = gfx.baseFov * 0.9;
    }
    c.lens(mode === 'side' || seat && t >= seat.from ? 0 : tall ? 0.06 : 0.04); eye.p.copy(C.position); eye.q = (eye.q || C.quaternion.clone()).copy(C.quaternion); eye.snap = false; if (mode === 'close' || mode === 'side') c.doShake(dt);
  }
  // a place beyond the tank that sees the missile come in: null if there is none
  function seatOf(h) {
    if (!h) return null; if (seats.has(h.n)) return seats.get(h.n); const q = h.e.i === undefined ? null : ghost.free.targets[h.e.i], P = q ? ghost.free.place(q, rec.get(h.n, 10)).clone() : ghost.target.clone(), s = segOf(h.n), D0 = 11, way = rec.pos(h.n, V()).sub(rec.pos(Math.max(s, h.n - 12), t1)), f = Math.hypot(way.x, way.z) > 0.3 ? Math.atan2(way.x, way.z) : ghost.view + Math.PI, top = P.clone().setY(P.y + 1.6); let best = 0.6, seat = null;
    for (const g of [35, -35, 60, -60, 15, -15, 90, -90, 125, -125]) for (const el of [0.06, 0.25, 0.55]) {
      const k = V().set(Math.sin(f + g * Math.PI / 180) * Math.cos(el), Math.sin(el), Math.cos(f + g * Math.PI / 180) * Math.cos(el)), d = room(top, k, D0, rec.get(h.n, 10), 0.8); if (d < 5) continue; const p = top.clone().addScaledVector(k, d); let n = h.n - 6;
      for (; n > Math.max(s, h.n - 300); n -= 12) { const l = rec.pos(n, t1).sub(p).length(); if (room(p, t1.divideScalar(l), l, rec.get(n, 10), 0) < l - 1.5) break; } const see = (h.n - n) / SEC, v = Math.min(see, 2.4) / 2.4 * 2 + d / D0 - Math.abs(g) / 180 - el * 0.5; if (see > 0.5 && v > best) { best = v; seat = { p, P, from: n + 12 }; }
    }
    seats.set(h.n, seat); return seat;
  }
  // over the wreck: true if the camera stays at the tank
  function wreck() {
    if (o.cam !== 'tank') return false; let h = null; for (const x of hits) if (x.n <= row) h = x; const s = seatOf(h), S = blast.S1; if (!s || !blast.still && (S?.back > 1.2 || blast.state === 'show' && S?.cam)) return false;
    const C = gfx.cam; C.position.copy(s.p); C.up.copy(UP); C.lookAt(t1.copy(s.P).setY(s.P.y + 1)); C.fov = gfx.baseFov * 0.86; c.lens(0); blast.eye.copy(s.p); blast.look.copy(t1); blast.fov = C.fov; return true;
  }

  // ---- numbers in the picture. They follow from the time alone
  function draw(g, W, H) {
    const m = Math.min(W, H), tall = H > W, s = ghost, i = Math.min(row, last()), write = (str, x, y, size, col = '#f6f3ea', al = 'center', it = '') => { g.font = `${it}400 ${Math.round(size)}px Jersey`; g.textAlign = al; g.lineWidth = size * 0.13; g.strokeText(str, x, y); g.fillStyle = col; g.fillText(str, x, y); return g.measureText(str).width; }; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.textBaseline = 'middle';
    let y = H * (tall ? 0.1 : 0.065); const free = !!s.free, cut = segOf(i);
    if (o.time) { if (!free) { write(fmt(s.time), W / 2, y, m * 0.075); y += m * 0.066; } if (s.state !== 'done') { const v = String(Math.round(s.vel.length())), Y = H * (tall ? 0.84 : 0.925), w = write(v, W / 2, Y, m * 0.075); write(' m/s', W / 2 + w / 2, Y + m * 0.008, m * 0.042, '#f6f3ea', 'left'); } }
    if (!o.style) return; if (!free && s.style) write(num(s.style), W / 2, y, m * 0.052, '#ffe21a'); const live = [];
    for (const { n, e: q } of rec.ev) {
      if (n > i) break; const old = (t - n) / SEC; if (n < cut || old > 1.75) continue; if (q.type === 'style' && q.pts >= 15 && old < (q.name.endsWith('FLIP') ? 1.75 : 1.4)) { const k = q.key ?? q.name, w = live.findIndex(x => x.k === k); if (w >= 0) live[w].q = q; else live.push({ k, q }); }
      else if ((q.type === 'bank' || q.type === 'lost') && q.pts >= 60 && old < 1.6) write((q.type === 'bank' ? '+' : '') + num(q.pts), W / 2, y + m * 0.03, m * 0.11, q.type === 'bank' ? '#8cf06a' : '#ff6a4a');
    }
    if (free && s.pts > 0 && s.state !== 'done') { const w = write(num(s.pts), W / 2, y + m * 0.03, m * 0.11); if (s.mult > 1) write('x' + s.mult, W / 2 + w / 2 + m * 0.02, y + m * 0.03, m * 0.11, '#ffe21a', 'left'); }
    let py = H * (tall ? 0.3 : 0.86); for (const { q } of live.slice(-3).reverse()) { const k = q.pts >= 170 ? 1.35 : q.pts >= 60 ? 1 : 0.72, z = m * 0.058 * k, x = W * 0.045, col = k > 1 ? '#ffe21a' : '#f6f3ea', w = write('+' + num(q.pts), x, py, z, col, 'left', 'italic '), w2 = write(plain(q.name), x + w + z * 0.3, py, z * 0.75, col, 'left'); if (q.mult > 1) write('x' + q.mult, x + w + w2 + z * 0.6, py, z * 0.75, '#ffe21a', 'left'); py += tall ? z * 1.1 : -z * 1.1; }
  }

  // ---- the screen
  const pct = x => `${clamp((x - lo) / (hi - lo), 0, 1) * 100}%`, tap = () => snd.play('click', 0.28);
  function box(W, H) { const w = o.shape === 'wide' ? [640, 360] : [360, 640]; gfx.box = [...w, ...(D.set.sharp && W ? [W, H] : D.set.sharp ? w.map(x => x * 2) : w)]; gfx.resize(); eye.snap = true; }
  function layout() {
    if (!on) return; const R = $('cStage').getBoundingClientRect(), [w, h] = o.shape === 'wide' ? [16, 9] : [9, 16], k = Math.min(R.width / w, R.height / h), W = Math.floor(w * k), H = Math.floor(h * k), x = Math.round((R.width - W) / 2), y = Math.round((R.height - H) / 2);
    Object.assign(view.style, { inset: 'auto', left: `${R.left + x}px`, top: `${R.top + y}px`, width: `${W}px`, height: `${H}px` }); Object.assign(over.style, { left: `${x}px`, top: `${y}px`, width: `${W}px`, height: `${H}px` }); const p = Math.min(2, devicePixelRatio || 1); over.width = W * p; over.height = H * p; bar();
  }
  function bar() {
    const m = $('cLine'), R = m.getBoundingClientRect(), p = Math.min(2, devicePixelRatio || 1), W = m.width = Math.max(1, R.width * p), H = m.height = Math.max(1, R.height * p), g = m.getContext('2d'), X = x => (x - lo) / (hi - lo) * W, rect = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y * H, w, h * H); }, h = finish();
    rect('#35322e', 0, 0, W, 0.62); rect('#6b6452', X(a), 0, X(b) - X(a), 0.62); if (o.fin && h) rect('#ffe21a', X(h.n - 66), 0.5, X(h.n + 18) - X(h.n - 66), 0.12); for (const x of rec.ev) if (x.n >= lo && x.e.type === 'crash') rect('#a9a498', X(x.n) - p, 0.12, 2 * p, 0.38); for (const x of hits) if (x.n >= lo) { rect('#ff5a12', X(x.n) - 3 * p, 0.08, 6 * p, 0.46); rect('#ffd42a', X(x.n) - p, 0.2, 2 * p, 0.22); }
    if (o.slow < 1) { rect('#35322e', 0, 0.7, W, 0.3); rect('#ffe21a', X(sa), 0.7, X(sb) - X(sa), 0.3); }
    $('cA').style.left = pct(a); $('cB').style.left = pct(b); $('cC').style.left = pct(sa); $('cD').style.left = pct(sb); $('cBar').classList.toggle('slow', o.slow < 1); frames = count(60); $('cLen').textContent = fmt(frames / 60).slice(0, -1);
  }
  const press = (el, is) => { el.classList.toggle('on', is); el.setAttribute('aria-pressed', is); };
  function fill() {
    for (const [k] of CAMS) press($('cam-' + k), o.cam === k); for (const [k] of SHAPES) press($('shape-' + k), o.shape === k); for (const [k] of SHOW) press($('show-' + k), o[k]); $('show-time').textContent = c.sim?.free ? 'Speed' : 'Time'; $('cFin').disabled = !finish(); press($('cFin'), o.fin && !!finish()); $('cSlow').textContent = o.slow < 1 ? `Part ${o.slow}x` : 'Slow part'; press($('cSlow'), o.slow < 1); $('cPlay').className = play ? 'on' : ''; press($('cWhole'), whole);
    $('cSave').textContent = window.OWT && !window.OWT.clipStart ? 'Update the app' : 'Save'; $('cam-tank').disabled = !hits.length; bar();
  }
  const group = (box, list, f) => { for (const [k, name] of list) { const b = document.createElement('button'); b.id = `${box}-${k}`; b.textContent = name; b.onclick = () => { tap(); f(k); }; $({ cam: 'cCam', shape: 'cShape', show: 'cShow' }[box]).append(b); } };
  group('cam', CAMS, k => { o.cam = k; eye.snap = true; const h = finish(); if (k === 'tank' && h) seek(clamp(h.n - 300, a, b)), run(true); else seek(t); fill(); }); group('shape', SHAPES, k => { o.shape = k; box(); layout(); seek(t); fill(); }); group('show', SHOW, k => { o[k] = !o[k]; if (k === 'sound') { snd.mute = !o.sound; if (!o.sound) snd.hush(); } fill(); });
  $('cFin').onclick = () => { tap(); o.fin = !o.fin; const h = finish(); if (o.fin && h) { seek(clamp(h.n - 180, a, b)); run(true); } fill(); };
  $('cSlow').onclick = () => { tap(); o.slow = o.slow === 1 ? 0.5 : o.slow === 0.5 ? 0.25 : 1; if (o.slow === 0.5 && !(sa < sb && sa >= a && sb <= b)) { const w = Math.min(1.5 * SEC, (b - a) / 3); sa = clamp(t - w / 2, a, b - w); sb = sa + w; } if (o.slow < 1) { seek(Math.max(a, sa - 90)); run(true); } fill(); };
  $('cPlay').onclick = $('cStop').onclick = () => run(!play); $('cWhole').onclick = () => { tap(); whole = !whole; range(); seek(a); run(true); fill(); }; $('cBack').onclick = () => { tap(); if (job) stop(); else if ($('clip').dataset.out) closeOut(); else leave(); }; $('cSave').onclick = () => { tap(); save(); };
  function run(is) { play = is; snd.mute = !o.sound || !play; if (!play) snd.hush(); $('cPlay').className = play ? 'on' : ''; }

  // the part it starts with. A level: the flight that hit the tank. Freestyle: the last minute at most, from the start of a flight
  function range() {
    const n = last(), h = hits.at(-1), S = h && blast.style(D.explosion), done = h && segOf(h.n) === segOf(n) && rec.get(n, 11) % 4 === 2; hi = done ? Math.max(n, h.n + ((S.show || 0) + (S.view || 3.3)) * SEC) : n; const s = c.sim.free || ghost.free ? null : segOf(n), first = rec.from, min = s ?? Math.max(first, n - 60 * SEC); lo = whole ? first : min; b = hi;
    if (whole) a = Math.max(lo, b - MOST); else if (s !== null) a = Math.max(lo, b - MOST); else a = n - first < 60 * SEC ? first : rec.starts.find(x => x >= n - 60 * SEC && x <= n - 30 * SEC) ?? Math.max(first, n - 45 * SEC); $('cWhole').hidden = min - first < SEC; sa = sb = 0;
  }
  const handles = { a: 'cA', b: 'cB', c: 'cC', d: 'cD' }, B = $('cBar');
  B.addEventListener('pointerdown', ev => {
    if (drag) return; ev.preventDefault(); const R = $('cLine').getBoundingClientRect(), x = ev.clientX - R.left, at = v => (v - lo) / (hi - lo) * R.width, low = o.slow < 1 && ev.clientY > R.top + R.height * 0.66, near = (low ? [['c', sa], ['d', sb]] : [['a', a], ['b', b]]).map(([k, v]) => [k, Math.abs(at(v) - x + (k === 'a' || k === 'c' ? -6 : 6))]).sort((p, q) => p[1] - q[1])[0];
    drag = { k: near[1] < 26 ? near[0] : 'now', id: ev.pointerId, R, x: ev.clientX }; try { B.setPointerCapture(ev.pointerId); } catch { /* synthetic */ } snd.hush(); snd.mute = true; if (drag.k === 'now') move(ev);
  });
  function move(ev) {
    if (!drag || ev.pointerId !== drag.id) return; if (drag.x !== null && drag.k !== 'now' && Math.abs(ev.clientX - drag.x) < 5) return; drag.x = null; const x = lo + clamp((ev.clientX - drag.R.left) / drag.R.width, 0, 1) * (hi - lo), k = drag.k; if (k === 'now') want = clamp(x, a, b - 2);
    if (k === 'a') { want = a = clamp(x, lo, b - SEC); if (b - a > MOST) b = a + MOST; } if (k === 'b') { b = clamp(x, a + SEC, hi); if (b - a > MOST) a = b - MOST; want = b - 2; } if (k === 'c') want = sa = clamp(x, a, sb - 24); if (k === 'd') { sb = clamp(x, sa + 24, b); want = sb; } if (k !== 'now') bar();
  }
  B.addEventListener('pointermove', move);
  const drop = ev => { if (!drag || ev.pointerId !== drag.id) return; if (drag.x !== null) { drag.k = 'now'; move(ev); } const k = drag.k, at = want ?? t; drag = want = null; if (sb > sa && (sa < a || sb > b)) { sa = clamp(sa, a, b - 24); sb = clamp(sb, sa + 24, b); } if (k !== 'now') run(true); seek(k === 'a' ? a : k === 'b' ? Math.max(a, b - 2 * SEC) : k === 'now' ? at : Math.max(a, sa - 90)); fill(); }; B.addEventListener('pointerup', drop); B.addEventListener('pointercancel', drop);
  addEventListener('resize', () => { if (on) layout(); });

  function open(where) {
    if (rec.n < 3 || !c.sim) return; on = true; from = where; real = c.sim; hits = rec.ev.filter(x => x.e.type === 'win' || x.e.type === 'target'); seats = new Map(); whole = false; o.slow = 1; ghost = new Ghost(c.level.world, real.meta, rec); c.sim = ghost; if (ghost.free) arena.set(c.level, ghost, c.found());
    c.show('clip'); if (o.cam === 'tank' && !hits.length) o.cam = 'normal'; play = true; range(); box(); layout(); seek(a); fill();
  }
  function leave() {
    if (from === 'result') seek(hi); snd.mute = false; snd.slow = 1; snd.tape = null; snd.hush(); on = false; c.sim = real; ghost = null; gfx.box = null; view.style.cssText = ''; gfx.resize(); if (real.free) { arena.set(c.level, real, c.found()); blast.reset(); missile.stop(); fx.clear(); water.clear(); launcher.place(c.level.world, real.meta.start, c.level.id); } gfx.updateMovers(real.time); gfx.updateDoors(real.doors, 9); c.back(from);
  }
  function frame(dt) {
    if (drag) { if (want !== null) { seek(want, true); want = null; } } else if (play && !$('clip').dataset.out) { const k = rate(t, finish()); snd.slow = k < 0.99 ? k : 1; advance(dt * k); if (t >= b) seek(a); }
    og.clearRect(0, 0, over.width, over.height); draw(og, over.width, over.height); $('cNow').style.left = pct(t);
  }

  // ---- saving. film: what src/export.js needs, one picture after the other
  const film = {
    get n() { return frames; }, sound: () => o.sound && !!snd.ctx,
    begin(fps, W, H, live) { box(W, H); play = true; frames = count(fps); this.h = finish(); seek(a); snd.mute = !o.sound; if (!live) { snd.record(); if (!o.sound) snd.tape.play = snd.tape.loop = () => {}; } this.first = true; },
    draw(g, W, H, dt) { if (this.first) this.first = false; else { const k = rate(t, this.h); snd.slow = k < 0.99 ? k : 1; if (snd.tape) snd.tape.t += dt; advance(dt * k); } gfx.render(c.clock); g.imageSmoothingEnabled = false; g.drawImage(view, 0, 0, W, H); draw(g, W, H); return t < b; },
    audio: secs => snd.render(snd.tape, secs), get out() { return [snd.ctx, snd.out]; }
  };
  const out = (state, say, note = '') => { $('clip').dataset.out = state; $('cSay').textContent = say; $('cNote').textContent = note; $('cStopIt').textContent = state === 'work' ? 'Cancel' : 'Done'; $('cShare').hidden = state !== 'done' || !canShare(file); $('cCopy').hidden = state !== 'done' || !canCopy(file); $('cCopy').textContent = 'Copy'; $('cPct').textContent = ''; }, closeOut = () => { delete $('clip').dataset.out; file = null; box(); seek(a); run(true); layout(); }, stop = () => { if (job) job.off = true; };
  $('cStopIt').onclick = () => { tap(); if (job) stop(); else closeOut(); }; $('cShare').onclick = async () => { tap(); const s = await shareClip(file); if (s) $('cNote').textContent = s; };
  let copied = 0; $('cCopy').onclick = () => { tap(); if (!copyClip()) { $('cNote').textContent = 'The video is not in your gallery any more.'; return; } $('cCopy').textContent = 'Copied'; clearTimeout(copied); copied = setTimeout(() => { $('cCopy').textContent = 'Copy'; }, 1500); };
  async function save() {
    if (job) return; if (window.OWT && !window.OWT.clipStart) { run(false); return c.app.update(); } const no = window.OWT?.clipReady(); if (no) return out('fail', 'Not saved', no); const J = job = { off: false }; busy = true; snd.hush(); file = null; out('work', 'Saving'); const say = p => { $('cPct').textContent = `${Math.floor(p * 100)}%`; $('cGone').firstChild.style.transform = `scaleX(${p})`; }; say(0); let wake = null; navigator.wakeLock?.request('screen').then(w => { wake = w; if (!job) w.release(); }).catch(() => {});
    try {
      const f = await exportClip(film, o.shape, J, say); f.name = `one-way-trip-${c.level.id}-${new Date().toISOString().slice(0, 19).replace(/\D/g, '')}.${f.ext}`; clip.last = f; snd.tape = null; const where = await saveClip(f, J); file = f; say(1); out('done', 'Saved', [where, f.note].filter(Boolean).join(' '));
    } catch (x) { if (J.off) { job = null; busy = false; closeOut(); return; } console.warn(x); out('fail', 'Not saved', x.say || 'The video could not be made on this device.'); } finally { snd.tape = null; snd.slow = 1; snd.mute = true; job = null; busy = false; wake?.release(); }
  }
  const clip = {
    get on() { return on; }, get busy() { return busy; }, open, frame, eye: look, wreck, leave, o, last: null, seek(x) { seek(x); }, run, save, film, get t() { return t; }, get ghost() { return ghost; }, get range() { return { a, b, lo, hi, sa, sb, hits: hits.map(h => h.n), frames }; }, set range(r) { ({ a = a, b = b, sa = sa, sb = sb } = r); fill(); },
    key(k) { if (k === 'Escape') return $('cBack').click(); if (busy || $('clip').dataset.out) return; if (k === 'Space' && document.activeElement?.tagName !== 'BUTTON') run(!play); if (k === 'ArrowLeft' || k === 'ArrowRight') seek(clamp(t + (k === 'ArrowLeft' ? -SEC : SEC), a, b - 2)); }
  };
  return clip;
}
