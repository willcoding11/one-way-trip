// Sound: recorded samples only (see CREDITS.md). Loops run all the time and are only turned up and down.
const LOOPS = ['engine', 'rumble', 'wind', 'train', 'scrape', 'fire', 'spray'];
const SHOTS = ['launch', 'ignite', 'blast', 'nuke', 'knock', 'hole', 'pop', 'rocket', 'burst', 'sparkle', 'piano', 'clank1', 'clank2', 'clank3', 'clank4', 'turret', 'crash', 'bump1', 'bump2', 'bump3', 'land', 'splash', 'whoosh', 'lighter', 'exhale', 'toss', 'cloth', 'sip', 'clap', 'guitar', 'thud', 'click', 'boostgo', 'load', 'lasso', 'shutter', 'ohh', 'squeak', 'violin', 'paper', 'crumple', 'party'];
export class Audio {
  constructor() { this.buf = {}; this.loops = {}; this.vol = 0.8; this.ctx = null; this.raw = {}; this.live = new Set(); }
  preload() { return Promise.all([...LOOPS, ...SHOTS].map(async n => { try { this.raw[n] = await (await fetch(`assets/sfx/${n}.mp3`)).arrayBuffer(); if (this.ctx) await this.decode(n); } catch { /* a missing sound must never stop the game */ } })); }
  async decode(n) { if (this.buf[n] || !this.raw[n]) return; const r = this.raw[n]; this.raw[n] = null; try { this.buf[n] = await this.ctx.decodeAudioData(r); if (LOOPS.includes(n)) this.startLoop(n); } catch { /* ignore */ } }
  unlock() { // browsers only allow sound after a tap or key press
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.ctx = new A({ latencyHint: 'interactive' });
    this.master = c.createGain(); this.base = this.master.gain.value = this.vol; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = 0.003; k.release.value = 0.18; this.master.connect(k).connect(c.destination);
    // room: filtered noise tail, faded in inside tunnels and caves
    const n = Math.round(c.sampleRate * 1.3), ir = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { const u = i / n; l += (Math.random() * 2 - 1 - l) * (0.55 - 0.4 * u); d[i] = l * Math.pow(1 - u, 3.2) * (i < 300 ? i / 300 : 1); } }
    this.verb = c.createConvolver(); this.verb.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = 0; this.bus = c.createGain(); this.bus.connect(this.master); this.bus.connect(this.verb); this.verb.connect(this.wet).connect(this.master);
    for (const x of [...LOOPS, ...SHOTS]) this.decode(x);
  }
  startLoop(n) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.buf[n]; s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + this.len[n]; f.type = 'lowpass'; f.frequency.value = 18000; g.gain.value = 0; s.connect(f).connect(g).connect(this.bus); s.start(0, 0.1 + Math.random()); this.loops[n] = { s, g, f };
  }
  len = { engine: 6, rumble: 5, wind: 8, train: 6, scrape: 1.9, fire: 7, spray: 3 };
  loop(n, gain, rate = 1, cut = 18000, tc = 0.04) { const l = this.loops[n]; if (!l) return; const t = this.ctx.currentTime; l.g.gain.setTargetAtTime(gain, t, tc); l.s.playbackRate.setTargetAtTime(rate, t, 0.08); l.f.frequency.setTargetAtTime(cut, t, 0.06); }
  play(n, gain = 1, rate = 1, pan = 0, tag) {
    const b = this.buf[n]; if (!b || this.ctx.state !== 'running') return; const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; let o = s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); o = o.connect(p); } o.connect(n === 'click' ? this.master : this.bus); s.start(0, n === 'whoosh' ? 0.13 : 0); const v = { s, g, tag }; this.live.add(v); s.onended = () => this.live.delete(v);
  }
  cut(tag) { for (const v of this.live) if (v.tag === tag) { v.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.045); v.s.stop(this.ctx.currentTime + 0.22); } }
  wreck() { this.cut('blast'); this.cut('show'); this.loop('fire', 0, 1, 14000, 0.045); } // everything that belongs to an explosion: gone in a fifth of a second
  volume(v) { this.vol = v; this.base = v * v * 1.3; if (this.ctx) this.master.gain.setTargetAtTime(this.base * (this.low ? 0.5 : 1), this.ctx.currentTime, 0.03); }
  duck(on) { if (!!this.low === on) return; this.low = on; if (this.ctx) this.master.gain.setTargetAtTime(this.base * (on ? 0.5 : 1), this.ctx.currentTime, on ? 0.07 : 0.3); } // somebody talks
  room(v) { if (this.ctx) this.wet.gain.setTargetAtTime(v, this.ctx.currentTime, 0.15); }
  hush() { for (const n in this.loops) this.loop(n, 0, 1, 18000, n === 'fire' ? 0.045 : 0.08); }
  suspend(on) { if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume(); }
}
