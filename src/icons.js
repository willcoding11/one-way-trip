// Small pixel pictures for the emotes, and the ring that shows four of them.
const C = { k: '#17130f', w: '#ffffff', g: '#b9bab6', G: '#77746e', r: '#e0342a', y: '#ffd23c', o: '#ff8412', b: '#57b4ff', n: '#6b3d1c', t: '#c98a4a', s: '#f4f1e8', d: '#66733c', Y: '#ffe05a', O: '#d99a4e', R: '#b8492c', N: '#20305c', D: '#59602f' };
const PIX = {
  smoke: ['..........g...', '.........g....', '.........gg...', '..........gg..', '..........g...', '.........g....', '..............', 'tttsssssssoo..', 'tttsssssssoy..', 'tttsssssssoo..', '..............'],
  selfie: ['...........y..', '.........y.y.y', '..........yyy.', '.kkkkkkk.yywyy', '.kbbbbbk..yyy.', '.kbbbbbk.y.y.y', '.kbbrbbk...y..', '.kbrrrbk......', '.kbrrrbk......', '.kddddbk......', '.kkkkkkk......', '.kkkgkkk......'],
  coffee: ['...g...g......', '..g...g.......', '...g...g......', '..............', '.ssssssssss...', '.snnnnnnnnsss.', '.ssssssssss.s.', '.rrrrrrrrrr.s.', '.rrrrrrrrrrss.', '.ssssssssss...', '..ssssssss....'],
  clap: ['.y....y....y..', '..y...y...y...', '......y.......', '....s.s.......', '...ss.sss.....', '..sss.ssss....', '..sss.sssss...', '..ssssGssss...', '..ssssGssss...', '...ssssGss....', '....rrrrr.....', '....rrrrr.....'],
  guitar: ['...........rr.', '...........rrr', '..........n.r.', '.........n....', '..rr....n.....', '.rrrr..n......', '.rrrwwn.......', '..rwwkrr......', '.rrwkwrrr.....', 'rrgwwrrr......', 'rrrgrrr.......', '.rrrrr........'],
  cowboy: ['....tt..tt....', '...tttttttt...', '...tttttttt...', '...tttttttt...', '...nnnyynnn...', 't..nnnyynnn..t', 'tt.tttttttt.tt', '.tttttttttttt.', '..tttttttttt..', '....tttttt....'],
  rpg: ['..............', '.kkkkkkkkkkkk.', 'kkwkwkkkwkwkkk', 'k.kwkwk.kwkwk.', '..kkwkk.kkwkk.', '...kkk...kkk..', '..............', '.....y.o......', '...o.oyo.y....', '....oywyo.....', '...yowwwoy....', '..o.oywyo.o...'],
  newspaper: ['.wwwwwwwwwwww.', '.wkkkkkkkkkkw.', '.wkkkkkkkkkkw.', '.wwwwwwwwwwww.', '.wGGGGGwkkkkw.', '.wGddGGwwwwww.', '.wddddGwkkkww.', '.wGGGGGwwwwww.', '.wwwwwwwkkkkw.', '.wkkkkwwwwwww.', '.wwwwwwwkkkww.', '.wwwwwwwwwwww.'],
  map: ['..............', 'sss.....sss...', 'ssssss.ssssss.', 'sdsssssssrsrs.', 'sddsssssssrss.', 'sdsssrsrsrsrs.', 'sssrsssssddss.', 'srsssbbbsddss.', 'srsbbbsbbbsss.', 'sbbbssssssbbs.', '.....sss...ss.'],
  pushups: ['..........gg..', '.......ggggGG.', '....gggggggGG.', 'rggggggggk....', 'oggggggkkk....', 'yogG...k.k....', 'o.G...kk.kk...', '......s...s...', '.....ss..ss...', '..............', 'G.G.G.G.G.G.G.'],
  violin: ['.g............', '..g.......kk..', '...g.....kk...', '....g...kk....', '..ttg..kk.....', '.tttttkk......', '.ttktgk.......', '..tktttt......', '..ttttkt......', '..tttktt.g....', '...ttttt..g...', '....ttt....g..'],
};
// skins with more to them than paint
const SKINS = {
  duck: ['.....y..y.....', '......yy......', '....yyyyyy....', '...yyyyyyyy...', '...ykyyyyky...', '...yyooooyy...', '....yoooyy....', '....yYYyyy....', '....yYYyyy....', '...yyYYyyyy...', '..yyyYYyyyyy..', '..yyyYYyyyyy..', '...yyYYyyyy...', '..ooyyyyyyoo..', '.oooyyyyyyooo.', '.oo........oo.'],
  hotdog: ['......RR......', '.....RRRR.....', '....RRyyRR....', '..OORRRyyROO..', '.OOsRRRyyRsOO.', '.OOsRRyyRRsOO.', '.OOsRyyRRRsOO.', '.OOsRyyRRRsOO.', '.OOsRRyyRRsOO.', '.OOsRRRyyRsOO.', '.OOsRRRyyRsOO.', '.OOsRRyyRRsOO.', '.OOsRyyRRRsOO.', '..OORyyRRROO..', '....RRRRRR....', '.....RRRR.....'],
  baguette: ['.........N....', '...NNNNNNNN...', '..NNNNNNNNNNN.', '...NNNNNNNNN..', '....OOOOOO....', '..k.OOOOOO.k..', '..kkOkkkkOkk..', '...kkkOOkkk...', '....OOOOOO....', '....OssOOO....', '....OOssOO....', '....OssOOO....', '....OOssOO....', '..ttOssOOOtt..', '.tttOOssOOttt.', '.tt........tt.'],
  warhead: ['......rr......', '.....dddd.....', '....dddddd....', '...ykykykyk...', '...dddddddd...', '..dddyyyyddd..', '..ddykyykydd..', '..ddyykkyydd..', '..ddyykkyydd..', '..dddykkyddd..', '...dddddddd...', '...dsdssdsd...', '....dddddd....', '..yyyyyyyyyy..', '..DDDDDDDDDD..', '..DDDDDDDDDD..'],
};
export const skinPix = id => SKINS[id] && draw(SKINS[id], 16);
// voice: the own microphone, on and off, and the speaker of another player, talking, quiet and muted
const MIC = ['.....kk.....', '....kkkk....', '....kkkk....', '....kkkk....', '..k.kkkk.k..', '..k.kkkk.k..', '..k..kk..k..', '...k....k...', '....kkkk....', '.....kk.....', '.....kk.....', '...kkkkkk...'], SPK = ['............', '....kk...a..', '...kkk....a.', 'kkkkkk.a..a.', 'kkkkkk..a..a', 'kkkkkk..a..a', 'kkkkkk..a..a', 'kkkkkk.a..a.', '...kkk....a.', '....kk...a..', '............', '............'];
const cross = p => p.map((r, y) => [...r].map((q, x) => x === y ? 'r' : x === y + 1 || x === y - 1 ? '.' : q).join('')), url = (p, k) => { const c = draw(p, 12, k), o = document.createElement('canvas'); o.width = o.height = 12; o.getContext('2d').drawImage(c, 0, 0); return `url(${o.toDataURL()})`; };
export const voiceIcons = () => ({ mic: url(MIC, { k: '#000' }), nomic: url(cross(MIC), { k: '#f4f1e8', r: '#ff5a3c' }), talk: url(SPK, { k: '#7dff5a', a: '#7dff5a' }), quiet: url(SPK, { k: '#c9c4b6' }), mute: url(cross(SPK), { k: '#8a857a', r: '#ff5a3c' }) });
// a burst in the three colours of an explosion
export function blastIcon(s) { const m = { a: s.icon[0], b: s.icon[1], c: s.icon[2] }; return draw(['.....aa..a....', '..a.aaaa.aa...', '..aaabbbaaaa..', '.aabbbbbbbbaa.', '.aabbbccbbbba.', 'aabbccccccbbaa', '.abbccccccbbaa', '.aabbccccbbba.', '..abbbccbbbaa.', '..aabbbbbbaa..', '...aaabbaaa.a.', '..a..aaaa.....'], 12, m); }
function draw(p, h, k = C) { const c = document.createElement('canvas'); c.width = 14; c.height = h; const g = c.getContext('2d'); p.forEach((r, y) => [...r].forEach((q, x) => { if (k[q]) { g.fillStyle = k[q]; g.fillRect(x, y, 1, 1); } })); return c; }
export function emoteIcon(id) {
  const p = PIX[id], c = document.createElement('canvas'); c.width = 14; c.height = 12; if (!p) return c; const g = c.getContext('2d'), o = (12 - p.length) >> 1;
  p.forEach((r, y) => [...r].forEach((q, x) => { if (C[q]) { g.fillStyle = C[q]; g.fillRect(x, y + o, 1, 1); } })); return c;
}
export const SIDES = ['Up', 'Right', 'Down', 'Left'], KEYS = ['W', 'D', 'S', 'A'];
// fills el with the four slots; sel is the lit one. tag: button in the shop, div in flight
export function drawRing(el, slots, sel, { tag = 'div', keys = true, click, mark } = {}) {
  el.textContent = ''; el.classList.toggle('any', sel >= 0); el.style.setProperty('--p', Math.max(0, sel));
  slots.forEach((e, i) => { const b = document.createElement(tag); b.className = `sl s${i}${i === sel ? ' on' : ''}${e ? '' : ' none'}${mark?.(i) ? ' mark' : ''}`; if (e) b.append(emoteIcon(e.id)); else b.append(Object.assign(document.createElement('i'), { textContent: '+' })); if (keys) b.append(Object.assign(document.createElement('kbd'), { textContent: KEYS[i] })); if (click) { b.setAttribute('aria-label', `${SIDES[i]}: ${e ? e.name : 'empty'}`); b.onclick = () => click(i); } el.append(b); });
}
