// Turns one chunk of blocks into triangles, and works out how sunlight and lantern light reach each cell.
// Every corner is packed into 20 bytes, so a phone can hold a wide view:
//   x, y, z, side | texture tile, corner + flags, sunlight, lantern light | red, green, blue, corner shade
//   nudge x, y, z, painted | which way it faces x, y, z, dirt
//
// Natural land is drawn smooth. Corners of gentle hills all move to one rolling surface; cliffs, caves and holes
// just get their edges rounded. Built blocks get softer edges too, and blocks stacked like stairs become a slope (a roof).
// `painted` is 127 for land, 100 for built things (then red = which edges are open, green = which edges meet land,
// blue = what land, dirt = what it's made of), 0 for a plain texture. `painted` land use red, green, blue as amounts of grass, sand and snow.
// Only the picture changes: the blocks underneath, and everything you can stand on, stay where they are.
import { B, CHUNK, Y_MIN, HEIGHT, IS_CUBE, NATURAL, BLOCKS_LIGHT, LIGHT_SOURCE, SEA_LEVEL, hash3 } from './world.js';

const M = 8, W = CHUNK + M * 2, AREA = W * W;      // light travels 7 cells, so look 8 past each edge
const cells = new Uint8Array(AREA * HEIGHT), sun = new Uint8Array(AREA * HEIGHT), lamp = new Uint8Array(AREA * HEIGHT);
const tops = new Uint8Array(AREA), queue = new Int32Array(AREA * HEIGHT * 2);
const at = (x, y, z) => x + z * W + y * AREA;      // padded coordinates; y counts up from the bottom

const MAX_QUADS = 16383, QUAD = 80;
const solidOut = new Uint8Array(MAX_QUADS * QUAD), clearOut = new Uint8Array(MAX_QUADS * QUAD), solidS = new Int8Array(solidOut.buffer), clearS = new Int8Array(clearOut.buffer);

// For each side: direction, then its four corners in drawing order (same order as the texture corners)
const SIDES = [
  { d: [0, 1, 0],  c: [[0,1,1],[1,1,1],[1,1,0],[0,1,0]] },
  { d: [0, -1, 0], c: [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] },
  { d: [1, 0, 0],  c: [[1,0,1],[1,0,0],[1,1,0],[1,1,1]] },
  { d: [-1, 0, 0], c: [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] },
  { d: [0, 0, 1],  c: [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] },
  { d: [0, 0, -1], c: [[1,0,0],[0,0,0],[0,1,0],[1,1,0]] }
];
for (const s of SIDES) {
  s.step = s.d[0] + s.d[2] * W + s.d[1] * AREA;
  // Steps along the face, then the three neighbours that touch each corner, for soft corner shading
  s.right = (s.c[1][0] - s.c[0][0]) + (s.c[1][2] - s.c[0][2]) * W + (s.c[1][1] - s.c[0][1]) * AREA; s.up = (s.c[3][0] - s.c[0][0]) + (s.c[3][2] - s.c[0][2]) * W + (s.c[3][1] - s.c[0][1]) * AREA;
  s.near = s.c.map(([x, y, z]) => {
    const off = [x * 2 - 1, y * 2 - 1, z * 2 - 1], axes = [0, 1, 2].filter(a => s.d[a] === 0), unit = [1, AREA, W];
    const a = off[axes[0]] * unit[axes[0]], b = off[axes[1]] * unit[axes[1]];
    return [a, b, a + b];
  });
}
const CORNER_UV = [2, 3, 1, 0];                    // bit 0 = right, bit 1 = bottom

function gather(world, cx, cz) {
  for (let gz = -1; gz <= 1; gz++) for (let gx = -1; gx <= 1; gx++) {
    const c = world.chunk(cx + gx, cz + gz), lx0 = gx < 0 ? 16 - M : 0, lx1 = gx > 0 ? M : 16, lz0 = gz < 0 ? 16 - M : 0, lz1 = gz > 0 ? M : 16;
    const px = gx * 16 + M, pz = gz * 16 + M;
    for (let z = lz0; z < lz1; z++) {
      for (let x = lx0; x < lx1; x++) { tops[px + x + (pz + z) * W] = c.tops[x + z * 16]; base[px + x + (pz + z) * W] = c.land[x + z * 16]; }
      for (let y = 0; y < HEIGHT; y++) { const s = z * 16 + y * 256; cells.set(c.data.subarray(s + lx0, s + lx1), at(px + lx0, y, pz + z)); }
    }
  }
}

// ---- the smooth surface
const base = new Uint8Array(AREA), land = new Uint8Array(AREA), touched = new Uint8Array(AREA);
const SW = CHUNK + 3, rolling = new Float32Array(SW * SW);          // one corner extra all round, for working out slopes
const KERNEL = []; for (let z = -3; z < 3; z++) for (let x = -3; x < 3; x++) KERNEL.push([x + z * W, Math.exp(-((x + .5) ** 2 + (z + .5) ** 2) / 4.4)]);
const EMPTY = (id) => id === B.AIR || id === B.WATER || id === B.WOOD;   // tree trunks stand on the slope rather than flatten it

function smoothLand(chunk) {
  for (let i = 0; i < AREA; i++) {
    let y = Math.min(HEIGHT - 1, Math.max(tops[i], base[i]) + 1); while (y > 0 && !NATURAL[cells[i + y * AREA]]) y--;
    land[i] = y + 1; touched[i] = (land[i] !== base[i] || !EMPTY(cells[i + (y + 1) * AREA])) ? 1 : 0;
  }
  // For each corner: is it part of the rolling ground, between which heights, and where does the ground run
  const s = chunk.soft || (chunk.soft = { on: new Uint8Array(289), lo: new Uint8Array(289), hi: new Uint8Array(289), h: new Float32Array(289), n: new Float32Array(289 * 3), top: new Uint8Array(256) });
  for (let z = -1; z <= 17; z++) for (let x = -1; x <= 17; x++) {
    const c = x + M + (z + M) * W, mid = (base[c] + base[c - 1] + base[c - W] + base[c - W - 1]) / 4; let sum = 0, all = 0;
    for (const [o, w] of KERNEL) { sum += Math.max(mid - 2.5, Math.min(mid + 2.5, base[c + o])) * w; all += w; }
    rolling[x + 1 + (z + 1) * SW] = sum / all;
  }
  for (let z = 0; z <= 16; z++) for (let x = 0; x <= 16; x++) {
    const c = x + M + (z + M) * W, i = x + z * 17, r = x + 1 + (z + 1) * SW, a = land[c], b = land[c - 1], d = land[c - W], e = land[c - W - 1];
    s.lo[i] = Math.min(a, b, d, e); s.hi[i] = Math.max(a, b, d, e); s.h[i] = s.lo[i] > SEA_LEVEL - Y_MIN ? Math.max(rolling[r], SEA_LEVEL - Y_MIN + 0.88) : rolling[r];      // dry land stays above the water line
    s.on[i] = !(touched[c] || touched[c - 1] || touched[c - W] || touched[c - W - 1]) && s.hi[i] - s.lo[i] <= 2 ? 1 : 0;
    const nx = (rolling[r - 1] - rolling[r + 1]) / 2, nz = (rolling[r - SW] - rolling[r + SW]) / 2, l = Math.hypot(nx, 1, nz);
    s.n[i * 3] = nx / l; s.n[i * 3 + 1] = 1 / l; s.n[i * 3 + 2] = nz / l;
  }
  for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const c = x + M + (z + M) * W; s.top[x + z * 16] = EMPTY(cells[c + land[c] * AREA]) || cells[c + land[c] * AREA] === B.RUG ? land[c] : 0; }      // 0 = something built is on top, so stand on that
  return s;
}
const lift = (s, i, y) => s.on[i] && y >= s.lo[i] && y <= s.hi[i] ? Math.max(-0.95, Math.min(0.95, s.h[i] - y)) : 0;

// Where the ground is drawn at a spot, for standing things on it. Gives y back when there's no natural ground there.
export function groundAt(world, x, y, z) {
  const bx = Math.floor(x), bz = Math.floor(z), c = world.chunk(bx >> 4, bz >> 4), s = c.soft; if (!s) return y;
  const lx = bx & 15, lz = bz & 15, t = s.top[lx + lz * 16], i = lx + lz * 17, u = x - bx, v = z - bz; if (Math.abs(t + Y_MIN - y) > 1.25) return y;
  return t + Y_MIN + (lift(s, i, t) * (1 - u) + lift(s, i + 1, t) * u) * (1 - v) + (lift(s, i + 17, t) * (1 - u) + lift(s, i + 18, t) * u) * v;
}
// If this point is under rolling ground, gives the height of the block that belongs to it
export function underGround(world, x, y, z) {
  const g = groundAt(world, x, y, z); if (g === y || y > g) return null;
  const bx = Math.floor(x), bz = Math.floor(z), t = world.chunk(bx >> 4, bz >> 4).soft.top[(bx & 15) + (bz & 15) * 16] + Y_MIN; return Math.abs(g - t) > 0.02 ? t : null;
}
// How far one corner of a block is moved up or down in the picture
export function cornerLift(world, x, y, z) {
  const cx = x >> 4, cz = z >> 4, s = world.chunk(cx, cz).soft; return s ? lift(s, (x & 15) + (z & 15) * 17, y - Y_MIN) : 0;
}

// Rounds one corner between the 8 cells around it: it moves to the middle of where solid meets air
const around = new Uint8Array(8), nudge = new Float32Array(6);
function round8(i) {                                  // i = the cell on the high side of the corner in x, y and z
  let n = 0; nudge.fill(0);
  for (let k = 0; k < 8; k++) {
    const id = cells[i - (k & 1 ? 0 : 1) - (k & 2 ? 0 : AREA) - (k & 4 ? 0 : W)];
    if (NATURAL[id]) { around[k] = 1; n++; } else if (EMPTY(id)) around[k] = 0; else return false;
  }
  if (n === 0 || n === 8) return true;
  let m = 0;
  for (let k = 0; k < 8; k++) {
    const x = k & 1 ? .5 : -.5, y = k & 2 ? .5 : -.5, z = k & 4 ? .5 : -.5;
    if (!(k & 1) && around[k] !== around[k | 1]) { nudge[1] += y; nudge[2] += z; m++; }
    if (!(k & 2) && around[k] !== around[k | 2]) { nudge[0] += x; nudge[2] += z; m++; }
    if (!(k & 4) && around[k] !== around[k | 4]) { nudge[0] += x; nudge[1] += y; m++; }
    if (!around[k]) { nudge[3] += x; nudge[4] += y; nudge[5] += z; }
  }
  for (let k = 0; k < 3; k++) nudge[k] /= m;
  return true;
}
// The same for planks and paving, but gently, unless they climb like stairs: then the steps become one slope
const BUILT = new Uint8Array(256); BUILT[B.PLANKS] = 1; BUILT[B.COBBLE] = 2; BUILT[B.TILLED] = 3; BUILT[B.WET_TILLED] = 4; BUILT[B.GLASS] = 5; BUILT[B.BRICK] = 6; BUILT[B.PLASTER] = 7; BUILT[B.TILE] = 8; const ROUNDS = new Uint8Array(256); for (const b of [B.PLANKS, B.COBBLE, B.BRICK, B.PLASTER, B.TILE]) ROUNDS[b] = 1;
const isBuilt = (i) => ROUNDS[cells[i]] === 1;
function roundBuilt(i) {
  let n = 0; nudge.fill(0);
  for (let k = 0; k < 8; k++) {
    const c = i - (k & 1 ? 0 : 1) - (k & 2 ? 0 : AREA) - (k & 4 ? 0 : W);
    if (isBuilt(c)) { around[k] = 1; n++; } else if (cells[c] === B.AIR || cells[c] === B.WATER) around[k] = 0; else return false;
  }
  if (n === 0 || n === 8) return false;
  let m = 0, stair = false;
  for (let k = 0; k < 8; k++) {
    const x = k & 1 ? .5 : -.5, y = k & 2 ? .5 : -.5, z = k & 4 ? .5 : -.5;
    if (!(k & 1) && around[k] !== around[k | 1]) { nudge[1] += y; nudge[2] += z; m++; }
    if (!(k & 2) && around[k] !== around[k | 2]) { nudge[0] += x; nudge[2] += z; m++; }
    if (!(k & 4) && around[k] !== around[k | 4]) { nudge[0] += x; nudge[1] += y; m++; }
    if (!around[k]) { nudge[3] += x; nudge[4] += y; nudge[5] += z; }
  }
  for (let a = 0; a < 2 && !stair; a++) for (let far = 0; far < 2; far++) for (let q = 0; q < 2; q++) {
    // `inn` = the step's side, `out` = the open side; low and high = the layers just under and over the corner
    const step = a ? W : 1, side = a ? 1 : W, corner = i - (q ? side : 0), inn = far ? corner : corner - step, out = far ? corner - step : corner, away = far ? step : -step;
    const lowIn = isBuilt(inn - AREA), lowOut = isBuilt(out - AREA), highIn = isBuilt(inn), highOut = isBuilt(out);
    if (highOut || !lowIn) continue;
    if (!lowOut && !highIn && ((isBuilt(inn + away) && !isBuilt(inn + away + AREA)) || (i >= AREA * 2 && isBuilt(out - AREA * 2)))) stair = true;
    if (lowOut && highIn && !isBuilt(out - away - AREA) && !isBuilt(inn + AREA)) stair = true;
  }
  const by = (stair ? 1 : 0.42) / m; for (let k = 0; k < 3; k++) nudge[k] *= by;
  return true;
}
const PAINT = new Uint8Array(256); PAINT[B.GRASS] = 1; PAINT[B.SAND] = 2; PAINT[B.SNOW] = 3; PAINT[B.DIRT] = 4; PAINT[B.STONE] = 5; PAINT[B.DEEPSTONE] = 6;

function spread(light, tail, ceiling) {
  const steps = [1, -1, W, -W, AREA, -AREA];
  for (let head = 0; head < tail; head++) {
    const i = queue[head], v = light[i] - 2; if (v <= 0) continue;
    const x = i % W, y = (i / AREA) | 0, z = ((i / W) | 0) % W;
    for (let s = 0; s < 6; s++) {
      if ((s === 0 && x === W - 1) || (s === 1 && x === 0) || (s === 2 && z === W - 1) || (s === 3 && z === 0) || (s === 4 && y >= ceiling) || (s === 5 && y === 0)) continue;
      const n = i + steps[s];
      if (light[n] < v && !BLOCKS_LIGHT[cells[n]] && tail < queue.length) { light[n] = v; queue[tail++] = n; }
    }
  }
}

function lightRegion(open) {
  let ceiling = 0; for (let i = 0; i < AREA; i++) if (tops[i] > ceiling) ceiling = tops[i];
  ceiling = Math.min(HEIGHT - 1, ceiling + 1);
  sun.fill(0); lamp.fill(0);
  let tail = 0;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const col = x + z * W, t = tops[col];
    if (open) for (let y = t; y < HEIGHT; y++) sun[col + y * AREA] = 15;       // no daylight in the Burrow, though you can see in from above
    // Only cells beside something taller can pass light sideways into the dark
    let tall = t; if (x > 0) tall = Math.max(tall, tops[col - 1]); if (x < W - 1) tall = Math.max(tall, tops[col + 1]);
    if (z > 0) tall = Math.max(tall, tops[col - W]); if (z < W - 1) tall = Math.max(tall, tops[col + W]);
    for (let y = t; y < Math.min(HEIGHT, tall + 1); y++) queue[tail++] = col + y * AREA;
  }
  spread(sun, tail, ceiling);
  tail = 0;
  for (let i = 0; i < cells.length; i++) if (LIGHT_SOURCE[cells[i]]) { lamp[i] = LIGHT_SOURCE[cells[i]]; queue[tail++] = i; }
  if (tail) spread(lamp, tail, HEIGHT - 1);
}

// tiles: block id -> [top, side, bottom] texture tiles
export function buildChunkMesh(world, cx, cz, tiles) {
  const chunk = world.chunk(cx, cz);
  gather(world, cx, cz); lightRegion(cx * 16 < 3000); const soft = smoothLand(chunk), mix = [0, 0, 0, 0];

  const light = chunk.light || (chunk.light = new Uint8Array(CHUNK * CHUNK * HEIGHT));
  for (let y = 0; y < HEIGHT; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) { const i = at(x + M, y, z + M); light[x + z * 16 + y * 256] = (sun[i] << 4) | lamp[i]; }

  let ns = 0, nc = 0, lo = HEIGHT, hi = 0;
  const lamps = [0, 0, 0, 0], suns = [0, 0, 0, 0], shade = [0, 0, 0, 0];
  for (let y = 0; y < HEIGHT; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
    const i = at(x + M, y, z + M), id = cells[i];
    if (id === B.AIR) continue;
    const cube = IS_CUBE[id], water = id === B.WATER, glass = id === B.GLASS;
    if (!cube && !water && !glass) continue;
    for (let s = 0; s < 6; s++) {
      const side = SIDES[s]; if ((y === 0 && s === 1) || (y === HEIGHT - 1 && s === 0)) continue;
      const n = i + side.step, other = cells[n];
      if (IS_CUBE[other] || (water && (other === B.WATER || s === 1)) || (glass && other === B.GLASS)) continue;
      if (cube ? ns >= MAX_QUADS : nc >= MAX_QUADS) continue;

      for (let v = 0; v < 4; v++) {
        const [a, b, d] = side.near[v], sa = BLOCKS_LIGHT[cells[n + a]], sb = BLOCKS_LIGHT[cells[n + b]], sd = BLOCKS_LIGHT[cells[n + d]];
        let sumS = sun[n], sumL = lamp[n], k = 1;
        if (!sa) { sumS += sun[n + a]; sumL += lamp[n + a]; k++; }
        if (!sb) { sumS += sun[n + b]; sumL += lamp[n + b]; k++; }
        if (!sd && !(sa && sb)) { sumS += sun[n + d]; sumL += lamp[n + d]; k++; }
        suns[v] = sumS / k; lamps[v] = sumL / k; shade[v] = cube ? (sa && sb ? 0 : 3 - sa - sb - sd) : 3;
      }

      const wild = NATURAL[id], paint = PAINT[id];
      const wx = cx * 16 + x, wy = y + Y_MIN, wz = cz * 16 + z, vary = wild ? 1 : 0.95 + hash3(wx, wy, wz, 9) * 0.07;
      const t = tiles[id], tile = s === 0 ? t[0] : s === 1 ? t[2] : t[1], flags = water ? 4 | ((cells[i + AREA] !== B.WATER) ? 8 : 0) : 0;
      const out = cube ? solidOut : clearOut; let o = (cube ? ns++ : nc++) * QUAD;
      // Split the square along its brighter diagonal so shading stays smooth
      // Which edges of this face are open, and which run into land lying level with it
      const made = BUILT[id]; let open = 0, meets = 0, kind = 0;
      if (made) [i - side.right, i + side.right, i + side.up, i - side.up].forEach((c, e) => {
        const o2 = cells[c]; if (made === 5 ? o2 !== B.GLASS : !IS_CUBE[o2]) open |= 1 << e;
        if (s === 0 && NATURAL[o2] && !IS_CUBE[cells[c + AREA]]) { meets |= 1 << e; kind = o2 === B.SAND ? 1 : o2 === B.SNOW ? 2 : o2 === B.GRASS ? 0 : 3; }
      });
      const turn = shade[0] + shade[2] < shade[1] + shade[3] ? 1 : 0;
      for (let q = 0; q < 4; q++) {
        const v = (q + turn) & 3, p = side.c[v];
        out[o++] = x + p[0]; out[o++] = y + p[1]; out[o++] = z + p[2]; out[o++] = s;
        out[o++] = tile; out[o++] = CORNER_UV[v] | flags; out[o++] = suns[v] * 17; out[o++] = lamps[v] * 17;
        if (made) {
          let dx = 0, dy = 0, dz = 0, nx = side.d[0], ny = side.d[1], nz = side.d[2]; const Y = y + p[1];
          if (ROUNDS[id] && Y > 1 && Y < HEIGHT - 1 && roundBuilt(at(x + p[0] + M, Y, z + p[2] + M))) { dx = nudge[0]; dy = nudge[1]; dz = nudge[2]; nx = nx * 1.7 + nudge[3]; ny = ny * 1.7 + nudge[4]; nz = nz * 1.7 + nudge[5]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
          const S = cube ? solidS : clearS; out[o++] = open * 17; out[o++] = meets * 17; out[o++] = kind * 85; out[o++] = 150 + shade[v] * 35;
          S[o++] = Math.round(dx * 127); S[o++] = Math.round(dy * 127); S[o++] = Math.round(dz * 127); S[o++] = 100; S[o++] = Math.round(nx * 127); S[o++] = Math.round(ny * 127); S[o++] = Math.round(nz * 127); S[o++] = made * 14; continue;
        }
        if (!wild) { out[o++] = 246 * vary; out[o++] = 246 * vary; out[o++] = 243 * vary; out[o++] = 132 + shade[v] * 41; for (let k = 0; k < 8; k++) out[o++] = 0; continue; }

        const X = x + p[0], Y = y + p[1], Z = z + p[2], j = X + Z * 17, hill = soft.on[j] && Y >= soft.lo[j] && Y <= soft.hi[j];
        let dark = hill ? 255 : 152 + shade[v] * 34, dx = 0, dy = 0, dz = 0, nx = side.d[0], ny = side.d[1], nz = side.d[2];
        if (hill) { dy = lift(soft, j, Y); nx = soft.n[j * 3]; ny = soft.n[j * 3 + 1]; nz = soft.n[j * 3 + 2]; }
        else if (Y > 0 && Y < HEIGHT && round8(at(X + M, Y, Z + M))) { dx = nudge[0]; dy = nudge[1]; dz = nudge[2]; nx = nx * .8 + nudge[3]; ny = ny * .8 + nudge[4]; nz = nz * .8 + nudge[5]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; }
        // Colours blend from one kind of ground into the next
        mix[0] = mix[1] = mix[2] = mix[3] = 0;
        if (hill) {
          for (let q2 = 0; q2 < 4; q2++) { const c = X + M - (q2 & 1) + (Z + M - (q2 >> 1)) * W, m = PAINT[cells[c + (land[c] - 1) * AREA]]; if (m && m < 5) mix[m - 1] += 63.75; else if (m === 6) dark -= 14; }
        } else if (paint === 1 && s !== 0) mix[s !== 1 && p[1] ? 0 : 3] = 255;
        else if (paint === 3 && s !== 0) mix[s !== 1 && p[1] ? 2 : 3] = 255;
        else if (paint && paint < 5) mix[paint - 1] = 255; else if (paint === 6) dark *= 0.72;
        if (paint) { out[o++] = mix[0]; out[o++] = mix[1]; out[o++] = mix[2]; } else { out[o++] = 246; out[o++] = 246; out[o++] = 243; }
        out[o++] = dark; solidS[o++] = Math.round(dx * 127); solidS[o++] = Math.round(dy * 127); solidS[o++] = Math.round(dz * 127); solidS[o++] = paint ? 127 : 0;
        solidS[o++] = Math.round(nx * 127); solidS[o++] = Math.round(ny * 127); solidS[o++] = Math.round(nz * 127); solidS[o++] = Math.round(mix[3] / 255 * 127);
      }
      if (y < lo) lo = y; if (y > hi) hi = y;
    }
    // Banks slope into the water, so the water has to reach in under them
    if (NATURAL[id] && y + Y_MIN === SEA_LEVEL && !IS_CUBE[cells[i + AREA]] && nc < MAX_QUADS) {
      let low = false, wet = false; for (let v = 0; v < 4; v++) if (lift(soft, x + (v & 1) + (z + (v >> 1)) * 17, y + 1) < -0.12) low = true;
      if (low) for (let dz = -2; dz <= 2 && !wet; dz++) for (let dx = -2; dx <= 2; dx++) if (cells[i + dx + dz * W] === B.WATER) { wet = true; break; }
      if (wet) {
        let o = nc++ * QUAD; const side = SIDES[0];
        for (let v = 0; v < 4; v++) { const p = side.c[v]; for (const val of [x + p[0], y + 1, z + p[2], 0, tiles[B.WATER][0], CORNER_UV[v] | 12, sun[i + AREA] * 17, lamp[i + AREA] * 17, 246, 246, 243, 255, 0, 0, 0, 0, 0, 0, 0, 0]) clearOut[o++] = val; }
      }
    }
  }
  return { solid: solidOut.slice(0, ns * QUAD), solidQuads: ns, clear: clearOut.slice(0, nc * QUAD), clearQuads: nc, yLo: lo + Y_MIN, yHi: hi + Y_MIN + 1 };
}
