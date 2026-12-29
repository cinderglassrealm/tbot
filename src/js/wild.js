// What grows and flutters out in the valley today. Worked out from the valley, the day and the place, so nothing needs saving
// and friends see the same things. Everybody gets their own: picking something doesn't take it from anyone else.
import { B, NATURAL, columnAt, hash3 } from './world.js';
import { FORAGE, BUGS } from './content.js';
import { placeOf } from './places.js';

const inHours = ([a, b], h) => a < b ? h >= a && h < b : h >= a || h < b;
function choose(list, where, season, r, hour) {
  let sum = 0; const ok = []; for (const [id, k] of Object.entries(list)) if (k.where.includes(where) && k.when.includes(season) && (hour == null || inHours(k.hours, hour))) { sum += k.odds; ok.push([id, k]); }
  let at = r * sum; for (const [id, k] of ok) { at -= k.odds; if (at <= 0) return id; } return null;
}

export function createWild(world) {
  let cache = new Map(), stamp = '';
  // The things in one 16x16 patch. Bugs change with the hour, in blocks of three hours.
  function patch(cx, cz, day, season, hour, more) {
    const key = `${cx},${cz}`, at = cache.get(key); if (at) return at;
    const out = [], seed = world.seed, home = cx >= 0 && cx <= 2 && cz >= 0 && cz <= 2, slot = Math.floor(hour / 3), x0 = cx * 16, z0 = cz * 16;
    const r = (n, k) => hash3(cx * 31 + n, day * 17 + k, cz, seed + 900);
    const spot = (n, k) => { const x = x0 + Math.floor(r(n, k) * 16), z = z0 + Math.floor(r(n, k + 1) * 16); if (home && x > 3 && x < 33 && z > 11 && z < 34 && !(x < 13 && z > 28)) return null; const y = world.topAt(x, z), b = world.getBlock(x, y, z); return NATURAL[b] && world.getBlock(x, y + 1, z) === B.AIR && b !== B.STONE ? { x, y: y + 1, z, where: placeOf(x, z) === 'cove' ? 'cove' : columnAt(x, z, seed).biome } : null; };
    const forage = (home ? 1 : 2) + (more ? 1 : 0), bugs = (home ? 1 : 2) + (more ? 1 : 0);
    for (let n = 0; n < forage; n++) { const s = spot(n, 1); if (!s || r(n, 3) > 0.72) continue; const id = choose(FORAGE, s.where, season, r(n, 4)); if (id) out.push({ type: 'forage', id, key: `${day}:f${n}:${key}`, x: s.x + 0.5, y: s.y, z: s.z + 0.5, turn: r(n, 5) * 6.28 }); }
    for (let n = 0; n < bugs; n++) { const k = 40 + slot * 7, s = spot(n + 9, k); if (!s || r(n + 9, k + 3) > 0.6) continue; const id = choose(BUGS, s.where, season, r(n + 9, k + 4), slot * 3 + 1.5); if (id) out.push({ type: 'bug', id, key: `${day}:b${slot}${n}:${key}`, x: s.x + 0.5, y: s.y, z: s.z + 0.5, turn: r(n + 9, 5) * 6.28 }); }
    // Down in the caves
    for (let n = 0; n < 7; n++) {
      const x = x0 + Math.floor(r(n + 20, 1) * 16), z = z0 + Math.floor(r(n + 20, 2) * 16); let y = -22 + Math.floor(r(n + 20, 3) * 26);
      if (world.getBlock(x, y, z) !== B.AIR || world.topAt(x, z) < y + 4) continue; for (let d = 0; d < 6 && world.getBlock(x, y - 1, z) === B.AIR; d++) y--; if (!NATURAL[world.getBlock(x, y - 1, z)]) continue;
      if (r(n + 20, 4) < 0.6) out.push({ type: 'forage', id: 'glowcap', key: `${day}:c${n}:${key}`, x: x + 0.5, y, z: z + 0.5, turn: n }); else out.push({ type: 'bug', id: 'glowworm', key: `${day}:w${n}:${key}`, x: x + 0.5, y, z: z + 0.5, turn: n });
    }
    cache.set(key, out); return out;
  }
  const kindOf = (w) => w.type === 'bug' ? BUGS[w.id] : FORAGE[w.id];

  return {
    kindOf,
    clear() { cache = new Map(); },
    // Everything within reach of sight that you haven't already taken today
    near(p, day, season, hour, more, taken, far = 44) {
      const now = `${world.seed}:${day}:${season}:${Math.floor(hour / 3)}:${more}`; if (now !== stamp) { stamp = now; cache.clear(); }
      const out = [], cx = Math.floor(p.x) >> 4, cz = Math.floor(p.z) >> 4;
      for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) for (const w of patch(cx + dx, cz + dz, day, season, hour, more)) if (!taken.has(w.key) && Math.hypot(w.x - p.x, w.z - p.z) < far && Math.abs(w.y - p.y) < 26 && world.getBlock(Math.floor(w.x), Math.floor(w.y - 0.5), Math.floor(w.z)) !== B.AIR) out.push(w);
      if (cache.size > 220) cache.clear(); return out;
    },
    // Where a bug is right now
    pose(w, t) {
      const k = kindOf(w), a = t * (k.draw === 'beetle' ? 0.35 : 0.8) + w.turn, r = k.draw === 'beetle' ? 0.5 : 1.0, away = w.away || 0;
      w.at = w.at || { x: 0, y: 0, z: 0 };
      w.at.x = w.x + Math.cos(a) * r + (w.ox || 0); w.at.z = w.z + Math.sin(a * 1.3) * r + (w.oz || 0);
      w.at.y = w.y + (k.draw === 'beetle' ? 0.02 : (w.id === 'glowworm' ? 0.25 : 0.85) + Math.sin(t * 1.9 + w.turn) * 0.25) + away * 5; w.at.yaw = -a - Math.PI / 2; return w.at;
    }
  };
}

// ---- drawing. `d` holds the shape makers from main.js
export function drawWild(d, arr, w, t) {
  const k = w.type === 'bug' ? BUGS[w.id] : FORAGE[w.id], c = k.col, g = k.glow || 0;
  if (w.type === 'forage') {
    const { x, z } = w, y = w.gy ?? w.y, dark = [0.36, 0.62, 0.32];
    if (k.draw === 'mushroom') { for (const [ox, oz, s] of [[0, 0, 1], [0.2, 0.12, 0.66], [-0.17, 0.14, 0.5]]) { d.cyl(arr, x + ox, y - 0.03, z + oz, 0.055 * s, 0.045 * s, 0.24 * s, 0.94, 0.90, 0.82, 6, g * 0.4); d.ball(arr, x + ox, y + 0.24 * s, z + oz, 0.16 * s, 0.11 * s, 0.16 * s, c[0], c[1], c[2], 5, 8, g); } }
    else if (k.draw === 'flower') { d.cyl(arr, x, y - 0.03, z, 0.03, 0.02, 0.40, ...dark, 5, 0, 2); for (let i = 0; i < 5; i++) { const a = w.turn + i * 1.2566; d.ball(arr, x + Math.cos(a) * 0.11, y + 0.42, z + Math.sin(a) * 0.11, 0.08, 0.035, 0.08, c[0], c[1], c[2], 4, 6, 0.1, 2); } d.ball(arr, x, y + 0.44, z, 0.055, 0.05, 0.055, 0.98, 0.78, 0.32, 4, 6, 0.1, 2); d.ball(arr, x + 0.08, y + 0.12, z, 0.10, 0.03, 0.05, ...dark, 4, 6, 0, 2); }
    else if (k.draw === 'berries') { d.ball(arr, x, y + 0.20, z, 0.30, 0.24, 0.30, 0.32, 0.56, 0.30, 5, 8, 0, 2); for (let i = 0; i < 7; i++) { const a = w.turn + i * 0.9; d.ball(arr, x + Math.cos(a) * 0.25, y + 0.14 + (i % 3) * 0.10, z + Math.sin(a) * 0.25, 0.06, 0.06, 0.06, c[0], c[1], c[2], 4, 6, 0.1, 2); } }
    else if (k.draw === 'sprig') for (let i = 0; i < 6; i++) { const a = w.turn + i * 1.047; d.cyl(arr, x + Math.cos(a) * 0.08, y - 0.02, z + Math.sin(a) * 0.08, 0.035, 0.008, 0.32 + (i % 2) * 0.12, c[0], c[1], c[2], 4, 0.05, 2); }
    else if (k.draw === 'shell') { d.ball(arr, x, y + 0.08, z, 0.17, 0.10, 0.13, c[0], c[1], c[2], 5, 9, 0.1); d.ball(arr, x + 0.1, y + 0.12, z, 0.09, 0.07, 0.08, c[0] * 0.95, c[1] * 0.8, c[2] * 0.8, 4, 7, 0.1); }
    else for (const [ox, oz, oy] of [[0, 0, 0], [0.14, 0.05, 0], [-0.1, 0.12, 0], [0.03, 0.07, 0.1]]) d.ball(arr, x + ox, y + 0.07 + oy, z + oz, 0.085, 0.08, 0.085, c[0], c[1], c[2], 4, 7);
    return;
  }
  const { x, y, z, yaw } = w.at, cs = Math.cos(yaw), sn = Math.sin(yaw), tx = (lx, lz) => x + lx * cs + lz * sn, tz = (lx, lz) => z - lx * sn + lz * cs;
  if (k.draw === 'glow') { const p = 0.7 + 0.3 * Math.sin(t * 3 + w.turn); d.ball(arr, x, y, z, 0.07, 0.07, 0.07, c[0], c[1], c[2], 4, 6, g * p); d.ball(arr, x, y + 0.05, z, 0.05, 0.03, 0.09, 0.3, 0.26, 0.2, 4, 6); return; }
  if (k.draw === 'beetle') { d.ball(arr, x, y + 0.10, z, 0.12, 0.10, 0.16, c[0], c[1], c[2], 5, 8, 0.06); d.ball(arr, tx(0, -0.17), y + 0.09, tz(0, -0.17), 0.07, 0.06, 0.07, 0.16, 0.13, 0.14, 4, 6); for (const s of [-1, 1]) for (const l of [-0.08, 0.04, 0.13]) d.ball(arr, tx(s * 0.13, l), y + 0.03, tz(s * 0.13, l), 0.05, 0.015, 0.015, 0.16, 0.13, 0.14, 3, 5); return; }
  d.ball(arr, x, y, z, 0.035, 0.035, 0.12, k.draw === 'bee' ? 0.96 : 0.2, k.draw === 'bee' ? 0.76 : 0.17, 0.16, 4, 6); if (k.draw === 'bee') d.ball(arr, x, y, z, 0.08, 0.07, 0.10, 0.98, 0.80, 0.24, 5, 7);
  const flap = Math.sin(t * (k.draw === 'bee' ? 40 : 13) + w.turn) * 0.9 + 0.3, up = Math.sin(flap), out = Math.cos(flap), size = k.draw === 'bee' ? 0.11 : 0.24;
  for (const s of [-1, 1]) for (const [front, len] of [[-0.13, 1], [0.10, 0.75]]) {
    const a = [tx(0, front * 0.4), y, tz(0, front * 0.4)], b = [tx(s * size * len * out, front - 0.05), y + size * len * up, tz(s * size * len * out, front - 0.05)], e = [tx(s * size * len * out, front + 0.15), y + size * len * up, tz(s * size * len * out, front + 0.15)], q = [tx(s * 0.05, front + 0.12), y, tz(s * 0.05, front + 0.12)], cc = k.draw === 'bee' ? [0.95, 0.97, 1] : c;
    d.quad(arr, a, b, e, q, cc, g); d.quad(arr, q, e, b, a, cc, g);
  }
}
