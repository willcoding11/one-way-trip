// Keyboard, thumbs and gamepad, all folded into one small state: which way to turn the nose, and whether the motor burns.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), SIDE = { KeyW: 0, ArrowUp: 0, KeyD: 1, ArrowRight: 1, KeyS: 2, ArrowDown: 2, KeyA: 3, ArrowLeft: 3 };
export class Input {
  constructor(canvas, on) {
    this.k = new Set(); this.on = on; this.canvas = canvas; this.touch = matchMedia('(pointer: coarse)').matches; this.plane = true; this.active = false; this.look = { x: 0, y: 0, idle: 9 };
    this.ring = this.still = false; this.mute = new Set(); // ring: the emote key is down, so steering keys pressed now pick an emote and do not steer until let go. still: no steering by keys at all
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return; if (this.active && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return; this.k.add(e.code); if (this.ring && e.code in SIDE) { this.mute.add(e.code); on.pick?.(SIDE[e.code]); return; } if (this.touch) { this.touch = false; on.device?.(); } on.key?.(e.code, e);
    });
    addEventListener('keyup', e => { this.k.delete(e.code); this.mute.delete(e.code); if (e.code === 'KeyE') on.up?.(); }); addEventListener('blur', () => this.clear());
    addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
    // the mouse only looks around a little, the picture swings back by itself
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !this.active || this.touch) return; const l = this.look; l.x = clamp(l.x + clamp(e.movementX, -60, 60) * 0.0016, -0.6, 0.6); l.y = clamp(l.y - clamp(e.movementY, -60, 60) * 0.0012, -0.35, 0.35); l.idle = 0; });
    this.pad = { x: 0, y: 0, go: false }; this.initTouch();
  }
  release() { this.clear(); }
  clear() { this.k.clear(); this.mute.clear(); this.ring = this.still = false; Object.assign(this.pad, { x: 0, y: 0, go: false }); Object.assign(this.look, { x: 0, y: 0 }); document.getElementById('tGo').classList.remove('on'); }
  initTouch() { // the left thumb turns the nose, the right one burns. The stick never moves: wherever the thumb lands counts at once, outside the ring as full
    const z = document.getElementById('touch'), st = document.getElementById('stick'), kn = st.firstElementChild, B = document.getElementById('tGo'), RAD = 54; let sid = null, gid = null;
    const c = v => Math.abs(v) < 0.16 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.16) / 0.84, 1.3), stick = e => {
      const r = st.getBoundingClientRect(); let x = e.clientX - (r.left + r.right) / 2, y = e.clientY - (r.top + r.bottom) / 2; const l = Math.hypot(x, y), k = Math.min(1, l / RAD) / (l || 1); x *= k; y *= k;
      kn.style.transform = `translate(${x * RAD}px,${y * RAD}px)`; this.pad.x = c(x); this.pad.y = c(y);
    };
    z.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') { this.touch = false; this.on.device?.(); return; } if (!this.touch) { this.touch = true; this.on.device?.(); } e.preventDefault(); this.on.tap?.(); try { z.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      if (e.clientX > innerWidth * 0.55) { gid = e.pointerId; this.pad.go = true; B.classList.add('on'); }
      else if (sid === null) { sid = e.pointerId; st.classList.add('on'); stick(e); }
    });
    z.addEventListener('pointermove', e => { if (e.pointerId === sid) stick(e); });
    const up = e => { if (e.pointerId === sid) { sid = null; this.pad.x = this.pad.y = 0; st.classList.remove('on'); kn.style.transform = ''; } if (e.pointerId === gid) { gid = null; this.pad.go = false; B.classList.remove('on'); } };
    z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); z.addEventListener('lostpointercapture', up);
  }
  // like a plane's stick: down pulls the nose up. "Invert up and down" off turns that round
  read() {
    const k = this.k, p = this.pad, h = (...a) => a.some(c => k.has(c) && !this.mute.has(c) && !(this.still && c in SIDE)) ? 1 : 0; let x = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA') + p.x, y = h('ArrowDown', 'KeyS') - h('ArrowUp', 'KeyW') + p.y, go = !!h('Space') || p.go;
    const g = navigator.getGamepads?.()[0]; if (g) { const d = v => Math.abs(v) < 0.16 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.16) / 0.84, 1.3); if (this.gE) { const [a, b] = g.axes, i = [12, 15, 13, 14].findIndex(n => g.buttons[n]?.pressed); if (i >= 0) this.on.pick?.(i); else if (Math.hypot(a, b) > 0.5) this.on.pick?.(Math.abs(a) > Math.abs(b) ? a > 0 ? 1 : 3 : b > 0 ? 2 : 0); } else { x += d(g.axes[0]); y += d(g.axes[1]); } go ||= g.buttons[7]?.value > 0.2 || g.buttons[0]?.pressed; for (const [i, n] of [[9, 'Escape'], [8, 'KeyR']]) { const v = g.buttons[i]?.pressed; if (v && !this['g' + i]) this.on.key?.(n); this['g' + i] = v; } const e = !!g.buttons[3]?.pressed; if (e !== !!this.gE) { this.gE = e; e ? this.on.key?.('KeyE') : this.on.up?.(); } }
    return { x: clamp(x, -1, 1), y: clamp(this.plane ? y : -y, -1, 1), go };
  }
}
