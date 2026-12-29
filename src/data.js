// Level list and the light each one is seen in. camp: which campaign a level belongs to, 1 if it says nothing
import { themes3, LEVEL_THEME3 } from './themes3.js';
import { THEMES4, LEVEL_THEME4, VIEWS4 } from './themes4.js';
export const CAMPAIGNS = ['Local', 'Express'];
export const LEVELS = [
  { id: 'green-halt', name: 'Green Halt', via: 'Long straights. Learn to stop', par: 17.5 },
  { id: 'long-barrow', name: 'Long Barrow', via: 'Sideways through the arches', par: 23.4 },
  { id: 'weir-street', name: 'Weir Street', via: 'Four cliffs. Burn late', par: 28.8 },
  { id: 'switchbacks', name: 'Switchbacks', via: 'U-turns, or windows in the wall', par: 31.1 },
  { id: 'pier-nineteen', name: 'Pier Nineteen', via: 'Left, right, or down the middle', par: 24 },
  { id: 'the-chimney', name: 'The Chimney', via: 'Up by the ledges, then down', par: 21.8 },
  { id: 'rootworks', name: 'Rootworks', via: 'Cave to cave, up and down', par: 22.5 },
  { id: 'hydro', name: 'Hydro', via: 'Flat out at one round hole', par: 24.5 },
  { id: 'rush-hour', name: 'Rush Hour', via: 'Wait for the trains, then go', par: 31.5 },
  { id: 'end-of-the-line', name: 'End of the Line', via: 'All of it, at night', par: 40.5 },
  { id: 'tall-timber', name: 'Tall Timber', via: 'No road. Find your own line', par: 18 },
  { id: 'open-cast', name: 'Open Cast', via: 'One bend, tighter and tighter', par: 27 },
  { id: 'windrow', name: 'Windrow', via: 'Pick your moment between the sails', par: 20 },
  { id: 'sinkhole', name: 'Sinkhole', via: 'Fall from gap to gap', par: 18 },
  { id: 'rollers', name: 'Rollers', via: 'Over the dunes, under the gates', par: 27 },
  { id: 'thin-ice', name: 'Thin Ice', via: 'Low roof. Tiny burns', par: 19 },
  { id: 'storeys', name: 'Storeys', via: 'Down a floor, back the way you came', par: 28 },
  { id: 'slow-freight', name: 'Slow Freight', via: 'Keep up with the train ahead', par: 37 },
  { id: 'clockwork', name: 'Clockwork', via: 'Go round with the arms', par: 30 },
  { id: 'cinder', name: 'Cinder', via: 'Climb it, then dive in', par: 25 },
  { id: 'boneyard', name: 'Boneyard', via: 'In at the jaws, out at the tail', par: 28, camp: 2 },
  { id: 'quayside', name: 'Quayside', via: 'Mind the loads. Land on the ship', par: 19, camp: 2 },
  { id: 'low-water', name: 'Low Water', via: 'In at a stern, out at a bow', par: 27, camp: 2 },
  { id: 'lost-property', name: 'Lost Property', via: 'Tiny, among the lost luggage', par: 17, camp: 2 },
  { id: 'low-bridge', name: 'Low Bridge', via: 'Low over the water, under the bridges', par: 31, camp: 2 },
  { id: 'the-comb', name: 'The Comb', via: 'One open cell in every wall', par: 23, camp: 2 },
  { id: 'evensong', name: 'Evensong', via: 'Past the bells, off the tower', par: 20, camp: 2 },
  { id: 'portcullis', name: 'Portcullis', via: 'Keep pace with the gates', par: 29, camp: 2 },
  { id: 'pipeworks', name: 'Pipeworks', via: 'The valves keep turning', par: 24, camp: 2 },
  { id: 'cold-stack', name: 'Cold Stack', via: 'Up one tower, down the next', par: 35, camp: 2 },
  { id: 'hairline', name: 'Hairline', via: 'One crack, end to end', par: 26, camp: 2 },
  { id: 'undercroft', name: 'Undercroft', via: 'Go while the water is low', par: 12, camp: 2 },
  { id: 'orrery', name: 'Orrery', via: 'Once round the sun', par: 17, camp: 2 },
  { id: 'curtain-up', name: 'Curtain Up', via: 'Through the gap in the scenery', par: 10, camp: 2 },
  { id: 'collider', name: 'Collider', via: 'Round and round the tube', par: 26, camp: 2 },
  { id: 'stone-rain', name: 'Stone Rain', via: 'Up the stairs, against the stones', par: 15, camp: 2 },
  { id: 'going-up', name: 'Going Up', via: 'Never share a shaft with a lift', par: 19, camp: 2 },
  { id: 'live-wire', name: 'Live Wire', via: 'Fly to the beat of the sparks', par: 17, camp: 2 },
  { id: 'ice-run', name: 'Ice Run', via: 'All downhill. Stay fast', par: 35, camp: 2 },
  { id: 'stormhold', name: 'Stormhold', via: 'Stones, sparks, then the dive', par: 20, camp: 2 }
];
// Freestyle maps: open, no route and no finish. Everything else about one comes from its own file in tools/arenas/. Only what is listed here is offered
export const ARENAS = [
  { id: 'open-country', name: 'Open Country', via: 'Freestyle: tricks, combos, hard shots' },
  { id: 'sky-islands', name: 'Sky Islands', via: 'Freestyle high above the clouds' },
  { id: 'mine-cavern', name: 'The Old Mine', via: 'Freestyle: seven caves, carts, a long way down' }
];
export const isArena = id => ARENAS.some(a => a.id === id), levelOf = id => LEVELS.find(l => l.id === id) || ARENAS.find(a => a.id === id);
// routes that were laid anew: raise the number and the best times flown on the old route no longer count (the level stays delivered). Not listed: 1
export const ROUTE = { quayside: 2, 'lost-property': 2, 'the-comb': 2, evensong: 2, pipeworks: 2, undercroft: 2, orrery: 2, 'curtain-up': 2, collider: 2, 'stone-rain': 2, 'going-up': 2, 'live-wire': 2, stormhold: 2 };
export const campOf = l => l.camp || 1;
export const medalTimes = l => [l.par * 1.18, l.par * 1.55, l.par * 2.3]; // gold, silver, bronze
export const medalFor = (l, t) => { const m = medalTimes(l); return t <= m[0] ? 3 : t <= m[1] ? 2 : t <= m[2] ? 1 : 0; };

// Stretches with a steady picture, e.g. shafts. s: from, to in metres along the route. yaw: the way it looks, 0 is -z. pitch: how far up, in radians. follow: the share of its sideways movement and climb the picture still goes along with.
// out: metres after the stretch until the normal picture is back. light: extra light from all round
export const VIEWS = {
  'the-chimney': [{ s: [262, 450], yaw: 0, pitch: 0.55, follow: 0.25, out: 30, light: 2.2 }],
  sinkhole: [{ s: [120, 490], yaw: 0, pitch: -1.15, follow: 0.2, out: 40 }],
  storeys: [{ s: [925, 985], yaw: 0, pitch: 0.55, follow: 0.25, out: 25 }],
  ...VIEWS4
};

// Stretches seen from further up and back, to look over what turns ahead. Only the camera's place changes, not where it turns to
export const WIDE = { clockwork: [{ s: [70, 560], up: 5, back: 7, pitch: -0.16, out: 30 }] };

// sun: direction towards the sun. fog: distance at which haze reaches about 63 %
const day = { top: '#5f9fd8', mid: '#93c4e8', low: '#c3dcea', haze: '#9fb0a4', fog: 430, sun: [0.75, 0.95, 0.35], light: '#fff1d8', power: 2.7, amb: '#b9cfe0', ground: '#5c6b45', ambP: 1.25, grass: '#1f5a14', grass2: '#4a7a20', rock: '#7a7164', drip: '#c9c5bb', dirt: '#6a4424', stone: '#8d8b86', bed: '#2c2725', water: '#123a48', water2: '#2f6f78', grid: 0.22, snow: 62, green: 1 };
export const THEMES = {
  day,
  noon: { ...day, top: '#4b8fd0', mid: '#86bde6', low: '#c9dfe6', haze: '#a9b8b0', sun: [-0.7, 1.1, 0.25], fog: 480, grass: '#28611a', rock: '#746a5c' },
  fog: { ...day, top: '#8ea2a6', mid: '#a9b8b6', low: '#b9c4bd', haze: '#a3b0a8', fog: 190, sun: [0.8, 0.9, -0.3], light: '#f3ead6', power: 1.9, ambP: 1.6, grass: '#33561f', grass2: '#5e7030', rock: '#6f6a5f', water: '#2a3b36', water2: '#5b6f62', snow: 90 },
  alpine: { ...day, top: '#2f74c4', mid: '#7ab4e4', low: '#cfe3ee', haze: '#b4c4d0', fog: 620, sun: [0.85, 0.8, 0.5], rock: '#77716c', drip: '#f0f3f5', snow: 112, grass: '#2a5f1c', power: 3 },
  cave: { ...day, top: '#7fa6b4', mid: '#a5c0be', low: '#cfe0c4', haze: '#aebd96', fog: 190, sun: [0.55, 1, 0.45], ambP: 2.4, amb: '#d3dac0', ground: '#6b5a40', rock: '#5f5548', drip: '#8f8673', dirt: '#3f2a18', grass: '#3a7422', snow: 200, moss: 1 },
  gold: { ...day, top: '#5b86b4', mid: '#d9b98c', low: '#f3cf94', haze: '#cfa877', fog: 400, sun: [0.85, 0.62, 0.4], light: '#ffcf8c', power: 3, amb: '#b8b4c8', ground: '#7a5b3a', ambP: 1.15, grass: '#6b6a22', grass2: '#9a7f30', rock: '#96735a', drip: '#e3c9a4', dirt: '#7e4a22', snow: 40, green: 0.75 },
  overcast: { ...day, top: '#7d909c', mid: '#a2b1b7', low: '#bcc6c6', haze: '#96a5a6', fog: 380, sun: [-0.6, 1.2, 0.45], light: '#eef0ea', power: 1.9, ambP: 1.7, grass: '#24502a', grass2: '#46683a', rock: '#6b6c6a', water: '#16353c', water2: '#3c6a70' },
  dusk: { ...day, top: '#39406f', mid: '#b9728a', low: '#f2a06c', haze: '#b5808a', fog: 560, sun: [-0.8, 0.62, -0.1], light: '#ffa868', power: 3.4, amb: '#a5a3d4', ground: '#6d5866', ambP: 2.1, grass: '#41652f', grass2: '#80703a', rock: '#84707a', drip: '#c39a92', stone: '#8c8288', water: '#2a2c4c', water2: '#a4657a', snow: 58 },
  night: { ...day, top: '#0a1020', mid: '#26304c', low: '#7a3b3a', haze: '#2f3347', fog: 360, sun: [0.7, 0.8, -0.45], light: '#b6caf2', power: 2.3, amb: '#7386b8', ground: '#33364a', ambP: 1.5, grass: '#22402c', grass2: '#345036', rock: '#565a68', drip: '#8e97a8', stone: '#787d8c', dirt: '#4a3a34', water: '#0b1626', water2: '#2a4460', grid: 0.3, snow: 70, stars: 1 },
  // 11 to 20. calm: even ground instead of patches of rock and grass. lava: the water glows
  coast: { ...day, calm: 1, top: '#3f8fd6', mid: '#86c3ea', low: '#dcecee', haze: '#c4d8dc', fog: 620, sun: [0.7, 0.9, 0.5], grass: '#4f8a2a', grass2: '#6b9a34', rock: '#d9d4c4', drip: '#efece0', dirt: '#b9a87c', stone: '#c9c6ba', water: '#0f5a78', water2: '#3fa3b0', grid: 0.14, snow: 200 },
  ochre: { ...day, calm: 1, top: '#6fa7cf', mid: '#b9d2d8', low: '#f1ddb4', haze: '#e0c496', fog: 560, sun: [-0.55, 0.95, 0.5], light: '#ffe4b4', power: 3, amb: '#d0c8c0', ground: '#8a6238', ambP: 1.4, grass: '#c08a4a', grass2: '#cf9d5a', rock: '#a8683a', drip: '#e2b880', dirt: '#8a4e26', stone: '#b7aa98', snow: 300, green: 0, grid: 0.16 },
  dunes: { ...day, calm: 1, top: '#2f86c8', mid: '#8fcbe0', low: '#f6e6c0', haze: '#efd6a4', fog: 520, sun: [0.8, 0.7, 0.15], light: '#fff0cc', power: 3.1, amb: '#cfd4e0', ground: '#a87c48', ambP: 1.35, grass: '#dcb271', grass2: '#e6c186', rock: '#b97a4c', drip: '#e8c79a', dirt: '#b07a44', stone: '#c58a62', water: '#0d6a70', water2: '#5ec4b4', snow: 300, green: 0, grid: 0.12 },
  forest: { ...day, calm: 0.8, top: '#7fb4c8', mid: '#b4d4c4', low: '#dfe8b8', haze: '#b6cc9c', fog: 240, sun: [0.6, 1, 0.35], light: '#fff2c4', power: 3, amb: '#c8dcc0', ground: '#6a6a3c', ambP: 1.9, grass: '#3f7a24', grass2: '#5c8a2c', rock: '#7a7460', water: '#1f4a40', water2: '#6a9a70', grid: 0.12, snow: 300 },
  ice: { ...day, calm: 1, top: '#5aa0d8', mid: '#a8d4ee', low: '#e8f4f8', haze: '#bfe0ee', fog: 330, sun: [0.55, 1, 0.3], light: '#fff6e6', power: 2.6, amb: '#c4e4f8', ground: '#7fb0c8', ambP: 2.4, grass: '#dcebf2', grass2: '#e9f3f7', rock: '#8fc0da', drip: '#dff1f8', dirt: '#a8cfe2', stone: '#a8b4ba', water: '#0b3a58', water2: '#3f8fb0', snow: 300, green: 0, grid: 0.1 },
  chalk: { ...day, calm: 1, top: '#5c8fb8', mid: '#a9c6d2', low: '#eef0e2', haze: '#cdd6d2', fog: 460, sun: [0.6, 0.85, 0.6], light: '#fff0d8', power: 2.7, amb: '#c8d2dc', ground: '#8a8670', ambP: 1.6, grass: '#8f9440', grass2: '#aaa650', rock: '#d2cdbf', drip: '#f0ede2', dirt: '#a39a80', stone: '#9aa0a2', snow: 300, grid: 0.14 },
  garden: { ...day, calm: 0.6, top: '#6ba4d2', mid: '#b2d2e0', low: '#ecebd6', haze: '#c6d2c0', fog: 420, sun: [0.75, 0.8, 0.45], light: '#fff0d2', power: 2.8, amb: '#ccd8e0', ground: '#7a8060', ambP: 1.9, grass: '#3c7a2c', grass2: '#5a8c36', stone: '#c4beb0', grid: 0.14, snow: 300 },
  cenote: { ...day, calm: 0.5, top: '#4fa0c8', mid: '#a4d6d4', low: '#e6f0cc', haze: '#bcd8b8', fog: 380, sun: [0.3, 1.3, 0.25], light: '#fff4d4', power: 2.9, amb: '#e2efe0', ground: '#a8ac84', ambP: 3.6, grass: '#2f7a34', grass2: '#4c9038', rock: '#dcd2b4', drip: '#e2dcc4', dirt: '#a89470', stone: '#c0b69c', water: '#0c7a88', water2: '#56d0c4', grid: 0.12, snow: 330 },
  brass: { ...day, calm: 1, top: '#2c3a6c', mid: '#8a6a94', low: '#f0a878', haze: '#b08a84', fog: 480, sun: [0.7, 0.75, 0.5], light: '#ffc890', power: 3.1, amb: '#b0a4d0', ground: '#6c5040', ambP: 2.1, grass: '#5a4c58', grass2: '#685864', rock: '#5c4c5a', drip: '#9c8490', dirt: '#5a4038', stone: '#b08850', snow: 300, green: 0, grid: 0.18 },
  lava: { ...day, calm: 1, lava: 1, top: '#3c2a4c', mid: '#b05048', low: '#ffb060', haze: '#a05a4c', fog: 520, sun: [-0.7, 0.75, 0.4], light: '#ffb482', power: 3, amb: '#c4a8bc', ground: '#a04c30', ambP: 2.7, grass: '#54484c', grass2: '#625256', rock: '#4a3e42', drip: '#8a7470', dirt: '#5c3028', stone: '#6a5e60', water: '#ff7a1c', water2: '#6a1808', snow: 600, green: 0, grid: 0.18 }
};
for (const [k, t] of Object.entries(THEMES4)) THEMES[k] = { ...day, ...t }; // levels 31 to 40
// what a flight pays for its style: a very stylish one is worth more, an endless one is not
export const styleScrap = style => Math.round(Math.min(style, 3000) / 20 + Math.max(0, style - 3000) / 200);
export const LEVEL_THEME = { 'green-halt': 'day', 'long-barrow': 'noon', 'weir-street': 'day', 'pier-nineteen': 'fog', 'the-chimney': 'alpine', rootworks: 'cave', switchbacks: 'gold', hydro: 'overcast', 'rush-hour': 'dusk', 'end-of-the-line': 'night', windrow: 'coast', 'open-cast': 'ochre', rollers: 'dunes', 'tall-timber': 'forest', 'thin-ice': 'ice', 'slow-freight': 'chalk', storeys: 'garden', sinkhole: 'cenote', clockwork: 'brass', cinder: 'lava', ...LEVEL_THEME4 };
Object.assign(THEMES, themes3(day)); Object.assign(LEVEL_THEME, LEVEL_THEME3);
