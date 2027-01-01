// The Freestyle screen: what to play, where, and with whom. In a room everybody sees what the host has chosen.
import { ARENAS } from './data.js';
import { cleanCode, letters } from './net.js';

const $ = id => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const MODES = [['fly', 'Free fly', 'Tricks, no clock', 'free-fly'], ['tag', 'Tag', "Don't be it", 'tag']];

export function makePlay({ D, save, snd, race, play, go }) {
  const put = (e, k, v) => { if (e[k] !== v) e[k] = v; }, click = f => () => { snd.play('click', 0.28); f(); };
  // a choice is remembered, and the host's goes to the room
  const set = o => { race.err = ''; if (race.net.R) race.net.edit(r => { if (o.mode) r.tag = o.mode === 'tag'; if (o.map) r.queue = [o.map]; }); Object.assign(D.play, o); save.write(); fill(); };
  const pick = (id, key, list, make) => { for (const x of list) { const b = el('button'); b.dataset.v = x[0]; make(b, x); b.onclick = click(() => set({ [key]: x[0] })); $(id).append(b); } };
  pick('fMode', 'mode', MODES, (b, [, name, text, art]) => { const i = new Image(), s = el('span', 'px', name); i.alt = ''; i.src = `assets/${art}.webp`; s.append(el('small', '', text)); b.className = 'card'; b.append(i, s); });
  pick('fMap', 'map', ARENAS.map(a => [a.id, a.name]), (b, [id, name]) => { const i = el('i'); i.style.backgroundImage = `url(assets/maps/${id}.jpg)`; b.append(i, el('span', '', name)); });
  pick('fWho', 'who', [['solo', 'Alone'], ['friends', 'With friends']], (b, x) => { b.textContent = x[1]; }); pick('fBots', 'bots', [[1], [2], [3]], (b, x) => { b.textContent = x[0]; });
  const on = (id, v, off) => { for (const b of $(id).children) { const k = b.dataset.v === String(v); b.classList.toggle('on', k); b.setAttribute('aria-pressed', k); b.disabled = !!off; } };

  const join = () => race.join($('fCode').value), start = () => {
    const P = D.play, tag = P.mode === 'tag'; if (race.net.R) { if (performance.now() - race.opened < 700) return; race.c.full(); race.net.start(); } // not by the tap that still belonged to the flight
    else if (P.who === 'friends') race.create({ free: true, tag, queue: [P.map] }); else if (tag) race.solo(P.map, P.bots); else play(P.map);
  };
  $('fName').value = D.name || ''; $('fName').oninput = e => { const v = $('fName').value, c = letters(v); if (!e.isComposing && c !== v) $('fName').value = c; }; $('fCode').oninput = () => { const v = $('fCode').value, c = cleanCode(/room=/i.test(v) ? v.split(/room=/i)[1] : v); if (c !== v) $('fCode').value = c; race.err = ''; fill(); };
  for (const i of ['fName', 'fCode']) $(i).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $(i).blur(); if ($('fCode').value) join(); else if (i === 'fName') start(); } else if (e.key === 'Escape') go('home'); };
  $('fJoin').onclick = click(join); $('fGo').onclick = click(start); $('fShare').onclick = click(() => race.share($('fShare'))); $('fBack').onclick = click(() => { if (!race.net.R && !race.busy) return go('home'); race.leave(); fill(); });

  function fill() {
    const P = D.play, R = race.net.R, host = race.net.isHost, busy = !!race.busy, idle = R?.phase === 'lobby', off = busy || R && !(host && idle), tag = R ? !!R.tag : P.mode === 'tag', map = R ? R.queue[0] : P.map, friends = R || P.who === 'friends', enter = friends && !R, code = enter && $('fCode').value.length === 6;
    on('fMode', tag ? 'tag' : 'fly', off); on('fMap', map, off); on('fWho', P.who, off); on('fBots', P.bots, off); $('fWho').hidden = !!R; $('fBotsRow').hidden = friends || !tag; $('fRoom').hidden = !R; $('fEnter').hidden = !enter; for (const i of ['fName', 'fCode', 'fJoin']) $(i).disabled = busy; put($('fBack'), 'textContent', R ? 'Leave room' : busy ? 'Cancel' : 'Back');
    const hint = () => { if (R) return !idle ? 'The round is on' : host ? R.members.length < 2 ? 'Friends type this code or open the link' : '' : `${R.members.find(x => x.pid === R.host)?.name || 'The host'} starts the game`; if (enter) return "Players connect directly and could see each other's internet address. Only play with people you know."; const best = D.free.maps[map]?.combo; return tag ? 'Shortest time as it wins. 3 minutes.' : best ? `Best combo ${best.toLocaleString('en-US')}` : ''; };
    put($('fMsg'), 'className', race.err && !busy ? 'bad' : ''); put($('fMsg'), 'textContent', busy ? race.busy + '...' : race.err || hint());
    const g = $('fGo'), wait = R && !race.net.enough; g.hidden = !!R && !(host && idle); g.disabled = busy || !!wait; g.classList.toggle('solid', !code); $('fJoin').classList.toggle('solid', !!code); put(g, 'textContent', wait ? 'Waiting for a friend' : enter ? 'Create room' : 'Start');
    if (!R) return; put($('fShow'), 'textContent', R.code); const box = $('fCrew'), k = R.members.map(x => x.pid + x.name + x.skin + x.away).join(); if (k === box.dataset.k) return; box.dataset.k = k; box.textContent = '';
    for (const x of R.members) { const e = el('span', `${x.pid === race.net.pid ? 'me' : ''}${x.away ? ' off' : ''}`); e.style.color = race.colors[x.slot]; e.append(race.c.icon(x.skin), el('b', '', x.name)); box.append(e); }
  }
  return { fill };
}
