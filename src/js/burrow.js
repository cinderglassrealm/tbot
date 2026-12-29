// The Burrow: twenty floors under the mine, dug afresh every night. Pure code, shared by the server and phones.
// A floor is 48 by 48: caves joined by tunnels, open from above so you can see in. Everybody in the valley shares the floor
// (what's dug and which creatures are bonked), but treasure chests hold something for each person, once a day.
import { B, hash3 } from './world.js';
import { PLACES, BURROW_STEP, BURROW_FLOORS } from './places.js';

export const FLOOR_Y = 9, WALL_TOP = 12, SIZE = 48;
export const THEMES = [
  { name: 'Mossy Tunnels', gem: 'mossagate', floor: B => [B.DIRT, B.GRASS], wall: B => B.DIRT, foes: ['slime', 'mole', 'slime', 'cap'], light: [.62, .80, .56] },
  { name: 'Moonlit Hollow', gem: 'moonpearl', floor: B => [B.SNOW, B.STONE], wall: B => B.STONE, foes: ['bat', 'slime', 'crab', 'bat'], light: [.60, .74, .96] },
  { name: 'The Warm Deep', gem: 'emberglass', floor: B => [B.SAND, B.STONE], wall: B => B.STONE, foes: ['crab', 'mole', 'cap', 'slime'], light: [1, .72, .50] },
  { name: 'The Oldest Root', gem: 'rootheart', floor: B => [B.DEEPSTONE, B.DIRT], wall: B => B.DEEPSTONE, foes: ['wisp', 'cap', 'crab', 'bat'], light: [.80, .64, .96] }
];
export const themeOf = (n) => THEMES[Math.min(3, Math.floor((n - 1) / 5))];
export const FOES = {
  slime: { name: 'Cave Slime', hp: 2, speed: 1.3, r: .42 }, mole: { name: 'Grumblemole', hp: 3, speed: 1.6, r: .40 }, bat: { name: 'Flitterbat', hp: 1, speed: 2.6, r: .34, high: .8 },
  cap: { name: 'Stompcap', hp: 3, speed: 1.4, r: .40 }, crab: { name: 'Pebbleback', hp: 5, speed: 0.9, r: .42 }, wisp: { name: 'Lost Lantern', hp: 4, speed: 1.8, r: .34, high: .2 }
};
export const foeHp = (kind, n) => FOES[kind].hp + Math.floor((n - 1) / 5);
export const damage = (lv) => Math.max(1, Math.min(3, lv | 0));

const kept = new Map();
// Everything about one floor on one day
export function floorPlan(seed, day, n) {
  const key = `${seed}:${day}:${n}`; const old = kept.get(key); if (old) return old;
  let k = 0; const r = () => hash3(k++, day * 31 + n, 7, seed + 4242), pick = (a, b) => a + Math.floor(r() * (b - a + 1)), S = SIZE, open = new Uint8Array(S * S), at = (x, z) => x + z * S, inside = (x, z) => x > 2 && z > 2 && x < S - 3 && z < S - 3, th = themeOf(n);
  const carve = (cx, cz, rx, rz, v = 1) => { for (let z = Math.floor(cz - rz - 1); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) { const wob = 0.86 + hash3(x >> 1, n, z >> 1, seed + day) * 0.3; if (inside(x, z) && Math.hypot((x - cx) / rx, (z - cz) / rz) < wob) open[at(x, z)] = v; } };
  // Rooms, spread out, then a tunnel from each to the one before
  const rooms = []; for (let tries = 0; tries < 200 && rooms.length < 8; tries++) { const q = { x: pick(8, S - 9), z: pick(8, S - 9), rx: 3.2 + r() * 2.6, rz: 3.2 + r() * 2.6 }; if (rooms.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 11)) rooms.push(q); }
  rooms.forEach((q, i) => { carve(q.x, q.z, q.rx, q.rz); if (!i) return; const o = rooms.slice(0, i).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0]; let x = q.x, z = q.z; for (let s = 0; s < 120 && Math.hypot(x - o.x, z - o.z) > 1; s++) { const a = Math.atan2(o.z - z, o.x - x) + (r() - 0.5) * 1.5; x += Math.cos(a); z += Math.sin(a); carve(x, z, 1.5, 1.5); } });
  // How far everything is from the way in
  const start = rooms[0], far = new Int16Array(S * S).fill(-1), queue = [at(start.x, start.z)]; far[queue[0]] = 0; for (let i = 0; i < queue.length; i++) { const c = queue[i]; for (const s of [1, -1, S, -S]) if (open[c + s] === 1 && far[c + s] < 0) { far[c + s] = far[c] + 1; queue.push(c + s); } }
  const end = rooms.slice(1).sort((a, b) => far[at(b.x, b.z)] - far[at(a.x, a.z)])[0] || start, taken = new Set(), use = (x, z) => taken.add(at(x, z)), free = (x, z) => open[at(x, z)] === 1 && far[at(x, z)] > 0 && !taken.has(at(x, z)) && Math.hypot(x - start.x, z - start.z) > 2.5 && Math.hypot(x - end.x, z - end.z) > 1.8;
  const things = [], blocked = new Uint8Array(S * S), put = (x, z, id, up = 0) => { things.push([x, z, id, up]); use(x, z); if (id !== B.TORCH) blocked[at(x, z)] = 1; };           // up = how high above the floor
  // Scenery only goes where it doesn't close anything off
  const count = () => { const seen = new Uint8Array(S * S), q = [at(start.x, start.z)]; seen[q[0]] = 1; for (let i = 0; i < q.length; i++) for (const s of [1, -1, S, -S]) { const c = q[i] + s; if (open[c] === 1 && !blocked[c] && !seen[c]) { seen[c] = 1; q.push(c); } } return q.length; };
  const scenery = (x, z, id) => { const c = at(x, z); if (id !== B.TORCH) { const n0 = count(); blocked[c] = 1; const ok = count() >= n0 - 1; blocked[c] = 0; if (!ok) return; } put(x, z, id); };
  put(start.x, start.z - 1, B.LADDER); use(start.x, start.z); if (n < BURROW_FLOORS) put(end.x, end.z, B.HATCH); put(start.x + 1, start.z - 1, B.TORCH);
  // A treasure chest: on every fifth floor out in the open, otherwise sometimes in a walled-up nook (look for the odd bit of wall)
  let trove = null; const nook = () => { for (let t = 0; t < 240; t++) { const x = pick(6, S - 7), z = pick(6, S - 7); let near = 99, solid = true; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (open[at(x + a, z + b)]) { solid = false; } if (!solid) continue; for (let i = 0; i < queue.length; i++) { const q = queue[i], d = Math.hypot(q % S - x, Math.floor(q / S) - z); if (d < near) { near = d; nook.to = q; } } if (near > 6.5) continue; carve(x, z, 1.7, 1.7, 2); const tx = nook.to % S, tz = Math.floor(nook.to / S); for (let i = 0; i <= 20; i++) { const X = Math.round(x + (tx - x) * i / 20), Z = Math.round(z + (tz - z) * i / 20); if (!open[at(X, Z)]) { things.push([X, Z, B.COBBLE, 0], [X, Z, B.COBBLE, 1]); open[at(X, Z)] = 3; } } return { x, z }; } return null; };
  if (n % 5 === 0) { const q = end; trove = { x: q.x, z: q.z + 2 }; if (open[at(trove.x, trove.z)] !== 1) trove = { x: q.x + 1, z: q.z }; } else if (r() < 0.45) trove = nook(); if (trove) put(trove.x, trove.z, B.TROVE);
  // A pool or two
  const pools = new Set(); for (const q of rooms.slice(1)) if (q !== end && r() < 0.34) { const R = 1.3 + r() * 1.1, px = q.x + pick(-1, 1), pz = q.z + pick(-1, 1); for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < R && free(px + x, pz + z)) { pools.add(at(px + x, pz + z)); use(px + x, pz + z); } }
  const spot = (need) => { for (let t = 0; t < 60; t++) { const c = queue[Math.floor(r() * queue.length)], x = c % S, z = Math.floor(c / S); if (free(x, z) && need(x, z)) return [x, z]; } return null; }, wallBy = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !open[at(x + a, z + b)]);
  for (let i = 0; i < 3 + (n % 3 === 0 ? 1 : 0); i++) { const q = spot((x, z) => wallBy(x, z).length === 1); if (q) scenery(q[0], q[1], B.CRYSTAL); }
  for (let i = 0; i < 6; i++) { const q = spot((x, z) => wallBy(x, z).length >= 1); if (q) scenery(q[0], q[1], i % 2 ? B.TORCH : B.GLOWCAP); }
  const ore = () => { const v = r() + n * 0.02; return v > 0.95 ? B.GOLD_ORE : v > 0.62 ? B.IRON_ORE : B.COPPER_ORE; };
  for (let i = 0; i < 9; i++) { const q = spot((x, z) => wallBy(x, z).length === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => free(x + a, z + b))); if (q) scenery(q[0], q[1], r() < 0.5 ? ore() : B.STONE); }
  for (let i = 0; i < 12; i++) { const q = spot((x, z) => wallBy(x, z).length > 0); if (!q) continue; const [a, b] = wallBy(...q)[0]; things.push([q[0] + a, q[1] + b, ore(), r() < 0.6 ? 0 : 1]); }
  const foes = [], many = Math.min(8, 4 + Math.floor(n / 4)); for (let i = 0; i < many; i++) { const q = spot((x, z) => Math.hypot(x - start.x, z - start.z) > 7 && wallBy(x, z).length === 0); if (!q) continue; const kind = th.foes[Math.floor(r() * th.foes.length)]; foes.push({ id: `${n}:${foes.length}`, kind, x: q[0], z: q[1], hp: foeHp(kind, n) }); }
  const plan = { n, open, things, pools, start, end, trove, foes, theme: th }; kept.set(key, plan); if (kept.size > 12) kept.delete(kept.keys().next().value); return plan;
}
// Where a floor's own coordinates are in the world
export const toWorld = (n, x, z) => [PLACES.burrow.x + x, PLACES.burrow.z + (n - 1) * BURROW_STEP + z];
export const floorStart = (seed, day, n) => { const { start } = floorPlan(seed, day, n); return toWorld(n, start.x, start.z); };

export function digFloor(set, seed, day, n) {
  const p = floorPlan(seed, day, n), [X, Z] = toWorld(n, 0, 0), [fa, fb] = p.theme.floor(B), wall = p.theme.wall(B);
  for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) {
    const c = x + z * SIZE, o = p.open[c]; for (let y = FLOOR_Y - 4; y < FLOOR_Y - 1; y++) set(X + x, y, Z + z, B.DEEPSTONE);
    if (p.pools.has(c)) { set(X + x, FLOOR_Y - 2, Z + z, B.SAND); set(X + x, FLOOR_Y - 1, Z + z, B.WATER); continue; }
    set(X + x, FLOOR_Y - 1, Z + z, hash3(x >> 2, n, z >> 2, seed + day) > 0.55 ? fb : fa); if (o !== 1 && o !== 2) for (let y = FLOOR_Y; y < WALL_TOP; y++) set(X + x, y, Z + z, o === 3 && y < FLOOR_Y + 2 ? B.COBBLE : wall);
  }
  for (const [x, z, id, up] of p.things) set(X + x, FLOOR_Y + up, Z + z, id);
}
// What may be dug or built down here: walls, rocks and crystals, but not the floor or the outer edge
export const mayDig = (x, y, z) => { const a = x - PLACES.burrow.x, b = z % BURROW_STEP; return y >= FLOOR_Y && y < WALL_TOP && a > 1 && a < SIZE - 2 && b > 1 && b < SIZE - 2; };
