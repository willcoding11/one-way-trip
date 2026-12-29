// Looks of levels 31 to 40, and the paint they share. The order counts: the levels store the number of the colour
export const PAINT = {
  red: '#b3191f', crimson: '#7d1022', orange: '#e8641c', amber: '#ffb12e', gold: '#d8a13a', cream: '#eadfc4', white: '#eef0ee', grey: '#7f858a', dark: '#2b2d33', black: '#121318',
  navy: '#16244e', blue: '#1f56c8', sky: '#69b4e8', cyan: '#35d6ee', teal: '#11706c', green: '#2fae4e', forest: '#1f5a34', lime: '#a6e03a', purple: '#4b2a72', violet: '#8d5bd6',
  pink: '#ee5f9a', brown: '#5b3a22', wood: '#946236', tan: '#c49a62', sand: '#dcb884', bronze: '#8a5a2c', ice: '#cfe9f5', steel: '#4c5863', lamp: '#ffd08a', flame: '#ff8a3a', moss: '#5f7a34', stone: '#a79c86'
};
const inside = { shade: 1, green: 0, calm: 1, snow: 900, grid: 0.08, power: 1.6 };
export const THEMES4 = {
  slot: { band: 1, calm: 0.4, shade: 0.8, top: '#3f86c8', mid: '#9ccbe0', low: '#ffd9a0', haze: '#e2a47c', fog: 330, sun: [0.35, 1.2, 0.3], light: '#ffe0b0', power: 3.6, amb: '#ffe8d8', ground: '#d08a64', ambP: 2.3, grass: '#d08048', grass2: '#dd9a60', rock: '#b85c3c', drip: '#ffd3a4', dirt: '#b4603c', stone: '#c98a5e', snow: 900, green: 0, grid: 0.05 },
  cistern: { ...inside, top: '#6fa8b8', mid: '#bcd8c8', low: '#ffe8b8', haze: '#23383a', fog: 260, sun: [0.2, 1.2, 0.35], light: '#fff0cc', power: 3.2, amb: '#a8c0b8', ground: '#5c7a70', ambP: 1.05, grass: '#6a7450', grass2: '#7c8458', rock: '#7c6c58', drip: '#a08c70', dirt: '#5c4a38', stone: '#a08a6c', water: '#0c4a4c', water2: '#2f8f84' },
  orrery: { ...inside, top: '#070b22', mid: '#1c2658', low: '#54407c', haze: '#1b2146', fog: 420, stars: 1, sun: [0.5, 0.9, 0.5], light: '#a8bcf4', power: 1.8, amb: '#a8a4c8', ground: '#7a5c44', ambP: 1.35, grass: '#2c3a4c', grass2: '#38465a', rock: '#3f4358', drip: '#6a708c', dirt: '#3a3444', stone: '#8d8aa0' },
  opera: { ...inside, top: '#0c0f28', mid: '#2c2550', low: '#a0586a', haze: '#2a1720', fog: 420, stars: 1, sun: [-0.4, 0.9, -0.5], light: '#b8c4f0', power: 1.8, amb: '#f0cfae', ground: '#8a4a3c', ambP: 1.3, grass: '#3a3440', grass2: '#46404c', rock: '#4c4452', drip: '#7c6c78', dirt: '#3c2c34', stone: '#9a8478' },
  collider: { ...inside, top: '#8fb4d0', mid: '#c4d8e4', low: '#eef4f8', haze: '#3a5068', fog: 300, sun: [0.3, 1, 0.3], light: '#ffffff', amb: '#cfe0f0', ground: '#68788c', ambP: 1.7, grass: '#6c7480', grass2: '#78808c', rock: '#5c6470', drip: '#98a4b0', dirt: '#4c5058', stone: '#8c98a4' },
  temple: { calm: 0.5, shade: 0.6, top: '#5ea4c4', mid: '#bcdcc8', low: '#f6ecb8', haze: '#a9c49a', fog: 330, sun: [0.65, 0.95, 0.45], light: '#ffedc0', power: 3, amb: '#cce0bc', ground: '#6c7444', ambP: 1.8, grass: '#2f6f26', grass2: '#58902e', rock: '#7c7862', drip: '#a8a688', dirt: '#6c5434', stone: '#a39a7c', water: '#1c5a4c', water2: '#5ca080', snow: 900, grid: 0.08 },
  deco: { ...inside, top: '#1a1e4a', mid: '#7a4a7c', low: '#ff9a5c', haze: '#3a2c3c', fog: 460, sun: [-0.6, 0.6, 0.5], light: '#ffb884', power: 2.6, amb: '#e8d0b0', ground: '#806050', ambP: 1.35, grass: '#3c3848', grass2: '#484454', rock: '#4c4858', drip: '#7c7488', dirt: '#3c3440', stone: '#8c8078' },
  storm: { shade: 1, calm: 0.8, green: 0.5, top: '#10141f', mid: '#2a3342', low: '#56606a', haze: '#2c3540', fog: 330, sun: [0.4, 1, 0.5], light: '#a8c0e0', power: 1.7, amb: '#8ca0bc', ground: '#4a5058', ambP: 1.5, grass: '#2c4030', grass2: '#3a4c36', rock: '#484e54', drip: '#6c7884', dirt: '#3c3630', stone: '#767e88', snow: 900, grid: 0.12 },
  luge: { shade: 0.6, calm: 1, green: 0, top: '#0e1a44', mid: '#44528c', low: '#e88a6a', haze: '#5a648c', fog: 480, stars: 1, sun: [-0.6, 0.75, 0.4], light: '#c0ccf8', power: 2, amb: '#a8b8e8', ground: '#7084b0', ambP: 1.9, grass: '#d4e0f0', grass2: '#e2ebf6', rock: '#6c7690', drip: '#d0dcf0', dirt: '#a8b8d4', stone: '#98a4bc', snow: 900, grid: 0.05 },
  fortress: { shade: 1, calm: 0.7, green: 0.3, top: '#0c0e1a', mid: '#3a2a3c', low: '#a04434', haze: '#38282e', fog: 380, sun: [-0.5, 0.9, 0.45], light: '#c8b8e0', power: 1.9, amb: '#a898b4', ground: '#5c4444', ambP: 1.55, grass: '#30382c', grass2: '#3e4434', rock: '#4a444c', drip: '#6c6470', dirt: '#3c2e2c', stone: '#7c7680', water: '#101c2c', water2: '#3c5468', snow: 900, grid: 0.12 }
};
export const LEVEL_THEME4 = { hairline: 'slot', undercroft: 'cistern', orrery: 'orrery', 'curtain-up': 'opera', collider: 'collider', 'stone-rain': 'temple', 'going-up': 'deco', 'live-wire': 'storm', 'ice-run': 'luge', stormhold: 'fortress' };
export const VIEWS4 = {
  undercroft: [{ s: [455, 535], yaw: 0, pitch: 0.55, follow: 0.25, out: 25 }],
  'going-up': [[90, 200], [240, 405], [450, 555]].map(s => ({ s, yaw: 0, pitch: 0.55, follow: 0.25, out: 25 })),
  stormhold: [{ s: [862, 1040], yaw: 0, pitch: -1.15, follow: 0.2, out: 40 }]
};
