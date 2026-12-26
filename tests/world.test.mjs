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
console.log('world tests pass');
