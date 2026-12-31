// Makes the video file, one picture after the other, as slowly as the device needs, and puts it where the player finds it. Nothing leaves the device.
import { mp4 } from './mp4.js';

const RATE = 48000, u8 = d => d instanceof ArrayBuffer ? new Uint8Array(d) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength), fail = (say, more) => Object.assign(new Error(say), { say, ...more });
const pipe = new MessageChannel(), turns = []; pipe.port1.onmessage = () => turns.shift()?.(); const turn = () => new Promise(r => { turns.push(r); pipe.port2.postMessage(0); }); // lets the page draw and the encoder answer
const within = (p, s) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), s * 1000))]);
// what is tried, best first: short side, pictures a second, bits a second, H.264 profiles
const SIZES = [[1080, 60, 14e6, ['avc1.64002a', 'avc1.4d002a', 'avc1.42002a']], [1080, 30, 10e6, ['avc1.640028', 'avc1.4d0028', 'avc1.420028']], [720, 60, 9e6, ['avc1.640020', 'avc1.4d0020', 'avc1.420020']], [720, 30, 6e6, ['avc1.64001f', 'avc1.4d001f', 'avc1.42001f']]];

// film: see src/clip.js. J.off: the player does not want it any more. Gives the file, with ext, w, h, fps and a note when something is missing
export async function exportClip(film, shape, J, say) {
  const sound = film.sound(); let why = null;
  if (window.VideoEncoder && (!sound || window.AudioEncoder)) for (let i = 0; i < SIZES.length; i++) {
    const [s, fps, bits, codecs] = SIZES[i], L = s * 16 / 9, [w, h] = shape === 'wide' ? [L, s] : [s, L], base = { width: w, height: h, framerate: fps, bitrate: Math.round(Math.min(bits, 1.8e9 / Math.max(1, film.n / 60))), avc: { format: 'avc' } }; let cfg = null;
    for (const codec of codecs) for (const more of [{ hardwareAcceleration: 'prefer-hardware' }, {}]) if (!cfg) try { const q = { ...base, ...more, codec }; if ((await VideoEncoder.isConfigSupported(q)).supported) cfg = q; } catch { /* not this one */ }
    if (!cfg) continue; try { return await pictures(film, cfg, i < SIZES.length - 1, J, say); } catch (e) { if (J.off || e.say) throw e; why = e; console.warn('video', w, h, fps, e.message); if (e.slow === 2) i = SIZES.length - 2; }
  }
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw why || fail('This browser cannot make videos.'); return live(film, shape, J, say);
}

async function pictures(film, cfg, more, J, say) {
  const { width: W, height: H, framerate: fps } = cfg, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { alpha: false }), list = []; let conf = null, err = null;
  const enc = new VideoEncoder({ output(k, m) { const data = new Uint8Array(k.byteLength); k.copyTo(data); list.push({ data, key: k.type === 'key', t: Math.round(k.timestamp * fps / 1e6) * 1000 }); if (m?.decoderConfig?.description) conf = m.decoderConfig; }, error(e) { err = e; } });
  try {
    enc.configure(cfg); film.begin(fps, W, H); const n = film.n; let t0 = 0, y = performance.now();
    for (let i = 0; i < n; i++) {
      if (J.off) throw new Error('stopped'); if (err) throw err; film.draw(g, W, H, 1 / fps); const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i % (fps * 2) === 0 }); f.close();
      for (const w = performance.now(); enc.encodeQueueSize > 4 && !err;) { await turn(); if (J.off) throw new Error('stopped'); if (!document.hidden && performance.now() - w > 10000) throw new Error('encoder stands still'); }
      if (performance.now() - y > 24) { say(i / n * 0.95); await turn(); y = performance.now(); }
      if (i === 15) t0 = performance.now(); if (i === 75 && more) { const v = 60000 / (performance.now() - t0); if (v < 18) throw Object.assign(new Error(`only ${v.toFixed(1)} pictures a second`), { slow: v < 9 ? 2 : 1 }); }
    }
    await within(enc.flush(), 30); if (err) throw err; if (!conf || list.length !== n) throw new Error(`${list.length} of ${n} pictures`);
  } finally { if (enc.state !== 'closed') enc.close(); }
  say(0.96); let a = null, note = ''; const secs = film.n / fps; if (film.sound()) { a = await sound(await film.audio(secs + 0.2)).catch(e => { console.warn('sound', e.message); return null; }); if (!a) note = 'There is no sound in it, this device cannot add it.'; } if (J.off) throw new Error('stopped'); say(0.99);
  const { data, ...rest } = { data: mp4({ w: W, h: H, fps, desc: u8(conf.description), color: conf.colorSpace, list }, a) }; return Object.assign(data, rest, { ext: 'mp4', w: W, h: H, fps, secs, note });
}

async function sound(buf) {
  const ch = [buf.getChannelData(0), buf.getChannelData(1)]; let top = 0; for (const c of ch) for (const v of c) top = Math.max(top, Math.abs(v)); if (top > 0.89) for (const c of ch) for (let i = 0; i < c.length; i++) c[i] *= 0.89 / top; // explosions go over the edge
  for (const cfg of [{ codec: 'mp4a.40.2', bitrate: 160000 }, { codec: 'opus', bitrate: 128000 }]) {
    Object.assign(cfg, { sampleRate: RATE, numberOfChannels: 2 }); try { if (!(await AudioEncoder.isConfigSupported(cfg)).supported) continue; } catch { continue; }
    const r = await tones(cfg, ch), opus = cfg.codec === 'opus'; return { codec: cfg.codec, rate: RATE, channels: 2, bps: cfg.bitrate, desc: r.desc, list: r.list, skip: opus ? new DataView(r.desc.buffer, r.desc.byteOffset).getUint16(10, true) : await delay(cfg) };
  }
  return null;
}
async function tones(cfg, [l, r]) {
  const list = []; let desc = null, err = null, at = 0; const enc = new AudioEncoder({ output(k, m) { const data = new Uint8Array(k.byteLength); k.copyTo(data); const d = cfg.codec === 'opus' ? Math.round((k.duration || 20000) * RATE / 1e6) : 1024; list.push({ data, key: true, t: at, d }); at += d; if (m?.decoderConfig?.description) desc = u8(m.decoderConfig.description).slice(); }, error(e) { err = e; } });
  enc.configure(cfg); const N = 9600; for (let i = 0; i < l.length; i += N) { const n = Math.min(N, l.length - i), d = new Float32Array(n * 2); d.set(l.subarray(i, i + n)); d.set(r.subarray(i, i + n), n); const a = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / RATE), data: d }); enc.encode(a); a.close(); while (enc.encodeQueueSize > 20 && !err) await turn(); if (err) throw err; }
  await within(enc.flush(), 20); enc.close(); if (err || !desc) throw err || new Error('no description'); return { list, desc };
}
// every AAC encoder puts some silence first and does not say how much: a click goes through it and back
async function delay(cfg) {
  try {
    const at = 9600, x = new Float32Array(RATE / 2); for (let i = 0; i < 8; i++) x[at + i] = i % 2 ? -0.9 : 0.9; const { list, desc } = await tones(cfg, [x, x]); let top = 0, where = 0;
    const dec = new AudioDecoder({ output(a) { const d = new Float32Array(a.numberOfFrames); a.copyTo(d, { planeIndex: 0, format: 'f32-planar' }); const t = Math.round(a.timestamp * RATE / 1e6); d.forEach((v, i) => { if (Math.abs(v) > top) { top = Math.abs(v); where = t + i; } }); a.close(); }, error() {} });
    dec.configure({ codec: cfg.codec, sampleRate: RATE, numberOfChannels: 2, description: desc }); for (const k of list) dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(k.t * 1e6 / RATE), data: k.data })); await within(dec.flush(), 5); dec.close(); const d = where - at - 4; if (top > 0.05 && d >= -8 && d < 6000) return Math.max(0, d);
  } catch (e) { console.warn('delay', e.message); } return 1024;
}

// for browsers without the encoders: plays it once and records what is seen and heard
async function live(film, shape, J, say) {
  const type = ['video/mp4;codecs=avc1.640020,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type) throw fail('This browser cannot make videos.');
  const [W, H] = shape === 'wide' ? [1280, 720] : [720, 1280], cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { alpha: false }); film.begin(60, W, H, true); const secs = film.n / 60; film.draw(g, W, H, 0);
  const s = cv.captureStream(30), [ctx, out] = film.out; let to = null; if (film.sound()) { to = ctx.createMediaStreamDestination(); out.connect(to); s.addTrack(to.stream.getAudioTracks()[0]); }
  const m = new MediaRecorder(s, { mimeType: type, videoBitsPerSecond: 8e6 }), parts = []; m.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; const end = new Promise(r => { m.onstop = r; }); m.start(1000);
  try { let was = performance.now(), t = 0; for (;;) { const now = await new Promise(requestAnimationFrame), dt = Math.min(0.1, Math.max(0, now - was) / 1000); was = now; if (J.off) throw new Error('stopped'); t += dt; say(Math.min(0.99, t / secs)); if (!film.draw(g, W, H, dt)) break; } } finally { m.stop(); if (to) out.disconnect(to); s.getTracks().forEach(x => x.stop()); }
  await end; const mp = type.startsWith('video/mp4'); return Object.assign(new Blob(parts, { type: mp ? 'video/mp4' : 'video/webm' }), { ext: mp ? 'mp4' : 'webm', w: W, h: H, fps: 30, secs, note: mp ? '' : 'It is a WebM file, this browser makes no other.' });
}

// ---- where it goes
const N = window.OWT, asFile = b => new File([b], b.name, { type: b.type }), text = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = no; r.readAsDataURL(b); });
export async function saveClip(b, J) {
  if (N) {
    if (!N.clipStart(b.name)) throw fail('The gallery did not take it.'); const P = 768 * 1024;
    for (let i = 0; i < b.size; i += P) { if (J.off || !N.clipPart(await text(b.slice(i, i + P)))) { N.clipStop(); throw J.off ? new Error('stopped') : fail('There is not enough room on the phone.'); } await turn(); } if (!N.clipEnd()) throw fail('The gallery did not take it.'); return 'In your gallery, in Movies / One Way Trip.';
  }
  const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = b.name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 60000); return 'In your downloads.';
}
// browsers do not take a video on the clipboard, app 1.2 and newer does
export const canCopy = b => !!b && !!N?.clipCopy, copyClip = () => N.clipCopy();
export function canShare(b) { if (!b) return false; if (N) return true; try { return !!navigator.canShare?.({ files: [asFile(b)] }); } catch { return false; } }
export async function shareClip(b) { if (N) { N.clipShare(); return ''; } try { await navigator.share({ files: [asFile(b)], title: 'One Way Trip' }); } catch (e) { if (e.name !== 'AbortError') return 'It could not be shared. It is in your downloads.'; } return ''; }
