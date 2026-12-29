// Flight test page: three tunings of the same model, one open yard, one level.
import * as THREE from 'three';
import { Gfx } from '../gfx.js';
import { Fx } from '../fx.js';
import { Missile, makeTank } from '../missile.js';
import { parseLevel, World } from '../world.js';
import { Audio } from '../audio.js';
import { save } from '../save.js';
import { FeelSim, TUNES, LIMIT, DT } from './sim.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a), ease = (dt, k) => 1 - Math.exp(-dt * k), D = save.d; D.set.plane ??= true;
const gfx = new Gfx($('view')), fx = new Fx(gfx.scene, gfx.cam), snd = new Audio(), missile = new Missile(gfx.scene, { cue(s, vol, id) { snd.play(s, vol * 2, 1, 0, 'emote'); }, puff(p, s) { fx.cig(p, s); }, confetti(p) { fx.confetti(p); }, stop() { snd.cut('emote'); } });
const tank = makeTank(); gfx.scene.add(tank);
const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 8), new THREE.MeshBasicMaterial({ color: '#0a0f08', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); gfx.scene.add(shadow);
const N = 13, dots = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false, depthTest: false, transparent: true, opacity: 0.85 }), N + 1); dots.renderOrder = 20; dots.frustumCulled = false; gfx.scene.add(dots);
const ring = new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 20), new THREE.MeshBasicMaterial({ color: '#ffe21a', fog: false, depthTest: false, transparent: true })); ring.renderOrder = 21; gfx.scene.add(ring);
const PLACES = [['yard', 'Practice'], ['counter', 'Counter Burn']], cache = {};
let sim, level, place = 0, tune = clamp(+(new URLSearchParams(location.search).get('t')) || 1, 1, 3) - 1, acc = 0, clock = 0, last = performance.now(), deadT = 0, doneT = 0, shake = 0, offT = 9, started = false, manual = false, pilot = null, msgT = 0;
const pp = V(), pn = V(), rp = V(), rn = V(), right = V(), tail = V(), lastTail = V(), boomAt = V(), a1 = V(), a2 = V(), a3 = V(), dir = V(), cam = { pitch: 0, side: 0, d: 9, lx: 0, ly: 0, idle: 9 };

// ---- keys, thumb and the Go button
const keys = new Set(), pad = { x: 0, y: 0, go: false }; let touch = matchMedia('(pointer: coarse)').matches;
const setTouch = v => { if (touch !== v) { touch = v; label(); } };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat) return; snd.unlock(); setTouch(false); keys.add(e.code); const c = e.code;
  if (/^(Digit|Numpad)[123]$/.test(c)) setTune(+c.at(-1) - 1); else if (c === 'KeyR') restart(); else if (c === 'KeyL') go(1 - place); else if (c === 'KeyI') invert(); else if (c === 'KeyE' && sim?.state === 'fly') missile.play(D.emote);
});
addEventListener('keyup', e => keys.delete(e.code)); const clear = () => { keys.clear(); Object.assign(pad, { x: 0, y: 0, go: false }); $('go').classList.remove('on'); }; addEventListener('blur', clear);
document.addEventListener('visibilitychange', () => { clear(); snd.suspend(document.hidden); });
addEventListener('pointerdown', () => snd.unlock(), true); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || touch) return; cam.lx = clamp(cam.lx + clamp(e.movementX, -60, 60) * 0.0016, -0.6, 0.6); cam.ly = clamp(cam.ly - clamp(e.movementY, -60, 60) * 0.0012, -0.35, 0.35); cam.idle = 0; });
{ // the left thumb turns the nose, the right one burns
  const z = $('touch'), st = $('stick'), kn = st.firstElementChild, R = 52; let sid = null, gid = null, ox = 0, oy = 0;
  z.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { setTouch(false); return; } setTouch(true); e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
    if (e.clientX > innerWidth * 0.55) { gid = e.pointerId; pad.go = true; $('go').classList.add('on'); } else if (sid === null) { sid = e.pointerId; ox = e.clientX; oy = e.clientY; st.style.cssText = `left:${ox}px;top:${oy}px;opacity:1`; }
  });
  z.addEventListener('pointermove', e => { if (e.pointerId !== sid) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y), q = Math.min(1, l / R) / (l || 1); x *= q; y *= q; kn.style.transform = `translate(${x * R}px,${y * R}px)`; const c = v => Math.abs(v) < 0.16 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.16) / 0.84, 1.3); pad.x = c(x); pad.y = c(y); });
  const up = e => { if (e.pointerId === sid) { sid = null; pad.x = pad.y = 0; st.style.cssText = ''; kn.style.transform = ''; } if (e.pointerId === gid) { gid = null; pad.go = false; $('go').classList.remove('on'); } }; z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
}
// like a plane's stick: down pulls the nose up. "Invert" off turns that round
function read() { const h = (...a) => a.some(c => keys.has(c)) ? 1 : 0, y = h('ArrowDown', 'KeyS') - h('ArrowUp', 'KeyW') + pad.y; return { x: h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA') + pad.x, y: D.set.plane ? y : -y, go: h('Space') || pad.go }; }

// ---- places
async function go(i) {
  place = i; $('load').style.display = 'flex'; sim = null; snd.hush(); label();
  try {
    const id = PLACES[i][0]; if (!cache[id]) { const r = await fetch(`feel/${id}.bin`); if (!r.ok) throw new Error(r.status); const { meta, geos } = parseLevel(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); cache[id] = { meta, geo: geos.solid, world: new World(geos.solid) }; }
    if (place !== i) return; level = cache[id]; gfx.setLevel(level.meta, level.geo);
  } catch (e) { console.error(e); $('load').textContent = 'Could not load. Reload the page.'; return; }
  const t = level.meta.target, g = level.world.ray(a1.set(t.p[0], t.p[1] + 3, t.p[2]), DOWN, 20); tank.position.set(...t.p); if (g) tank.position.y = g.point.y + 1.28;
  sim = new FeelSim(level.world, level.meta); sim.target.copy(tank.position); $('load').style.display = 'none'; restart();
}
function restart() { if (!sim) return; sim.tune = TUNES[tune]; sim.reset(); missile.stop(); missile.setSkin(D.skin); fx.clear(); tank.wreck(false); acc = deadT = doneT = shake = 0; msg(''); snap(); cam.pitch = 0; cam.side = 0; started = false; label(); }
function snap() { pp.copy(sim.pos); pn.copy(sim.nose); lastTail.copy(sim.pos).addScaledVector(sim.nose, -1.6); }
function setTune(i) { tune = i; if (sim) sim.tune = TUNES[i]; label(); msg(`${i + 1}  ${TUNES[i].name}`, 1.4); }
function invert() { D.set.plane = !D.set.plane; save.write(); label(); }
function msg(s, t = 0) { $('msg').textContent = s; msgT = t; }
function label() {
  document.body.classList.toggle('touch', touch); $('tune').innerHTML = touch ? `<span class="on"><b>${tune + 1}</b> ${TUNES[tune].name}</span>` : TUNES.map((t, i) => `<span class="${i === tune ? 'on' : ''}"><b>${i + 1}</b> ${t.name}</span>`).join('');
  $('bPlace').textContent = touch ? PLACES[1 - place][1] : `L: ${PLACES[1 - place][1]}`; $('bAgain').textContent = touch ? 'Restart' : 'R: Restart'; $('bInv').textContent = `${touch ? '' : 'I: '}Invert up/down: ${D.set.plane ? 'on' : 'off'}`;
  const pull = D.set.plane ? 'down' : 'up'; $('hint').innerHTML = started ? '' : (touch ? `<span>Left thumb turns the nose, pull ${pull} to raise it</span><span><b>Go</b> burns: tap it</span>` : `<span><b>Space</b> burns: tap it, holding gets fast</span><span><b>Arrows</b> turn the nose, <b>${pull}</b> raises it</span>`) + `<span>The ring shows where you drift: point away from it and burn to turn or stop</span>${place ? '<span>Hit the tank at the end</span>' : ''}`;
}
$('tune').onclick = e => { const s = [...$('tune').children].indexOf(e.target.closest('span')); setTune(touch || s < 0 ? (tune + 1) % 3 : s); e.currentTarget.blur(); };
$('bPlace').onclick = e => { e.currentTarget.blur(); go(1 - place); }; $('bAgain').onclick = e => { e.currentTarget.blur(); restart(); }; $('bInv').onclick = e => { e.currentTarget.blur(); invert(); };

// ---- what happens
const WHY = { wall: 'SIGNAL LOST', water: 'SUNK', airspace: 'OFF THE MAP' };
function event(e) {
  const foot = a1.copy(sim.pos).setY(sim.pos.y - 1.4);
  if (e.type === 'launch') { started = true; label(); }
  else if (e.type === 'burn') { if (offT > 0.35) snd.play('ignite', 0.4, rnd(0.95, 1.06)); }
  else if (e.type === 'takeoff') { missile.stop(); fx.puff(foot, 14, 9, 1.6); }
  else if (e.type === 'land') { fx.puff(foot, 14, 9, 1.6); snd.play('land', clamp(0.35 + e.hard / 18, 0.35, 1), rnd(0.94, 1.05)); shake = Math.max(shake, e.hard / 40); }
  else if (e.type === 'bump' && e.vn > 2) { snd.play('bump' + (1 + Math.random() * 3 | 0), clamp(e.vn / 16, 0.12, 0.85), rnd(0.88, 1.1)); fx.bump(a1.copy(sim.pos).addScaledVector(e.n, -0.5), e.n); shake = Math.max(shake, e.vn / 34); }
  else if (e.type === 'crash') { missile.stop(); boomAt.copy(sim.pos); fx.boom(sim.pos, false, sim.pos.y - 6); snd.play(e.reason === 'water' ? 'splash' : 'crash', 0.6, rnd(0.94, 1.05)); shake = 0.9; deadT = 0; msg(WHY[e.reason], 0.7); }
  else if (e.type === 'respawn') { snap(); cam.pitch = 0; }
  else if (e.type === 'win') { boomAt.copy(tank.position); tank.wreck(true); fx.boom(boomAt, true, boomAt.y - 1.2); snd.play('boom', 1); shake = 1.4; doneT = 0; msg(`${sim.time.toFixed(2).replace('.', ',')} s`, 3); }
}

// ---- picture
function camera(dt) {
  const c = gfx.cam, v = sim.vel, sp = v.length(), hs = Math.hypot(v.x, v.z); right.set(Math.cos(sim.view), 0, -Math.sin(sim.view));
  // looks up and down along the flight, and a little to the side the nose points to
  const el = clamp(Math.atan2(v.y, Math.max(hs, 9)) * Math.min(1, sp / 18) * 0.6, -0.95, 0.65); cam.pitch += (el - 0.1 - cam.pitch) * ease(dt, 3.2); cam.side += (rn.dot(right) * 0.17 - cam.side) * ease(dt, 4);
  if ((cam.idle += dt) > 0.5) { const k = ease(dt, 3); cam.lx -= cam.lx * k; cam.ly -= cam.ly * k; }
  const yaw = sim.view - cam.side - cam.lx, p = clamp(cam.pitch + cam.ly, -1.3, 1.1), q = Math.cos(p); dir.set(-Math.sin(yaw) * q, Math.sin(p), -Math.cos(yaw) * q);
  const tall = innerHeight > innerWidth, up = tall ? 3 : 2.5; a1.copy(rp).y += up; const roof = level.world.ray(rp, UP, up + 0.5); if (roof) a1.y = rp.y + Math.max(0.2, roof.distance - 0.5);
  let d = (tall ? 11 : 9.5) + Math.min(5, sp * 0.03); const h = level.world.ray(a1, a2.copy(dir).negate(), d + 0.6); if (h) d = Math.max(1.4, h.distance - 0.6); cam.d += (d - cam.d) * ease(dt, d < cam.d ? 26 : 4);
  c.position.copy(a1).addScaledVector(dir, -cam.d); const w = level.world.closest(c.position, 0.45); if (w) c.position.add(a2.copy(c.position).sub(w.point).normalize().multiplyScalar(0.45 - w.distance));
  c.up.copy(UP); c.lookAt(a1.copy(c.position).add(dir)); c.fov = gfx.baseFov + clamp((sp - 25) / 70, 0, 1) * 11; c.setViewOffset(innerWidth, innerHeight, 0, Math.round(innerHeight * (tall ? 0.12 : 0.04)), innerWidth, innerHeight); doShake(dt);
}
function doShake(dt) { shake = Math.max(0, shake - dt * (1.6 + shake)); if (!D.set.shake || !shake) return; const s = shake * shake * 0.35 + shake * 0.06, t = clock * 40; gfx.cam.position.x += Math.sin(t * 1.3) * s; gfx.cam.position.y += Math.sin(t * 1.7 + 2) * s; }
// ring: the direction it moves in right now. dots: where it goes from here with the motor off, and what it hits
const M = new THREE.Matrix4(), S = V(), WHITE = new THREE.Color('#ffffff'), RED = new THREE.Color('#ff4a2a'), GREEN = new THREE.Color('#9dff5a');
function path() {
  const p = a1.copy(rp), v = a2.copy(sim.vel), T = sim.tune, q = gfx.cam.quaternion, h = 1 / 11; let n = 0, skip = 2.6;
  if (sim.landed || sim.state !== 'fly' || v.length() < 2) { dots.count = 0; ring.visible = false; return; }
  const l0 = v.length(); ring.visible = l0 > 5; ring.position.copy(p).addScaledVector(v, 45 / l0); ring.quaternion.copy(q); ring.scale.setScalar(gfx.cam.position.distanceTo(ring.position) * 0.019); ring.material.opacity = clamp((l0 - 5) / 10, 0, 1);
  for (let i = 0; i < N; i++) {
    v.multiplyScalar(1 - T.drag * v.length() * h); v.y -= T.gravity * h; const l = v.length() * h, hit = level.world.ray(p, a3.copy(v).normalize(), l + 0.5);
    if (hit) { const vn = -v.dot(hit.normal), ok = hit.normal.y > 0.7 && hit.mat !== 5 && vn < LIMIT.land; const s = clamp(gfx.cam.position.distanceTo(hit.point) * 0.035, 0.5, 5); dots.setMatrixAt(n, M.compose(a3.copy(hit.point).addScaledVector(hit.normal, 0.2), q, S.setScalar(s))); dots.setColorAt(n++, ok ? GREEN : RED); break; }
    p.addScaledVector(v, h); if ((skip -= l) > 0) continue; dots.setMatrixAt(n, M.compose(p, q, S.setScalar(gfx.cam.position.distanceTo(p) * (0.013 - i * 0.0004)))); dots.setColorAt(n++, WHITE);
  }
  dots.count = n; dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
}
function sound() {
  const v = sim.vel.length(), th = sim.thrusting && sim.state === 'fly', k = clamp((v - 8) / 85, 0, 1), near = sim.near < 6 ? 1 - sim.near / 6 : 0;
  snd.loop('engine', th ? 0.5 : 0, 0.96 + k * 0.14, th ? 9000 : 900, th ? 0.012 : 0.035); snd.loop('rumble', th ? 0.42 : 0, 0.95 + k * 0.1, 18000, th ? 0.02 : 0.06);
  snd.loop('wind', sim.landed || sim.state !== 'fly' ? 0.04 : Math.pow(k, 1.4) * (0.75 + near * 0.5) + 0.02, 0.72 + k * 0.6, 700 + k * 9000 + near * 4000, 0.09); snd.loop('scrape', sim.contact > 0 && v > 8 && sim.state === 'fly' ? 0.4 : 0, 0.8 + k * 0.5, 9000, 0.03);
}
function update(dt) {
  clock += dt; if (!sim) return; if (msgT > 0 && (msgT -= dt) <= 0) msg('');
  const i = pilot || read(); acc += Math.min(dt, 0.1);
  while (acc >= DT) { acc -= DT; pp.copy(sim.pos); pn.copy(sim.nose); sim.step(typeof i === 'function' ? i() : i); for (const e of sim.ev.splice(0)) event(e); offT = sim.thrusting ? 0 : offT + DT; }
  if (sim.state === 'dead' && (deadT += dt) > 0.6) { sim.respawn(); sim.ev.splice(0).forEach(event); }
  if (sim.state === 'done') { tank.toss(dt); fx.burn(boomAt, dt); if ((doneT += dt) > 3.2) { restart(); return; } }
  const k = clamp(acc / DT, 0, 1); rp.lerpVectors(pp, sim.pos, k); rn.lerpVectors(pn, sim.nose, k).normalize(); const alive = sim.state === 'fly' || sim.state === 'ready', th = alive && sim.thrusting;
  if (alive) camera(dt); else doShake(dt); missile.root.visible = alive; missile.update(dt, rp, rn, right, clock); missile.root.updateMatrixWorld(); missile.tail(tail);
  if (th) { fx.exhaust(lastTail, tail, rn, sim.vel, false, missile.skin.flame || 'fire', dt); if (sim.burn) fx.scorch(sim.burn); } lastTail.copy(tail);
  const f = missile.finMat; f.emissiveIntensity += ((th ? 1 : 0) - f.emissiveIntensity) * ease(dt, 20); gfx.flame.position.copy(alive ? tail : boomAt); gfx.flame.intensity = th ? 46 * rnd(0.8, 1.15) : alive ? 0 : 60; fx.tips(missile.tips(), alive && !sim.landed && sim.vel.length() > 45);
  const g = alive && level.world.ray(rp, DOWN, 60); shadow.visible = !!g; if (g) { shadow.position.copy(g.point).addScaledVector(g.normal, 0.06); shadow.up.set(0, 0, 1); shadow.lookAt(a1.copy(g.point).add(g.normal)); shadow.scale.setScalar(0.75 + g.distance * 0.015); shadow.material.opacity = 0.5 * (1 - g.distance / 60); }
  path(); fx.update(dt); sound(); $('speed').innerHTML = `${Math.round(sim.vel.length())}<small> m/s</small>`; $('time').textContent = place ? sim.time.toFixed(2).replace('.', ',') : '';
}
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (manual) return; update(dt); if (level) gfx.render(clock); }
snd.volume(D.set.vol / 100); snd.preload(); missile.setSkin(D.skin); go(0); requestAnimationFrame(loop);
window.feel = { get sim() { return sim; }, get place() { return place; }, get tune() { return tune; }, go, restart, setTune, gfx, cam, read, step(dt) { update(dt); gfx.render(clock); }, set manual(v) { manual = v; }, set pilot(f) { pilot = f; } };
