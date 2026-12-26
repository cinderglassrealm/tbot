// Turns one chunk of blocks into triangles, and works out how sunlight and lantern light reach each cell.
// Every corner is packed into 12 bytes, so a phone can hold a wide view:
//   x, y, z, side | texture tile, corner + flags, sunlight, lantern light | red, green, blue, corner shade
import { B, CHUNK, Y_MIN, HEIGHT, IS_CUBE, BLOCKS_LIGHT, LIGHT_SOURCE, hash3 } from './world.js';

const M = 8, W = CHUNK + M * 2, AREA = W * W;      // light travels 7 cells, so look 8 past each edge
const cells = new Uint8Array(AREA * HEIGHT), sun = new Uint8Array(AREA * HEIGHT), lamp = new Uint8Array(AREA * HEIGHT);
const tops = new Uint8Array(AREA), queue = new Int32Array(AREA * HEIGHT * 2);
const at = (x, y, z) => x + z * W + y * AREA;      // padded coordinates; y counts up from the bottom

const MAX_QUADS = 16383;
const solidOut = new Uint8Array(MAX_QUADS * 48), clearOut = new Uint8Array(MAX_QUADS * 48);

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
  // The three neighbours that touch each corner, for soft corner shading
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
      for (let x = lx0; x < lx1; x++) tops[px + x + (pz + z) * W] = c.tops[x + z * 16];
      for (let y = 0; y < HEIGHT; y++) { const s = z * 16 + y * 256; cells.set(c.data.subarray(s + lx0, s + lx1), at(px + lx0, y, pz + z)); }
    }
  }
}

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

function lightRegion() {
  let ceiling = 0; for (let i = 0; i < AREA; i++) if (tops[i] > ceiling) ceiling = tops[i];
  ceiling = Math.min(HEIGHT - 1, ceiling + 1);
  sun.fill(0); lamp.fill(0);
  let tail = 0;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const col = x + z * W, t = tops[col];
    for (let y = t; y < HEIGHT; y++) sun[col + y * AREA] = 15;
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
  gather(world, cx, cz); lightRegion();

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

      const wx = cx * 16 + x, wy = y + Y_MIN, wz = cz * 16 + z, vary = 0.93 + hash3(wx, wy, wz, 9) * 0.10;
      const t = tiles[id], tile = s === 0 ? t[0] : s === 1 ? t[2] : t[1], flags = water ? 4 | ((cells[i + AREA] !== B.WATER) ? 8 : 0) : 0;
      const out = cube ? solidOut : clearOut; let o = (cube ? ns++ : nc++) * 48;
      // Split the square along its brighter diagonal so shading stays smooth
      const turn = shade[0] + shade[2] < shade[1] + shade[3] ? 1 : 0;
      for (let q = 0; q < 4; q++) {
        const v = (q + turn) & 3, p = side.c[v];
        out[o++] = x + p[0]; out[o++] = y + p[1]; out[o++] = z + p[2]; out[o++] = s;
        out[o++] = tile; out[o++] = CORNER_UV[v] | flags; out[o++] = suns[v] * 17; out[o++] = lamps[v] * 17;
        out[o++] = 246 * vary; out[o++] = 246 * vary; out[o++] = 243 * vary; out[o++] = 132 + shade[v] * 41;
      }
      if (y < lo) lo = y; if (y > hi) hi = y;
    }
  }
  return { solid: solidOut.slice(0, ns * 48), solidQuads: ns, clear: clearOut.slice(0, nc * 48), clearQuads: nc, yLo: lo + Y_MIN, yHi: hi + Y_MIN + 1 };
}
