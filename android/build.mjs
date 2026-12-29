// node android/build.mjs <out.apk>: builds the Android app from the game in this folder. Needs the Android SDK (build tools 36, platform 36) and JDK 17.
// The key is not in the repo: KEY is the folder with release.jks and password.txt. All versions of the app must be signed with the same one.
// For a new app: raise code and name in release.json, build with --release (writes its hash and address into release.json), npm run build,
// publish the file as GitHub release app-v<code>, then commit and push. For a new version of the game none of this is needed.
// --test <address>: an app that looks for updates there, also without https, and can be looked into with chrome://inspect
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { bytes, gameFiles, sha, stamp } from '../tools/version.mjs';

const args = process.argv.slice(2), test = args.includes('--test') && args[args.indexOf('--test') + 1], dir = 'android/build', out = resolve(args.find(a => a.endsWith('.apk')) || dir + '/OneWayTrip.apk'), win = process.platform === 'win32';
const SDK = process.env.ANDROID_HOME || join(process.env.LOCALAPPDATA || '', 'Android/Sdk'), JDK = process.env.JDK || process.env.JAVA_HOME || '', KEY = process.env.KEY || resolve('../.signing');
const tools = join(SDK, 'build-tools/36.0.0'), jar = join(SDK, 'platforms/android-36/android.jar'), at = n => join(dir, n);
const run = (p, ...a) => execFileSync(p, a, { stdio: ['ignore', 'inherit', 'inherit'] }), java = (n, ...a) => run(join(JDK, 'bin', n), ...a), tool = n => join(tools, win ? n + '.exe' : n), files = (d, e) => readdirSync(d).flatMap(n => statSync(join(d, n)).isDirectory() ? files(join(d, n), e) : n.endsWith(e) ? [join(d, n)] : []);
const release = JSON.parse(readFileSync('android/release.json', 'utf8')), { app, ...game } = stamp();

for (const d of ['assets', 'gen', 'classes']) rmSync(at(d), { recursive: true, force: true }); for (const d of ['gen', 'classes']) mkdirSync(at(d), { recursive: true });
for (const f of gameFiles()) { const to = at('assets/www/' + f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, bytes(f)); } writeFileSync(at('assets/version.json'), JSON.stringify(game));
writeFileSync(at('gen/Config.java'), `package com.willcoding11.onewaytrip;\nfinal class Config { static final String SITE = "${test || 'https://willcoding11.github.io/one-way-trip/'}"; static final boolean TEST = ${!!test}; }\n`);
let manifest = readFileSync('android/AndroidManifest.xml', 'utf8'); if (test) manifest = manifest.replace('usesCleartextTraffic="false"', 'usesCleartextTraffic="true"'); writeFileSync(at('AndroidManifest.xml'), manifest);

run(tool('aapt2'), 'compile', '--dir', 'android/res', '-o', at('res.zip'));
run(tool('aapt2'), 'link', '-o', at('raw.apk'), '-I', jar, '--manifest', at('AndroidManifest.xml'), '--java', at('gen'), '--min-sdk-version', '26', '--target-sdk-version', '36', '--version-code', String(release.code), '--version-name', release.name, at('res.zip'));
java('javac', '-nowarn', '-Xlint:-options', '-source', '11', '-target', '11', '-encoding', 'UTF-8', '-classpath', jar, '-d', at('classes'), ...files('android/java', '.java'), ...files(at('gen'), '.java'));
java('java', '-cp', join(tools, 'lib/d8.jar'), 'com.android.tools.r8.D8', '--release', '--lib', jar, '--min-api', '26', '--output', dir, ...files(at('classes'), '.class'));
java('jar', 'ufM', at('raw.apk'), '-C', dir, 'classes.dex', '-C', dir, 'assets'); // not with aapt2: on Windows it writes backslashes into the names
run(tool('zipalign'), '-f', '4', at('raw.apk'), at('aligned.apk')); mkdirSync(dirname(out), { recursive: true });
java('java', '-jar', join(tools, 'lib/apksigner.jar'), 'sign', '--ks', join(KEY, 'release.jks'), '--ks-pass', 'file:' + join(KEY, 'password.txt'), '--v4-signing-enabled', 'false', '--out', out, at('aligned.apk'));
const b = readFileSync(out); console.log(`${out}: ${(b.length / 1e6).toFixed(1)} MB, app ${release.name}, game ${game.id}`);
if (args.includes('--release')) writeFileSync('android/release.json', JSON.stringify({ ...release, url: `https://github.com/willcoding11/one-way-trip/releases/download/app-v${release.code}/OneWayTrip.apk`, sha256: sha(b), size: b.length }, null, 1) + '\n');
