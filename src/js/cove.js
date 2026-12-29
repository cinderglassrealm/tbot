// Saltbutton Cove: a small island town you reach by ferry. Pure code, shared with the server. The same in every valley.
// Nobody digs here (it isn't yours), but there's plenty to pick, catch and talk to.
import { B, hash3, noise2 } from './world.js';

export const COVE_X = 2048, COVE_SIZE = 96, DOCK = [47, 81], LIGHT = [66, 26], RADISH = [30, 40];
export const COTTAGES = [[36, 61, [0.62, 1.0, 1.2]], [54, 57, [1.12, 0.92, 0.72]]];      // x, z, roof color
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const PATHS = [[47.5, 80, 47.5, 63], [47.5, 63, 47, 50], [47, 50, 62, 31], [47, 50, 33, 42], [47.5, 63, 53, 63], [47.5, 64, 41.5, 64]];
const nearPath = (x, z) => { let d = 99; for (const [a, b, c, e] of PATHS) { const l = (c - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l)); d = Math.min(d, Math.hypot(x - a - (c - a) * t, z - b - (e - b) * t)); } return d; };

// Height of the ground (the highest block) at a spot on the island, and what it's made of
export function coveAt(x, z) {
  const px = x + 0.5, pz = z + 0.5, r = Math.hypot((px - 48) / 1.15, pz - 43), edge = 32 + (noise2(px / 13, pz / 13, 91) - 0.5) * 11, in_ = edge - r;
  if (in_ < 0) return { top: Math.round(7 - Math.min(4, -in_ * 0.34)), sand: true, sea: true };
  const town = smooth(17, 10, Math.hypot(px - 47, (pz - 61) * 1.1)), old = smooth(9, 5, Math.hypot(px - 30.5, pz - 40.5)), hill = smooth(4, 14, in_) * (noise2(px / 15, pz / 15, 92) * 4.2 - 0.9) * (1 - town) * (1 - old), cliff = smooth(13, 5, Math.hypot(px - 66.5, pz - 26.5)) * 5.5;
  return { top: Math.round(8 + Math.max(0, hill) + cliff), sand: in_ < 4.5 + noise2(px / 6, pz / 6, 93) * 2, sea: false };
}
// Fills in one 16x16 piece. put(x, y, z, id) takes the island's own coordinates
export function buildCove(c, x0, z0, put) {
  const lx0 = x0 - COVE_X, lz0 = z0;
  for (let z = lz0; z < lz0 + 16; z++) for (let x = lx0; x < lx0 + 16; x++) {
    const q = coveAt(x, z), p = nearPath(x + 0.5, z + 0.5); for (let y = -4; y <= q.top; y++) put(x, y, z, y < q.top - 3 ? B.STONE : q.sand ? B.SAND : y === q.top ? B.GRASS : B.DIRT);
    if (q.sea) { for (let y = q.top + 1; y <= 8; y++) put(x, y, z, B.WATER); } else if (p < 0.9 + hash3(x, 2, z, 94) * 0.5 && !(q.sand && z > 66)) put(x, q.top, z, B.COBBLE);
    if (q.sea || p < 2.6) continue; const r = hash3(x, 5, z, 95);
    if (q.sand ? r < 0.018 && z < 72 : r < 0.026) { const far = Math.min(...COTTAGES.map(([a, b]) => Math.hypot(x - a - 2, z - b - 2)), Math.hypot(x - LIGHT[0], z - LIGHT[1]), Math.hypot(x - RADISH[0], z - RADISH[1])); if (far > 5 && !c.trees.some(t => Math.hypot(t.x - x - COVE_X, t.z - z) < 4)) c.trees.push({ x: x + COVE_X, y: q.top + 1, z, kind: q.sand || r < 0.012 ? 6 : 4 + (x & 1), size: 0.85 + hash3(x, 6, z, 95) * 0.35 }); }
    else if (!q.sand && r > 0.86) c.flora.push({ x: x + COVE_X + 0.2 + hash3(x, 7, z, 95) * 0.6, y: q.top + 1, z: z + 0.2 + hash3(x, 8, z, 95) * 0.6, kind: r > 0.93 ? 'flower' : r > 0.915 ? 'pebble' : 'tuft', color: Math.floor(hash3(x, 9, z, 95) * 5), size: 0.8 + hash3(x, 10, z, 95) * 0.5 });
  }
  for (const t of c.trees) { put(t.x - COVE_X, t.y, t.z, B.WOOD); put(t.x - COVE_X, t.y + 1, t.z, B.WOOD); }
  // The dock, the cottages, the lighthouse and the stone
  for (let z = 70; z <= DOCK[1] + 3; z++) for (const x of [46, 47, 48]) if (coveAt(x, z).sea || coveAt(x, z).sand) put(x, 8, z, B.PLANKS); for (let x = 44; x <= 50; x++) for (const z of [DOCK[1] + 2, DOCK[1] + 3]) put(x, 8, z, B.PLANKS);
  put(46, 9, DOCK[1] - 1, B.FERRY); put(48, 9, 72, B.TORCH); put(46, 9, 77, B.TORCH); put(50, 9, DOCK[1] + 3, B.TORCH);
  for (const [a, b] of COTTAGES) for (let x = a; x < a + 5; x++) for (let z = b; z < b + 5; z++) { put(x, 8, z, B.GRASS); for (let y = 9; y <= 11; y++) put(x, y, z, B.HOUSE_PART); }
  const base = coveAt(...LIGHT).top; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < 2.4) for (let y = base; y <= base + 9; y++) put(LIGHT[0] + x, y, LIGHT[1] + z, B.HOUSE_PART);
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.5) put(RADISH[0] + x, 8, RADISH[1] + z, B.COBBLE); put(RADISH[0], 9, RADISH[1], B.RADISH); put(RADISH[0], 10, RADISH[1], B.RADISH); put(43, 9, 62, B.BENCH); put(51, 9, 66, B.CAMPFIRE); put(50, 9, 65, B.BENCH); put(45, 9, 59, B.TORCH); put(52, 9, 56, B.TORCH); put(33, 9, 44, B.TORCH); put(61, coveAt(61, 31).top + 1, 31, B.TORCH);
}
