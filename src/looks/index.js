// What only one freestyle map shows and no other: never part of the collision. id of the map: ({ group, meta, gfx, chunks }) => ({ update(clock, camera), dispose() })
// group: put own meshes in here. chunks: the pieces of the scenery, .visible = false hides one
import mine from './mine-cavern.js';
export const LOOKS = {
  'mine-cavern': mine
};
