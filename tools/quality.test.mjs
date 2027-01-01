// node tools/quality.test.mjs: made up devices against the automatic quality
import assert from 'node:assert'; import { Quality, STEPS } from '../src/quality.js';
// cost: ms for a picture at step i, on a 60 Hz screen. 3 flights of a minute
const fly = (start, cost, n = 3) => { const log = []; const q = new Quality(start, (_, i) => log.push(i)); q.mode('auto'); for (let f = 0; f < n; f++) { q.rest(); for (let t = 0; t < 60000;) { const ms = Math.ceil(cost(q.i) / 16.67) * 16.67; q.tick(ms); t += ms; } } return [q.i, log.length, log.join()]; };
const px = i => STEPS[i].k ** 2 * (STEPS[i].cheap ? 0.55 : 1);
const say = (name, r) => console.log(name.padEnd(26), 'ends at step', r[0], 'changes', r[2]); let r;
say('fast phone', r = fly(0, () => 8)); assert.equal(r[0], 0); assert.equal(r[1], 1);
say('guessed too low', r = fly(3, () => 8, 5)); assert.equal(r[0], 0);
say('weak graphics', r = fly(0, i => 5 + 30 * px(i))); assert(r[0] >= 1 && r[0] <= 2 && r[1] < 5);
say('very weak graphics', r = fly(0, i => 5 + 60 * px(i), 8)); assert(r[0] >= 2 && r[1] < 9);
say('limited to 30 by itself', r = fly(0, () => 33)); assert.equal(r[0], 0);
say('hopeless', r = fly(0, i => 8 + 200 * px(i))); assert.equal(r[0], 4);
const q = new Quality(0, () => {}); q.mode('low'); assert.equal(q.i, 3); q.mode('auto'); assert.equal(q.i, 0); q.mode('high'); assert.equal(q.i, 0); console.log('ok');
