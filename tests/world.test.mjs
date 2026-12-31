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
  at.clear(); for (let x = 2; x < 40; x++) for (let z = -60; z <= 60; z++) for (const y of [-1, -2]) at.set(k(x, y, z), false); const wet = (x, y, z) => x > 1 && x < 40 && Math.abs(z) <= 60 && y < 0 && y > -3; w = findWay(solid, wet, [0, 0, 0], [20, -1, 0], 0, 3000); assert(w.every(([x, y]) => x < 2 || y === -1), 'stays out of deep water');
}

// selling spares never makes free money: cheaper than buying the thing, or than buying everything it's made of
{
  const { SUPPLIES, STOCK, SPARE, CRAFTS } = await import('../src/js/content.js'), cost = Object.fromEntries(STOCK.map(([k, n, g]) => [k, g / n]));
  for (const k of Object.keys(SUPPLIES)) { assert(Number.isInteger(SPARE[k]) && SPARE[k] > 0, k + ' has a price'); if (cost[k]) assert(SPARE[k] < cost[k], k + ' sells for less than it costs'); }
  for (const [k, c] of Object.entries(CRAFTS)) { const need = Object.entries(c.needs); if (need.every(([q]) => cost[q])) assert(SPARE[k] * c.n < need.reduce((a, [q, n]) => a + cost[q] * n, 0), 'making ' + k); }
}
// the farmhouse: furnish it, make it bigger, change its colors, and it all survives saving
{
  const { Valley } = await import('../src/js/valley.js'), v = new Valley(77), w = v.world, me = { trusted: true };
  assert.equal(w.getBlock(1031, 9, 2), B.STOVE); assert.equal(w.canEdit(1036, 9, 4), false); assert.equal(v.apply({ t: 'dig', x: 1025, y: 9, z: 4 }, me).ok, false, 'walls stay up'); assert.equal(v.apply({ t: 'dig', x: 1030, y: 8, z: 7 }, me).ok, false, 'so does the floor');
  assert(v.apply({ t: 'place', x: 1030, y: 9, z: 8, i: 'chests' }, me).ok); assert(v.apply({ t: 'dig', x: 1031, y: 9, z: 2 }, me).ok); assert.equal(v.apply({ t: 'home', lv: 3 }, me).ok, false, 'one size at a time'); assert(v.apply({ t: 'home', lv: 2 }, me).ok); assert(v.apply({ t: 'home', wall: 3, floor: 2 }, me).ok);
  for (const bad of [{ wall: 99 }, { floor: -1 }, { wall: 'x' }, {}, { lv: 1 }]) assert.equal(v.apply({ t: 'home', ...bad }, me).ok, false); assert.equal(v.apply({ t: 'home', wall: 1 }, { trusted: false }).why, 'guest');
  assert(v.apply({ t: 'place', x: 1036, y: 9, z: 9, i: 'sofas', r: 2 }, me).ok, 'the new part is yours'); const d = v.takeDelta(), v2 = new Valley(77); v2.load(d); assert.deepEqual(v2.home, { lv: 2, wall: 3, floor: 2 }); assert.equal(v2.world.getBlock(1036, 9, 9), B.SOFA);
  const v3 = new Valley(1); v3.fromSave(JSON.parse(JSON.stringify(v.toSave())), JSON.parse(JSON.stringify(w.saveEdits()))); assert.equal(v3.world.getBlock(1030, 9, 8), B.CHEST); assert.equal(v3.world.getBlock(1031, 9, 2), B.AIR); assert.equal(v3.home.lv, 2); assert.equal(v3.world.getBlock(1036, 9, 9), B.SOFA); assert.equal(v3.spins.get('1036,9,9'), 2);
  const old = JSON.parse(JSON.stringify(v.toSave())); delete old.home; v3.fromSave(old, []); assert.equal(v3.home.lv, 1); assert.equal(w.getBlock(700, 9, 0), B.DEEPSTONE, 'nothing between places'); for (let i = 0; i < 9; i++) v3.newDay();
}
// the Burrow: every floor can be finished, changes by the night, and the creatures keep count
{
  const { Valley } = await import('../src/js/valley.js'), { floorPlan, toWorld, SIZE, WALL_TOP } = await import('../src/js/burrow.js'), me = { trusted: true };
  let troves = 0; for (const seed of [1, 77, 123456]) for (const day of [1, 9]) for (let n = 1; n <= 20; n++) {
    const p = floorPlan(seed, day, n), v = new Valley(seed); v.world.day = day; const w = v.world, seen = new Set(), todo = [[p.start.x, p.start.z]], [X, Z] = toWorld(n, 0, 0), walk = (x, z) => [B.AIR, B.WATER, B.TORCH].includes(w.getBlock(X + x, 9, Z + z)) && w.getBlock(X + x, 10, Z + z) === B.AIR && w.getBlock(X + x, 8, Z + z) !== B.AIR;
    assert(walk(p.start.x, p.start.z), 'room to stand'); while (todo.length) { const [x, z] = todo.pop(), k = x + ',' + z; if (seen.has(k) || !walk(x, z)) continue; seen.add(k); todo.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]); }
    const reach = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has((x + a) + ',' + (z + b))); assert(reach(p.start.x, p.start.z - 1), 'ladder'); if (n < 20) assert(reach(p.end.x, p.end.z), `trapdoor on floor ${n}, seed ${seed}, day ${day}`); if (n % 5 === 0) assert(p.trove && reach(p.trove.x, p.trove.z), 'big treasure in the open'); if (p.trove) troves++;
    assert(p.foes.length >= 3, 'somebody lives here'); for (const f of p.foes) assert(seen.has(f.x + ',' + f.z), 'on open ground'); for (let i = 0; i < SIZE; i += 7) assert.equal(w.canEdit(X, 9, Z + i), false, 'the edge holds'); assert.equal(w.canEdit(X + 20, 8, Z + 20), false); assert.equal(w.canEdit(X + 20, WALL_TOP, Z + 20), false);
  }
  assert(troves > 50, 'treasure about: ' + troves);
  const v = new Valley(77), w = v.world, p = floorPlan(77, 1, 3), f = p.foes[0], id = f.id, [X, Z] = toWorld(3, 0, 0); let r, n = 0; assert.equal(v.apply({ t: 'bonk', id, lv: 1 }, { trusted: false, x: 5, y: 9, z: 5 }).why, 'far');
  do { r = v.apply({ t: 'bonk', id, lv: 1 }, { trusted: false, x: X + f.x, y: 9, z: Z + f.z }); n++; assert(r.ok); } while (!r.popped); assert.equal(n, f.hp); assert(r.got); assert.equal(v.apply({ t: 'bonk', id, lv: 1 }, me).ok, false); for (const bad of ['99:1', '3:9', 'x', null, 7]) assert.equal(v.apply({ t: 'bonk', id: bad, lv: 1 }, me).ok, false);
  const c = p.things.find(q => q[2] === B.CRYSTAL), cr = v.apply({ t: 'dig', x: X + c[0], y: 9, z: Z + c[1], lv: 1 }, me); assert.deepEqual(cr.got.pack, { mossagate: 1 }); assert.equal(v.apply({ t: 'place', x: X + c[0], y: 9, z: Z + c[1], i: 'chests' }, me).why, 'burrow'); assert(v.apply({ t: 'place', x: X + c[0], y: 9, z: Z + c[1], i: 'torches' }, me).ok);
  const again = new Valley(1); again.fromSave(JSON.parse(JSON.stringify(v.toSave())), JSON.parse(JSON.stringify(w.saveEdits()))); assert.equal(again.foes.get(id), 0); assert.equal(again.world.getBlock(X + c[0], 9, Z + c[1]), B.TORCH);
  v.takeDelta(); v.newDay(); again.load(v.takeDelta()); for (const q of [v, again]) { assert.equal(q.foes.size, 0); assert.equal(q.world.day, 2); assert(![...q.world.edits.values()].some(e => e.cx * 16 >= 3000), 'yesterday is gone'); } assert.equal(again.world.getBlock(X + 20, 9, Z + 20), w.getBlock(X + 20, 9, Z + 20));
  for (const kind of ['cow', 'goat', 'duck']) { assert(v.apply({ t: 'animal', kind }, me).ok); } v.newDay(); r = v.apply({ t: 'pet', id: v.animals.find(a => a.kind === 'cow').id }, me); assert.deepEqual(r.got, { pack: { milk: 1 } }); assert.equal(v.apply({ t: 'animal', kind: 'constructor' }, me).ok, false);
  const old = v.toSave(); old.gen = 2; again.fromSave(old, [[1, 0, [15 + 2 * 16 + (3 + 32) * 256, B.CHEST]]]); assert.equal(again.world.getBlock(31, 3, 2), B.HATCH, 'the way down is there in older valleys');
}
// giant crops, festival scores and presents
{
  const { Valley } = await import('../src/js/valley.js'), v = new Valley(5), w = v.world, me = { trusted: true, uid: 1, name: 'Ann' }; for (let x = 10; x <= 12; x++) for (let z = 29; z <= 31; z++) { w.setBlock(x, 8, z, B.WET_TILLED); w.setBlock(x, 9, z, B.AIR); v.crops.set(`${x},9,${z}`, { id: 'turnip', stage: 9, wateredToday: false }); }
  let r; for (let i = 0; i < 60 && ![...v.crops.values()].some(c => c.giant); i++) v.newDay(); assert.equal(v.crops.get('11,9,30').giant, true); assert.equal(v.crops.get('10,9,29').of, '11,9,30'); const at = { x: 11, y: 9, z: 30 };
  assert.equal(v.apply({ t: 'harvest', x: 10, y: 9, z: 29 }, me).why, 'giant'); assert.equal(v.apply({ t: 'dig', x: 10, y: 8, z: 29 }, me).why, 'giant'); assert(v.apply({ t: 'heave', ...at }, { ...me, guess: true }).ok); assert(v.crops.has('11,9,30'), 'a guess never pulls it up');
  assert.equal(v.apply({ t: 'heave', ...at }, me).left, 8); r = v.apply({ t: 'heave', ...at }, { trusted: false, uid: 2, name: 'Bob' }); assert(r.together && r.left === 5); v.apply({ t: 'heave', ...at }, me); r = v.apply({ t: 'heave', ...at }, { uid: 2 }); assert(r.popped); assert.deepEqual(r.share, [1]); assert.deepEqual(r.got, { pack: { turnip: 14 } }); assert(!v.crops.has('10,9,29'));
  v.festival = false; assert.equal(v.apply({ t: 'score', n: 5 }, me).ok, false); v.festival = true; for (const [name, n] of [['Ann', 5], ['Bob', 9], ['Ann', 3]]) assert(v.apply({ t: 'score', n }, { trusted: false, name }).ok); assert.deepEqual(v.scores.list, [{ n: 'Bob', s: 9 }, { n: 'Ann', s: 5 }]); assert.equal(v.apply({ t: 'score', n: 1e9 }, me).ok, false);
  for (const a of [{ i: 'turnip', n: 2, to: 3 }]) assert(v.apply({ t: 'gift', ...a }, me).ok); for (const a of [{ i: 'nope', n: 2, to: 3 }, { i: 'turnip', n: -1, to: 3 }, { i: 'turnip', n: 1.5, to: 3 }, { i: 'turnip', n: 1 }]) assert.equal(v.apply({ t: 'gift', ...a }, me).ok, false);
}
// Saltbutton Cove: the same everywhere, can't be dug, and you can walk from the dock to everybody. The second story is finishable
{
  const { Valley } = await import('../src/js/valley.js'), { findWay } = await import('../src/js/walk.js'), { NON_SOLID, NEW_CELLS } = await import('../src/js/world.js'), { spotOf, FOLK, COVE_FOLK, folkById } = await import('../src/js/folk.js'), v = new Valley(9), w = v.world, solid = (x, y, z) => !NON_SOLID.has(w.getBlock(x, y, z)), wet = (x, y, z) => w.getBlock(x, y, z) === B.WATER, dock = [2095, 9, 79];
  for (const name of ['covesquare', 'junes', 'covefork', 'lighthouse', 'radish', 'boathouse', 'westbeach']) { const [x, z] = spotOf(name).map(Math.floor), y = w.topAt(x, z) + 1, way = findWay(solid, wet, dock, [x, y, z], 0, 9000), end = way.at(-1); assert.deepEqual(end, [x, y, z], 'a way to ' + name); assert(way.every(([a, b, c]) => !wet(a, b, c)), 'without swimming'); }
  assert.equal(w.getBlock(2048 + 46, 9, 80), B.FERRY); assert.equal(w.getBlock(21, 9, 24), B.FERRY); assert.equal(w.getBlock(2078, 9, 40), B.RADISH); { let gx = 2100, gz = 48; while (w.getBlock(gx, w.topAt(gx, gz), gz) !== B.GRASS) gx++; for (const t of ['dig', 'till']) assert.equal(v.apply({ t, x: gx, y: w.topAt(gx, gz), z: gz }, { trusted: true }).why, 'cove'); } assert.equal(v.apply({ t: 'place', x: 2095, y: 9, z: 66, i: 'planks' }, { trusted: true }).ok, false);
  const a = new Valley(1).world, b = new Valley(2).world; for (let x = 2048; x < 2144; x += 5) for (let z = 0; z < 96; z += 5) assert.equal(a.topAt(x, z), b.topAt(x, z)); assert.equal(NEW_CELLS.length, 6);
  const { STORY, STORY2, FAVORS } = await import('../src/js/quests.js'), { ITEMS, SUPPLIES, GROUPS } = await import('../src/js/content.js'); assert.equal(COVE_FOLK.length, 3); assert.equal(FOLK.length, 10);
  for (const q of [...STORY, ...STORY2, ...FAVORS]) { assert(folkById[q.from], q.id); for (const [ev, id] of q.goals) if (['bring', 'fish', 'bug'].includes(ev) && id) assert(ITEMS[id] || SUPPLIES[id] || GROUPS[id], `${q.id} wants ${id}`); for (const k of Object.keys(q.items || {})) assert(ITEMS[k], k); for (const k of Object.keys(q.supplies || {})) assert(SUPPLIES[k] || k.startsWith('s_'), k); }
  for (const f of FOLK) { for (const k of [...f.loves, ...f.hates]) assert(ITEMS[k] || k === 'planks' || SUPPLIES[k], `${f.id}: ${k}`); for (const [, s] of f.day) assert(spotOf(s), s); }
}
// easing off on a slow phone, and not bouncing up and down
{
  const { createTuner } = await import('../src/js/settings.js'), run = (t, ms, secs) => { for (let i = 0; i < secs * 1000 / ms; i++) t.feed(ms / 1000); return t.level; };
  assert.equal(run(createTuner(2), 16.7, 20), 2); assert.equal(run(createTuner(2), 45, 12), 1); assert.equal(run(createTuner(2), 60, 60), 0); assert.equal(run(createTuner(1), 16.7, 60), 2); const t = createTuner(3); for (let i = 0; i < 12; i++) { run(t, 16.7, 50); run(t, 45, 12); } assert(t.level < 3, 'settles'); const h = createTuner(3); for (let i = 0; i < 40; i++) h.feed(3); assert.equal(h.level, 3, 'coming back to the app is not slowness');
  const { NEWS } = await import('../src/js/news.js'); NEWS.forEach((n, i) => assert(n.items.length && n.id === NEWS.length - i));
}
// The town: buildings don't overlap, go up as people chip in, can't be dug up, and never land on somebody's things. Team goals earn stars
{
  const { Valley, BUILDS } = await import('../src/js/valley.js'), T = await import('../src/js/town.js'), { SUPPLIES, ITEMS, GROUPS } = await import('../src/js/content.js'), me = { trusted: true, name: 'Ann' }, seen = new Set();
  for (const [id, p] of Object.entries(T.PROJECTS)) { for (const c of p.columns) { assert(!seen.has(c), `${id} is on top of something at ${c}`); seen.add(c); } for (const k of Object.keys(p.needs)) assert(k === '$' || SUPPLIES[k] || ITEMS[k] || GROUPS[k], k); }
  for (const seed of [3, 77, 4242]) for (const p of Object.values(T.PROJECTS)) assert.equal(new Valley(seed).inTheWay(Object.keys(T.PROJECTS).find(k => T.PROJECTS[k] === p)), null, 'free to start with');
  const v = new Valley(5), w = v.world, give = (b, i, n) => v.apply({ t: 'chip', b, i, n }, me); assert.equal(give('market', '$', 10).why, 'stars'); assert.equal(give('lamps', '$', 301).why, 'full'); assert.equal(give('lamps', 'egg', 1).why, 'huh'); assert.equal(give('__proto__', '$', 1).why, 'huh');
  w.setBlock(36, 9, 20, B.CHEST); assert.equal(give('lamps', '$', 300).why, 'intheway'); w.setBlock(36, 9, 20, B.AIR); assert(give('lamps', '$', 300).ok); const some = w.all && [...T.PROJECTS.lamps.cells].filter(([x, y, z, b]) => w.getBlock(x, y, z) === b).length; assert(some > 0 && some < T.PROJECTS.lamps.cells.length, 'partly built'); assert(!v.has('lamps'));
  for (const [i, n] of [['planks', 40], ['cobble', 60]]) assert(give('lamps', i, n).ok); assert.equal(give('lamps', 'iron', 6).finished, 'lamps'); for (const [x, y, z, b] of T.PROJECTS.lamps.cells) assert.equal(w.getBlock(x, y, z), b); const d = v.takeDelta(); assert(d.w.length && d.b.length);
  assert.equal(v.apply({ t: 'dig', x: 36, y: 8, z: 20, lv: 3 }, me).why, 'town'); assert.equal(v.apply({ t: 'place', x: 36, y: 9, z: 20, i: 'planks' }, me).why, 'town'); assert.equal(v.apply({ t: 'till', x: 35, y: 8, z: 31 }, me).why, 'town');
  v.stars = 99; for (const id of Object.keys(T.PROJECTS)) if (!v.has(id)) for (const [k, n] of Object.entries(T.PROJECTS[id].needs)) { const i = k === 'CROP' ? 'turnip' : k; assert(give(id, i, n).ok, `${id} ${k}`); } for (const p of Object.values(T.PROJECTS)) for (const [x, y, z, b] of p.cells) assert.equal(w.getBlock(x, y, z), b, p.name);
  v.newDay(); v.seasonIdx = 3; assert.equal(w.getBlock(41, 8, 31), B.WET_TILLED, 'the glasshouse waters itself'); assert(v.apply({ t: 'plant', x: 41, y: 8, z: 31, i: 'sunmelon' }, me).ok, 'summer seeds in winter'); assert.equal(v.apply({ t: 'dig', x: 41, y: 8, z: 31, lv: 1 }, me).why, 'town');
  const back = new Valley(1); back.fromSave(JSON.parse(JSON.stringify(v.toSave())), w.saveEdits()); assert(back.has('tower') && back.world.getBlock(31, 16, 26) === B.BIGCLOCK); assert.equal(back.stars, 99);
  { const o = new Valley(6), s = { ...o.toSave(), gen: 4 }; o.world.setBlock(24, 9, 17, B.AIR); o.world.setBlock(11, 9, 12, B.AIR); o.world.setBlock(11, 9, 12, B.CHEST); const n = new Valley(1); n.fromSave({ ...s, chests: [['11,9,12', { items: { egg: 4 } }]] }, o.world.saveEdits()); assert.equal(n.world.getBlock(11, 9, 12), B.CHEST, 'your chest stays'); assert.equal(n.chests.get('11,9,12').items.egg, 4); assert.equal(n.world.getBlock(24, 9, 17), B.PLANS); }
  const g = new Valley(8), at = () => T.doneSoFar(g.week, 'fish'); assert.deepEqual(g.goals().map(q => q.k), ['harvest', 'forage', 'fish']); for (let i = 0; i < 12; i++) g.apply({ t: 'cheer', k: 'fish', n: 1 }, { trusted: false, name: i % 2 ? 'Bob' : 'Cat' }); assert.equal(at(), 10); assert.equal(g.stars, 1); assert.equal(g.apply({ t: 'cheer', k: 'harvest', n: 1 }, me).why, 'huh', 'crops are counted when they\'re picked');
  g.day = 7; g.newDay(); assert.equal(g.week.n, 1); assert.equal(g.week.size, 2, 'asks for more when more people helped'); assert.deepEqual(g.last.done, ['fish']); assert.equal(new Set(g.goals().map(q => q.k)).size, 3); assert(g.takeDelta().j);
  assert(g.apply({ t: 'sign', s: 1 }, { name: 'Bob' }).ok); g.apply({ t: 'sign', s: 2 }, { name: 'Bob' }); assert.deepEqual(g.book, [{ n: 'Bob', s: 2, d: 8 }]); assert.equal(g.apply({ t: 'sign', s: 'x' }, {}).why, 'huh');
}
// The farm: fruit trees, coops and barns, fish traps and the bigger sprinklers
{
  const { Valley, MAX_TRAPS, SPRAYS } = await import('../src/js/valley.js'), S = await import('../src/js/sheds.js'), { CROPS, ITEMS, FISH, isTree } = await import('../src/js/content.js'), me = { trusted: true, name: 'Ann' }, v = new Valley(11), w = v.world, act = (a, who = me) => v.apply(a, who);
  const tree = { t: 'plant', x: 14, y: 8, z: 33, i: 'cherry' }; assert(act(tree).ok); assert.equal(act(tree).why, 'taken'); assert.equal(act({ ...tree, x: 15 }).why, 'crowded'); assert.equal(act({ ...tree, x: 10, z: 22 }).why, 'grass'); assert.equal(act({ t: 'till', x: 14, y: 8, z: 33 }).why, 'taken');
  const k = '14,9,33', pick = () => act({ t: 'harvest', x: 14, y: 9, z: 33 }); for (let i = 0; i < 4; i++) { assert.equal(pick().why, 'unripe'); v.newDay(); } assert.equal(pick().why, 'unripe', 'grown, no fruit yet'); v.newDay(); let r = pick(); assert.deepEqual(r.got.pack, { cherry: 1 }); assert(v.crops.has(k), 'the tree stays');
  v.seasonIdx = 1; v.day = 9; for (let i = 0; i < 5; i++) v.newDay(); assert.deepEqual(pick().got.pack, { cherry: 3 }, 'three at most'); v.seasonIdx = 2; v.day = 15; v.newDay(); v.newDay(); assert.equal(pick().why, 'unripe', 'not in fall');
  const back = new Valley(1); back.fromSave({ ...JSON.parse(JSON.stringify(v.toSave())), gen: 4 }, w.saveEdits()); assert(back.crops.has(k), 'trees survive an update'); r = act({ t: 'dig', x: 14, y: 8, z: 33, lv: 1 }); assert.equal(r.got.inv.s_cherry, 1, 'trees can be moved'); assert(!v.crops.has(k));
  // sheds, every way round
  for (const kind of ['coop', 'barn']) for (let q = 0; q < 4; q++) { const n = new Valley(11), a = (o) => n.apply(o, me), spot = { t: 'shed', k: kind, x: 48, y: 9, z: 20, r: q }; let at = null; for (let x = 36; x < 46 && !at; x++) for (let z = 40; z < 60 && !at; z++) if (n.shedFits(kind, x, z, q).ok) at = { x, z }; if (!at) for (let x = -40; x < 0 && !at; x++) for (let z = 0; z < 40 && !at; z++) if (n.shedFits(kind, x, z, q).ok) at = { x, z }; assert(at, 'somewhere level'); assert(a({ ...spot, ...at }).ok, kind + q);
    const s = n.sheds[0], blocks = S.shedBlocks(s), [bw, bd] = S.shedSize(kind, q); for (const [x, y, z, b] of blocks) { assert.equal(n.world.getBlock(x, y, z), b); assert(S.inShed(s, x, z), 'inside its footprint'); } const nest = blocks.find(c => c[3] === B.NESTBOX), [yx, yz] = S.yardOf(s); assert(!S.inShed(s, Math.floor(yx), Math.floor(yz)), 'the yard is outside'); assert.equal(n.apply({ t: 'dig', x: nest[0], y: nest[1], z: nest[2], lv: 1 }, me).ok, false); assert.equal(a({ ...spot, ...at }).why, 'taken');
    if (kind === 'coop') { assert.equal(n.animals.filter(q2 => q2.home === s.id).length, 1, 'Clover moves in'); for (let i = 0; i < 9; i++) a({ t: 'animal', kind: 'duck' }); assert.equal(n.roomIn(s), 0); n.newDay(); r = a({ t: 'gather', id: s.id }); assert.deepEqual(r.got.pack, { egg: 1, duckegg: 7 }); assert.equal(a({ t: 'gather', id: s.id }).why, 'basket'); assert.equal(n.apply({ t: 'gather', id: s.id }, { trusted: false }).why, 'guest'); }
    const again = new Valley(1); again.fromSave(JSON.parse(JSON.stringify(n.toSave())), n.world.saveEdits()); assert.equal(again.sheds.length, 1); r = a({ t: 'unshed', id: s.id }); assert.equal(r.got.inv.planks, S.SHEDS[kind].needs.planks / 2); assert(blocks.every(([x, y, z]) => [B.AIR, B.GRASS].includes(n.world.getBlock(x, y, z)))); assert(n.animals.every(q2 => !q2.home)); }
  // every valley has room for a barn near home, slopes and all; and it stands on solid ground
  for (let seed = 1; seed <= 40; seed++) { const n = new Valley(seed * 7919); let at = null, far = 99; for (let x = -24; x < 60; x += 2) for (let z = -20; z < 60; z += 2) { const f = Math.hypot(x - 18, z - 22); if (f < far && n.shedFits('barn', x, z, 0).ok) { far = f; at = { x, z }; } } assert(at && far < 34, `room in valley ${seed}: ${far}`); if (seed % 4 === 0) { assert(n.apply({ t: 'shed', k: 'barn', y: 9, r: 0, ...at }, me).ok); const s = n.sheds[0]; for (let x = s.x; x < s.x + 7; x++) for (let z = s.z; z < s.z + 7; z++) for (let y = s.y - 1; y > s.y - 4; y--) assert.notEqual(n.world.getBlock(x, y, z), B.AIR); for (let z = s.z + 1; z < s.z + 7; z++) assert.equal(n.world.getBlock(s.x + 3, s.y + 1, z), B.AIR, 'you can walk in'); } }
  for (const [x, z, why] of [[2, 3, null], [38, 22, 'townspot'], [16, 10, null]]) { const f = v.shedFits('coop', x, z, 0); assert(!f.ok); if (why) assert.equal(f.why, why); } assert.equal(act({ t: 'shed', k: 'coop', x: 40, y: 9, z: 45, r: 9 }).why, 'huh');
  // where it's offered is in front of you, whichever way you look
  for (let i = 0; i < 16; i++) { const yaw = i * Math.PI / 8, a = S.shedAhead('barn', 50.5, 50.5, yaw), s = { k: 'barn', ...a, y: 9 }, [cx, cz] = [a.x + S.shedSize('barn', a.r)[0] / 2, a.z + S.shedSize('barn', a.r)[1] / 2]; assert(!S.inShed(s, 50, 50), 'never on top of you'); assert((cx - 50.5) * -Math.sin(yaw) + (cz - 50.5) * -Math.cos(yaw) > 2); const [yx, yz] = S.yardOf(s); assert(Math.hypot(yx - 50.5, yz - 50.5) < 3.2, 'the door faces you'); }
  // traps
  let wet = null; for (let z = 0; z < 34 && !wet; z++) for (let x = 14; x < 24 && !wet; x++) if (w.getBlock(x, 8, z) === B.WATER && w.getBlock(x, 9, z) === B.AIR && w.getBlock(x + 1, 8, z) === B.WATER) wet = [x, z]; const [tx, tz] = wet, trap = (z = tz) => ({ t: 'place', x: tx, y: 9, z, i: 'traps' }); assert(act(trap()).ok); assert.equal(act({ t: 'place', x: 14, y: 9, z: 30, i: 'traps' }).ok, false); assert.equal(act({ t: 'trap', x: tx, y: 9, z: tz }).why, 'gone');
  const seen = new Set(); for (let i = 0; i < 40; i++) { v.newDay(); r = act({ t: 'trap', x: tx, y: 9, z: tz }); assert(r.ok); const [f] = Object.keys(r.got.pack); assert(FISH[f].where.includes('river') && !FISH[f].hours); seen.add(f); } assert(seen.size >= 3, [...seen]); v.newDay(); r = act({ t: 'dig', x: tx, y: 9, z: tz, lv: 1 }); assert.equal(r.got.inv.traps, 1); assert.equal(Object.keys(r.got.pack).length, 1); assert.equal(w.getBlock(tx, 8, tz), B.WATER); assert(!v.traps.size); assert.equal(MAX_TRAPS, 8);
  // sprinklers
  for (const [i, n] of [['sprinklers', 8], ['sprinklers2', 24], ['sprinklers3', 48]]) { const q = new Valley(3); for (let x = 60; x < 67; x++) for (let z = 60; z < 67; z++) for (let y = 9; y < 24; y++) q.world.setBlock(x, y, z, B.AIR); for (let x = 60; x < 67; x++) for (let z = 60; z < 67; z++) if (x !== 63 || z !== 63) q.world.setBlock(x, 20, z, B.TILLED); q.world.setBlock(63, 20, 63, B.STONE); assert.equal(q.apply({ t: 'place', x: 63, y: 21, z: 63, i }, me).n, n, i); q.seasonIdx = 3; q.newDay(); assert(q.world.all(B.WET_TILLED).length >= n); }
}
// Villagers use the new end of town, dance on band nights, never walk through a wall, and have something to say about it all
{
  const { Valley, MAX_HIVES } = await import('../src/js/valley.js'), T = await import('../src/js/town.js'), F = await import('../src/js/folk.js'), { NON_SOLID } = await import('../src/js/world.js'), { NOTICES } = await import('../src/js/notices.js'), { animalPrice, ANIMALS } = await import('../src/js/content.js'), me = { trusted: true };
  const v = new Valley(21), all = Object.keys(T.PROJECTS), usual = F.FOLK.map(f => JSON.stringify(f.day)); v.stars = 99; for (const id of all) for (const [k, n] of Object.entries(T.PROJECTS[id].needs)) assert(v.apply({ t: 'chip', b: id, i: k === 'CROP' ? 'turnip' : k, n }, me).ok);
  let danced = 0, bumps = new Map(); const been = new Set(); for (const day of [3, 4]) F.TOWN.forEach((f, i) => { for (let m = 300; m < 1380; m += 1.5) { const p = F.whereIs(f, i, m, m / 2.5, false, all, day); if (!p) continue; assert(Number.isFinite(p.x + p.z + p.yaw)); if (p.dance) danced++; if (p.x > 28 && p.x < 46) { const x = Math.floor(p.x), z = Math.floor(p.z), b = v.world.getBlock(x, 9, z); been.add(T.siteAt(v.town, x, z)); if (!NON_SOLID.has(b)) bumps.set(`${f.id} ${x},${z} ${b}`, m); } } });
  assert.equal(bumps.size, 0, [...bumps.keys()].slice(0, 6).join(' | ')); assert(danced > 300); for (const id of ['market', 'stage', 'lamps']) assert(been.has(id), 'somebody visits ' + id); assert(!F.TOWN.some((f, i) => F.whereIs(f, i, 1180, 5, false, all, 3).dance), 'every other night'); assert.deepEqual(F.FOLK.map(f => JSON.stringify(f.day)), usual, 'their usual days are untouched');
  F.FOLK.forEach((f, i) => assert.deepEqual(F.whereIs(f, i, 800, 3, false), F.whereIs(f, i, 800, 3, false, [], 9))); const ids = new Set(F.FOLK.map(f => f.id)), seen = new Set(); for (const [k, who, when, say] of NOTICES) { assert(ids.has(who), who); assert.equal(typeof when, 'function'); assert(say.length < 170, say); assert(!seen.has(who + say)); seen.add(who + say); }
  // balance: the twentieth cow isn't a two-day bargain, and hives have a limit
  assert.equal(animalPrice('cow', 0), ANIMALS.cow.price); assert.equal(animalPrice('cow', 7), 340); assert(animalPrice('cow', 23) > 700 && animalPrice('cow', 55) > 1500); const h = new Valley(2); let put = 0; for (let x = 60; x < 80; x++) { h.world.setBlock(x, 30, 60, B.AIR); if (h.apply({ t: 'place', x, y: 30, z: 60, i: 'beehives' }, me).ok) put++; } assert.equal(put, MAX_HIVES);
}
console.log('world tests pass');
