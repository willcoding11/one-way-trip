// Puts encoded pictures and sound into an MP4 file, the index first, so that it can be posted and starts at once.
const u8 = (...a) => new Uint8Array(a), u16 = v => u8(v >> 8 & 255, v & 255), u32 = v => u8(v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255), str = s => Uint8Array.from(s, c => c.charCodeAt(0)), zero = n => new Uint8Array(n);
const join = P => { const o = new Uint8Array(P.reduce((s, p) => s + p.length, 0)); let i = 0; for (const p of P) { o.set(p, i); i += p.length; } return o; };
const box = (type, ...P) => { const d = join(P); return join([u32(d.length + 8), str(type), d]); }, full = (type, flags, ...P) => box(type, u32(flags), ...P), table = L => { const o = new Uint8Array(L.length * 4), v = new DataView(o.buffer); L.forEach((x, i) => v.setUint32(i * 4, x)); return o; };
const MATRIX = join([u32(0x10000), zero(12), u32(0x10000), zero(12), u32(0x40000000)]), MS = 1000;
const runs = L => { const o = []; for (const x of L) if (o.length && o.at(-1) === x) o[o.length - 2]++; else o.push(1, x); return o; }; // how many, value, how many, value
const desc = (tag, ...P) => { const d = join(P); return join([u8(tag, 0x80, 0x80, 0x80, d.length), d]); };

function audioEntry(a) {
  const head = join([zero(6), u16(1), zero(8), u16(a.channels), u16(16), zero(4), u32(a.rate * 65536)]);
  if (a.codec === 'opus') { const d = a.desc, v = new DataView(d.buffer, d.byteOffset); return box('Opus', head, box('dOps', u8(0, d[9]), u16(v.getUint16(10, true)), u32(v.getUint32(12, true)), u16(v.getUint16(16, true)), u8(d[18]))); }
  return box('mp4a', head, full('esds', 0, desc(3, u16(1), u8(0), desc(4, u8(0x40, 0x15, 0, 0, 0), u32(a.bps), u32(a.bps), desc(5, a.desc)), desc(6, u8(2)))));
}
const CODE = { bt709: 1, bt470bg: 5, smpte170m: 6, 'iec61966-2-1': 13, rgb: 0, bt2020: 9, 'bt2020-ncl': 9 }, code = x => CODE[x] ?? 2;
function videoEntry(v) {
  const c = v.color; return box('avc1', zero(6), u16(1), zero(16), u16(v.w), u16(v.h), u32(0x480000), u32(0x480000), u32(0), u16(1), zero(32), u16(24), u16(0xffff), box('avcC', v.desc), ...(c?.matrix ? [box('colr', str('nclx'), u16(code(c.primaries)), u16(code(c.transfer)), u16(code(c.matrix)), u8(c.fullRange ? 128 : 0))] : []), box('pasp', u32(1), u32(1)));
}
// v: { w, h, fps, desc, color, list }, a: { codec, rate, channels, bps, desc, list, skip } or null. list, in the order they are decoded: [{ data, key, t, d }], t and d in 1/1000 pictures or in samples. skip: samples before the sound begins
export function mp4(v, a) {
  const T = [{ ...v, scale: v.fps * 1000, video: true }], len = v.list.length / v.fps, order = []; if (a) T.push({ ...a, scale: a.rate });
  for (const t of T) { t.i = 0; t.chunks = []; } // half a second of pictures, then the sound that belongs to it
  for (let s = 0.5; T.some(t => t.i < t.list.length); s += 0.5) for (const t of T) { const from = t.i; while (t.i < t.list.length && t.list[t.i].t < s * t.scale) t.i++; if (t.i > from) { const c = { t, from, to: t.i, at: 0 }; t.chunks.push(c); order.push(c); } }
  const trak = (t, id) => {
    const L = t.list, lens = L.map(x => t.video ? 1000 : x.d), total = lens.reduce((s, x) => s + x, 0), keys = L.flatMap((x, i) => x.key ? [i + 1] : []), stsc = []; let at = 0, was = -1;
    const late = L.map((x, i) => { const o = x.t - at; at += lens[i]; return o; }), first = t.video ? Math.max(0, -late.reduce((m, x) => Math.min(m, x), 0)) : 0, start = t.video ? first : t.skip || 0; t.chunks.forEach((c, i) => { const k = c.to - c.from; if (k !== was) stsc.push(i + 1, k, 1); was = k; });
    const pairs = (type, l) => { const r = runs(l); return full(type, 0, u32(r.length / 2), table(r)); };
    return box('trak', full('tkhd', 3, zero(8), u32(id), zero(4), u32(len * MS), zero(8), u16(0), u16(t.video ? 0 : 1), u16(t.video ? 0 : 0x100), zero(2), MATRIX, u32(t.video ? t.w * 65536 : 0), u32(t.video ? t.h * 65536 : 0)),
      ...(start ? [box('edts', full('elst', 0, u32(1), u32(len * MS), u32(start), u32(0x10000)))] : []),
      box('mdia', full('mdhd', 0, zero(8), u32(t.scale), u32(total), u16(0x55c4), u16(0)), full('hdlr', 0, zero(4), str(t.video ? 'vide' : 'soun'), zero(12), str('One Way Trip\0')),
        box('minf', t.video ? full('vmhd', 1, zero(8)) : full('smhd', 0, zero(4)), box('dinf', full('dref', 0, u32(1), full('url ', 1))),
          box('stbl', full('stsd', 0, u32(1), t.video ? videoEntry(t) : audioEntry(t)), pairs('stts', lens), ...(t.video && late.some(x => x) ? [pairs('ctts', late.map(x => x + first))] : []),
            full('stsc', 0, u32(stsc.length / 3), table(stsc)), full('stsz', 0, u32(0), u32(L.length), table(L.map(x => x.data.byteLength))), full('stco', 0, u32(t.chunks.length), table(t.chunks.map(c => c.at))), ...(t.video ? [full('stss', 0, u32(keys.length), table(keys))] : [])))));
  };
  const moov = () => box('moov', full('mvhd', 0, zero(8), u32(MS), u32(len * MS), u32(0x10000), u16(0x100), zero(10), MATRIX, zero(24), u32(T.length + 1)), ...T.map((t, i) => trak(t, i + 1)));
  const ftyp = box('ftyp', str('isom'), u32(0x200), str('isomiso2avc1mp41')), base = ftyp.length + moov().length + 8; let at = base; for (const c of order) { c.at = at; for (let i = c.from; i < c.to; i++) at += c.t.list[i].data.byteLength; }
  return new Blob([ftyp, moov(), u32(at - base + 8), str('mdat'), ...order.flatMap(c => c.t.list.slice(c.from, c.to).map(x => x.data))], { type: 'video/mp4' });
}
