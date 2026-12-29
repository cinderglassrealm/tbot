// Finds a way to walk somewhere, block by block (tap to move). Pure code.
//   solid(x, y, z), wet(x, y, z): what's there
//   from: the block your feet are in   goal: where you'd like to be   near: how close counts as there (0 = that very spot)
// Gives a list of [x, y, z] steps. If there's no way, it goes as close as it can. Climbs one block, drops up to three, and swims along the top of deep water.
export function findWay(solid, wet, from, goal, near = 0, most = 3000) {
  const id = (x, y, z) => ((x & 1023) * 1024 + (z & 1023)) * 128 + (y & 127), open = (x, y, z) => !solid(x, y, z) && !solid(x, y + 1, z), floats = (x, y, z) => wet(x, y, z) && !wet(x, y + 1, z), stands = (x, y, z) => (solid(x, y - 1, z) || floats(x, y, z)) && open(x, y, z) && !wet(x, y + 1, z);
  const guess = (x, y, z) => { const a = Math.abs(x - goal[0]), b = Math.abs(z - goal[2]); return Math.max(a, b) + Math.min(a, b) * 0.414 + Math.abs(y - goal[1]) * 0.6; };
  const there = (x, y, z) => near ? Math.hypot(x - goal[0], (y - goal[1]) * 0.8, z - goal[2]) <= near : x === goal[0] && y === goal[1] && z === goal[2];
  const heap = [], put = (n) => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
  const take = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
  const best = new Map(), start = { x: from[0], y: from[1], z: from[2], g: 0, h: guess(...from), up: null }; start.f = start.h; put(start); best.set(id(...from), 0);
  let close = start, seen = 0;
  while (heap.length && seen++ < most) {
    const n = take(), { x, y, z } = n; if (n.g > best.get(id(x, y, z))) continue;
    if (n.h < close.h) close = n; if (there(x, y, z)) { close = n; break; }
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (!dx && !dz) continue; const a = x + dx, b = z + dz, slant = dx && dz; let c = y, cost = slant ? 1.414 : 1;
      if (slant) { if (!stands(a, y, b) || !open(x + dx, y, z) || !open(x, y, z + dz)) continue; }                          // corners only on the flat, and never through one
      else if (solid(a, y, b)) { if (solid(x, y + 2, z) || !stands(a, y + 1, b)) continue; c = y + 1; cost += 0.5; }
      else { if (solid(a, y + 1, b)) continue; while (c > y - 3 && !solid(a, c - 1, b) && !floats(a, c, b)) c--; if (!stands(a, c, b)) continue; cost += (y - c) * 0.3; }
      if (wet(a, c, b)) cost += 3; const g = n.g + cost, k = id(a, c, b); if (g >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g); const h = guess(a, c, b); put({ x: a, y: c, z: b, g, h, f: g + h, up: n });
    }
  }
  const way = []; for (let n = close; n.up; n = n.up) way.push([n.x, n.y, n.z]); return way.reverse();
}
