// Voice in a room. Every two browsers have a sound connection of their own, straight from one to the other; the room only
// carries the few messages that set it up. Nothing is recorded, and the microphone is off until its button is tapped.
import { ICE, okPid, rand, tab } from './net.js';

const sec = () => performance.now() / 1000, KINDS = ['hi', 'offer', 'answer', 'ice'], LOUD = 0.015, HOLD = 0.4;
const okId = s => typeof s === 'string' && /^[A-Z0-9]{8}$/.test(s), okSdp = s => typeof s === 'string' && s.length < 9000 && s.startsWith('v=0') && !/^m=(?!audio)/m.test(s);
// a message that sets up a connection, or null. s: the page it comes from, g: the attempt it belongs to
export function cleanVoice(x) {
  if (!x || !KINDS.includes(x.t) || !okPid(x.to)) return null; const h = { k: 'v', t: x.t, to: x.to };
  if (x.t === 'hi') return okId(x.s) ? { ...h, s: x.s, ask: !!x.ask, again: !!x.again } : null; if (!okId(x.g)) return null;
  if (x.t === 'ice') return typeof x.c === 'string' && x.c.length < 400 ? { ...h, g: x.g, c: x.c } : null;
  return okId(x.s) && okSdp(x.sdp) ? { ...h, s: x.s, g: x.g, sdp: x.sdp } : null;
}

export class Voice {
  // live: the microphone is on; busy: the browser is asking for it; self: the player talks
  constructor({ net, snd, set, save, note }) {
    Object.assign(this, { net, snd, set, save, note }); this.id = rand(8); this.peers = new Map(); this.mutes = new Set(tab.get('mute').split(',').filter(okPid)); this.live = this.busy = this.self = false; this.job = 0; this.code = ''; this.talkT = this.selfT = -9;
    const wake = () => { for (const p of this.peers.values()) if (p.held) this.play(p); }; for (const e of ['click', 'touchend', 'keydown']) addEventListener(e, wake, true); // no sound before the first tap or key
    setInterval(() => this.tick(), 100);
  }

  // ---- the own microphone
  async toggle() {
    if (this.busy) return; if (this.live) { this.off(); this.keep(false); return; }
    if (await this.mic()) { this.keep(true); this.note('Your mic is on'); }
  }
  keep(on) { this.set.mic = on; this.save.write(); }
  async mic() {
    const job = ++this.job; if (!navigator.mediaDevices?.getUserMedia) { this.note('This browser gives no access to a microphone. You still hear the others.', 5); return false; } this.busy = true; let s;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { if (job === this.job) { this.busy = false; this.note((e.name === 'NotAllowedError' ? 'The microphone is not allowed in this browser.' : e.name === 'NotFoundError' ? 'No microphone found.' : 'The microphone does not start. Is another app using it?') + ' You still hear the others.', 5); } return false; }
    if (job !== this.job || !this.net.R) { for (const t of s.getTracks()) t.stop(); return false; } // left the room meanwhile
    this.busy = false; this.live = true; this.stream = s; this.track = s.getAudioTracks()[0]; this.track.onended = () => { this.off(); this.note('The microphone is gone'); }; for (const p of this.peers.values()) this.feed(p); return true;
  }
  // really stops it, the browser's own sign goes out too
  off() { this.job++; this.busy = this.live = this.self = false; if (this.track) { this.track.onended = null; this.track.stop(); } this.track = this.stream = null; this.ear?.disconnect(); this.ear = this.meter = null; for (const p of this.peers.values()) this.feed(p); }
  feed(p) { p.pc?.getTransceivers()[0]?.sender.replaceTrack(this.track || null).catch(() => {}); }

  // ---- the others
  mute(pid) { if (!this.mutes.delete(pid)) this.mutes.add(pid); tab.set('mute', [...this.mutes].slice(-32).join()); this.tick(); }
  talks(pid) { return pid === this.net.pid ? this.self : !!this.peers.get(pid)?.talk; }
  // three attempts and still no way through between the two networks
  blocked(pid) { const p = this.peers.get(pid); return !!p && !p.up && p.tries > 3; }
  say(m) { this.net.tell({ k: 'v', ...m }); }
  // of every two players the one with the lower id calls
  calls(p) { return this.net.pid < p.pid; }
  open(p, g) {
    this.close(p); p.g = g; p.born = sec(); p.early = []; const pc = p.pc = new RTCPeerConnection(ICE);
    pc.onicecandidate = e => { if (e.candidate?.candidate && p.pc === pc) this.say({ t: 'ice', to: p.pid, g, c: e.candidate.candidate }); };
    pc.ontrack = e => { if (p.pc !== pc || e.track.kind !== 'audio') return; p.rx = e.receiver; const a = p.audio = document.createElement('audio'); a.autoplay = true; a.srcObject = new MediaStream([e.track]); this.level(p); this.play(p); };
    pc.onconnectionstatechange = () => { if (p.pc !== pc) return; p.up = pc.connectionState === 'connected'; if (p.up) p.tries = 0; else if (pc.connectionState === 'failed') p.next = Math.min(p.next, sec() + 1); }; return pc;
  }
  close(p) { const pc = p.pc; p.pc = p.rx = null; p.up = p.talk = p.held = false; if (p.audio) { p.audio.pause(); p.audio.srcObject = null; p.audio = null; } pc?.close(); }
  level(p) { const v = Math.max(0, Math.min(1, this.set.voice / 100 || 0)), m = !v || this.mutes.has(p.pid); if (p.audio.muted !== m) p.audio.muted = m; if (Math.abs(p.audio.volume - v) > 0.001) p.audio.volume = v; }
  play(p) { p.held = false; const a = p.audio; a?.play().catch(() => { if (p.audio === a) p.held = true; }); }
  async dial(p) {
    const g = rand(8), pc = this.open(p, g); pc.addTransceiver('audio', { direction: 'sendrecv' }); this.feed(p);
    try { await pc.setLocalDescription(await pc.createOffer()); if (p.pc === pc) this.say({ t: 'offer', to: p.pid, s: this.id, g, sdp: pc.localDescription.sdp }); } catch { /* the next attempt */ }
  }
  async answer(p, m) {
    const pc = this.open(p, m.g); try {
      await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); if (p.pc !== pc) return; pc.getTransceivers()[0].direction = 'sendrecv'; this.feed(p); this.late(p);
      await pc.setLocalDescription(await pc.createAnswer()); if (p.pc === pc) this.say({ t: 'answer', to: p.pid, s: this.id, g: m.g, sdp: pc.localDescription.sdp });
    } catch { /* the next attempt */ }
  }
  ice(p, c) { p.pc.addIceCandidate({ candidate: c, sdpMLineIndex: 0 }).catch(() => {}); }
  late(p) { for (const c of p.early.splice(0)) this.ice(p, c); }
  async on(x) {
    const m = cleanVoice(x), me = this.net.pid; if (!m || m.to !== me || x.from === me || !window.RTCPeerConnection || !this.net.R?.members.some(q => q.pid === x.from)) return; const p = this.peer(x.from), t = sec();
    if (m.t === 'hi') {
      const fresh = p.s !== m.s; p.s = m.s; if (m.ask) this.say({ t: 'hi', to: p.pid, s: this.id }); if (fresh) p.tries = 0;
      if (!this.calls(p)) { if (fresh) this.close(p); } else if (fresh || !p.pc || m.again && t - p.born > 5) { p.next = t + 12; this.dial(p); }
    } else if (m.t === 'offer') { if (!this.calls(p)) { p.s = m.s; p.next = t + 15; this.answer(p, m); } }
    else if (!p.pc || p.g !== m.g) return; // of an earlier attempt
    else if (m.t === 'ice') { if (p.pc.remoteDescription) this.ice(p, m.c); else if (p.early.length < 40) p.early.push(m.c); }
    else if (p.pc.signalingState === 'have-local-offer') { const pc = p.pc; try { await pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); if (p.pc === pc) this.late(p); } catch { /* the next attempt */ } }
  }
  peer(pid) { let p = this.peers.get(pid); if (!p) this.peers.set(pid, p = { pid, s: '', g: '', pc: null, up: false, tries: 0, next: 0, early: [], heard: -9, stamp: 0 }); return p; }

  // ---- ten times a second: who is here, who has no connection yet, who talks
  tick() {
    const n = this.net, R = n.R, t = sec(); if (!R || !n.self) { if (this.code) { this.code = ''; this.off(); for (const p of this.peers.values()) this.close(p); this.peers.clear(); this.snd.duck(false); } return; }
    if (this.code !== R.code) { this.code = R.code; this.back(); }
    for (const [k, p] of this.peers) if (!R.members.some(m => m.pid === k)) { this.close(p); this.peers.delete(k); }
    if (window.RTCPeerConnection) for (const m of R.members) {
      if (m.pid === n.pid) continue; const p = this.peer(m.pid); if (p.up) p.next = t + 8; else if (!m.away && t >= p.next && (n.isHost || n.up)) this.retry(p, t); if (p.audio) this.level(p);
      const q = p.up && p.rx?.getSynchronizationSources?.()[0]; if (q) { if (q.rtpTimestamp !== p.stamp && q.audioLevel > LOUD) p.heard = t; p.stamp = q.rtpTimestamp; } p.talk = t - p.heard < HOLD && !!p.audio && !p.audio.muted; if (p.talk) this.talkT = t;
    }
    if (this.live && !this.meter && this.snd.ctx) { const c = this.snd.ctx; this.ear = c.createMediaStreamSource(this.stream); this.meter = c.createAnalyser(); this.meter.fftSize = 1024; this.ear.connect(this.meter); this.wave = new Float32Array(1024); }
    if (this.meter) { this.meter.getFloatTimeDomainData(this.wave); let s = 0; for (const v of this.wave) s += v * v; if (Math.sqrt(s / 1024) > LOUD) this.selfT = t; } this.self = this.live && t - this.selfT < HOLD;
    this.snd.duck(t - this.talkT < 0.9); if (!!n.self.mic !== this.live && !(t - this.toldT < 1)) { this.toldT = t; n.tell({ k: 'mic', on: this.live }); }
  }
  retry(p, t) {
    const k = p.tries++; if (!p.s) { p.next = t + Math.min(30, 3 + k * 3); return this.say({ t: 'hi', to: p.pid, s: this.id, ask: 1 }); }
    p.next = t + Math.min(45, 10 + k * 6); if (this.calls(p)) this.dial(p); else this.say({ t: 'hi', to: p.pid, s: this.id, ask: 1, again: 1 });
  }
  // the mic was on the last time: on again by itself only where the browser need not ask
  async back() {
    if (!this.set.mic || this.live || this.busy) return; try { if ((await navigator.permissions.query({ name: 'microphone' })).state !== 'granted') return; } catch { return; }
    if (this.net.R && this.set.mic && !this.live && !this.busy && await this.mic()) this.note('Your mic is on, like the last time', 5);
  }
}
