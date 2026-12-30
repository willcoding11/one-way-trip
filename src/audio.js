// Sound: recorded samples only (see CREDITS.md). Loops run all the time and are only turned up and down.
const LOOPS = ['engine', 'rumble', 'wind', 'train', 'scrape', 'fire', 'spray'];
const SHOTS = ['launch', 'ignite', 'blast', 'nuke', 'knock', 'hole', 'pop', 'rocket', 'burst', 'sparkle', 'piano', 'clank1', 'clank2', 'clank3', 'clank4', 'turret', 'crash', 'bump1', 'bump2', 'bump3', 'land', 'splash', 'whoosh', 'lighter', 'exhale', 'toss', 'cloth', 'sip', 'clap', 'guitar', 'thud', 'click', 'boostgo', 'load', 'lasso', 'shutter', 'ohh', 'squeak', 'violin', 'paper', 'crumple', 'party'];
export class Audio {
  constructor() { this.buf = {}; this.loops = {}; this.vol = 0.8; this.ctx = null; this.raw = {}; this.live = new Set(); this.mute = false; this.slow = 1; this.tape = null; } // slow: below 1 in slow motion. tape: takes down what would be heard, see render()
  preload() { return Promise.all([...LOOPS, ...SHOTS].map(async n => { try { this.raw[n] = await (await fetch(`assets/sfx/${n}.mp3`)).arrayBuffer(); if (this.ctx) await this.decode(n); } catch { /* a missing sound must never stop the game */ } })); }
  async decode(n) { if (this.buf[n] || !this.raw[n]) return; const r = this.raw[n]; this.raw[n] = null; try { this.buf[n] = await this.ctx.decodeAudioData(r); if (LOOPS.includes(n)) this.startLoop(n); } catch { /* ignore */ } }
  unlock() { // browsers only allow sound after a tap or key press
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A({ latencyHint: 'interactive' });
    Object.assign(this, this.desk(c)); this.base = this.master.gain.value = this.vol; for (const x of [...LOOPS, ...SHOTS]) this.decode(x);
  }
  // everything goes over the bus into the room and out through the compressor
  desk(c) {
    const master = c.createGain(), out = c.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.attack.value = 0.003; out.release.value = 0.18; master.connect(out).connect(c.destination);
    // room: filtered noise tail, faded in inside tunnels and caves
    const n = Math.round(c.sampleRate * 1.3), ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += (Math.random() * 2 - 1 - l) * (0.55 - 0.4 * u); d[i] = l * Math.pow(1 - u, 3.2) * (i < 300 ? i / 300 : 1); } }
    const verb = c.createConvolver(), wet = c.createGain(), bus = c.createGain(); verb.buffer = ir; wet.gain.value = 0; bus.connect(master); bus.connect(verb); verb.connect(wet).connect(master); return { master, out, wet, bus };
  }
  startLoop(n) { this.loops[n] = this.spin(this.ctx, this.bus, n); }
  spin(c, bus, n) { const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.buf[n]; s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + this.len[n]; f.type = 'lowpass'; f.frequency.value = 18000; g.gain.value = 0; s.connect(f).connect(g).connect(bus); s.start(0, 0.1 + Math.random()); return { s, g, f }; }
  len = { engine: 6, rumble: 5, wind: 8, train: 6, scrape: 1.9, fire: 7, spray: 3 };
  loop(n, gain, rate = 1, cut = 18000, tc = 0.04) { if (this.slow < 1) rate *= Math.sqrt(this.slow); if (this.tape) return this.tape.loop(n, gain, rate, cut, tc); if (this.mute) gain = 0; const l = this.loops[n]; if (l) this.turn(l, this.ctx.currentTime, gain, rate, cut, tc); }
  turn(l, t, gain, rate, cut, tc) { l.g.gain.setTargetAtTime(gain, t, tc); l.s.playbackRate.setTargetAtTime(rate, t, 0.08); l.f.frequency.setTargetAtTime(cut, t, 0.06); }
  play(n, gain = 1, rate = 1, pan = 0, tag) {
    if (this.slow < 1) rate *= this.slow ** 0.25; if (this.tape) return this.tape.play(n, gain, rate, pan, tag); if (this.mute || !this.buf[n] || this.ctx.state !== 'running') return; const v = { ...this.shot(this.ctx, this, 0, n, gain, rate, pan), tag }; this.live.add(v); v.s.onended = () => this.live.delete(v);
  }
  shot(c, to, t, n, gain, rate, pan) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf[n]; s.playbackRate.value = rate; g.gain.value = gain; let o = s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); o = o.connect(p); } o.connect(n === 'click' ? to.master : to.bus); s.start(t, n === 'whoosh' ? 0.13 : 0); return { s, g }; }
  cut(tag) { if (this.tape) return this.tape.cut(tag); for (const v of this.live) if (v.tag === tag) this.fade(v, this.ctx.currentTime); }
  fade(v, t) { v.g.gain.setTargetAtTime(0, t, 0.045); v.s.stop(t + 0.22); }
  wreck() { this.cut('blast'); this.cut('show'); this.loop('fire', 0, 1, 14000, 0.045); } // everything that belongs to an explosion: gone in a fifth of a second
  volume(v) { this.vol = v; this.base = v * v * 1.3; if (this.ctx) this.master.gain.setTargetAtTime(this.base * (this.low ? 0.5 : 1), this.ctx.currentTime, 0.03); }
  duck(on) { if (!!this.low === on) return; this.low = on; if (this.ctx) this.master.gain.setTargetAtTime(this.base * (on ? 0.5 : 1), this.ctx.currentTime, on ? 0.07 : 0.3); } // somebody talks
  room(v) { if (this.tape) return this.tape.room(v); if (this.ctx) this.wet.gain.setTargetAtTime(v, this.ctx.currentTime, 0.15); }
  hush() { for (const n in this.loops) this.loop(n, 0, 1, 18000, n === 'fire' ? 0.045 : 0.08); }
  suspend(on) { if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume(); }
  // the sound of a clip: from here on nothing is heard, it is all written down with the time t of the tape
  record() {
    const T = { t: 0, shots: [], loops: {}, rooms: [], play(n, gain, rate, pan, tag) { T.shots.push({ t: T.t, n, gain, rate, pan, tag }); }, cut(tag) { for (const s of T.shots) if (s.tag === tag) s.end ??= T.t; }, room(v) { if (Math.abs(v - (T.rooms.at(-1)?.v ?? 0)) > 0.01) T.rooms.push({ t: T.t, v }); },
      loop(n, ...a) { const L = T.loops[n] ||= [], l = L.at(-1); if (l ? l.a.some((v, i) => Math.abs(v - a[i]) > Math.abs(a[i]) * 0.02) : a[0]) L.push({ t: T.t, a }); } }; return this.tape = T;
  }
  // and played at once into a buffer of that many seconds, as loud as the game is at first
  render(T, secs, rate = 48000) {
    const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new C(2, Math.ceil(secs * rate), rate), d = this.desk(c); d.master.gain.value = 0.83; for (const r of T.rooms) d.wet.gain.setTargetAtTime(r.v, r.t, 0.15);
    for (const n in T.loops) if (this.buf[n]) { const l = this.spin(c, d.bus, n); for (const e of T.loops[n]) this.turn(l, e.t, ...e.a); } for (const s of T.shots) if (this.buf[s.n] && s.t < secs) { const v = this.shot(c, d, s.t, s.n, s.gain, s.rate, s.pan); if (s.end !== undefined) this.fade(v, s.end); }
    return c.startRendering();
  }
}
