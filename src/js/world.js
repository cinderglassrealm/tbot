// The world: block types, terrain generation, and the store of everything players have changed.
// Pure code with no browser calls, so the multiplayer server can run exactly the same file.
//
// The land is made in 16x16 columns ("chunks") from a seed, the first time anyone needs them.
// Only changes are saved: the seed plus `edits` rebuilds any world exactly.
// If generation ever changes, bump GEN_VERSION, because old edits sit on top of the old land.

import { digFloor, mayDig } from './burrow.js';
import { buildCove, COVE_X } from './cove.js';
import { PLACES, BURROW_STEP, BURROW_FLOORS, placeOf, floorOf, HOUSE_X, HOUSE_Y, HOUSE_Z, houseSize, inHouse } from './places.js';

export const GEN_VERSION = 5;       // 2: the inn, Gil's hut, Hazel's cottage and the Old Turnip joined the town. 3: the way into the Burrow. 4: the ferry post. 5: the town plans and the guest book
// Where version 2 put new buildings. Changes made there in older valleys are dropped so nothing pokes through the walls.
export const NEW_IN_2 = [[23, 27, 32, 33], [4, 30, 9, 34], [2, 3, 7, 7], [9, 5, 12, 19], [21, 17, 21, 17], [11, 14, 11, 14]];

// Later versions only touch these exact cells: [version, cell]
export const NEW_CELLS = [[3, '31,3,2'], [4, '21,9,24'], [4, '21,8,24'], [4, '21,10,24'], [5, '24,9,17'], [5, '11,9,12']];

export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, TILLED: 3, WET_TILLED: 4,
  STONE: 5, COBBLE: 6, WOOD: 7, PLANKS: 8, LEAVES: 9,
  WATER: 10, SAND: 11, GLASS: 12, ROOF: 13,
  COPPER_ORE: 14, IRON_ORE: 15, GOLD_ORE: 16,
  SHIPPING_BIN: 17, TORCH: 18, FURNACE: 19, AWNING: 20,
  DOOR: 22, HOUSE_PART: 23, SPRINKLER: 24, KEG: 25,
  BEEHIVE: 26, SCARECROW: 27, COOP: 28, FESTIVAL_BOOTH: 29,
  SNOW: 30, DEEPSTONE: 31, CHEST: 32,
  CHAIR: 33, TABLE: 34, BENCH: 35, LAMP: 36, SHELF: 37, POT: 38, FENCE: 39, CAMPFIRE: 40, RUG: 41, BED: 42, HAY: 43, GNOME: 44,
  SHRINE: 50, BOARD: 51, MAILBOX: 52, STOVE: 53, FIREPLACE: 54, SOFA: 55, PICTURE: 56, PLANT: 57, CLOCK: 58, TUB: 59,
  FERRY: 60, HATCH: 61, LADDER: 62, TROVE: 63, CRYSTAL: 64, GLOWCAP: 65, TROPHY: 66, SHELLLAMP: 67, RADISH: 68, ANCHOR: 69,
  BRICK: 70, PLASTER: 71, TILE: 72, PLANS: 73, GUESTBOOK: 74, BIGCLOCK: 75,
  SPRINKLER2: 76, SPRINKLER3: 77, TRAP: 78, NESTBOX: 79
};

export const CHUNK = 16;
export const Y_MIN = -32, Y_MAX = 47, HEIGHT = Y_MAX - Y_MIN + 1;
export const CHUNK_CELLS = CHUNK * CHUNK * HEIGHT;
export const WORLD_LIMIT = 512;      // the world runs from -512 to 511 in x and z
export const SEA_LEVEL = 8;          // water blocks sit at this height
const HOME = 36;                     // the farm and town fill x and z from 0 to 35

export const NON_SOLID = new Set([B.AIR, B.WATER, B.TORCH, B.SPRINKLER, B.SPRINKLER2, B.SPRINKLER3, B.TRAP, B.RUG, B.PICTURE]);
const table = (ids) => { const t = new Uint8Array(256); ids.forEach(i => { t[i] = 1; }); return t; };
// Drawn as whole cubes that hide what is behind them
export const IS_CUBE = table([B.BRICK, B.PLASTER, B.TILE, B.GRASS, B.DIRT, B.TILLED, B.WET_TILLED, B.STONE, B.COBBLE, B.PLANKS, B.SAND, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE, B.SNOW, B.DEEPSTONE]);
export const BLOCKS_LIGHT = table([B.BRICK, B.PLASTER, B.TILE, B.GRASS, B.DIRT, B.TILLED, B.WET_TILLED, B.STONE, B.COBBLE, B.PLANKS, B.SAND, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE, B.SNOW, B.DEEPSTONE, B.HOUSE_PART, B.DOOR]);
// Land as nature made it. It is drawn as smooth ground; things people build stay square.
export const NATURAL = table([B.GRASS, B.DIRT, B.STONE, B.SAND, B.SNOW, B.DEEPSTONE, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE]);
export const LIGHT_SOURCE = new Uint8Array(256);
LIGHT_SOURCE[B.TORCH] = 14; LIGHT_SOURCE[B.FURNACE] = 14; LIGHT_SOURCE[B.FESTIVAL_BOOTH] = 15; LIGHT_SOURCE[B.CAMPFIRE] = 14; LIGHT_SOURCE[B.LAMP] = 15; LIGHT_SOURCE[B.SHRINE] = 9; LIGHT_SOURCE[B.FIREPLACE] = 14; LIGHT_SOURCE[B.STOVE] = 9; LIGHT_SOURCE[B.HATCH] = 9; LIGHT_SOURCE[B.SHELLLAMP] = 14; LIGHT_SOURCE[B.FERRY] = 9; LIGHT_SOURCE[B.LADDER] = 10; LIGHT_SOURCE[B.TROVE] = 7; LIGHT_SOURCE[B.CRYSTAL] = 12; LIGHT_SOURCE[B.GLOWCAP] = 10;

// Blocks the daily update has to find again (watering, sprinklers, coops)
const TRACKED = [B.TILLED, B.WET_TILLED, B.SPRINKLER, B.SPRINKLER2, B.SPRINKLER3, B.COOP];
const IS_TRACKED = table(TRACKED);

// ---------------------------------------------------------------- numbers from a seed
// Whole-number hashing, so every phone and the server get the same land.
export function hash3(x, y, z, seed) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 1103515245) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const fade = (t) => t * t * (3 - 2 * t);
export function smoothstep(e0, e1, x) { return fade(Math.max(0, Math.min(1, (x - e0) / (e1 - e0)))); }
export function noise2(x, z, seed) {
  const x0 = Math.floor(x), z0 = Math.floor(z), u = fade(x - x0), v = fade(z - z0);
  const a = hash3(x0, 0, z0, seed), b = hash3(x0 + 1, 0, z0, seed), c = hash3(x0, 0, z0 + 1, seed), d = hash3(x0 + 1, 0, z0 + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function noise3(x, y, z, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), u = fade(x - x0), v = fade(y - y0), w = fade(z - z0);
  const L = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash3(x0 + i, y0 + j, z0 + k, seed);
  return L(L(L(h(0,0,0), h(1,0,0), u), L(h(0,1,0), h(1,1,0), u), v), L(L(h(0,0,1), h(1,0,1), u), L(h(0,1,1), h(1,1,1), u), v), w);
}
const fbm2 = (x, z, seed) => noise2(x, z, seed) * 0.55 + noise2(x * 2.1, z * 2.1, seed + 1) * 0.3 + noise2(x * 4.3, z * 4.3, seed + 2) * 0.15;

// ---------------------------------------------------------------- the shape of the land
function riverCenter(z, seed) {
  const out = z < 0 ? -z : (z > HOME ? z - HOME : 0);
  return 17.5 + Math.sin(z * 0.26) * 1.45 + (noise2(z / 46, 0.5, seed + 40) - 0.5) * 70 * smoothstep(4, 80, out);
}

// Ground around the farm and town: flat, with the mine hill to the north-east
function homeHeight(x, z) {
  let h = 9.0;
  const hill = smoothstep(21.5, 31.0, x) * smoothstep(12.2, 3.5, z);
  const mineCut = 1.0 - smoothstep(2.4, 1.0, Math.abs(x - 28.5)) * smoothstep(12.5, 9.5, z) * (1 - smoothstep(8.0, 4.5, z));
  h += hill * 4.4 * mineCut;
  const pond = Math.hypot((x - 6.2) * 0.95, z - 28.0);
  return h - (1.0 - smoothstep(1.0, 2.5, pond)) * 1.15;
}

// Height and kind of land for one column. `top` is the y of the highest ground block.
export function columnAt(x, z, seed) {
  const cx = x + 0.5, cz = z + 0.5;
  const dx = Math.max(0, -cx, cx - HOME), dz = Math.max(0, -cz, cz - HOME), away = smoothstep(2, 30, Math.hypot(dx, dz));
  let h = homeHeight(cx, cz), biome = 'meadow';
  if (away > 0) {
    const rolling = 9.6 + (fbm2(cx / 44, cz / 44, seed + 10) - 0.45) * 9;
    const high = smoothstep(0.52, 0.74, noise2(cx / 120, cz / 120, seed + 20));
    const ridge = 1 - Math.abs(noise2(cx / 34, cz / 34, seed + 24) * 2 - 1);
    const outer = rolling + high * (7 + ridge * 15);
    h = h * (1 - away) + outer * away;
    const wet = noise2(cx / 90, cz / 90, seed + 30);
    if (high * away > 0.45) biome = 'highland';
    else if (wet > 0.56) biome = 'forest';
    else if (wet < 0.24) biome = 'dunes';
  }
  // The brook runs right through the town and becomes a river beyond it
  const width = 2.35 + away * 2.6, off = Math.abs(cx - riverCenter(cz, seed));
  h = 9 + (h - 9) * (off < 26 ? smoothstep(width, width + 5 + away * 18, off) * away + (1 - away) : 1);
  h -= (1 - smoothstep(width * 0.26, width, off)) * (1.18 + away * 1.6);
  const water = h < 8.65;
  let top;
  if (water) top = Math.min(SEA_LEVEL - 1, Math.max(3, Math.round(h) - 1));
  else top = Math.min(32, Math.max(SEA_LEVEL, Math.round(h) - 1));
  return { top, water, biome, shore: !water && h < 9.05 && off < width + 1.5 && away > 0.05 };
}

// ---------------------------------------------------------------- the farm, town and mine
function buildHome(seed) {
  const cells = new Map(), trees = [];
  const set = (x, y, z, id) => cells.set(`${x},${y},${z}`, id);
  const isWater = (x, z) => columnAt(x, z, seed).water;

  for (let x = 15; x <= 20; x++) for (let z = 19; z <= 21; z++) set(x, 8, z, B.PLANKS);           // bridge
  for (const [x, z] of [[16, 18], [19, 18], [16, 22], [19, 22]]) { set(x, 8, z, B.WOOD); set(x, 9, z, B.WOOD); }
  set(16, 10, 18, B.TORCH); set(19, 10, 22, B.TORCH);
  for (let x = 7; x <= 8; x++) set(x, 8, 27, B.PLANKS);                                            // fishing pier

  for (let x = 10; x <= 25; x++) if (!(x >= 15 && x <= 20) && !isWater(x, 20)) set(x, 8, 20, B.COBBLE);
  for (let z = 13; z <= 25; z++) set(23, 8, z, B.COBBLE);
  for (let x = 21; x <= 26; x++) for (let z = 19; z <= 23; z++) set(x, 8, z, B.COBBLE);
  set(23, 9, 21, B.WOOD); set(23, 10, 21, B.TORCH);

  for (let x = 6; x <= 10; x++) for (let z = 14; z <= 18; z++) for (let y = 9; y <= 11; y++) set(x, y, z, B.HOUSE_PART);
  set(10, 9, 16, B.DOOR); set(10, 10, 16, B.DOOR);
  set(11, 9, 15, B.TORCH); set(11, 9, 17, B.SHIPPING_BIN); set(11, 9, 18, B.KEG);

  for (let x = 27; x <= 31; x++) for (let z = 18; z <= 22; z++) for (let y = 9; y <= 11; y++) set(x, y, z, B.HOUSE_PART);
  for (let x = 24; x <= 27; x++) set(x, 9, 26, B.HOUSE_PART);
  set(25, 10, 26, B.TORCH);

  for (let x = 22; x <= 25; x++) {
    for (let z = 11; z <= 14; z++) set(x, 8, z, B.COBBLE);
    for (let y = 9; y <= 11; y++) set(x, y, 11, B.HOUSE_PART);
  }
  set(23, 9, 11, B.FURNACE); set(24, 10, 12, B.TORCH);

  for (let x = 9; x <= 13; x++) for (let z = 22; z <= 25; z++) set(x, 8, z, x <= 10 ? B.WET_TILLED : B.TILLED);

  // The Soggy Crust (inn), Gil's hut by the pond, and Hazel's cottage
  for (const [x0, z0] of [[28, 29], [4, 30], [2, 3]]) for (let x = x0; x < x0 + 5; x++) for (let z = z0; z < z0 + 5; z++) { set(x, 8, z, B.GRASS); for (let y = 9; y <= 11; y++) set(x, y, z, B.HOUSE_PART); }
  for (let z = 26; z <= 31; z++) set(23, 8, z, B.COBBLE); for (let x = 24; x <= 27; x++) set(x, 8, 31, B.COBBLE);
  set(27, 9, 29, B.TORCH); set(9, 9, 34, B.TORCH); set(7, 9, 3, B.TORCH); set(25, 9, 29, B.CAMPFIRE); set(25, 9, 28, B.BENCH);
  // The Old Turnip, and the path up to it
  for (let x = 9; x <= 11; x++) for (let z = 6; z <= 8; z++) set(x, 8, z, B.COBBLE); for (let z = 8; z <= 19; z++) set(12, 8, z, B.COBBLE);
  set(10, 9, 7, B.SHRINE); set(10, 10, 7, B.SHRINE); set(21, 9, 17, B.BOARD); set(11, 9, 14, B.MAILBOX); set(21, 8, 24, B.COBBLE); set(21, 9, 24, B.FERRY); set(24, 9, 17, B.PLANS); set(11, 9, 12, B.GUESTBOOK);

  // The mine: a stair down into the hill, ending in a small cavern
  set(26, 10, 12, B.TORCH); set(30, 10, 12, B.TORCH);
  for (let x = 24; x <= 32; x++) for (let z = 2; z <= 6; z++) { for (let y = 3; y <= 6; y++) set(x, y, z, B.AIR); set(x, 2, z, B.STONE); }
  for (let step = 0; step < 6; step++) {
    const z = 11 - step, floorY = 8 - step;
    for (let x = 27; x <= 29; x++) { for (let y = floorY + 1; y <= floorY + 4; y++) set(x, y, z, B.AIR); set(x, floorY, z, B.COBBLE); }
    if (step === 2 || step === 4) set(27, floorY + 2, z, B.TORCH);
  }
  const ores = [
    [23, 3, 4, B.COPPER_ORE], [23, 4, 4, B.COPPER_ORE], [23, 3, 5, B.COPPER_ORE], [25, 3, 1, B.COPPER_ORE], [26, 4, 1, B.IRON_ORE],
    [27, 3, 1, B.IRON_ORE], [28, 3, 1, B.IRON_ORE], [29, 4, 1, B.GOLD_ORE], [30, 3, 1, B.GOLD_ORE], [33, 3, 3, B.GOLD_ORE],
    [33, 3, 4, B.IRON_ORE], [33, 4, 5, B.COPPER_ORE], [26, 3, 7, B.COPPER_ORE], [31, 4, 1, B.GOLD_ORE]
  ];
  for (const [x, y, z, id] of ores) set(x, y, z, id);
  set(25, 3, 5, B.TORCH); set(31, 3, 5, B.TORCH); set(28, 3, 3, B.TORCH); set(31, 3, 2, B.HATCH);
  set(20, 9, 10, B.COPPER_ORE); set(21, 9, 10, B.COPPER_ORE); set(19, 9, 11, B.IRON_ORE); set(20, 9, 11, B.STONE);

  [[4, 8], [10, 6], [14, 9], [5, 12], [13, 12], [3, 20], [14, 30], [20, 29], [30, 28], [32, 14], [19, 6], [15, 5], [27, 29], [32, 24]].forEach(([x, z], i) => {
    const c = columnAt(x, z, seed);
    if (!c.water && !NEW_IN_2.some(([x0, z0, x1, z1]) => x >= x0 - 1 && x <= x1 + 1 && z >= z0 - 1 && z <= z1 + 1)) trees.push({ x, y: c.top + 1, z, kind: i % 4, size: 0.9 + (i % 3) * 0.12 });
  });
  return { cells, trees };
}

// Is there anything at all out there? (Only for the places in places.js; everything else to the east is nothing)
function hasLand(x, z) { const name = placeOf(x, z), p = PLACES[name]; if (name === 'burrow') return x >= p.x && x < p.x + p.w && z >= 0 && z < BURROW_STEP * BURROW_FLOORS && z % BURROW_STEP < p.d; return !!p && x >= p.x && x < p.x + p.w && z >= p.z && z < p.z + p.d; }

// Inside the farmhouse: floor and walls nobody can dig, and the furniture you start with
export const HOUSE_SPINS = [['1026,9,6', 1], ['1032,9,7', 2]];
function furnish(set, lv) {
  const [w, d] = houseSize(lv), X = HOUSE_X, Z = HOUSE_Z, Y = HOUSE_Y;
  for (let x = X - 1; x <= X + w; x++) for (let z = Z - 1; z <= Z + d; z++) { set(x, Y - 1, z, B.HOUSE_PART); if (x < X || x >= X + w || z < Z || z >= Z + d) for (let y = Y; y < Y + 5; y++) set(x, y, z, B.HOUSE_PART); }
  for (const x of [X + 3, X + 4]) for (const y of [Y, Y + 1]) set(x, y, Z + d, B.DOOR);
  set(X + 3, Y, Z, B.FIREPLACE); set(X + 5, Y, Z, B.STOVE); set(X, Y, Z, B.SHELF); set(X, Y, Z + 4, B.BED); set(X + 7, Y, Z, B.PLANT);
  for (let x = X + 2; x <= X + 4; x++) for (let z = Z + 3; z <= Z + 4; z++) set(x, Y, z, B.RUG);
  set(X + 6, Y, Z + 4, B.TABLE); set(X + 6, Y + 1, Z + 4, B.TORCH); set(X + 6, Y, Z + 3, B.CHAIR); set(X + 6, Y, Z + 5, B.CHAIR); set(X + 1, Y + 1, Z, B.PICTURE);
}

// ---------------------------------------------------------------- the world itself
const chunkKey = (cx, cz) => (cx + 2048) * 4096 + (cz + 2048);
export const cellIndex = (lx, y, lz) => lx + lz * CHUNK + (y - Y_MIN) * CHUNK * CHUNK;

export class World {
  constructor(seed = 1) { this.houseLv = 1; this.day = 1; this.onChange = null; this.onRemake = null; this.reset(seed); }

  reset(seed) {
    this.seed = seed >>> 0;
    this.chunks = new Map();
    this.edits = new Map();            // chunk key -> { cx, cz, cells: Map(cell index -> block id) }
    this.tracked = new Map(TRACKED.map(id => [id, new Set()]));
    this.last = null;
    const home = buildHome(this.seed);
    this.home = new Map(); this.homeTrees = home.trees;
    for (const [k, id] of home.cells) {
      const [x, y, z] = k.split(',').map(Number), key = chunkKey(x >> 4, z >> 4);
      if (!this.home.has(key)) this.home.set(key, []);
      this.home.get(key).push([cellIndex(x & 15, y, z & 15), id]);
    }
  }

  chunk(cx, cz) {
    const l = this.last; if (l && l.cx === cx && l.cz === cz) return l;
    const key = chunkKey(cx, cz);
    let c = this.chunks.get(key);
    if (!c) { c = this.generate(cx, cz, key); this.chunks.set(key, c); }
    return (this.last = c);
  }
  peek(cx, cz) { return this.chunks.get(chunkKey(cx, cz)); }
  forget(cx, cz) { this.chunks.delete(chunkKey(cx, cz)); this.last = null; }   // safe: it can always be made again

  getBlock(x, y, z) {
    if (y > Y_MAX) return B.AIR;
    if (y < Y_MIN || !this.within(x, z)) return B.DEEPSTONE;
    return this.chunk(x >> 4, z >> 4).data[(x & 15) + (z & 15) * 16 + (y - Y_MIN) * 256];
  }

  within(x, z) { return x < 1000 ? x >= -WORLD_LIMIT && x < WORLD_LIMIT && z >= -WORLD_LIMIT && z < WORLD_LIMIT : hasLand(x, z); }
  canEdit(x, y, z) {
    if (y <= Y_MIN || y > Y_MAX || !this.within(x, z)) return false; if (x < 1000) return true;
    const p = placeOf(x, z); return p === 'house' ? inHouse(this.houseLv, x, z) && y >= HOUSE_Y && y < HOUSE_Y + 4 : p === 'burrow' ? mayDig(x, y, z) : false;
  }
  // The house got bigger: make its rooms again. What's in them stays, because that's kept as changes
  setHouse(lv) { if (lv === this.houseLv) return; this.houseLv = lv; this.remake(HOUSE_X, HOUSE_Z, HOUSE_X + 29, HOUSE_Z + 29); }
  // The Burrow is dug afresh every night, so what was changed down there goes
  setDay(day) {
    if (day === this.day) return; this.day = day; for (const [k, e] of [...this.edits]) if (e.cx * 16 >= 3000) this.edits.delete(k);
    for (const c of [...this.chunks.values()]) if (c.cx * 16 >= 3000) this.forget(c.cx, c.cz); if (this.onRemake) this.onRemake(3000 >> 4, -1, 3300 >> 4, 200);
  }
  remake(x0, z0, x1, z1) {
    for (let cx = x0 >> 4; cx <= x1 >> 4; cx++) for (let cz = z0 >> 4; cz <= z1 >> 4; cz++) this.forget(cx, cz);
    if (this.onRemake) this.onRemake(x0 >> 4, z0 >> 4, x1 >> 4, z1 >> 4);
  }

  setBlock(x, y, z, id) {
    if (!this.canEdit(x, y, z)) return false;
    const cx = x >> 4, cz = z >> 4, c = this.chunk(cx, cz), i = cellIndex(x & 15, y, z & 15), old = c.data[i];
    if (old === id) return false;
    c.data[i] = id;
    const key = chunkKey(cx, cz);
    let e = this.edits.get(key); if (!e) this.edits.set(key, e = { cx, cz, cells: new Map() });
    e.cells.set(i, id);
    if (IS_TRACKED[old]) this.tracked.get(old).delete(`${x},${y},${z}`);
    if (IS_TRACKED[id]) this.tracked.get(id).add(`${x},${y},${z}`);
    this.updateTop(c, x & 15, z & 15);
    if (this.onChange) this.onChange(x, y, z, id, old);
    return true;
  }

  all(id) { return [...this.tracked.get(id)].map(k => k.split(',').map(Number)); }

  // Highest block that stops sunlight in a column
  updateTop(c, lx, lz) {
    let y = Y_MAX; const col = lx + lz * 16;
    while (y >= Y_MIN && !BLOCKS_LIGHT[c.data[col + (y - Y_MIN) * 256]]) y--;
    c.tops[col] = y - Y_MIN + 1;       // 0 means open to the bottom
  }
  topAt(x, z) { return this.chunk(x >> 4, z >> 4).tops[(x & 15) + (z & 15) * 16] - 1 + Y_MIN; }

  treeAt(x, y, z) {
    const t = this.chunk(x >> 4, z >> 4).trees.find(q => q.x === x && q.z === z && (y === q.y || y === q.y + 1));
    return t && this.getBlock(x, t.y, z) === B.WOOD ? t : null;
  }

  // A piece of one of the places in places.js: empty, except for what's built there
  generatePlace(cx, cz, key) {
    const c = { cx, cz, data: new Uint8Array(CHUNK_CELLS), tops: new Uint8Array(256), land: new Uint8Array(256), trees: [], flora: [], light: null }, x0 = cx * 16, z0 = cz * 16;
    const set = (x, y, z, id) => { if (x >= x0 && x < x0 + 16 && z >= z0 && z < z0 + 16) c.data[cellIndex(x - x0, y, z - z0)] = id; };
    if (hasLand(x0, z0)) { const p = placeOf(x0, z0); if (p === 'house') furnish(set, this.houseLv); if (p === 'cove') buildCove(c, x0, z0, (x, y, z, id) => set(x + COVE_X, y, z, id)); if (p === 'burrow') digFloor(set, this.seed, this.day, floorOf(z0)); }
    return this.finish(c, key);
  }
  // Puts changes on top, and works out what sunlight and the daily update need to know
  finish(c, key) {
    const { data } = c, x0 = c.cx * 16, z0 = c.cz * 16, e = this.edits.get(key);
    for (let i = 0; i < 256; i++) { let y = HEIGHT - 1; while (y > 0 && !NATURAL[data[i + y * 256]]) y--; c.land[i] = NATURAL[data[i + y * 256]] ? y + 1 : 0; }      // how high the untouched ground is, so the smooth hills don't move when somebody digs
    if (e) for (const [i, id] of e.cells) data[i] = id;
    for (let i = 0; i < CHUNK_CELLS; i++) if (IS_TRACKED[data[i]]) this.tracked.get(data[i]).add(`${x0 + (i & 15)},${Y_MIN + (i >> 8)},${z0 + ((i >> 4) & 15)}`);
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) this.updateTop(c, lx, lz);
    return c;
  }

  generate(cx, cz, key) {
    if (cx * 16 >= 1000) return this.generatePlace(cx, cz, key);
    const seed = this.seed, data = new Uint8Array(CHUNK_CELLS), x0 = cx * 16, z0 = cz * 16;
    const c = { cx, cz, data, tops: new Uint8Array(256), land: new Uint8Array(256), trees: [], flora: [], light: null };
    const rng = makeRng(Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ Math.imul(seed, 83492791));
    const cols = new Array(256);

    // Cave noise is worked out every 4 blocks and blended between, which is far quicker
    const gy = HEIGHT / 4 + 1, tunA = new Float32Array(25 * gy), tunB = new Float32Array(25 * gy), hall = new Float32Array(25 * gy);
    for (let j = 0; j < gy; j++) for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) {
      const x = x0 + i * 4, y = Y_MIN + j * 4, z = z0 + k * 4, n = i + k * 5 + j * 25;
      tunA[n] = noise3(x / 22, y / 13, z / 22, seed + 50); tunB[n] = noise3(x / 22, y / 13, z / 22, seed + 60); hall[n] = noise3(x / 26, y / 11, z / 26, seed + 70);
    }
    const blend = (g, lx, ly, lz) => {
      const i = lx >> 2, k = lz >> 2, j = ly >> 2, u = (lx & 3) / 4, w = (lz & 3) / 4, v = (ly & 3) / 4, n = i + k * 5 + j * 25;
      const a = g[n] + (g[n + 1] - g[n]) * u, b = g[n + 5] + (g[n + 6] - g[n + 5]) * u, d = g[n + 25] + (g[n + 26] - g[n + 25]) * u, e = g[n + 30] + (g[n + 31] - g[n + 30]) * u;
      const p = a + (b - a) * w, q = d + (e - d) * w; return p + (q - p) * v;
    };

    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const x = x0 + lx, z = z0 + lz, col = columnAt(x, z, seed), at = lx + lz * 16;
      cols[at] = col;
      const nearHome = x > -6 && x < HOME + 6 && z > -6 && z < HOME + 6;
      const sandy = col.water || col.shore || col.biome === 'dunes', snowy = col.top >= 24, bare = col.biome === 'highland' && col.top >= 19 && !snowy;
      // Some hills have cave mouths; elsewhere caves stay under a few blocks of earth
      const mouth = !nearHome && col.top >= 12 && noise2(x / 18, z / 18, seed + 80) > 0.66;
      const caveTop = nearHome ? -3 : col.water ? col.top - 5 : mouth ? col.top : col.top - 4;
      for (let y = Y_MIN; y <= col.top; y++) {
        let id = y < -12 + (hash3(x, 7, z, seed) > 0.5 ? 1 : 0) ? B.DEEPSTONE : B.STONE;
        const depth = col.top - y;
        if (depth === 0) id = sandy ? B.SAND : snowy ? B.SNOW : bare ? B.STONE : B.GRASS;
        else if (depth <= 3 && !bare) id = sandy ? B.SAND : B.DIRT;
        if (y > Y_MIN + 1 && y <= caveTop) {
          const ly = y - Y_MIN, wide = y < 0 ? 0.062 : 0.05;
          if ((Math.abs(blend(tunA, lx, ly, lz) - 0.5) < wide && Math.abs(blend(tunB, lx, ly, lz) - 0.5) < wide) || (y < 2 && blend(hall, lx, ly, lz) > 0.76)) id = B.AIR;
        }
        data[at + (y - Y_MIN) * 256] = id;
      }
      if (col.water) for (let y = col.top + 1; y <= SEA_LEVEL; y++) data[at + (y - Y_MIN) * 256] = B.WATER;
    }

    // Ore veins: copper high up, iron lower, gold deepest
    const vein = (id, tries, lo, hi, size) => {
      for (let t = 0; t < tries; t++) {
        let x = Math.floor(rng() * 16), z = Math.floor(rng() * 16), y = lo + Math.floor(rng() * (hi - lo + 1));
        for (let n = 2 + Math.floor(rng() * size); n > 0; n--) {
          if (x >= 0 && x < 16 && z >= 0 && z < 16 && y > Y_MIN && y <= Y_MAX) { const i = cellIndex(x, y, z); if (data[i] === B.STONE || data[i] === B.DEEPSTONE) data[i] = id; }
          const r = rng(); if (r < 0.34) x += rng() < 0.5 ? 1 : -1; else if (r < 0.68) z += rng() < 0.5 ? 1 : -1; else y += rng() < 0.5 ? 1 : -1;
        }
      }
    };
    vein(B.COPPER_ORE, 9, -14, 18, 5); vein(B.IRON_ORE, 8, -26, 2, 4); vein(B.GOLD_ORE, 5, -31, -10, 4);

    // Trees and wildflowers
    const spots = [];
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const x = x0 + lx, z = z0 + lz, col = cols[lx + lz * 16], ground = data[cellIndex(lx, col.top, lz)];
      const inHome = x >= 0 && x < HOME && z >= 0 && z < HOME;
      const r1 = rng(), r2 = rng(), r3 = rng(), r4 = rng();
      if (inHome || col.water || (ground !== B.GRASS && ground !== B.SNOW)) continue;
      const density = col.biome === 'forest' ? 0.034 : col.biome === 'highland' ? 0.013 : 0.006;
      if (r1 < density && !spots.some(q => Math.abs(q.x - x) < 3 && Math.abs(q.z - z) < 3)) {
        const pine = col.biome === 'highland' || col.top >= 17 || (col.biome === 'forest' && r2 < 0.22);
        spots.push({ x, y: col.top + 1, z, kind: pine ? 4 + (r2 < 0.5 ? 0 : 1) : Math.floor(r3 * 4), size: 0.85 + r4 * 0.4 });
      }
    }
    for (const t of this.homeTrees) if (t.x >> 4 === cx && t.z >> 4 === cz) spots.push({ ...t });
    for (const t of spots) { data[cellIndex(t.x - x0, t.y, t.z - z0)] = B.WOOD; data[cellIndex(t.x - x0, t.y + 1, t.z - z0)] = B.WOOD; }
    c.trees = spots;

    const home = this.home.get(key);
    if (home) for (const [i, id] of home) data[i] = id;

    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const x = x0 + lx, z = z0 + lz, y = cols[lx + lz * 16].top, r = hash3(x, 3, z, seed);
      if (r > 0.86 && data[cellIndex(lx, y, lz)] === B.GRASS && data[cellIndex(lx, y + 1, lz)] === B.AIR) {
        c.flora.push({ x: x + 0.2 + hash3(x, 4, z, seed) * 0.6, y: y + 1, z: z + 0.2 + hash3(x, 5, z, seed) * 0.6, kind: r > 0.93 ? 'flower' : r > 0.915 ? 'pebble' : 'tuft', color: Math.floor(hash3(x, 6, z, seed) * 3), size: 0.75 + hash3(x, 8, z, seed) * 0.55 });
      }
    }

    return this.finish(c, key);
  }

  // Sunlight and lantern light (0 to 1) in one cell, from the last time its chunk was lit
  lightAt(x, y, z) {
    x = Math.floor(x); y = Math.floor(y); z = Math.floor(z);
    if (y > Y_MAX) return [1, 0];
    const c = this.peek(x >> 4, z >> 4);
    if (!c || !c.light || y < Y_MIN) return [y > this.topAt(x, z) && x < 3000 ? 1 : 0, 0];
    const v = c.light[(x & 15) + (z & 15) * 16 + (y - Y_MIN) * 256];
    return [(v >> 4) / 15, (v & 15) / 15];
  }

  saveEdits() { return [...this.edits.values()].map(e => [e.cx, e.cz, [...e.cells].flat()]); }
  loadEdits(list) {
    this.chunks.clear(); this.last = null; this.edits.clear();
    for (const s of this.tracked.values()) s.clear();
    for (const [cx, cz, flat] of list || []) {
      const cells = new Map(); for (let i = 0; i < flat.length; i += 2) cells.set(flat[i], flat[i + 1]);
      this.edits.set(chunkKey(cx, cz), { cx, cz, cells });
      if ([...cells.values()].some(id => IS_TRACKED[id])) this.chunk(cx, cz);
    }
    for (let cx = 0; cx < 3; cx++) for (let cz = 0; cz < 3; cz++) this.chunk(cx, cz);
  }
}
