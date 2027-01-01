// node tools/campaigns.mjs <folder>: stages the pictures of Departures (tools/campaigns.js) in a Chrome without a window.
// <folder> gets a preview of each and the scenes for tools/campaigns.blend.py
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSync } from 'esbuild';

const out = process.argv[2] || 'art'; mkdirSync(out, { recursive: true });
const js = buildSync({ entryPoints: ['tools/campaigns.js'], bundle: true, format: 'esm', target: 'es2022', write: false }).outputFiles[0].text; let chrome;
createServer((q, s) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { const n = u.searchParams.get('name').replace(/[^\w.-]/g, ''); s.end('ok'); if (n === 'done') { chrome.kill(); process.exit(); } writeFileSync(join(out, n), Buffer.concat(b)); console.log(n); }); return; }
  if (u.pathname === '/art.js') { s.setHeader('content-type', 'text/javascript'); return s.end(js); }
  s.setHeader('content-type', 'text/html'); s.end('<!doctype html><body><script type="module" src="art.js"></script>');
}).listen(8494, '127.0.0.1', () => {
  chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--enable-logging=stderr', '--enable-unsafe-swiftshader', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'art-')), 'http://127.0.0.1:8494/']);
  chrome.stderr.on('data', d => { const t = String(d); if (/CONSOLE/.test(t)) console.log(t.slice(0, 600)); });
});
setTimeout(() => { console.log('gave up'); chrome?.kill(); process.exit(1); }, 150000);
