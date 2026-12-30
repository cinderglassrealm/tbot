// Coops and barns you put up yourself. Each is made of real blocks, turned to face you, and gives eight animals a home:
// they wander about in front of it, and everything they made overnight waits in the basket by the door.
// Pure code, shared with the server.
import { B } from './world.js';

export const SHED_ROOM = 8, MAX_SHEDS = 4;
export const SHEDS = {
  coop: { name: 'Coop', icon: '🐔', kinds: ['chicken', 'duck'], w: 5, d: 4, needs: { $: 500, planks: 60, cobble: 20 }, text: 'A home for eight chickens and ducks', build(set) {
    for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) { set(x, -1, z, B.PLANKS); const rim = x === 0 || x === 4 || z === 0 || z === 3; if (rim && !(x === 2 && z === 3)) for (let y = 0; y < 2; y++) set(x, y, z, y ? B.PLASTER : B.PLANKS); }
    for (let i = 0; i <= 2; i++) for (const x of [i, 4 - i]) for (let z = 0; z < 4; z++) { set(x, 2 + i, z, B.TILE); if (i) set(x, 1 + i, z, z === 0 || z === 3 ? B.PLASTER : B.TILE); } for (const z of [0, 3]) set(2, 2, z, B.PLASTER);
    set(1, 0, 1, B.HAY); set(3, 0, 1, B.HAY); set(2, 1, 0, B.GLASS); set(2, 0, 1, B.TORCH);
  } },
  barn: { name: 'Barn', icon: '🐄', kinds: ['sheep', 'goat', 'cow'], w: 7, d: 6, needs: { $: 1200, planks: 120, cobble: 60, bricks: 24 }, text: 'A home for eight sheep, goats and cows', build(set) {
    for (let x = 0; x < 7; x++) for (let z = 0; z < 6; z++) { set(x, -1, z, B.PLANKS); const rim = x === 0 || x === 6 || z === 0 || z === 5, post = (x === 0 || x === 6 || x === 2 || x === 4) && (z === 0 || z === 5); if (rim && !(x === 3 && z === 5)) for (let y = 0; y < 3; y++) set(x, y, z, post ? B.PLASTER : B.BRICK); }
    set(3, 2, 5, B.PLASTER); for (let i = 0; i <= 3; i++) for (const x of [i, 6 - i]) for (let z = 0; z < 6; z++) { set(x, 3 + i, z, B.TILE); if (i) set(x, 2 + i, z, z === 0 || z === 5 ? B.BRICK : B.TILE); } for (const z of [0, 5]) for (const [x, y] of [[2, 3], [3, 3], [4, 3], [3, 4]]) set(x, y, z, x === 3 && y === 4 ? B.GLASS : B.BRICK);
    for (const [x, z] of [[1, 1], [5, 1], [1, 3], [5, 3]]) set(x, 0, z, B.HAY); set(0, 1, 2, B.GLASS); set(6, 1, 2, B.GLASS); set(0, 1, 3, B.GLASS); set(6, 1, 3, B.GLASS); set(3, 0, 1, B.LAMP);
  } }
};
// The footprint also has a row in front, where the basket stands. r: how many quarter turns, so the door faces (0) +z, (1) +x, (2) -z, (3) -x
const turn = (k, r, x, z) => { const { w } = SHEDS[k], d = SHEDS[k].d + 1; return r === 0 ? [x, z] : r === 1 ? [z, w - 1 - x] : r === 2 ? [w - 1 - x, d - 1 - z] : [d - 1 - z, x]; };
export const shedSize = (k, r) => { const { w, d } = SHEDS[k]; return r % 2 ? [d + 1, w] : [w, d + 1]; };
// Every block of a shed standing at corner x, z with its floor's top at y
const made = {}; for (const k in SHEDS) { const m = new Map(), put = (x, y, z, b) => m.set(`${x},${y},${z}`, [x, y, z, b]); SHEDS[k].build(put); put(Math.floor(SHEDS[k].w / 2) + 1, 0, SHEDS[k].d, B.NESTBOX); made[k] = [...m.values()].sort((a, b) => a[1] - b[1]); }
export const shedBlocks = (s) => made[s.k].map(([x, y, z, b]) => { const [a, c] = turn(s.k, s.r, x, z); return [s.x + a, s.y + y, s.z + c, b]; });
export const shedTall = (k) => k === 'barn' ? 7 : 5;
export const inShed = (s, x, z) => { const [w, d] = shedSize(s.k, s.r); return x >= s.x && x < s.x + w && z >= s.z && z < s.z + d; };
// Just outside the door, where the animals like to be: [x, z]
export function yardOf(s) { const [a, c] = turn(s.k, s.r, Math.floor(SHEDS[s.k].w / 2), SHEDS[s.k].d), out = [[0, 1], [1, 0], [0, -1], [-1, 0]][s.r]; return [s.x + a + 0.5 + out[0] * 2.4, s.z + c + 0.5 + out[1] * 2.4]; }
// Where a shed goes when you stand at px, pz facing (fx, fz): a step or two ahead, with its door toward you
export function shedAhead(k, px, pz, yaw) {
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), r = Math.abs(fx) > Math.abs(fz) ? (fx > 0 ? 3 : 1) : (fz > 0 ? 2 : 0), [w, d] = shedSize(k, r), gap = 1.5, bx = Math.floor(px), bz = Math.floor(pz);
  if (r === 0) return { x: bx - Math.floor(w / 2), z: Math.floor(pz - gap) - d + 1, r }; if (r === 2) return { x: bx - Math.floor(w / 2), z: Math.floor(pz + gap), r }; if (r === 1) return { x: Math.floor(px - gap) - w + 1, z: bz - Math.floor(d / 2), r }; return { x: Math.floor(px + gap), z: bz - Math.floor(d / 2), r };
}
