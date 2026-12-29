// Places that aren't part of the valley's own land: the inside of the farmhouse, Saltbutton Cove, and the Burrow.
// Each one is a real piece of the world, far off to the east where nobody can walk, so digging, building, chests, friends
// and saving all work there exactly as they do outside. Pure code, shared with the server.
export const PLACES = {
  house:  { x: 1024, z: 0, w: 32, d: 32, name: 'Farmhouse' },
  cove:   { x: 2048, z: 0, w: 96, d: 96, name: 'Saltbutton Cove' },
  burrow: { x: 3072, z: 0, w: 48, d: 48, name: 'The Burrow' }        // floor n sits at z = (n - 1) * 64
};
export const BURROW_STEP = 64, BURROW_FLOORS = 20;
// Which place a spot is in. Anywhere in the ordinary world is 'valley'
export function placeOf(x, z) {
  if (x < 1000) return 'valley'; if (x < 2000) return 'house'; if (x < 3000) return 'cove'; return 'burrow';
}
export const floorOf = (z) => Math.max(1, Math.min(BURROW_FLOORS, Math.floor(z / BURROW_STEP) + 1));

// ---- the farmhouse. It grows toward the front; the back wall, stove, fireplace and door keep their places along it
export const HOUSE_X = 1026, HOUSE_Z = 2, HOUSE_Y = 9;                // the back left corner of the room, and the height your feet are at
export const HOUSE_SIZES = [[8, 8], [12, 10], [16, 13]];
export const houseSize = (lv) => HOUSE_SIZES[Math.max(1, Math.min(HOUSE_SIZES.length, lv || 1)) - 1];
export const inHouse = (lv, x, z) => { const [w, d] = houseSize(lv); return x >= HOUSE_X && x < HOUSE_X + w && z >= HOUSE_Z && z < HOUSE_Z + d; };
export const GROW = { 2: { gold: 600, planks: 60, name: 'A bigger house' }, 3: { gold: 1800, planks: 120, iron: 6, name: 'The grand house' } };
// [name, upper wall, stripe, lower wall]
const c = (h) => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
export const WALLS = [['Cream', '#f3e7d2', '#efe0c6', '#c79a6b'], ['Sage', '#cfdcc0', '#bccda9', '#a9805a'], ['Sky', '#cfe2ec', '#bad4e3', '#d8c3a0'], ['Rose', '#f1d3d3', '#e8c0c4', '#b98768'], ['Butter', '#f6e3a4', '#f0d784', '#a87a4e'], ['Plum', '#8f7aa6', '#826c9a', '#5d4a5e'], ['Forest', '#5f7f68', '#54735d', '#6a4d38'], ['Cabin', '#c49468', '#b98659', '#8f6242']].map(([n, ...cs]) => [n, ...cs.map(c)]);
export const FLOORS = [['Cedar', '#d3a272'], ['Oak', '#b98c5e'], ['Walnut', '#7d583f'], ['Birch', '#e4cfa8'], ['Slate', '#8b95a3'], ['Terracotta', '#c9795a'], ['Moss', '#8fa77a'], ['Snow', '#e9eaee']].map(([n, h]) => [n, c(h)]);
