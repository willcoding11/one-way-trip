// Level list and the light each one is seen in.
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
  { id: 'end-of-the-line', name: 'End of the Line', via: 'All of it, at night', par: 40.5 }
];
export const medalTimes = l => [l.par * 1.18, l.par * 1.55, l.par * 2.3]; // gold, silver, bronze
export const medalFor = (l, t) => { const m = medalTimes(l); return t <= m[0] ? 3 : t <= m[1] ? 2 : t <= m[2] ? 1 : 0; };

// Stretches with a steady picture, e.g. shafts. s: from, to in metres along the route. yaw: the way it looks, 0 is -z. pitch: how far up, in radians. follow: the share of its sideways movement and climb the picture still goes along with.
// out: metres after the stretch until the normal picture is back. light: extra light from all round
export const VIEWS = {
  'the-chimney': [{ s: [262, 450], yaw: 0, pitch: 0.55, follow: 0.25, out: 30, light: 2.2 }]
};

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
  night: { ...day, top: '#0a1020', mid: '#26304c', low: '#7a3b3a', haze: '#2f3347', fog: 360, sun: [0.7, 0.8, -0.45], light: '#b6caf2', power: 2.3, amb: '#7386b8', ground: '#33364a', ambP: 1.5, grass: '#22402c', grass2: '#345036', rock: '#565a68', drip: '#8e97a8', stone: '#787d8c', dirt: '#4a3a34', water: '#0b1626', water2: '#2a4460', grid: 0.3, snow: 70, stars: 1 }
};
export const LEVEL_THEME = { 'green-halt': 'day', 'long-barrow': 'noon', 'weir-street': 'day', 'pier-nineteen': 'fog', 'the-chimney': 'alpine', rootworks: 'cave', switchbacks: 'gold', hydro: 'overcast', 'rush-hour': 'dusk', 'end-of-the-line': 'night' };
