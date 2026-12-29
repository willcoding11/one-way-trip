// How a level begins: the missile sits in the barrel of the launcher and is shot out. Numbers only, used by the simulation and by the model.
// pitch: how far up the barrel points, in radians. speed: m/s at the muzzle
const NORMAL = { pitch: 0.46, speed: 30 };
export const LAUNCH = { 'pier-nineteen': { pitch: 0.3 }, 'thin-ice': { pitch: 0.3 } }; // only levels that need something else, by level id
export const launchOf = id => ({ ...NORMAL, ...LAUNCH[id] });
// hinge of the barrel: back from the start place and up from the ground. sit: middle of the missile, from the hinge along the barrel. wait: seconds after the shot before the motor answers
export const BARREL = { back: 2.2, up: 1.95, sit: 2.4, wait: 0.2 };
