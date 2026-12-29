import skyIslands from './sky-islands.js';
// What only one freestyle map shows and no other: never part of the collision. id of the map: ({ group, meta, gfx, chunks }) => ({ update(clock, camera), dispose() })
// group: put own meshes in here. chunks: the pieces of the scenery, .visible = false hides one
import openCountry from './open-country.js';
import mine from './mine-cavern.js';
export const LOOKS = {
  'sky-islands': skyIslands,
  'open-country': openCountry,
  'mine-cavern': mine
};
