// node tools/art.mjs <folder>: open http://localhost:8493 in a browser, the pictures of tools/art.js are written to the folder
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildSync } from 'esbuild';

const out = process.argv[2] || 'art'; mkdirSync(out, { recursive: true });
createServer((q, s) => {
  const u = new URL(q.url, 'http://x');
  if (q.method === 'POST') { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => { const n = u.searchParams.get('name').replace(/[^\w-]/g, ''); writeFileSync(join(out, n + '.png'), Buffer.from(b.split(',')[1], 'base64')); console.log(n); s.end('ok'); }); return; }
  if (u.pathname === '/art.js') { s.setHeader('content-type', 'text/javascript'); return s.end(buildSync({ entryPoints: ['tools/art.js'], bundle: true, format: 'esm', target: 'es2022', write: false }).outputFiles[0].text); }
  s.setHeader('content-type', 'text/html'); s.end('<!doctype html><body><script type="module" src="art.js"></script>');
}).listen(8493, '127.0.0.1');
