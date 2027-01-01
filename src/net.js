// Rooms for up to eight players over WebRTC. One player's browser is the host: it keeps the room state, everybody
// else has one connection to it. The free PeerJS broker only introduces browsers to each other, no game data runs
// through it. When the host goes, the player who joined next takes over. Nothing received here is trusted.
import { Peer } from 'peerjs';
import { LEVELS, isArena } from './data.js';
import { SKINS, NOW, EMOTES } from './missile.js';
import { EXPLOSIONS } from './explosions.js';
import { cleanVoice } from './voice.js';
import { Judge, tagOf, TAG } from './tag.js';

export const MAX = 8, REC = 36, VERSION = 8;
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', EPOCHS = 4, CLOSING = 40, IDLE = 20, SHOWN = 11, FINAL = 16;
export const LIMIT = 240, TIMED = 180; // a timed round of freestyle
export const roundOf = R => tagOf(R) ? TAG.round : TIMED;
// a match: 1 to 10 rounds, one slot each, a level or Random. Points by finishing place, whoever does not finish gets none, unless lives are limited
export const RANDOM = 'random', ROUNDS = 10, POINTS = [10, 8, 6, 5, 4, 3, 2, 1], GAP = 0.3;
// missiles each player has in a round, 0 without a limit. Freestyle has neither lives nor checkpoints
export const LIVES = 5, livesOf = R => R && !isArena(R.level) ? R.lives : 0, checked = R => !R || R.checks || isArena(R.level);
export const tubed = R => !!R?.tube && !isArena(R.level);
// from one tube: seconds from the start of the race to the launch of this player, whose own clock starts then
export const delayOf = (R, slot) => tubed(R) ? Math.max(0, R.order.indexOf(slot)) * GAP : 0;
export const ranked = l => [...l].sort((a, b) => b.pts - a.pts || b.won - a.won || a.slot - b.slot);
export const winners = l => { const [a] = ranked(l); return a?.pts ? l.filter(m => m.pts === a.pts && m.won === a.won) : []; };
export const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }; // no relay: none exists that is free, works and needs no account
const sec = () => performance.now() / 1000, wait = s => new Promise(r => setTimeout(r, s * 1000));
export const rand = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b & 31]).join('');
const id = (code, epoch) => `onewaytrip-${code}-${epoch}`;
export const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export const letters = s => (typeof s === 'string' ? s : '').normalize('NFC').replace(/[^\p{L}\p{N} ._'!?-]/gu, '');
export const cleanName = s => letters(s).replace(/\s+/g, ' ').trim().slice(0, 12) || 'Pilot';
const num = (x, a, b, d = a) => Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : d;
const cleanSkin = s => (s = NOW[s] || s, SKINS.some(k => k.id === s) ? s : 'standard'), known = s => LEVELS.some(l => l.id === s) || isArena(s), cleanLevel = s => known(s) ? s : LEVELS[0].id;
const wears = x => ({ skin: cleanSkin(x?.skin), boom: EXPLOSIONS.some(e => e.id === x?.boom) ? x.boom : EXPLOSIONS[0].id }); // skin and explosion
const cleanSlot = s => known(s) ? s : RANDOM;
// the points of somebody who leaves in a match stay, for when they come back
const keep = (R, m) => { if (m && R.round) R.old = [...R.old.filter(o => o.pid !== m.pid), { pid: m.pid, pts: m.pts, won: m.won }].slice(-16); };
const BLANK = { up: false, racing: false, ready: false, away: false, mic: false, wins: 0, pts: 0, gain: 0, won: 0, combo: 0, total: 0, lost: 0, out: false, far: 0, held: 0, safe: 0, bot: false };
const FAR = 3276; // metres a report can hold
export const okPid = s => typeof s === 'string' && /^[A-Z0-9]{12}$/.test(s);
function cleanRoom(r) {
  if (!r || typeof r !== 'object' || !Array.isArray(r.members) || !Array.isArray(r.fins) || !['lobby', 'load', 'race', 'done'].includes(r.phase) || !okPid(r.host)) return null;
  const slots = new Set(), members = r.members.slice(0, MAX).filter(m => m && okPid(m.pid) && Number.isInteger(m.slot) && m.slot >= 0 && m.slot < MAX && !slots.has(m.slot) && slots.add(m.slot)).map(m => ({ pid: m.pid, slot: m.slot, n: num(m.n, 0, 1e6), name: cleanName(m.name), ...wears(m), up: !!m.up, racing: !!m.racing, ready: !!m.ready, ran: !!m.ran, away: !!m.away, mic: !!m.mic, wins: num(m.wins, 0, 999), pts: num(m.pts, 0, 999) | 0, gain: num(m.gain, 0, 99) | 0, won: num(m.won, 0, 99) | 0, combo: num(m.combo, 0, 1e7) | 0, total: num(m.total, 0, 1e8) | 0, lost: num(m.lost, 0, LIVES) | 0, out: !!m.out, far: num(m.far, 0, FAR), held: num(m.held, 0, 9999), safe: num(m.safe, 0, 9999), bot: !!m.bot }));
  const fins = r.fins.slice(0, MAX * 2).filter(f => f && okPid(f.pid)).map(f => ({ pid: f.pid, slot: num(f.slot, 0, MAX - 1) | 0, name: cleanName(f.name), t: num(f.t, 0, 999), style: num(f.style, 0, 99999) }));
  const list = (x, n) => Array.isArray(x) ? x.slice(0, n) : [], queue = list(r.queue, ROUNDS).map(cleanSlot); if (!queue.length) queue.push(RANDOM);
  const order = [...new Set(list(r.order, MAX).filter(x => Number.isInteger(x) && x >= 0 && x < MAX))], used = list(r.used, 99).filter(x => LEVELS.some(l => l.id === x)), old = list(r.old, 16).filter(o => o && okPid(o.pid)).map(o => ({ pid: o.pid, pts: num(o.pts, 0, 999) | 0, won: num(o.won, 0, 99) | 0 }));
  return { queue, order, used, old, look: num(r.look, 0, queue.length - 1) | 0, tube: !!r.tube, lives: num(r.lives, 0, LIVES) | 0, checks: r.checks !== false, timed: !!r.timed, tag: !!r.tag, free: !!r.free, it: num(r.it, -1, MAX - 1) | 0, itT: num(r.itT, 0, 9999), by: num(r.by, -1, MAX - 1) | 0, tags: num(r.tags, 0, 1e6) | 0, round: num(r.round, 0, ROUNDS) | 0, then: cleanSlot(r.then) === RANDOM ? '' : r.then, next: num(r.next, -1e9, 1e9, 0), code: cleanCode(r.code), epoch: num(r.epoch, 0, EPOCHS - 1) | 0, host: r.host, phase: r.phase, level: cleanLevel(r.level), race: num(r.race, 0, 1e6) | 0, t0: num(r.t0, -1e9, 1e9, 0), over: num(r.over, 0, 1e9, 0), members, fins };
}

// one connection: an ordered channel for messages and a lossy one for positions
class Link {
  constructor(conn, net) {
    this.conn = conn; this.net = net; this.last = sec(); this.dead = false; this.count = this.since = this.tail = 0;
    try { const f = this.f = conn.peerConnection.createDataChannel('fast', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 }); f.binaryType = 'arraybuffer'; f.onmessage = e => { if (e.data instanceof ArrayBuffer && this.ok(e.data.byteLength, 400)) this.onfast?.(e.data); }; } catch { this.f = null; }
    conn.on('data', d => { if (typeof d !== 'string' || !this.ok(d.length, 12000)) return; let m; try { m = JSON.parse(d); } catch { return; } if (m && typeof m === 'object') this.onmsg?.(m); });
    conn.on('close', () => this.close()); conn.on('error', () => this.close());
    conn.peerConnection.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(conn.peerConnection?.connectionState)) this.close(); });
  }
  ok(size, max) { if (this.dead) return false; const t = sec(); this.last = t; if (t - this.since > 1) { this.since = t; this.count = 0; } return size <= max && ++this.count < 300; }
  // net.lag (seconds) and net.loss (0 to 1) imitate a bad line in the tests
  send(m) {
    if (this.dead) return; const s = JSON.stringify(m), n = this.net, go = () => { try { if (this.conn.open) this.conn.send(s); } catch { /* closing */ } }; if (!n.lag) return go();
    this.tail = Math.max(this.tail + 0.002, sec() + n.lag * (1 + Math.random() * 0.3) + (Math.random() < n.loss ? n.lag * 2 : 0)); setTimeout(go, (this.tail - sec()) * 1000);
  }
  fast(b) { if (this.dead) return; const n = this.net, go = () => { try { if (this.f?.readyState === 'open' && this.f.bufferedAmount < 20000) this.f.send(b); } catch { /* closing */ } }; if (!n.lag) go(); else if (Math.random() >= n.loss) setTimeout(go, n.lag * (1 + Math.random() * 0.3) * 1000); }
  close() { if (this.dead) return; this.dead = true; try { this.f?.close(); this.conn.close(); } catch { /* gone already */ } this.onclose?.(); }
}

// kept for this tab, so that a reload comes back as the same player
export const tab = { get: k => { try { return sessionStorage.getItem('owt.' + k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem('owt.' + k, v); } catch { /* private window */ } } };

export class Net {
  // on: room(R, old) state changed, sees(a, b) nothing between two places, snap(slot, DataView), hit(m), emote(m) in the lobby, voice(m) sets up a sound connection, note(text) small news, wait(text or '') reconnecting, down(text) out of the room
  constructor(on) { this.on = on; this.pid = okPid(tab.get('pid')) ? tab.get('pid') : rand(12); tab.set('pid', this.pid); this.R = null; this.lag = this.loss = 0; this.job = 0; this.judge = new Judge((a, b) => this.on.sees(a, b)); this.reset(); setInterval(() => this.tick(), 250); addEventListener('pagehide', () => this.bye(true)); }
  reset() { this.job++; this.up?.close(); for (const l of [...this.links?.values() || []]) l.close(); this.peer?.destroy(); this.peer = this.up = null; this.links = new Map(); this.R = null; this.offset = 0; this.pings = []; this.pingT = 0; this.latest = new Map(); this.flushT = 0; this.flushing = 0; this.away = {}; this.hitT = {}; this.emT = {}; this.voT = {}; this.active = {}; this.tickT = sec(); this.local = false; this.froze = null; this.judge.reset(); }
  now() { return this.froze ?? sec() + this.offset; }
  // alone with bots the clock can stand still, in the pause menu
  hold(on) { if (on === (this.froze !== null)) return; if (on) this.froze = this.now(); else { this.offset = this.froze - sec(); this.froze = null; } }
  get isHost() { return !!this.R && this.R.host === this.pid; }
  get self() { return this.R?.members.find(m => m.pid === this.pid); }
  get rtt() { return this.pings.length ? Math.min(...this.pings.map(p => p.rtt)) : 0; }

  // ---- broker
  open(name) {
    return new Promise((ok, no) => {
      const p = name ? new Peer(name, { config: ICE, debug: 0 }) : new Peer({ config: ICE, debug: 0 }); let done = false; const t = setTimeout(() => fail('service'), 9000);
      const fail = w => { if (done) return; done = true; clearTimeout(t); p.destroy(); no(new Error(w)); };
      p.on('open', () => { if (!done) { done = true; clearTimeout(t); ok(p); } }); p.on('error', e => { if (e.type === 'unavailable-id') fail('taken'); else if (e.type === 'browser-incompatible') fail('browser'); else if (e.type !== 'peer-unavailable') fail('service'); });
      p.on('disconnected', () => { if (done) setTimeout(() => { if (!p.destroyed && p.disconnected) try { p.reconnect(); } catch { /* next time */ } }, 2500); });
    });
  }
  // looks for a room under several names at once (the second list a moment later); resolves with an open link
  async seek(p, names, limit) {
    const job = this.job, conns = [], gone = new Set(), all = names.flat(); let found = false, win = null; const err = e => { if (e.type === 'peer-unavailable') for (const n of all) if (e.message.includes(n)) gone.add(n); }; p.on('error', err);
    const start = n => { const c = p.connect(n, { serialization: 'raw', reliable: true }); if (!c) return; conns.push(c); c.on('open', () => { win ||= c; }); };
    names[0].forEach(start); const t = sec(); let second = !names[1];
    while (!win && sec() - t < limit && job === this.job) {
      await wait(0.05); if (conns.some(c => c.peerConnection?.remoteDescription)) found = true;
      if (!second && !found && sec() - t > 1.3) { second = true; names[1].forEach(start); } if (second && !found && gone.size >= all.length) break;
    }
    p.off('error', err); for (const c of conns) if (c !== win) c.close(); if (job !== this.job) { win?.close(); throw new Error('stopped'); }
    if (!win) throw new Error(found ? 'blocked' : 'nobody'); return new Link(win, this);
  }

  // ---- entering a room
  // set: what is different from a new match of races
  room(code, name, wear, set) { return { code, epoch: 0, host: this.pid, phase: 'lobby', queue: [RANDOM, RANDOM, RANDOM], look: 0, tube: false, lives: 0, checks: true, timed: false, tag: false, free: false, it: -1, itT: 0, by: -1, tags: 0, round: 0, then: this.draw(set?.queue || [RANDOM], 0, []), next: 0, order: [], used: [], old: [], level: LEVELS[0].id, race: 0, t0: 0, over: 0, fins: [], members: [{ ...BLANK, pid: this.pid, slot: 0, n: 0, name: cleanName(name), ...wears(wear) }], ...set }; }
  async create(name, wear, old, set) {
    this.reset(); const job = this.job;
    for (let i = 0; ; i++) {
      const code = old || rand(6); let p; try { p = await this.open(id(code, 0)); } catch (e) { if (e.message !== 'taken' || i > 2) throw e; if (old) await wait(1.5); if (job !== this.job) throw new Error('stopped'); continue; } if (job !== this.job) { p.destroy(); throw new Error('stopped'); }
      this.host(p, this.room(code, name, wear, set)); return this.R;
    }
  }
  // tag against bots: a room without any connection. The bots are players like all others, flown by this browser
  solo(name, wear, bots, set) { this.reset(); this.local = true; const R = this.room('', name, wear, { ...set, tag: true, free: true }); bots.forEach((b, i) => R.members.push({ ...BLANK, pid: 'B0T' + 'A'.repeat(8) + (i + 1), slot: i + 1, n: i + 1, name: b.name, skin: b.skin, boom: R.members[0].boom, bot: true })); this.host(null, R); this.start(); }
  async join(code, name, wear) {
    this.reset(); const job = this.job; this.hello = { name: cleanName(name), ...wears(wear) }; code = cleanCode(code); if (code.length !== 6) throw new Error('code');
    const p = await this.open(); if (job !== this.job) { p.destroy(); throw new Error('stopped'); } this.peer = p;
    for (let i = 0; ; i++) {
      try { return await this.enter(await this.seek(p, [[id(code, 0)], [1, 2, 3].map(e => id(code, e))], 14)); }
      catch (e) { if (job !== this.job) throw new Error('stopped'); if (e.message !== 'again' || i > 3) { this.reset(); throw e; } } // still there from before a reload, or a second tab: then it is another player
      if (i === 2) { this.pid = rand(12); tab.set('pid', this.pid); } else await wait(1.2); if (job !== this.job) throw new Error('stopped');
    }
  }
  // says hello over a fresh link and waits for the room state
  enter(l) {
    return new Promise((ok, no) => {
      const job = this.job; let inside = false; const t = setTimeout(() => { if (!inside) l.close(); }, 6000);
      l.onclose = () => { clearTimeout(t); if (!inside) no(new Error('blocked')); else if (this.up === l) { this.up = null; if (job === this.job) this.lost(false); } };
      l.onmsg = m => {
        if (m.k === 'no' && !inside) { clearTimeout(t); l.onclose = null; l.close(); no(new Error(['full', 'version', 'again'].includes(m.why) ? m.why : 'blocked')); }
        else if (m.k === 'q') this.pong(m);
        else if (m.k === 'room') {
          const R = cleanRoom(m.R); if (!R || !R.members.some(x => x.pid === this.pid)) return;
          if (!inside) { if (job !== this.job) return l.close(); inside = true; clearTimeout(t); this.up = l; if (Number.isFinite(m.now) && !this.R) this.offset = m.now - sec(); this.pings = []; this.pingT = 0; }
          this.set(R); ok(R);
        } else if (!inside) return; else if (m.k === 'hit') this.on.hit(m); else if (m.k === 'em') this.on.emote(m); else if (m.k === 'v') this.on.voice(m); else if (m.k === 'bye' && this.up === l) { this.up = null; l.onclose = null; l.close(); this.lost(true); }
      };
      l.onfast = b => { const v = new DataView(b); if (!inside || !this.R || v.byteLength < 2 || (v.byteLength - 2) % REC || v.getUint8(0) !== 1 || v.getUint8(1) !== (this.R.race & 255)) return; for (let o = 2; o < v.byteLength; o += REC) if (v.getUint8(o) < MAX) this.on.snap(v.getUint8(o), new DataView(b, o, REC)); };
      l.send({ k: 'hello', v: VERSION, pid: this.pid, ...this.hello });
    });
  }
  set(R) { const old = this.R; this.R = R; this.news(old, R); this.on.room(R, old); }
  news(old, R) { if (!old) return; for (const m of R.members) if (!old.members.some(x => x.pid === m.pid) && m.pid !== this.pid) this.on.note(`${m.name} is here`); for (const m of old.members) if (!R.members.some(x => x.pid === m.pid)) this.on.note(`${m.name} left`); if (old.host !== R.host && R.host === this.pid) this.on.note('You run the room now'); }

  // ---- losing the host: go back to it, find the one who takes over, or take over
  async lost(clean) {
    const job = ++this.job, old = this.R, next = (old.epoch + 1) % EPOCHS, heirs = old.members.filter(m => m.pid !== old.host).sort((a, b) => a.n - b.n), rank = heirs.findIndex(m => m.pid === this.pid), end = sec() + (clean ? 0 : 3.5) + rank * 9, me = this.self, off = () => job !== this.job;
    this.on.wait('Reconnecting'); this.hello = { name: me.name, ...wears(me) };
    const fresh = async () => { if (this.peer && !this.peer.destroyed && !this.peer.disconnected) return; this.peer?.destroy(); this.peer = null; const p = await this.open(); if (off()) { p.destroy(); throw new Error('stopped'); } this.peer = p; };
    while (sec() < end && !off()) {
      try { await fresh(); await this.enter(await this.seek(this.peer, [clean ? [id(old.code, next)] : [id(old.code, next), id(old.code, old.epoch)]], Math.max(0.5, Math.min(7, end - sec())))); return this.on.wait(''); }
      catch (e) { if (off()) return; if (e.message === 'full') return this.fail('The room is full.'); await wait(0.4); }
    }
    if (off()) return;
    try { const p = await this.open(id(old.code, next)); if (off()) return p.destroy(); this.peer?.destroy(); const R = structuredClone(this.R); keep(R, R.members.find(m => m.pid === old.host)); R.members = R.members.filter(m => m.pid !== old.host); R.host = this.pid; R.epoch = next; if (R.phase === 'done') R.next = Math.max(R.next, this.now() + 6); /* time for the others to come back */ this.on.wait(''); return this.host(p, R); }
    catch (e) { if (off()) return; if (e.message === 'taken') try { await fresh(); await this.enter(await this.seek(this.peer, [[id(old.code, next)]], 9)); return this.on.wait(''); } catch { if (off()) return; } }
    this.fail('Connection lost. You are out of the room.');
  }
  fail(text) { this.was = this.R; this.reset(); this.on.wait(''); this.on.down(text); this.was = null; }

  // ---- being the host
  host(p, R) {
    this.peer = p; const t = sec(); this.links = new Map(); this.away = {}; for (const m of R.members) if (m.pid !== this.pid && !m.bot) { this.away[m.pid] = t; m.away = true; } this.tickT = this.loadT = this.raceT = t; this.active = {}; this.judge.reset(); p?.on('connection', c => this.accept(c)); this.set(R);
  }
  accept(c) {
    if (this.links.size >= MAX + 6 || c.serialization !== 'raw') return c.close();
    c.on('open', () => {
      const l = new Link(c, this); this.links.set(l, l); const t = setTimeout(() => { if (!l.pid) l.close(); }, 8000);
      const no = why => { l.send({ k: 'no', why }); setTimeout(() => l.close(), 600); };
      l.onclose = () => { clearTimeout(t); this.links.delete(l); const m = l.pid && this.R?.members.find(x => x.pid === l.pid); if (m && this.isHost) { m.away = true; this.away[m.pid] = sec(); this.push(); } };
      l.onmsg = x => {
        if (!this.isHost) return;
        if (!l.pid) return this.greet(l, x, no);
        if (x.k === 'p') return l.send({ k: 'q', t: x.t, h: this.now() });
        if (x.k === 'bye' && x.soft) return l.close(); if (x.k === 'bye') { l.pid = null; this.drop(l.slot); return l.close(); }
        const m = this.R.members.find(y => y.pid === l.pid); if (m) this.act(m, x);
      };
      l.onfast = b => { if (!l.pid || !this.isHost || !this.R || b.byteLength !== REC + 2) return; const v = new DataView(b); if (v.getUint8(0) !== 1 || v.getUint8(1) !== (this.R.race & 255)) return; const r = b.slice(2), w = new DataView(r); w.setUint8(0, l.slot); this.relay(l.slot, r); this.on.snap(l.slot, w); };
    });
  }
  greet(l, x, no) {
    if (x.k !== 'hello') return; if (x.v !== VERSION) return no('version'); if (!okPid(x.pid) || x.pid === this.pid) return no('again');
    const R = this.R, old = structuredClone(R), other = [...this.links.values()].find(q => q.pid === x.pid); let m = R.members.find(q => q.pid === x.pid);
    if (other) { if (sec() - other.last < 2.5) return no('again'); other.pid = null; other.close(); }
    if (m) m.away = m.mic = false; else {
      const used = new Set(R.members.map(q => q.slot)); if (used.size >= MAX) return no('full'); let slot = 0; while (used.has(slot)) slot++;
      m = { ...BLANK, pid: x.pid, slot, n: Math.max(...R.members.map(q => q.n)) + 1, name: this.unique(cleanName(x.name)), ...wears(x), ...R.old.find(o => o.pid === x.pid) }; R.old = R.old.filter(o => o.pid !== x.pid); R.members.push(m); // back in the same match: the points are still there
    }
    if (isArena(R.level) && ['load', 'race'].includes(R.phase) && !m.racing) { m.racing = true; if (tagOf(R) && R.phase === 'race') this.judge.join(R, m, this.now() - R.t0); } // freestyle: whoever comes later flies along at once
    l.pid = m.pid; l.slot = m.slot; delete this.away[m.pid]; this.news(old, R); this.push();
  }
  unique(n) { const has = x => this.R.members.some(m => m.name === x); if (!has(n)) return n; for (let i = 2; ; i++) if (!has(`${n.slice(0, 10)} ${i}`)) return `${n.slice(0, 10)} ${i}`; }
  drop(slot) { const R = this.R, old = structuredClone(R), g = R.members.find(m => m.slot === slot); keep(R, g); if (g && tagOf(R) && R.phase === 'race') this.judge.drop(R, g, this.now() - R.t0); R.members = R.members.filter(m => m.slot !== slot); this.news(old, R); this.check(); this.push(); }
  push() { if (!this.isHost) return; for (const l of this.links.values()) if (l.pid) l.send({ k: 'room', R: this.R, now: this.now() }); this.on.room(this.R, this.R); }
  // something a player reports, the host itself included
  act(m, x) {
    const R = this.R;
    if (x.k === 'ready' && x.race === R.race && R.phase === 'load' && !m.ready) { m.ready = true; this.check(); this.push(); }
    else if (x.k === 'fin' && x.race === R.race && R.phase === 'race' && m.racing && !m.out && Number.isFinite(x.t) && Number.isFinite(x.style) && !R.fins.some(f => f.pid === m.pid)) {
      if (x.t < 4 || x.t > this.now() - R.t0 - delayOf(R, m.slot) + 1.5) return; if (!R.fins.length) R.over = this.now() + CLOSING;
      R.fins.push({ pid: m.pid, slot: m.slot, name: m.name, t: Math.floor(x.t * 100) / 100, style: num(Math.round(x.style), 0, 99999) }); R.fins.sort((a, b) => a.t - b.t); this.check(); this.push();
    } else if (x.k === 'fs' && x.race === R.race && R.phase === 'race' && m.racing && isArena(R.level) && Number.isFinite(x.combo) && Number.isFinite(x.total)) {
      m.combo = Math.max(m.combo, num(x.combo, 0, 1e7) | 0); m.total = Math.max(m.total, num(x.total, 0, 1e8) | 0); this.push();
    } else if (x.k === 'lost' && x.race === R.race && R.phase === 'race' && m.racing && livesOf(R) && Number.isInteger(x.n) && x.n > m.lost && !R.fins.some(f => f.pid === m.pid)) {
      m.lost = Math.min(x.n, R.lives); m.out = m.lost === R.lives; m.far = Math.max(m.far, num(x.far, 0, FAR)); this.check(); this.push();
    } else if (x.k === 'skin') { const w = wears(x); if (w.skin !== m.skin || w.boom !== m.boom) { Object.assign(m, w); this.push(); } }
    else if (x.k === 'mic') { if (!!m.mic !== !!x.on) { m.mic = !!x.on; this.push(); } }
    else if (x.k === 'v') { const h = cleanVoice(x); if (!h || h.to === m.pid || !this.allow(m.slot)) return; h.from = m.pid; if (h.to === this.pid) this.on.voice(h); else for (const l of this.links.values()) if (l.pid === h.to) l.send(h); }
    else if (x.k === 'up' && R.phase === 'lobby' && m.up !== !!x.up) { m.up = !!x.up; this.push(); }
    else if (x.k === 'em' && R.phase === 'lobby' && Number.isInteger(x.i) && EMOTES[x.i] && !(sec() - this.emT[m.slot] < 0.4)) { this.emT[m.slot] = sec(); const h = { k: 'em', from: m.slot, i: x.i }; for (const l of this.links.values()) if (l.pid && l.pid !== m.pid) l.send(h); if (m.pid !== this.pid) this.on.emote(h); }
    else if (x.k === 'hit' && R.phase === 'race' && Number.isInteger(x.to) && Array.isArray(x.n) && Number.isFinite(x.j) && !(sec() - this.hitT[m.slot] < 0.1)) {
      this.hitT[m.slot] = sec(); const h = { k: 'hit', from: m.slot, to: x.to, n: x.n.slice(0, 3), j: x.j }; for (const l of this.links.values()) if (l.pid && l.pid !== m.pid) l.send(h); if (m.pid !== this.pid) this.on.hit(h);
    }
  }
  // up to 200 voice messages at once from one player, then 30 a second
  allow(slot) { const t = sec(), b = this.voT[slot] ||= { n: 200, t }; b.n = Math.min(200, b.n + (t - b.t) * 30); b.t = t; return b.n >= 1 && !!b.n--; }
  tell(x) { if (!this.R) return; if (this.isHost) this.act(this.self, x); else this.up?.send(x); }
  check() {
    const R = this.R, on = R.members.filter(m => m.racing);
    if (R.phase === 'load' && (on.every(m => m.ready || m.away) || sec() - this.loadT > 12)) { R.phase = 'race'; R.t0 = this.now() + 4; R.over = 0; this.raceT = sec() + 4; this.active = {}; return true; }
    // freestyle goes on until the host ends it, or for TIMED seconds and a moment for the last combos to arrive
    if (R.phase === 'race' && isArena(R.level)) { if (tagOf(R) && !R.over && sec() - this.raceT > 8 && on.filter(m => !m.away).length < 2) R.over = this.now() + 2; /* nobody left to play tag with */ if (R.over ? this.now() > R.over : (R.timed || tagOf(R)) && this.now() > R.t0 + roundOf(R) + 1) { this.score(on); return true; } return false; }
    if (R.phase === 'race' && (on.every(m => m.out || R.fins.some(f => f.pid === m.pid)) || (R.over && this.now() > R.over) || this.now() > R.t0 + LIMIT)) { this.score(on); return true; }
    return false;
  }
  score(on) {
    const R = this.R, last = R.round >= R.queue.length; R.phase = 'done'; for (const m of R.members) m.gain = 0; const tag = tagOf(R); if (tag) this.judge.end(R, this.now() - R.t0);
    for (const f of R.fins) { const place = R.fins.filter(x => x.t < f.t).length, m = R.members.find(x => x.pid === f.pid) || R.old.find(x => x.pid === f.pid); if (!m) continue; m.gain = POINTS[place] || 0; m.pts += m.gain; if (!place && on.length > 1) m.won++; }
    // with a limited number of lives the others follow by how far they got, and score too
    if (livesOf(R)) { const l = on.filter(m => !R.fins.some(f => f.pid === m.pid)); for (const m of l) { const place = R.fins.length + l.filter(x => Math.round(x.far) > Math.round(m.far)).length; m.gain = m.far >= 1 ? POINTS[place] || 0 : 0; m.pts += m.gain; if (m.gain && !place && on.length > 1) m.won++; } }
    if (tag && on.length > 1) for (const m of on) { const s = x => Math.round(x.held * 10), place = on.filter(x => s(x) < s(m)).length; m.gain = POINTS[place] || 0; m.pts += m.gain; if (!place) m.won++; }
    if (isArena(R.level) && R.timed && !tag) for (const m of on) { const place = on.filter(x => x.total > m.total).length; m.gain = m.total ? POINTS[place] || 0 : 0; m.pts += m.gain; if (m.total && !place && on.length > 1) m.won++; }
    for (const m of R.members) { m.ran = m.racing; m.racing = m.ready = false; } if (last && R.members.length > 1) for (const m of winners(R.members)) m.wins++;
    R.then = last ? '' : this.draw(R.queue, R.round, R.used); R.next = this.now() + (this.local ? 1e9 : last ? FINAL : SHOWN);
  }
  end() { if (!this.isHost || this.R.phase !== 'race') return; this.R.over = this.now() - 1; this.check(); this.push(); }
  // nobody has finished and nobody thrusts any more: the race ends soon, unless somebody flies on
  idle() {
    const R = this.R; if (R.phase !== 'race' || R.fins.length || isArena(R.level)) return; const t = sec(), still = R.members.every(m => !m.racing || t - (this.active[m.slot] ?? this.raceT) > IDLE);
    if (still && !R.over) R.over = this.now() + IDLE; else if (!still && R.over) R.over = 0; else return; this.push();
  }
  // the level of a slot. Random: one that was not played yet and is not queued either, later one of those played longest ago
  draw(queue, i, used) {
    if (queue[i] !== RANDOM) return queue[i]; const free = LEVELS.map(l => l.id).filter(x => !used.includes(x)), a = free.filter(x => !queue.includes(x)); let l = a.length ? a : free;
    if (!l.length) l = used.slice(0, Math.max(1, Math.ceil(used.length / 3))); return l[Math.random() * l.length | 0];
  }
  // tag alone is no game
  get enough() { const R = this.R; return !(R.tag && R.queue.every(isArena)) || R.members.filter(m => !m.away).length > 1; }
  start() { const R = this.R; if (!this.isHost || R.phase !== 'lobby' || !this.enough) return; for (const m of R.members) m.pts = m.gain = m.won = 0; R.old = []; R.round = 0; this.begin(); }
  begin() {
    const R = this.R, level = R.then || this.draw(R.queue, R.round, R.used); Object.assign(R, { phase: 'load', level, then: '', round: R.round + 1, race: R.race + 1, t0: 0, over: 0, next: 0, fins: [], used: isArena(level) ? R.used : [...R.used.filter(x => x !== level), level] });
    for (const m of R.members) { m.racing = !m.away; m.ready = m.up = false; m.gain = m.combo = m.total = m.lost = m.far = 0; m.out = false; if (m.bot) m.ready = true; } if (tagOf(R)) this.judge.begin(R); R.order = R.members.map(m => m.slot); for (let i = R.order.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [R.order[i], R.order[k]] = [R.order[k], R.order[i]]; }
    this.latest.clear(); this.loadT = sec(); this.push();
  }
  // from the scoreboard: the next round, or back to the lobby after the last one and when the host ends the match
  skip(quit) { const R = this.R; if (!this.isHost || R.phase !== 'done') return; if (!quit && R.round < R.queue.length) return this.begin(); Object.assign(R, { phase: 'lobby', round: 0, fins: [], old: [], look: 0, next: 0, then: this.draw(R.queue, 0, R.used) }); this.push(); }
  // the same once more
  again() { const R = this.R; if (!this.isHost || R.phase !== 'done') return; Object.assign(R, { phase: 'lobby', round: 0, fins: [], old: [], look: 0, next: 0, then: this.draw(R.queue, 0, R.used) }); if (this.enough) this.start(); else this.push(); }
  // the host changes the match in the lobby; everybody sees every step
  edit(f) { const R = this.R; if (!this.isHost || R.phase !== 'lobby') return; const first = R.queue[0]; f(R); R.queue = R.queue.slice(0, ROUNDS).map(cleanSlot); R.look = num(R.look, 0, R.queue.length - 1); if (R.queue[0] !== first || R.queue.includes(R.then)) R.then = this.draw(R.queue, 0, R.used); this.push(); }

  // ---- positions. The host bundles what arrived since the last bundle
  snap(buf) { if (!this.R) return; if (this.isHost) this.relay(this.self.slot, buf.slice(2)); else this.up?.fast(buf.slice(0)); }
  fly(slot, r) { this.relay(slot, r); this.on.snap(slot, new DataView(r)); }
  relay(slot, r) {
    if (r.byteLength === REC && new DataView(r).getUint8(1) & 4) this.active[slot] = sec(); // thrust: somebody is flying it
    if (r.byteLength === REC && this.R.phase === 'race') { const m = this.R.members.find(x => x.slot === slot); if (m?.racing && !m.out) m.far = Math.max(m.far, new DataView(r).getUint16(30) / 20); }
    if (r.byteLength === REC && this.R.phase === 'race' && !this.R.over && tagOf(this.R) && this.judge.feed(this.R, slot, r)) this.push();
    this.latest.set(slot, r); const d = sec() - this.flushT; if (d > 0.024) this.flush(); else if (!this.flushing) this.flushing = setTimeout(() => this.flush(), (0.024 - d) * 1000);
  }
  flush() {
    clearTimeout(this.flushing); this.flushing = 0; this.flushT = sec(); if (!this.R) return;
    for (const l of this.links.values()) { const a = [...this.latest].filter(([s]) => s !== l.slot); if (!l.pid || !a.length) continue; const b = new Uint8Array(2 + a.length * REC); b[0] = 1; b[1] = this.R.race & 255; a.forEach(([, r], i) => b.set(new Uint8Array(r), 2 + i * REC)); l.fast(b.buffer); } this.latest.clear();
  }

  // ---- clock and housekeeping
  pong(m) { const n = sec(); if (!Number.isFinite(m.t) || !Number.isFinite(m.h) || m.t > n || n - m.t > 5) return; const rtt = n - m.t; this.pings.push({ rtt, off: m.h + rtt / 2 - n }); if (this.pings.length > 12) this.pings.shift(); this.offset = this.pings.reduce((a, b) => b.rtt < a.rtt ? b : a).off; }
  tick() {
    const t = sec(), gap = t - this.tickT; this.tickT = t; if (!this.R) return;
    if (this.up) { if (t - this.pingT > (this.pings.length < 6 ? 0.2 : 1)) { this.pingT = t; this.up.send({ k: 'p', t }); } if (gap > 3) this.up.last = Math.max(this.up.last, t - 5); if (t - this.up.last > 7) this.up.close(); }
    if (!this.isHost) return; if (gap > 7 && this.R.members.length > 1 && !this.local) return void this.wake();
    for (const l of [...this.links.values()]) if (t - l.last > 7) l.close();
    for (const p in this.away) { const m = this.R.members.find(q => q.pid === p); if (t - this.away[p] <= (m?.racing ? 20 : 10)) continue; delete this.away[p]; if (m) this.drop(m.slot); }
    if (this.R.phase === 'race' && !this.R.over && tagOf(this.R) && this.judge.tick(this.R, this.now() - this.R.t0, this.froze === null ? gap : 0)) this.push(); if (this.check()) this.push(); this.idle(); if (this.R.phase === 'done' && this.now() > this.R.next) this.skip();
  }
  // this browser was asleep: somebody else may run the room by now
  async wake() {
    const R = this.R, me = this.self, job = ++this.job; let p, moved = false; this.hello = { name: me.name, ...wears(me) }; this.on.wait('Reconnecting');
    try { p = await this.open(); const l = await this.seek(p, [[id(R.code, (R.epoch + 1) % EPOCHS)]], 6); moved = true; for (const x of [...this.links.values()]) { x.onclose = null; x.close(); } this.links = new Map(); this.peer.destroy(); this.peer = p; await this.enter(l); this.on.wait(''); }
    catch { if (job !== this.job) return; if (moved) return this.fail('Connection lost. You are out of the room.'); p?.destroy(); this.on.wait(''); }
  }
  // soft: the page closes, maybe only for a reload, so the place is kept for a few seconds
  bye(soft) { if (!this.R) return; if (this.isHost) for (const l of this.links.values()) l.send({ k: 'bye' }); else this.up?.send(soft ? { k: 'bye', soft: 1 } : { k: 'bye' }); }
  leave() { this.bye(); const { up, links, peer } = this; if (up) up.onclose = null; for (const x of links.values()) x.onclose = null; this.up = this.peer = null; this.links = new Map(); this.reset(); setTimeout(() => { up?.close(); for (const x of links.values()) x.close(); peer?.destroy(); }, 400 + this.lag * 1500); }
}
export const WHY = {
  service: 'The connection service does not answer. Playing alone still works.', nobody: 'No room with that code. Check it with your friend.', code: 'A room code has six letters and numbers.', full: 'That room is full. Eight is the limit.', version: 'You and your friend have different versions. Reload the page, both of you.', again: 'Still leaving the room from before. Try again in a moment.', browser: 'This browser cannot connect to other players.',
  blocked: 'Found the room, but your two networks do not let you connect directly. School, guest and some mobile networks do that. Try another network.'
};
