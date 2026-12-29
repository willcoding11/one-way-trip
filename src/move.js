// Takes the progress to another place as a code to copy: the browser gives one, the Android app gives one and takes one.
const MARK = 'OWT1-', KEY = 'one-way-trip.v1', pipe = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(S)).arrayBuffer());
export async function pack(d) { const z = await pipe(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate')); let s = ''; for (const c of z) s += String.fromCharCode(c); return MARK + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
// the progress in a text, or null. A code can come from anybody: what is not like the progress here is left out, and no text in it can be HTML
export async function unpack(text, like) {
  const ok = x => Number.isFinite(x) && x >= 0, same = (o, l) => { for (const k in l) if (l[k] != null && k in o && (typeof o[k] !== typeof l[k] || Array.isArray(o[k]) !== Array.isArray(l[k]))) delete o[k]; };
  for (const t of [String(text), String(text).replace(/\s+/g, '')]) try { // a mail may have broken it into lines
    const m = /OWT1-([\w-]{20,300000})/.exec(t), raw = await pipe(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), new DecompressionStream('deflate'));
    const d = JSON.parse(new TextDecoder().decode(raw), (k, v) => typeof v === 'string' ? v.replace(/[<>&"]/g, '') : v); if (!d?.best || typeof d.best !== 'object') continue; same(d, like); if (d.set) same(d.set, like.set);
    for (const [k, b] of Object.entries(d.best)) if (!b || !ok(b.t) || !ok(b.style) || b.splits && !(Array.isArray(b.splits) && b.splits.every(s => s === null || ok(s)))) delete d.best[k]; return d;
  } catch { /* the next try */ } return null;
}

export function makeMove({ app, D, snd }) {
  const row = document.getElementById('sMove'), copy = row.querySelector('button'), say = (b, s, back) => { b.textContent = s; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = back; asked = null; }, 3500); }; let asked = null;
  copy.onclick = async () => { snd.play('click', 0.28); const c = await pack(D); try { if (app) app.copy(c); else await navigator.clipboard.writeText(c); say(copy, 'Copied', 'Copy code'); } catch { prompt('Copy this code', c); } };
  if (!app) return; const b = document.createElement('button'); b.textContent = 'Paste code'; row.append(b);
  b.onclick = async () => {
    snd.play('click', 0.28); if (!asked) { const d = await unpack(app.paste(), D); if (!d) return say(b, 'No code copied', 'Paste code'); const n = Object.keys(d.best).length; say(b, `Replace with ${n} route${n === 1 ? '' : 's'}?`, 'Paste code'); asked = d; return; }
    localStorage.setItem(KEY + '.before', localStorage.getItem(KEY) || ''); localStorage.setItem(KEY, JSON.stringify(asked)); location.reload();
  };
}
