// What tag looks and sounds like: who is it, who is protected, where to go. What counts is decided in tag.js by the host.
import * as THREE from 'three';
import { TAG, heldOf } from './tag.js';

const $ = id => document.getElementById(id), S = new THREE.Vector3(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const glow = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 32; const r = g.createRadialGradient(16, 16, 2, 16, 16, 16); r.addColorStop(0, 'rgba(255,60,24,.95)'); r.addColorStop(0.5, 'rgba(255,44,16,.45)'); r.addColorStop(1, 'rgba(255,30,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t; };

export class TagView {
  constructor(c, race) { this.c = c; this.r = race; this.on = false; this.list = ''; this.aim = null; this.said = ''; }
  // made once, when the first round of tag begins
  make() {
    const s = this.c.gfx.scene, m = o => ({ fog: false, transparent: true, depthWrite: false, ...o }), cone = (color, order) => { const o = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 4), new THREE.MeshBasicMaterial(m({ color, depthTest: false }))); o.rotation.x = Math.PI; o.renderOrder = order; return o; };
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial(m({ map: glow() }))); this.edge = cone('#000', 18); this.cone = cone('#ff4a2e', 19);
    this.skin = new THREE.MeshBasicMaterial(m({ color: '#6fe8ff', wireframe: true, blending: THREE.AdditiveBlending })); const ball = new THREE.IcosahedronGeometry(1.75, 1); this.shells = Array.from({ length: 8 }, () => new THREE.Mesh(ball, this.skin));
    this.all = [this.glow, this.edge, this.cone, ...this.shells]; for (const o of this.all) { o.visible = false; s.add(o); }
  }
  begin() { if (!this.all) this.make(); this.on = true; this.tags = -1; this.list = ''; this.aim = null; this.say('', ''); }
  stop() { if (!this.on) return; this.on = false; this.list = ''; for (const o of this.all) o.visible = false; this.say('', ''); this.point(null); }
  // text on screen is only touched when it changes
  say(text, cls) { if (this.said === cls + text) return; this.said = cls + text; const e = $('tagbar'); e.className = 'px ' + cls; e.textContent = text; }
  look(m) { return m.slot === this.r.net.R.it ? ' it' : m.safe > this.r.T ? ' safe' : ''; }

  // in the world: a red glow and an arrow over it, a shell of light round everybody who cannot be tagged
  frame(dt, T, clock) {
    const R = this.r.net.R, c = this.c, me = this.r.net.self; if (!this.on || !R || !me) return; if (T > 0.3 && this.tags !== R.tags) this.news(R, me);
    const live = R.phase === 'race' && !R.over, cam = c.gfx.cam.position; let it = false, n = 0;
    if (live) for (const m of R.members) {
      const own = m.slot === me.slot, g = own ? null : this.r.ghosts.get(m.slot), p = own ? c.rp : g?.pos; if (own ? c.sim.state !== 'fly' : !g?.shown) continue; const d = own ? 0 : p.distanceTo(cam);
      if (m.slot === R.it) {
        it = true; this.glow.visible = true; this.glow.position.copy(p); this.glow.material.opacity = (own ? 0.4 : 0.9) + Math.sin(clock * 7) * 0.1; this.glow.scale.setScalar(own ? 4 : Math.max(6, d * 0.06)); this.cone.visible = this.edge.visible = !own; if (own) continue;
        const k = Math.max(1, d / 26); this.cone.position.copy(p); this.cone.position.y += (2.9 + Math.abs(Math.sin(clock * 4)) * 0.5) * k; this.cone.scale.setScalar(k); this.cone.rotation.y = clock * 2; this.edge.position.copy(this.cone.position); this.edge.rotation.y = clock * 2; this.edge.scale.setScalar(k * 1.3);
      } else if (m.safe > T && n < 8) { const o = this.shells[n++]; o.visible = true; o.position.copy(p); o.rotation.set(clock * 1.3, clock * 2.1, 0); o.scale.setScalar(Math.max(1, d / 40) * (1 + Math.sin(clock * 11) * 0.06)); }
    }
    this.skin.opacity = 0.42 + Math.sin(clock * 16) * 0.2; for (; n < 8; n++) this.shells[n].visible = false; if (!it) this.glow.visible = this.cone.visible = this.edge.visible = false;
  }
  // somebody else is it
  news(R, me) {
    const first = this.tags < 0, c = this.c, it = R.members.find(m => m.slot === R.it), by = R.members.find(m => m.slot === R.by); if (!it || R.phase !== 'race') return; this.tags = R.tags; this.aim = null; const mine = it === me, own = !first && by === me, buzz = x => { if (c.input.touch) navigator.vibrate?.(x); };
    if (mine) { c.msg("YOU'RE IT", 1.8, 'it'); this.r.note(first ? 'Fly close to somebody to tag them' : by ? `${by.name} tagged you` : ''); } else if (own) c.msg(`YOU TAGGED ${it.name.toUpperCase()}`, 1.6, 'got'); else this.r.note(first ? `Keep away from ${it.name}` : by ? `${by.name} tagged ${it.name}` : `${it.name} is it now`);
    if (first) { if (mine) c.snd.play('clank1', 0.5, 0.8); return; } const p = mine ? c.rp : this.r.ghosts.get(it.slot)?.pos;
    if (mine) { c.snd.play('clank1', 0.8, 0.75); c.snd.play('whoosh', 0.5, 0.8); c.shake(0.55); buzz([60, 40, 120]); } else if (own) { c.snd.play('sparkle', 0.7, 1.1); c.snd.play('clank2', 0.45, 1.5); buzz(40); } else if (p) c.far('clank1', p, 0.5); if (p) c.fx.puff(p, 12, 9, 1.3);
  }

  // on the screen: one line under the clock, and an arrow at the edge to whoever matters now
  hud(cam) {
    const R = this.r.net.R, me = this.r.net.self, T = this.r.T; if (!this.on || !R || !me) return; const it = R.members.find(m => m.slot === R.it), mine = it === me, watch = this.r.watching; if (R.phase !== 'race' || R.over || !it || T < 0) { this.say('', ''); return this.point(null); }
    const head = Math.ceil(TAG.head - T); if (mine && !watch) this.say(head > 0 ? `YOU'RE IT IN ${head}` : "YOU'RE IT", 'it'); else if (me.safe > T && !watch) this.say(`SAFE ${Math.ceil(me.safe - T)}`, 'safe'); else this.say(head > 0 ? `${it.name} is it in ${head}` : `${it.name} is it`, '');
    if (watch) return this.point(null); let g = null;
    if (!mine) g = this.r.ghosts.get(R.it); else { let l = 1e9; for (const m of R.members) { const q = this.r.ghosts.get(m.slot); if (!q?.shown || q.state !== 1 || m.safe > T) continue; const d = q.pos.distanceTo(this.c.rp) * (this.aim === m.slot ? 0.8 : 1); if (d < l) { l = d; g = q; } } this.aim = g?.slot ?? null; }
    this.point(g?.shown ? g : null, cam, mine);
  }
  hide() { if (this.arrow) $('chase').style.display = 'none'; this.arrow = false; }
  point(g, cam, hunt) {
    if (!g) return this.hide(); S.copy(g.pos).applyMatrix4(cam.matrixWorldInverse); const back = S.z > 0; S.applyMatrix4(cam.projectionMatrix); let x = S.x, y = S.y; if (!back && Math.abs(x) < 0.94 && Math.abs(y) < 0.94) return this.hide();
    if (back) { x = -x; y = -y; } const k = 1 / Math.max(Math.abs(x), Math.abs(y), 1e-3); x *= k; y *= k; const a = Math.atan2(y * innerHeight, x * innerWidth), px = 92 / innerWidth, e = $('chase'); x = clamp(x, px - 1, 1 - px); const low = innerHeight < 480, tall = innerHeight > innerWidth; y = clamp(y, this.c.input.touch ? low ? 0.1 : -0.15 : -0.78, low ? 0.35 : tall ? 0.18 : 0.55);
    if (!this.arrow) e.style.display = 'block'; this.arrow = true; e.style.transform = `translate(${Math.round((x + 1) / 2 * innerWidth)}px,${Math.round((1 - y) / 2 * innerHeight)}px)`; e.firstChild.style.transform = `rotate(${(-a).toFixed(2)}rad)`;
    const t = `${Math.round(g.pos.distanceTo(this.c.rp) / 5) * 5} m`, c = hunt ? 'hunt' : ''; if (this.dist !== t) e.lastChild.textContent = this.dist = t; if (e.className !== c) e.className = c;
  }

  // the list: shortest time as it first. Built again only when a line of it changed
  board(box, rows) {
    const R = this.r.net.R, T = this.r.T, me = this.r.net.self, v = rows.map(m => { const g = this.r.ghosts.get(m.slot), k = Math.floor(heldOf(R, m, T)), s = this.r.mark(m); return [m, `${Math.floor(k / 60)}:${String(k % 60).padStart(2, '0')}`, s === 'quiet' ? '' : s, `${m.slot === R.it ? 'it' : ''}${m === me ? ' me' : ''}${m.away || g && T > 1 && !g.shown && g.state < 2 ? ' off' : ''}`]; }), key = v.map(([m, ...x]) => m.slot + m.name + x.join()).join('|');
    if (key === this.list) return; this.list = key; box.textContent = ''; for (const [m, t, s, c] of v) { const r = el('div', c), i = el('i'); i.style.background = this.r.colors[m.slot]; r.append(i, el('span', '', m.name)); if (s) r.append(el('u', s)); r.append(el('em', '', t)); box.append(r); }
  }
}
