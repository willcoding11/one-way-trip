// How much is drawn. High is the whole picture, Low a fixed light one. Auto begins where this device probably belongs, watches how long the pictures really take
// and goes down a step when they come too slowly. Back up only between two flights, and never again to a step that was too much: so it does not go back and forth.
// k: size of the picture, cheap: the light version of the long colour shader, shadow: size of the shadow map, fx: share of the particles, far: what lies deeper in the haze is not drawn
export const STEPS = [
  { k: 1, cheap: false, shadow: 4096, fx: 1, far: 0 },
  { k: 0.88, cheap: true, shadow: 4096, fx: 1, far: 0 },
  { k: 0.76, cheap: true, shadow: 2048, fx: 0.7, far: 2.8 },
  { k: 0.64, cheap: true, shadow: 2048, fx: 0.5, far: 2.4 },
  { k: 0.52, cheap: true, shadow: 1024, fx: 0.4, far: 2 }
];
export const LOW = 3, SLOW = 21, GOOD = 17.6, WINDOW = 1000;

// a first guess from what the browser tells
export function guess(name, nav = navigator, touch = false) {
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 3;
  if (/Mali-4|Mali-T|Adreno \(TM\) [34]\d\d|Adreno \(TM\) 50\d|PowerVR|Videocore/i.test(name)) return 2;
  return touch && ((nav.deviceMemory || 8) <= 3 || (nav.hardwareConcurrency || 8) <= 4) || (nav.deviceMemory || 8) <= 2 ? 1 : 0;
}

export class Quality {
  // set(step, i): draw like this from now on
  constructor(start, set) { this.set = set; this.auto = false; this.i = -1; this.at = start; this.best = 0; this.ms = []; this.sum = 0; this.bad = 0; this.calm = 0; this.from = null; this.held = false; }
  mode(m) { const a = m !== 'low' && m !== 'high'; if (this.auto !== a) { this.auto = a; this.fresh(); this.from = null; this.held = false; } this.go(a ? this.at : m === 'low' ? LOW : 0); }
  go(i) { if (i === this.i) return; this.i = i; if (this.auto) this.at = i; this.fresh(); this.set(STEPS[i], i); }
  fresh() { this.ms.length = this.sum = this.bad = 0; this.skip = 12; } // the first pictures after a change say nothing
  // one picture of the game took ms. True when a step was changed
  tick(ms) {
    if (!this.auto || this.held) return false; if (this.skip > 0) { this.skip--; return false; } if (ms > 250) return false; // a hiccup of the system
    this.ms.push(ms); if ((this.sum += ms) < WINDOW || this.ms.length < 8) return false;
    const a = this.ms.sort((p, q) => p - q), n = a.length, cut = Math.floor(n * 0.1), mid = a.slice(cut, n - cut).reduce((p, q) => p + q, 0) / (n - 2 * cut); this.ms = []; this.sum = 0;
    if (mid <= SLOW) { this.bad = 0; this.calm = mid <= GOOD ? this.calm + 1 : 0; if (this.calm > 2) this.from = null; return false; }
    this.calm = 0; if (++this.bad < 2) return false;
    // two steps down and no faster: the picture is not what is slow (a power saver at 30, a busy processor), so it gets it back
    if (this.from && this.i >= this.from.i + 2 && mid > this.from.ms * 0.93) { this.go(this.from.i); this.held = true; return true; }
    if (!this.from) this.from = { i: this.i, ms: mid }; if (this.i >= STEPS.length - 1) { this.bad = 0; return false; }
    this.best = this.i + 1; this.go(this.i + 1); return true;
  }
  // a new flight begins
  rest() { const up = this.auto && this.calm >= 15 && this.i > this.best; this.calm = up ? 0 : this.calm; if (up) this.go(this.i - 1); else this.fresh(); this.from = null; return up; }
}
