// The Android app around the game (see android/). It keeps the game's files itself and fetches newer ones; here is what the player
// sees of that. window.OWT is the app. In a browser there is none: makeApp gives null and nothing of this runs.
const N = window.OWT, $ = id => document.getElementById(id), wait = s => new Promise(r => setTimeout(r, s * 1000));
const FIRE = ['#ee2e16', '#ff5a12', '#ff8412', '#ffd42a', '#fff6b0'], CLOUDS = [[40, 12, 26, 22], [150, 22, 34, 34], [260, 8, 20, 16], [310, 40, 28, 50], [90, 46, 16, 42]], W = 320, H = 92, END = 222; // END: where the nose meets the tank

function make({ screen, go, note, snd, esc }) {
  document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="app.css">');
  document.body.insertAdjacentHTML('beforeend', `<div id="upd" role="dialog" aria-labelledby="uName"><div class="panel"><header><h2 id="uName"></h2><span id="uPct"></span></header><canvas id="uSky" width="${W}" height="${H}"></canvas><footer><p id="uNote" role="status"></p><button id="uLater"></button><button id="uGo" class="solid">Update</button></footer></div></div>`);
  const box = $('upd'), g = $('uSky').getContext('2d'), pic = n => { const i = new Image(); i.src = `assets/app/${n}.png`; return i; }, shell = pic('missile'), tank = pic('tank');
  // what the app says. s: none, check, load, ready, fail, with p the part that is there. app: a newer app itself, s: new, load, ask, no
  let U = { s: 'check', p: 0 }, open = '', entering = null, later = false, appLater = false, shown = 0, boom = 0, last = 0, started = false, leaveT = -9e9;
  const pending = () => U.s === 'load' || U.s === 'ready';

  function show(what) { if (open) return; open = what; shown = boom = 0; last = performance.now(); box.className = 'on'; fill(); requestAnimationFrame(draw); }
  function hide() { open = ''; box.className = ''; const e = entering; entering = null; e?.done(); }
  function fill() {
    const A = U.app || {}, mine = open === 'app'; $('uName').textContent = mine ? 'New app' : 'Now arriving'; $('uNote').textContent = (mine ? { no: A.why, ask: 'Android asks you to confirm.' }[A.s] || A.note : U.note) || 'New version';
    $('uGo').hidden = !mine || A.s !== 'new'; $('uLater').hidden = !!boom || !mine && U.s !== 'load' || mine && A.s === 'load'; $('uLater').textContent = mine && A.s === 'new' ? 'Later' : 'Fly now';
  }
  $('uLater').onclick = () => { snd.play('click', 0.28); if (open === 'app') appLater = true; else later = true; hide(); }; $('uGo').onclick = () => { snd.play('click', 0.28); N.install(); };

  // the missile flies along the line to the tank, as far as the download is, and the hit is the switch to the new version
  function draw(now) {
    if (!open) return; const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000, A = U.app || {}, mine = open === 'app', p = mine ? { load: A.p * 0.97, ask: 0.97 }[A.s] || 0 : U.s === 'ready' ? 1 : U.p * 0.97; last = now;
    shown = Math.max(shown, Math.min(p, shown + dt * 0.7)); if (mine && !p) shown = 0; $('uPct').textContent = mine && A.s !== 'load' ? A.name || '' : `${Math.floor(shown * 100)}%`;
    if (!mine && U.s === 'ready' && shown >= 1 && !boom) { boom = t; fill(); snd.play('blast', 0.45); wait(0.95).then(() => { box.classList.add('dark'); return wait(0.22); }).then(() => N.apply(entering?.code || '')); }
    const rect = (c, ...r) => { g.fillStyle = c; g.fillRect(...r.map(Math.round)); };
    ['#2557b8', '#2f74dc', '#4c9cf0', '#8fd0f2'].forEach((c, i) => rect(c, 0, i * 18, W, 18)); for (const [x, y, w, v] of CLOUDS) { const q = ((x - t * v) % 360 + 360) % 360 - 40; rect('#ffffff', q, y, w, 3); rect('#ffffff', q + 5, y - 3, w / 2, 3); }
    rect('#6fa04a', 0, 72, W, 20); for (let i = 0; i < 9; i++) rect('#5b8a3b', ((i * 41 - t * 60) % 360 + 360) % 360 - 30, 76 + i * 5 % 12, 14, 2);
    const y = 48, x = 112 + shown * (END - 112); for (let i = END - 5; i > x + 5; i -= 8) rect('#161514', i, y - 1, 3, 3);
    if (!(boom && t - boom > 0.12)) g.drawImage(tank, 216, 82 - (tank.height || 60));
    if (!boom) {
      const tail = x - 76, f = Math.floor(t * 14) % 2; for (let i = 0; i < 14; i++) { const s = Math.max(1, 8 - i * 0.5); g.globalAlpha = 0.85 - i * 0.055; rect('#ffffff', tail - 20 - i * 9 - t * 90 % 9, y - s / 2 + Math.sin(i * 2.1 + t * 5) * 2, s, s); } g.globalAlpha = 1;
      FIRE.forEach((c, i) => { const l = 30 - i * 5 + f * 4, h = 15 - i * 2.6; rect(c, tail - l / 2, y - h / 2, l / 2 + 8, h); rect(c, tail - l, y - h / 4, l, Math.max(1, h / 2)); }); g.drawImage(shell, Math.round(x - 88), y - 17);
    } else { const k = t - boom; FIRE.forEach((c, i) => { const r = Math.min(1, k * 6) * (46 - i * 8) * Math.max(0, 1 - Math.max(0, k - 0.45 + i * 0.03) * 2); for (let q = -r; q < r; q += 3) { const w = Math.sqrt(Math.max(0, r * r - q * q)) * (0.86 + 0.14 * Math.sin(q * 1.7 + i)); rect(c, 262 - w, 50 + q, w * 2, 3); } }); }
    requestAnimationFrame(draw);
  }

  // a new version goes in on the menu, never into a flight, a room or a match
  function look() {
    if (open) { if (open === 'game' && !pending() || open === 'app' && !U.app) hide(); else fill(); return; } if (document.hidden || !started || screen() !== 'home') return;
    if (U.s === 'ready' || U.s === 'load' && !later) show('game'); else if (U.app?.s === 'new' && !appLater && !pending()) show('app');
  }
  function version() { $('sApp').lastChild.textContent = { check: 'Looking', load: 'On its way', ready: 'Ready on the menu', fail: 'No connection' }[U.s] || (U.app ? 'New app' : 'Up to date'); }
  window.owtSay = s => { U = s; look(); version(); };
  navigator.share = o => { N.share(`${o.text}: ${o.url}`); return Promise.resolve(); }; // the web view has none
  $('keys').insertAdjacentHTML('beforebegin', '<button class="set" id="sApp"><span></span><b></b></button>'); $('sApp').firstChild.textContent = `Version of ${new Date(N.version()).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`;
  $('sApp').onclick = () => { snd.play('click', 0.28); appLater = later = false; N.check(); };

  // the phone's back button: whatever leads back on this screen, and out of a room or the app only when asked twice
  const twice = (text, f) => { const t = performance.now(); if (t - leaveT < 2500) { leaveT = -9e9; note(''); f(); } else { leaveT = t; note(text); } };
  window.owtBack = () => {
    const s = screen(); if (open) { if (!$('uLater').hidden) $('uLater').click(); } else if (s === 'home') twice('Back again to close', () => N.leave()); else if (s === 'tally' || s === 'room' && $('room').dataset.v === 'in') twice('Back again to leave the room', () => go('home'));
    else if (s !== 'load') { const b = $(s)?.querySelector('.back'); if (b) b.click(); else esc(); }
    return 1;
  };
  snd.unlock(); if (N.hello()) wait(0.8).then(() => { if (screen() === 'home') note('Updated'); });
  return {
    on(s) { if (!started && (s === 'home' || s === 'room')) { started = true; N.started(); } N.flying(s === 'fly'); look(); },
    failed() { N.failed(); }, copy(s) { N.copy(s); }, async update() { appLater = false; if (!U.app) { note('Looking for the new app'); N.check(); for (let i = 0; i < 60 && !U.app; i++) await wait(0.1); } if (U.app) { note(''); show('app'); } else note('No connection'); }, paste: () => N.paste(),
    // everybody in a room should fly the same version: looks for a newer one first. It goes in before the room opens, and then this never comes back
    async fresh(code) { if (!pending()) U = { ...U, s: 'check' }; N.check(); await wait(0.05); for (let i = 0; i < 25 && U.s === 'check'; i++) await wait(0.1); if (pending()) await new Promise(done => { entering = { code: code || 'new', done }; if (open) fill(); else show('game'); }); }
  };
}
export const makeApp = o => N ? make(o) : null;
