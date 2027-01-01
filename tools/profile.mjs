// node tools/profile.mjs [folder] [--soft] [--x 4,6] [--only mine-cavern,camp] [--q auto|low|high] [--shot folder] [--frames 480] [--wide] [--top] [--big 8]
// Times the game in a Chrome without a window on a screen the size of a phone, with the processor slowed down. Same flights every time, so two versions compare.
// js: what the game itself takes for a frame, all: until the picture is drawn too, both as mean / median / 95 % / worst, without the time of the autopilot. --soft draws without the graphics card, a stand-in for a weak one. --big draws that many times wider and higher: on a strong graphics card only the pixels count then.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { buildSync } from 'esbuild';

const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, root = resolve(A[0] && !A[0].startsWith('--') ? A[0] : '.'), soft = A.includes('--soft'), wide = A.includes('--wide'), shot = opt('shot'), frames = +opt('frames', 480), q = opt('q'), prof = A.includes('--top'), big = +opt('big', 0);
const scenes = opt('only', 'camp,end-of-the-line,boneyard,collider,slow-freight,mine-cavern,sky-islands,open-country').split(','), slow = opt('x', '4,6').split(',').map(Number), PORT = +opt('port', 8496);
const pilot = buildSync({ stdin: { contents: "import { makePilot } from './tools/pilot.mjs'; window.makePilot = makePilot;", resolveDir: '.' }, bundle: true, format: 'iife', write: false }).outputFiles[0].text;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
let bytes = 0; const server = createServer((r, s) => { const p = decodeURIComponent(new URL(r.url, 'http://x').pathname), f = join(root, p.endsWith('/') ? p + 'index.html' : p); if (!f.startsWith(root) || !existsSync(f)) { s.statusCode = 404; return s.end(); } const b = readFileSync(f); bytes += b.length; s.setHeader('content-type', TYPE[extname(f)] || 'application/octet-stream'); s.end(b); });
await new Promise(r => server.listen(PORT, '127.0.0.1', r));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=0', ...(soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'owt-')), 'about:blank']);
const done = code => { chrome.kill(); server.close(); process.exit(code); }; setTimeout(() => { console.log('gave up'); done(1); }, 1500000).unref(); process.on('unhandledRejection', e => { console.log(e); done(1); });
const base = await new Promise(r => { let t = ''; chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/([^/]+)/); if (m) r(m[1]); }); });
const page = (await (await fetch(`http://${base}/json`)).json()).find(p => p.type === 'page'), ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0; const wait = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)(d); wait.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') console.log('!', d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) console.log('!', d.params.args.map(a => a.value || a.description).join(' ').slice(0, 400)); };
const send = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async e => { const r = (await send('Runtime.evaluate', { expression: `(async()=>{${e}\n})()`, awaitPromise: true, returnByValue: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', wide ? { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false } : { width: 780, height: 360, deviceScaleFactor: 2, mobile: true }); if (!wide) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `{ let s = 7; Math.random = () => { s = s * 16807 % 2147483647; return s / 2147483647; }; } ${q ? `try { const k = 'one-way-trip.v1', d = JSON.parse(localStorage.getItem(k) || '{}'); d.set = { ...d.set, gfx: '${q}' }; d.v = 2; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem('one-way-trip.light', 'ok'); } catch {}` : ''}` });

for (const x of slow) {
  await send('Emulation.setCPUThrottlingRate', { rate: x }); bytes = 0;
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` }); let ms; while (!(ms = await run(`return window.owt?.s.screen === 'home' ? Math.round(performance.now()) : 0`).catch(() => 0))) await new Promise(r => setTimeout(r, 50));
  await new Promise(r => setTimeout(r, 1500)); console.log(`== ${x}x${soft ? ' soft' : ''}  menu after ${ms} ms, ${(bytes / 1e6).toFixed(2)} MB`); await run(pilot);
  for (const s of scenes) {
    if (prof) { await send('Profiler.enable'); await send('Profiler.start'); }
    const r = await run(`
      const o = window.owt, menu = ['camp', 'home', 'board'].includes('${s}'); o.manual = true; o.pilot = null; const t0 = performance.now(); if (menu) { await o.menu('home'); await o.go('${s}'); } else await o.play('${s}'); const load = performance.now() - t0; if (${big}) { const c = o.gfx.canvas; o.gfx.resize(); o.gfx.box = [innerWidth, innerHeight, c.width * ${big}, c.height * ${big}]; o.gfx.resize(); o.gfx.box = null; }
      const gl = o.gfx.r.getContext(), px = new Uint8Array(4), js = [], all = [], calls = [], tris = []; let first = 0, own = 0;
      if (!menu) { const S = o.s.sim; let n = 0; if (S.free) { S.launch(); o.pilot = () => { n++; return { x: Math.sin(n / 170) > 0.3 ? 1 : Math.sin(n / 170) < -0.5 ? -1 : 0, y: Math.sin(n / 90) > 0.6 ? 1 : Math.sin(n / 90) < -0.6 ? -1 : 0, go: n % 200 < 120 }; }; } else { const f = makePilot(S); o.pilot = () => { const t = performance.now(), i = f(); own += performance.now() - t; return i; }; } }
      for (let i = 0; i < ${frames} + 40; i++) {
        if (i % 30 === 0) await new Promise(r => setTimeout(r)); own = 0; const a = performance.now(); o.step(1 / 60); const b = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = performance.now(); if (i === 0) first = c - a;
        if (i >= 40) { js.push(b - a - own); all.push(c - a - own); calls.push(o.gfx.r.info.render.calls); tris.push(o.gfx.r.info.render.triangles); } }
      const st = a => { a.sort((p, q) => p - q); return [a.reduce((p, q) => p + q, 0) / a.length, a[a.length >> 1], a[a.length * 0.95 | 0], a.at(-1)].map(v => +v.toFixed(1)); }, S = o.s.sim;
      return { load: Math.round(load), first: Math.round(first), js: st(js), all: st(all), calls: st(calls)[1], tris: Math.round(st(tris)[1]), size: o.gfx.canvas.width + 'x' + o.gfx.canvas.height, state: S ? S.state + ' ' + S.pos.toArray().map(v => v.toFixed(2)).join() : '' };`);
    console.log(`${s.padEnd(16)} js ${r.js.join(' / ').padEnd(27)} all ${r.all.join(' / ').padEnd(29)} load ${r.load} first ${r.first}  calls ${r.calls} tris ${r.tris} ${r.size} ${r.state}`);
    if (prof) { const P = (await send('Profiler.stop')).result.profile, T = new Map(), N = new Map(P.nodes.map(n => [n.id, n])); P.samples.forEach((i, k) => { const f = N.get(i).callFrame, n = `${f.functionName || '?'} ${f.url.split('/').pop()}:${f.lineNumber + 1}:${f.columnNumber}`; T.set(n, (T.get(n) || 0) + P.timeDeltas[k] / 1000); }); for (const [n, t] of [...T].sort((a, b) => b[1] - a[1]).slice(0, 28)) console.log('   ', t.toFixed(0).padStart(6), n); }
    if (shot) { mkdirSync(shot, { recursive: true }); const p = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(shot, `${s}${q ? '-' + q : ''}.png`), Buffer.from(p.result.data, 'base64')); }
  }
}
done(0);
