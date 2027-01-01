// The pictures of the two cards on the Freestyle screen (assets/free-fly.webp, assets/tag.webp): bots posed in the real scene.
// node tools/cards.mjs <folder> [map], then scale to 960x768 and save as webp, quality 88
import { writeFileSync } from 'node:fs';
import { stage } from './rooms.mjs';
const S = await stage({}), D = process.argv[2] + '/', map = process.argv[3] || 'sky-islands';
// c: the missile, h: where it flies, f and s: the camera before and beside it, l: what it looks at, before or behind the missile
const turn = (c, h) => { const d = [Math.sin(h), 0.12, Math.cos(h)], r = [Math.cos(h), 0, -Math.sin(h)]; return [d, r, (f, s, u) => c.map((x, i) => x + d[i] * f + r[i] * s + (i === 1 ? u : 0))]; };
const fly = (c, h, f, s, l) => { const [d, , at] = turn(c, h); return { n: 30, list: [{ p: at(0, 0, 0), d: [d[0], 0.55, d[2]] }], cam: at(f, s, 0), look: at(l, 0, -1) }; };
const chase = (c, h, f, s, l, back) => { const [d, r, at] = turn(c, h); return { n: 30, it: 1, list: [{ p: at(0, 0, 0.2), d: [d[0] - 0.25 * r[0], 0.3, d[2] - 0.25 * r[2]] }, { p: at(back, 0.5, 0.6), d: [d[0], 0.1, d[2]] }], cam: at(f, s, -0.3), look: at(l, 0, -1.3) }; };
const CARDS = { 'free-fly': fly([80, 340, -30], 1.57, 2, -6, -1), tag: chase([0, 345, 60], 0.8, 5, 6, -2.6, -6) };
try {
  const p = await S.page({ save: { set: { sharp: true } } }); await p.cdp('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1024, deviceScaleFactor: 1, mobile: false });
  await p.run(`o.race.solo('${map}', 2)`); await p.until(`o.race.T > 1`, 40);
  await p.run(`o.manual = true; window.shoot = spec => {
    const V = o.gfx.cam.position.constructor, R = o.race.net.R, gs = [...o.race.ghosts.values()], L = spec.list.map(x => ({ p: new V(...x.p), d: new V(...x.d).normalize() })); o.race.net.hold(true);
    gs.forEach((g, i) => { const l = L[i]; g.k = 0; g.frame = function (dt) { if (!l) { this.shown = false; this.m.root.visible = false; return; } this.k++; this.shown = true; this.state = 1; this.pos.copy(l.p).addScaledVector(l.d, (this.k - spec.n) * dt * 42); this.dir.copy(l.d); this.v.copy(l.d).multiplyScalar(42); this.near = 20; const M = this.m; M.root.visible = true; M.update(dt, this.pos, this.dir, new V(1, 0, 0), this.k / 60); M.root.updateMatrixWorld(); M.tail(this.tail); o.fx.exhaust(this.k < 2 ? this.tail : this.lastTail, this.tail, this.dir, this.v, M.skin.flame || 'fire', dt); this.lastTail.copy(this.tail); M.finMat.emissiveIntensity = 1; }; });
    R.it = gs[spec.it]?.slot ?? -1; R.members.forEach(m => { m.safe = -99; }); $('hud').style.display = 'none';
    for (let i = 0; i < spec.n; i++) o.step(1 / 60); o.missile.root.visible = false; o.view(spec.cam, spec.look); return $('view').toDataURL('image/png'); };`);
  for (const [name, s] of Object.entries(CARDS)) writeFileSync(D + name + '.png', Buffer.from((await p.run(`return shoot(${JSON.stringify(s)})`)).split(',')[1], 'base64'));
} catch (e) { console.log(e); } S.done(); process.exit();
