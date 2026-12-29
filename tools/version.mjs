// Writes version.json: every file of the game with its hash. The Android app compares it with what it has and fetches what is new.
// Runs with every npm run build, and once more on GitHub (.github/workflows/version.yml) in case somebody forgot.
// The line of news is the last commit that touched the game, or NEWS="Two new maps" npm run build
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

const walk = d => readdirSync(d).sort().flatMap(n => statSync(`${d}/${n}`).isDirectory() ? walk(`${d}/${n}`) : [`${d}/${n}`]);
export const gameFiles = () => [...readdirSync('.').filter(n => /^(index\.html|game\.js|CREDITS\.md|LICENSES?(\.txt)?|[\w-]+\.css)$/.test(n)).sort(), ...walk('assets')];
// as git keeps it and the website serves it: text with plain line ends, also from a Windows checkout
export const bytes = f => { const b = readFileSync(f); return b.subarray(0, 8000).includes(0) ? b : Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1'); };
export const sha = b => createHash('sha256').update(b).digest('hex');

function news() {
  let s = ''; try { s = execFileSync('git', ['log', '-1', '--no-merges', '--format=%s', '--', 'src', 'assets', 'index.html', '*.css'], { encoding: 'utf8' }).trim(); } catch { /* no git */ }
  return s.length > 90 ? s.slice(0, 88).replace(/\s+\S*$/, '') + '...' : s;
}
export function stamp() {
  const files = {}; for (const f of gameFiles()) { const b = bytes(f); files[f] = [sha(b), b.length]; }
  const old = existsSync('version.json') ? JSON.parse(readFileSync('version.json', 'utf8')) : {}, id = sha(JSON.stringify(files)).slice(0, 12), same = old.id === id, own = process.env.NEWS, app = JSON.parse(readFileSync('android/release.json', 'utf8'));
  const v = { id, time: same ? old.time : Date.now(), note: own || same && old.own && old.note || news(), ...(own || same && old.own ? { own: true } : {}), app: app.sha256 ? app : undefined, files };
  const text = JSON.stringify(v, null, 1).replace(/\[\s+("[^"]+"),\s+(\d+)\s+\]/g, '[$1, $2]') + '\n', had = existsSync('version.json') && bytes('version.json').toString() === text; if (!had) writeFileSync('version.json', text); console.log(`version ${id}, ${Object.keys(files).length} files${had ? ', as before' : ''}: ${v.note}`); return v;
}
if (process.argv[1]?.endsWith('version.mjs')) stamp();
