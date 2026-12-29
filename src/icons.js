// Small pixel pictures for the emotes, and the ring that shows four of them.
const C = { k: '#17130f', w: '#ffffff', g: '#b9bab6', G: '#77746e', r: '#e0342a', y: '#ffd23c', o: '#ff8412', b: '#57b4ff', n: '#6b3d1c', t: '#c98a4a', s: '#f4f1e8', d: '#66733c' };
const PIX = {
  smoke: ['..........g...', '.........g....', '.........gg...', '..........gg..', '..........g...', '.........g....', '..............', 'tttsssssssoo..', 'tttsssssssoy..', 'tttsssssssoo..', '..............'],
  selfie: ['...........y..', '.........y.y.y', '..........yyy.', '.kkkkkkk.yywyy', '.kbbbbbk..yyy.', '.kbbbbbk.y.y.y', '.kbbrbbk...y..', '.kbrrrbk......', '.kbrrrbk......', '.kddddbk......', '.kkkkkkk......', '.kkkgkkk......'],
  coffee: ['...g...g......', '..g...g.......', '...g...g......', '..............', '.ssssssssss...', '.snnnnnnnnsss.', '.ssssssssss.s.', '.rrrrrrrrrr.s.', '.rrrrrrrrrrss.', '.ssssssssss...', '..ssssssss....'],
  clap: ['.y....y....y..', '..y...y...y...', '......y.......', '....s.s.......', '...ss.sss.....', '..sss.ssss....', '..sss.sssss...', '..ssssGssss...', '..ssssGssss...', '...ssssGss....', '....rrrrr.....', '....rrrrr.....'],
  guitar: ['...........rr.', '...........rrr', '..........n.r.', '.........n....', '..rr....n.....', '.rrrr..n......', '.rrrwwn.......', '..rwwkrr......', '.rrwkwrrr.....', 'rrgwwrrr......', 'rrrgrrr.......', '.rrrrr........'],
  cowboy: ['....tt..tt....', '...tttttttt...', '...tttttttt...', '...tttttttt...', '...nnnyynnn...', 't..nnnyynnn..t', 'tt.tttttttt.tt', '.tttttttttttt.', '..tttttttttt..', '....tttttt....'],
  rpg: ['..............', '.kkkkkkkkkkkk.', 'kkwkwkkkwkwkkk', 'k.kwkwk.kwkwk.', '..kkwkk.kkwkk.', '...kkk...kkk..', '..............', '.....y.o......', '...o.oyo.y....', '....oywyo.....', '...yowwwoy....', '..o.oywyo.o...'],
};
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
