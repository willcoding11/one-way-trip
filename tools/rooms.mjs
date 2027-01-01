// Several players in Chromes without a window, each a browser context of its own. Used by the tag test and for pictures of the screens.
// const S = await stage({ soft }), p = await S.page({ size: 'up' | 'side' | 'desk', query }); p.run(code) runs in the page, p.shot(file) takes a picture, S.done()
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
export const SIZES = { up: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, side: { width: 780, height: 360, deviceScaleFactor: 2, mobile: true }, desk: { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false } };
export const wait = s => new Promise(r => setTimeout(r, s * 1000));
export async function stage({ root = fileURLToPath(new URL('..', import.meta.url)), port = 8531, soft } = {}) {
  const server = createServer((r, s) => { const p = decodeURIComponent(new URL(r.url, 'http://x').pathname), f = join(root, p.endsWith('/') ? p + 'index.html' : p); if (!existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', TYPE[extname(f)] || 'application/octet-stream'); s.setHeader('cache-control', 'no-store'); s.end(readFileSync(f)); });
  await new Promise(r => server.listen(port, '127.0.0.1', r));
  const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', ...(soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []), '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'owt-')), 'about:blank']);
  const url = await new Promise(r => { let t = ''; chrome.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) r(m[0]); }); }), ws = new WebSocket(url); await new Promise(r => { ws.onopen = r; });
  let id = 0; const open = new Map(), pages = new Map(), errors = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { open.get(d.id)(d); open.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') { const t = pages.get(d.sessionId) + ': ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); errors.push(t); console.log('!', t); } else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') console.log('!', pages.get(d.sessionId), d.params.args.map(a => a.value || a.description).join(' ').slice(0, 400)); };
  const send = (method, params = {}, sessionId) => new Promise(r => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  return {
    errors, done() { chrome.kill(); server.close(); },
    async page({ size = 'desk', query = '', name = 'P' + (pages.size + 1), save } = {}) {
      const { browserContextId } = (await send('Target.createBrowserContext')).result, { targetId } = (await send('Target.createTarget', { url: 'about:blank', browserContextId })).result, { sessionId: s } = (await send('Target.attachToTarget', { targetId, flatten: true })).result; pages.set(s, name);
      const cdp = (m, p) => send(m, p, s), run = async e => { const r = (await cdp('Runtime.evaluate', { expression: `(async()=>{const $=i=>document.getElementById(i),o=window.owt;${e}\n})()`, awaitPromise: true, returnByValue: true })).result; if (!r) throw new Error('page gone'); if (r.exceptionDetails) throw new Error(name + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
      const until = async (e, t = 20, what = e) => { const t0 = Date.now(); for (;;) { const v = await run(`return ${e}`).catch(() => 0); if (v) return v; if (Date.now() - t0 > t * 1000) throw new Error(`${name}: waited ${t} s for ${what}`); await wait(0.05); } };
      await cdp('Runtime.enable'); await cdp('Page.enable'); const p = { name, cdp, run, until,
        async size(k) { await cdp('Emulation.setDeviceMetricsOverride', SIZES[k]); await cdp('Emulation.setTouchEmulationEnabled', { enabled: SIZES[k].mobile }); },
        async shot(f) { const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(f, Buffer.from(r.result.data, 'base64')); },
        async goto(q) { await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/${q}` }); await until(`o && o.s.screen !== 'load'`, 40); }, close: () => send('Target.closeTarget', { targetId }) };
      await p.size(size); await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `try { if (!localStorage.getItem('one-way-trip.v1')) localStorage.setItem('one-way-trip.v1', ${JSON.stringify(JSON.stringify({ v: 2, open: 3, name, ...save }))}); } catch {}` }); await p.goto(query); return p;
    }
  };
}
