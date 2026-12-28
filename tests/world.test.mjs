// The land must be identical everywhere, and saved changes must come back exactly.
import assert from 'node:assert';
import { World, B, hash3 } from '../src/js/world.js';
const same = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

const a = new World(77), b = new World(77);
b.chunk(5, -9); b.chunk(-3, 2);                                             // made in a different order
for (const [x, z] of [[0, 0], [1, 1], [-3, 2], [5, -9], [30, 30]]) assert(same(a.chunk(x, z).data, b.chunk(x, z).data), `chunk ${x},${z} matches`);
assert(!same(new World(78).chunk(5, -9).data, a.chunk(5, -9).data), 'another seed gives other land');

for (let i = 0; i < 3000; i++) a.setBlock(Math.floor(hash3(i, 1, 0, 5) * 300) - 150, Math.floor(hash3(i, 2, 0, 5) * 70) - 30, Math.floor(hash3(i, 3, 0, 5) * 300) - 150, i % 3 ? B.PLANKS : B.SPRINKLER);
const c = new World(1); c.reset(77); c.loadEdits(JSON.parse(JSON.stringify(a.saveEdits())));
for (const e of a.edits.values()) assert(same(a.chunk(e.cx, e.cz).data, c.chunk(e.cx, e.cz).data), 'edits come back');
assert.deepEqual(new Set(c.all(B.SPRINKLER).map(String)), new Set(a.all(B.SPRINKLER).map(String)), 'sprinklers are found again');

for (const seed of [1, 9, 4242, 123456789, 1999999999]) {                    // the town is safe on any seed
  const w = new World(seed);
  for (const [x, z] of [[12, 16], [11, 26], [24, 21], [28, 13]]) { assert(w.getBlock(x, 8, z) !== B.AIR && w.getBlock(x, 8, z) !== B.WATER, `ground at ${x},${z} on ${seed}`); assert.equal(w.getBlock(x, 9, z), B.AIR, `room to stand at ${x},${z} on ${seed}`); }
  for (let y = 3; y < 9; y++) assert(w.getBlock(28, y, 14 - y + 0) !== undefined);
}

// finding a way to walk: around a wall, up a step, not into deep water, and as near as it can when there's no way
{
  const { findWay } = await import('../src/js/walk.js'); const at = new Map(), k = (x, y, z) => `${x},${y},${z}`, solid = (x, y, z) => at.get(k(x, y, z)) ?? y < 0, none = () => false;
  assert.deepEqual(findWay(solid, none, [0, 0, 0], [3, 0, 0]), [[1, 0, 0], [2, 0, 0], [3, 0, 0]]); assert.deepEqual(findWay(solid, none, [0, 0, 0], [0, 0, 0]), []);
  for (let z = -4; z <= 4; z++) for (const y of [0, 1]) at.set(k(2, y, z), true); let w = findWay(solid, none, [0, 0, 0], [4, 0, 0]); assert.deepEqual(w.at(-1), [4, 0, 0]); assert(w.length > 9 && w.every(([x, y, z]) => !solid(x, y, z)), 'goes around');
  at.clear(); for (let x = 2; x < 6; x++) for (let z = -9; z <= 9; z++) at.set(k(x, 0, z), true); assert.deepEqual(findWay(solid, none, [0, 0, 0], [4, 1, 0]).at(-1), [4, 1, 0], 'climbs one');
  at.clear(); for (let x = 2; x < 40; x++) for (let z = -60; z <= 60; z++) for (const y of [-1, -2]) at.set(k(x, y, z), false); const wet = (x, y, z) => x > 1 && x < 40 && Math.abs(z) <= 60 && y < 0 && y > -3; w = findWay(solid, wet, [0, 0, 0], [20, -3, 0], 0, 800); assert(w.every(([x]) => x < 2), 'stays out of deep water');
}

// selling spares never makes free money: cheaper than buying the thing, or than buying everything it's made of
{
  const { SUPPLIES, STOCK, SPARE, CRAFTS } = await import('../src/js/content.js'), cost = Object.fromEntries(STOCK.map(([k, n, g]) => [k, g / n]));
  for (const k of Object.keys(SUPPLIES)) { assert(Number.isInteger(SPARE[k]) && SPARE[k] > 0, k + ' has a price'); if (cost[k]) assert(SPARE[k] < cost[k], k + ' sells for less than it costs'); }
  for (const [k, c] of Object.entries(CRAFTS)) { const need = Object.entries(c.needs); if (need.every(([q]) => cost[q])) assert(SPARE[k] * c.n < need.reduce((a, [q, n]) => a + cost[q] * n, 0), 'making ' + k); }
}
console.log('world tests pass');
