// Keyboard, thumbs and gamepad, all folded into one small state: which way to turn the nose, and whether the motor burns.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export class Input {
  constructor(canvas, on) {
    this.k = new Set(); this.on = on; this.canvas = canvas; this.touch = matchMedia('(pointer: coarse)').matches; this.plane = true; this.active = false; this.look = { x: 0, y: 0, idle: 9 };
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return; if (this.active && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return; this.k.add(e.code); if (this.touch) { this.touch = false; on.device?.(); } on.key?.(e.code, e);
    });
    addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => this.clear());
    addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
    // the mouse only looks around a little, the picture swings back by itself
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !this.active || this.touch) return; const l = this.look; l.x = clamp(l.x + clamp(e.movementX, -60, 60) * 0.0016, -0.6, 0.6); l.y = clamp(l.y - clamp(e.movementY, -60, 60) * 0.0012, -0.35, 0.35); l.idle = 0; });
    this.pad = { x: 0, y: 0, go: false }; this.initTouch();
  }
  release() { this.clear(); }
  clear() { this.k.clear(); Object.assign(this.pad, { x: 0, y: 0, go: false }); Object.assign(this.look, { x: 0, y: 0 }); document.getElementById('tGo').classList.remove('on'); }
  initTouch() { // the left thumb turns the nose, the right one burns
    const z = document.getElementById('touch'), st = document.getElementById('stick'), kn = st.firstElementChild, B = document.getElementById('tGo'), RAD = 54; let sid = null, gid = null, ox = 0, oy = 0;
    z.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') { this.touch = false; this.on.device?.(); return; } if (!this.touch) { this.touch = true; this.on.device?.(); } e.preventDefault(); this.on.tap?.(); try { z.setPointerCapture(e.pointerId); } catch { /* synthetic */ }
      if (e.clientX > innerWidth * 0.55) { gid = e.pointerId; this.pad.go = true; B.classList.add('on'); }
      else if (sid === null) { sid = e.pointerId; ox = e.clientX; oy = e.clientY; st.style.cssText = `left:${ox}px;top:${oy}px;opacity:1`; kn.style.transform = ''; }
    });
    z.addEventListener('pointermove', e => {
      if (e.pointerId !== sid) return; let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y); if (l > RAD * 1.35) { ox += x * (1 - RAD * 1.35 / l); oy += y * (1 - RAD * 1.35 / l); st.style.left = ox + 'px'; st.style.top = oy + 'px'; }
      const k = Math.min(1, l / RAD) / (l || 1); x *= k; y *= k; kn.style.transform = `translate(${x * RAD}px,${y * RAD}px)`; const c = v => Math.abs(v) < 0.16 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.16) / 0.84, 1.3); this.pad.x = c(x); this.pad.y = c(y);
    });
    const up = e => { if (e.pointerId === sid) { sid = null; this.pad.x = this.pad.y = 0; st.style.cssText = ''; kn.style.transform = ''; } if (e.pointerId === gid) { gid = null; this.pad.go = false; B.classList.remove('on'); } };
    z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up);
  }
  // like a plane's stick: down pulls the nose up. "Invert up and down" off turns that round
  read() {
    const k = this.k, p = this.pad, h = (...a) => a.some(c => k.has(c)) ? 1 : 0; let x = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA') + p.x, y = h('ArrowDown', 'KeyS') - h('ArrowUp', 'KeyW') + p.y, go = !!h('Space') || p.go;
    const g = navigator.getGamepads?.()[0]; if (g) { const d = v => Math.abs(v) < 0.16 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - 0.16) / 0.84, 1.3); x += d(g.axes[0]); y += d(g.axes[1]); go ||= g.buttons[7]?.value > 0.2 || g.buttons[0]?.pressed; for (const [i, n] of [[9, 'Escape'], [8, 'KeyR'], [3, 'KeyE']]) { const v = g.buttons[i]?.pressed; if (v && !this['g' + i]) this.on.key?.(n); this['g' + i] = v; } }
    return { x: clamp(x, -1, 1), y: clamp(this.plane ? y : -y, -1, 1), go };
  }
}
