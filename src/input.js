// Keyboard, mouse, touch and gamepad, all folded into one small state.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Input {
  constructor(canvas, on) {
    this.k = new Set(); this.on = on; this.canvas = canvas; this.dx = this.dy = 0; this.m = [false, false, false]; this.touch = matchMedia('(pointer: coarse)').matches; this.sens = 1; this.invert = false; this.auto = false; this.active = false;
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return; if (this.active && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return; this.k.add(e.code); if (this.touch) { this.touch = false; on.device?.(); } on.key?.(e.code, e);
    });
    addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => this.clear());
    addEventListener('mousemove', e => { if (document.pointerLockElement === canvas) { this.dx += clamp(e.movementX, -250, 250); this.dy += clamp(e.movementY, -250, 250); } });
    canvas.addEventListener('mousedown', e => { if (!this.active) return; if (this.touch) { this.touch = false; on.device?.(); } if (document.pointerLockElement !== canvas) this.lock(); this.m[e.button] = true; }); addEventListener('mouseup', e => { this.m[e.button] = false; }); addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
    document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === canvas; if (!l && this.locked) on.unlock?.(); this.locked = l; });
    this.pad = { x: 0, y: 0, thrust: false, boost: false, brake: false }; this.initTouch();
  }
  lock() { if (this.touch) return; try { const p = this.canvas.requestPointerLock({ unadjustedMovement: true }); p?.catch?.(() => this.canvas.requestPointerLock()?.catch?.(() => {})); } catch { /* keyboard still works */ } }
  release() { this.locked = false; if (document.pointerLockElement) document.exitPointerLock(); }
  clear() { this.k.clear(); this.m = [false, false, false]; this.dx = this.dy = 0; Object.assign(this.pad, { x: 0, y: 0, thrust: false, boost: false, brake: false }); }
  initTouch() {
    const z = document.getElementById('touch'), st = document.getElementById('stick'), kn = st.firstElementChild, B = { thrust: document.getElementById('tThrust'), boost: document.getElementById('tBoost'), brake: document.getElementById('tBrake') }, ids = new Map(); let sid = null, ox = 0, oy = 0; const RAD = 58;
    const which = (x, y) => { let best = null, bd = 1e9; for (const n in B) { const r = B[n].getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2; if (d < bd) { bd = d; best = n; } } return bd < 46 ? best : null; };
    const sync = () => { for (const n in B) { const a = [...ids.values()].includes(n); this.pad[n] = a; B[n].classList.toggle('on', a); } };
    z.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') { this.touch = false; this.on.device?.(); return; } if (!this.touch) { this.touch = true; this.on.device?.(); } e.preventDefault(); this.on.tap?.(); try { z.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      const b = which(e.clientX, e.clientY); if (b) { ids.set(e.pointerId, b); sync(); navigator.vibrate?.(8); }
      else if (sid === null && e.clientX < innerWidth * 0.58) { sid = e.pointerId; ox = e.clientX; oy = e.clientY; st.style.cssText = `left:${ox}px;top:${oy}px;opacity:1`; kn.style.transform = ''; }
    });
    z.addEventListener('pointermove', e => {
      if (e.pointerId === sid) { let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y); if (l > RAD * 1.35) { ox += x * (1 - RAD * 1.35 / l); oy += y * (1 - RAD * 1.35 / l); st.style.left = ox + 'px'; st.style.top = oy + 'px'; } const k = Math.min(1, l / RAD) / (l || 1); x *= k; y *= k; kn.style.transform = `translate(${x * RAD}px,${y * RAD}px)`; const c = v => Math.sign(v) * Math.pow(Math.abs(v), 1.45); this.pad.x = c(x); this.pad.y = -c(y); }
      else if (ids.has(e.pointerId)) { const b = which(e.clientX, e.clientY); if (b && b !== ids.get(e.pointerId)) { ids.set(e.pointerId, b); sync(); } }
    });
    const up = e => { if (e.pointerId === sid) { sid = null; this.pad.x = this.pad.y = 0; st.style.opacity = ''; st.style.left = st.style.top = ''; kn.style.transform = ''; } if (ids.delete(e.pointerId)) sync(); };
    z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
  }
  read() {
    const k = this.k, p = this.pad, h = (...a) => a.some(c => k.has(c)); let x = (h('KeyD', 'ArrowRight') ? 1 : 0) - (h('KeyA', 'ArrowLeft') ? 1 : 0) + p.x, y = (h('KeyW', 'ArrowUp') ? 1 : 0) - (h('KeyS', 'ArrowDown') ? 1 : 0), th = h('Space') || this.m[0] || p.thrust, bo = h('ShiftLeft', 'ShiftRight') || this.m[2] || p.boost, br = h('KeyQ', 'KeyC') || this.m[1] || p.brake;
    if (this.invert) y = -y; y += this.invert ? -p.y : p.y;
    const g = navigator.getGamepads?.()[0]; if (g) { const d = v => Math.abs(v) < 0.14 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.14) / 0.86, 1.5); x += d(g.axes[0]) + d(g.axes[2] || 0); y += (d(g.axes[1]) + d(g.axes[3] || 0)) * (this.invert ? 1 : -1); th ||= g.buttons[7]?.value > 0.2 || g.buttons[0]?.pressed; bo ||= g.buttons[5]?.pressed || g.buttons[2]?.pressed; br ||= g.buttons[6]?.value > 0.2 || g.buttons[1]?.pressed; for (const [i, n] of [[9, 'Escape'], [8, 'KeyR'], [3, 'KeyE']]) { const v = g.buttons[i]?.pressed; if (v && !this['g' + i]) this.on.key?.(n); this['g' + i] = v; } }
    const s = 0.0021 * this.sens, o = { sx: clamp(x, -1, 1), sy: clamp(y, -1, 1), dyaw: this.dx * s, dpitch: this.dy * s * (this.invert ? 1 : -1), press: th || bo, thrust: th || (this.auto && this.touch && !br), boost: bo, brake: br }; this.dx = this.dy = 0; return o;
  }
}
