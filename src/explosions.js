// The explosions to choose from; how each one plays is in shows.js and blast.js. size: metres across and up, and the height of the middle, for the shop's picture. The first is everybody's. icon: outer, middle and core colour for the shop.
export const EXPLOSIONS = [
  { id: 'default', name: 'Standard issue', price: 0, note: 'Turret goes up, turret comes down', icon: ['#3b3733', '#ff7a1c', '#fff2b8'] },
  { id: 'knock', name: 'Knock knock', price: 300, note: 'It does ask first', icon: ['#8e8a84', '#f4f1e8', '#ff7a1c'] },
  { id: 'fireworks', name: 'Fireworks', price: 500, note: 'Best seen from a safe distance', size: [24, 19, 7], icon: ['#2a2f5c', '#ff2e4d', '#ffe066'] },
  { id: 'xray', name: 'X-ray', price: 700, note: 'For the training manual', icon: ['#0c141a', '#7fd4e6', '#ff8a1c'] },
  { id: 'piano', name: 'Piano', price: 900, note: 'Slightly out of tune', size: [15, 12, 3], icon: ['#1b191d', '#d9a441', '#f4f1e8'] },
  { id: 'nuke', name: 'Nuke', price: 1200, note: 'Scaled down for residential use', size: [26, 20, 7], icon: ['#a3978a', '#ff8a2a', '#ffffff'] },
  { id: 'hole', name: 'Black hole', price: 1500, note: 'Leaves the place tidy', size: [14, 10.5, 2.6], icon: ['#ff8a2a', '#ffe9b0', '#000000'] },
];
