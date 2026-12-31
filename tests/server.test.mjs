// Checks the server by talking to it the way phones do, honest ones and sneaky ones.  node build.mjs --test && node tests/server.test.mjs
import assert from 'node:assert'; import { spawn } from 'node:child_process'; import { B, World } from '../src/js/world.js';
const PORT = 8791, U = `http://localhost:${PORT}`, srv = spawn('node', ['--no-warnings', 'tests/fake-cloudflare.mjs', 'dist-test', PORT], { stdio: ['ignore', 'pipe', 'inherit'] }); process.on('exit', () => srv.kill());
await new Promise(r => srv.stdout.once('data', r));
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const call = async (path, token, method = 'GET', data) => { const r = await fetch(U + '/api' + path, { method, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: data ? JSON.stringify(data) : undefined }); return { status: r.status, ...(await r.json()) }; };
const join = (id, token) => new Promise((ok, bad) => {
  const ws = new WebSocket(`ws://localhost:${PORT}/api/valleys/${id}/ws`, ['tb', token]), c = { ws, got: [], land: [], n: 0, code: 0, send: (o) => ws.send(typeof o === 'string' ? o : JSON.stringify(o)) };
  ws.onmessage = (e) => { if (e.data === 'pong') { c.pong = true; return; } const m = JSON.parse(e.data); c.got.push(m); if (m.t === 'land') { c.land.push(...m.l); if (m.end) ok(c); } }; ws.onclose = (e) => { c.code = e.code; bad(new Error('closed ' + e.code)); }; ws.onerror = () => {};
  c.act = async (a) => { const n = ++c.n; c.send({ t: 'a', n, a }); for (let i = 0; i < 100; i++) { const r = c.got.find(m => m.t === 'r' && m.n === n); if (r) return r; await wait(10); } throw new Error('no answer'); };
  c.last = (t) => c.got.filter(m => m.t === t).pop();
});

// accounts
let r = await call('/health'); assert(r.ok && r.live);
assert.equal((await call('/register', null, 'POST', { user: 'ab', pass: 'longenough' })).status, 400); assert.equal((await call('/register', null, 'POST', { user: 'Ann', pass: 'short' })).status, 400); assert.equal((await call('/register', null, 'POST', { user: 'admin', pass: 'longenough' })).status, 400);
const ann = await call('/register', null, 'POST', { user: 'Ann', pass: 'ann-password' }), bob = await call('/register', null, 'POST', { user: 'Bob', pass: 'bob-password' }), cat = await call('/register', null, 'POST', { user: 'Cat', pass: 'cat-password' });
assert.equal((await call('/register', null, 'POST', { user: 'ANN', pass: 'longenough' })).status, 409); assert(ann.recovery.length === 19);
assert.equal((await call('/login', null, 'POST', { user: 'ann', pass: 'ann-password' })).status, 200); assert.equal((await call('/me', 'f'.repeat(64))).status, 401);
for (let i = 0; i < 5; i++) assert.equal((await call('/login', null, 'POST', { user: 'Cat', pass: 'wrong' })).status, 401); assert.equal((await call('/login', null, 'POST', { user: 'Cat', pass: 'cat-password' })).status, 429);
r = await call('/reset', null, 'POST', { user: 'Bob', code: bob.recovery.toLowerCase(), pass: 'bob-second-pass' }); assert.equal(r.status, 200); assert.equal((await call('/me', bob.token)).status, 401, 'old sign-ins end'); bob.token = r.token; assert.equal((await call('/reset', null, 'POST', { user: 'Bob', code: bob.recovery, pass: 'bob-third-pass' })).status, 401, 'a recovery code works once');

// valleys and codes
const v = await call('/valleys', ann.token, 'POST', { name: 'Test Hollow' }), other = await call('/valleys', cat.token, 'POST', {}); assert(v.id && other.name === "Cat's Valley");
const info = await call('/valleys/' + v.id, ann.token); assert.match(info.code, /^[A-Z2-9]{6}$/);
assert.equal((await call('/valleys/' + v.id, bob.token)).status, 403); await assert.rejects(join(v.id, bob.token), 'strangers can\'t get in'); await assert.rejects(join(v.id, 'f'.repeat(64)));
assert.equal((await call('/join', bob.token, 'POST', { code: 'ZZZZZZ' })).status, 404); assert.equal((await call('/join', bob.token, 'POST', { code: info.code.toLowerCase() })).id, v.id);
const bi = await call('/valleys/' + v.id, bob.token); assert.equal(bi.code, null, 'only the owner sees the code');
for (const [p, m] of [[`/valleys/${v.id}/code`, 'POST'], [`/valleys/${v.id}/role`, 'POST'], [`/valleys/${v.id}`, 'DELETE']]) assert.equal((await call(p, bob.token, m, { user: 1, role: 1 })).status, 403, 'guests can\'t run the place');

// playing
const A = await join(v.id, ann.token), hi = A.last('hi'); assert.equal(hi.role, 2);
const N = await join(v.id, bob.token); assert.equal(N.last('hi').people.length, 1); await wait(50); assert.equal(A.last('in').p.n, 'Bob');
const w = new World(hi.seed); let spot; for (let x = 11; x < 15 && !spot; x++) for (let z = 27; z < 32; z++) if (w.getBlock(x, 8, z) === B.GRASS && w.getBlock(x, 9, z) === B.AIR) { spot = { x, y: 8, z }; break; }
for (const c of [A, N]) c.send({ t: 'p', p: [12, 9, 28, 0, 0] });
let q = await N.act({ t: 'dig', ...spot, lv: 1 }); assert(!q.r.ok && q.r.why === 'guest' && q.fix.b.length, 'visitors can\'t dig');
q = await A.act({ t: 'dig', ...spot, lv: 1 }); assert(q.r.ok && q.r.got.inv.dirt === 1); await wait(50); assert.deepEqual(N.last('d').d.b[0], [spot.x, spot.y, spot.z, 0], 'friends see it');
q = await A.act({ t: 'dig', ...spot, lv: 1 }); assert.equal(q.r.why, 'gone', 'nothing twice');
assert.equal((await A.act({ t: 'dig', x: 300, y: 8, z: 300 })).r.why, 'far'); assert.equal((await A.act({ t: 'dig', x: 10, y: 9, z: 16 })).r.ok, false, 'the house stays');
assert.equal((await A.act({ t: 'place', x: spot.x, y: 9, z: spot.z, i: '__proto__' })).r.why, 'huh'); assert.equal((await A.act({ t: 'constructor' })).r.why, 'huh'); assert.equal((await A.act(null)).r.why, 'huh');
assert.equal((await A.act({ t: 'dig', x: 1.5, y: 8, z: 'a' })).r.why, 'huh'); assert.equal((await A.act({ t: 'animal', kind: '<b>' })).r.why, 'huh');
for (const junk of ['{', '[]', 'null', '"x"', '{"t":"p","p":"no"}', '{"t":"p","p":[1e99,null,"x"]}', '{"t":"stuff","d":5}', '{"t":"say"}', '{"t":"bed"}', 'x'.repeat(50000)]) N.send(junk); await wait(100); assert.equal(N.ws.readyState, 1); A.send('ping'); await wait(50); assert(A.pong);

// trust, then both dig the same block: only one of them gets it
await call(`/valleys/${v.id}/role`, ann.token, 'POST', { user: bi.people.find(p => p.name === 'Bob').id, role: 1 }); await wait(50); assert.equal(N.last('role').role, 1);
for (const c of [A, N]) c.send({ t: 'p', p: [12, 9, 28, 0, 0] });
const both = await Promise.all([A, N].map(c => c.act({ t: 'dig', x: spot.x, y: 7, z: spot.z, lv: 1 }))); assert.equal(both.filter(b => b.r.ok).length, 1, 'no doubling');

// a shared chest can't be emptied twice
const at = { x: spot.x, y: 8, z: spot.z }; assert((await N.act({ t: 'place', ...at, i: 'chests' })).r.ok); assert((await A.act({ t: 'put', ...at, i: 'turnip', n: 5 })).r.ok);
const grabs = await Promise.all([A, N, A, N].map(c => c.act({ t: 'take', ...at, i: 'turnip', n: 5 }))); assert.equal(grabs.filter(g => g.r.ok).length, 1); assert.equal((await A.act({ t: 'put', ...at, i: 'turnip', n: -5 })).r.ok, false);
await A.act({ t: 'put', ...at, i: 'gold', n: 3 }); assert.equal((await A.act({ t: 'dig', ...at })).r.why, 'chestfull');

// seeds, seasons, furniture and the town project
await A.act({ t: 'dig', x: spot.x + 1, y: 8, z: spot.z }); const bed = { x: 12, y: 8, z: 22 }; await A.act({ t: 'harvest', x: 9, y: 9, z: 22 });
assert.equal((await A.act({ t: 'plant', ...bed, i: 'corn' })).r.why, 'season'); assert.equal((await A.act({ t: 'plant', ...bed, i: '__proto__' })).r.why, 'huh'); assert.equal((await A.act({ t: 'plant', ...bed, i: { a: 1 } })).r.why, 'huh'); assert((await A.act({ t: 'plant', ...bed, i: 'potato' })).r.ok); await wait(40); assert.equal(N.last('d').d.c[0][1].id, 'potato');
for (const bad of ['nope', '__proto__', 'constructor', 'turnip**', '*', 7, null]) assert.equal((await A.act({ t: 'put', ...at, i: bad, n: 1 })).r.ok, false, 'chests refuse ' + bad); assert((await A.act({ t: 'put', ...at, i: 'koi*', n: 1 })).r.ok); assert((await A.act({ t: 'take', ...at, i: 'koi*', n: 1 })).r.ok);
assert.equal((await A.act({ t: 'offer', b: 'garden', i: 'trout', n: 1 })).r.why, 'full'); assert.equal((await A.act({ t: 'offer', b: '__proto__', i: 'turnip', n: 1 })).r.why, 'huh'); assert.equal((await A.act({ t: 'offer', b: 'garden', i: 'turnip', n: 99 })).r.why, 'full'); assert.equal((await N.act({ t: 'offer', b: 'garden', i: 'turnip*', n: 2 })).r.need, 'turnip'); await wait(40); assert.deepEqual(A.last('d').d.o[0], ['garden', { turnip: 2 }]);

// chat
N.send({ t: 'say', m: '  hello <b>there</b>  shit ' }); await wait(50); assert.equal(A.last('say').l.m, 'hello <b>there</b> ****'); N.send({ t: 'say', m: 'again' }); await wait(50); assert.equal(A.last('say').l.m.startsWith('hello'), true, 'not too fast');

// morning comes only when both are in bed, and it survives a nap by the server
await fetch(U + '/__sleep', { method: 'POST' });
A.send({ t: 'bed', on: true }); await wait(400); assert.deepEqual([A.last('bed').n, A.last('bed').of], [1, 2]); assert(!A.last('day')); N.send({ t: 'bed', on: true }); await wait(100);
assert.equal(A.last('day').d.v.day, 2); assert.equal(N.last('day').d.v.day, 2); assert(A.last('day').report.grown >= 2);
N.send({ t: 'stuff', d: { gold: 777, look: 3, seenDay: 2 } }); await wait(50); assert.equal(A.last('in').p.l, 3);
A.send({ t: 'bed', on: true }); await wait(50); N.ws.close(); await wait(150); assert.equal(A.last('day').d.v.day, 3, 'if the last one up leaves, morning comes');

// one look for every valley: kept with the account, sent on arrival, and only the right sort of thing is taken
{
  const send = (look) => fetch(U + '/api/look', { method: 'POST', headers: { authorization: 'Bearer ' + ann.token, 'content-type': 'application/json' }, body: JSON.stringify({ look }) }), mine = async () => (await (await fetch(U + '/api/valleys', { headers: { authorization: 'Bearer ' + ann.token } })).json()).look;
  assert.equal(await mine(), null); assert.equal(A.last('hi').look, null); for (const bad of [5, '', '<b>', 'x'.repeat(40), null, { a: 1 }]) assert.equal((await send(bad)).status, 400, 'bad look: ' + bad);
  assert.equal((await send('1200500009010000800')).status, 200); assert.equal(await mine(), '1200500009010000800');
}

// leave, come back: all still there, and time stood still
A.ws.close(); await wait(150); await fetch(U + '/__sleep', { method: 'POST' }); await wait(1500);
const A2 = await join(v.id, ann.token), h2 = A2.last('hi'); assert.equal(h2.valley.day, 3); assert.equal(h2.look, '1200500009010000800'); assert(h2.valley.minutes < 455, 'time stops when nobody is on: ' + h2.valley.minutes); assert.deepEqual(h2.valley.chests[0][1].items, { gold: 3 });
const w2 = new World(h2.seed); w2.loadEdits(A2.land); assert.equal(w2.getBlock(spot.x, 7, spot.z), B.AIR); assert.equal(w2.getBlock(at.x, 8, at.z), B.CHEST); assert.equal(h2.chat.length, 1); assert.deepEqual(h2.valley.shrine, { garden: { turnip: 2 } }, 'the town project is kept');
const N2 = await join(v.id, bob.token); assert.equal(N2.last('hi').stuff.gold, 777, 'your things are kept');

// visiting: only people who share a valley with you, only when the owner has opened up, and your things stay in your own valley
const bv = await call('/valleys', bob.token, 'POST', { name: 'Bob Bottom' }); assert.equal((await call('/visits', ann.token)).valleys.length, 0); await assert.rejects(join(bv.id, ann.token)); assert.equal((await call(`/valleys/${bv.id}/open`, ann.token, 'POST', { on: true })).status, 403); assert((await call(`/valleys/${bv.id}/open`, bob.token, 'POST', { on: true })).open);
assert.deepEqual((await call('/visits', ann.token)).valleys.map(q => [q.id, q.owner]), [[bv.id, 'Bob']]); assert.equal((await call('/visits', cat.token)).valleys.length, 0, 'not for strangers'); await assert.rejects(join(bv.id, cat.token)); assert.equal((await call('/visits', bob.token)).valleys.length, 0, 'your own isn\'t a visit');
A2.send({ t: 'stuff', d: { gold: 41, life: { x: 1 } } }); await wait(60); assert.equal((await call(`/valleys/${v.id}/stuff`, ann.token, 'POST', { d: { gold: 1 } })).status, 409, 'not while you\'re there'); A2.ws.close(); await wait(80); assert.equal((await call(`/valleys/${v.id}/stuff`, ann.token)).d.gold, 41);
{
  const V = await join(bv.id, ann.token), h = V.last('hi'); assert(h.visit && h.role === 0 && h.stuff === null); V.send({ t: 'p', p: [11.5, 9, 24.5, 0, 0] }); assert.equal((await V.act({ t: 'dig', x: 13, y: 8, z: 26, lv: 1 })).r.why, 'guest'); assert.equal((await V.act({ t: 'harvest', x: 9, y: 9, z: 22 })).r.why, 'guest'); assert((await V.act({ t: 'water', x: 11, y: 8, z: 23, lv: 1 })).r.ok, 'visitors may water'); assert((await V.act({ t: 'sign', s: 3 })).d.q[0].n === 'Ann'); assert((await V.act({ t: 'chip', b: 'lamps', i: 'planks', n: 5 })).r.ok); assert((await V.act({ t: 'cheer', k: 'fish', n: 2 })).d.j.week.got.fish[0][1] === 2); assert.equal((await V.act({ t: 'chip', b: 'tower', i: 'planks', n: 5 })).r.ok, false);
  V.send({ t: 'stuff', d: { gold: 5 } }); await wait(60); assert.equal((await call(`/valleys/${bv.id}/stuff`, ann.token)).status, 403); assert((await call(`/valleys/${v.id}/stuff`, ann.token, 'POST', { d: { gold: 60, life: { x: 2 } } })).status === 200); assert.equal((await call(`/valleys/${v.id}/stuff`, ann.token, 'POST', { d: 'junk' })).status, 400); assert.equal((await call(`/valleys/${v.id}/stuff`, cat.token)).status, 403);
  await call(`/valleys/${bv.id}/open`, bob.token, 'POST', { on: false }); await wait(80); assert.equal(V.code, 4004, 'closing the gate'); await assert.rejects(join(bv.id, ann.token)); const O = await join(bv.id, bob.token); assert.equal(O.last('hi').valley.book[0].s, 3); assert.equal(O.last('hi').valley.town.lamps.planks, 5); O.ws.close();
}
const A3 = await join(v.id, ann.token); assert.equal(A3.last('hi').stuff.gold, 60, 'home with what you brought back');

// saved copies: one each morning, only the owner (or the admin) can go back, land and chests return, bags only if asked, and you can undo it
{
  const list = async (t = ann.token) => call(`/valleys/${v.id}/backups`, t), W = A3.last('hi'), world = new World(W.seed); world.loadEdits(A3.land); A3.send({ t: 'p', p: [12.5, 9, 28.5, 0, 0] }); await call(`/valleys/${v.id}/role`, ann.token, 'POST', { user: bi.people.find(p => p.name === 'Bob').id, role: 0 }); await wait(60);
  let free = null; for (let x = 10; x < 17 && !free; x++) for (let z = 25; z < 34; z++) if (world.getBlock(x, 9, z) === B.AIR && world.getBlock(x, 8, z) === B.GRASS && world.getBlock(x, 7, z) === B.DIRT) { free = [x, z]; break; } const [fx, fz] = free, chest = { x: fx, y: 9, z: fz };
  assert((await A3.act({ t: 'place', ...chest, i: 'chests' })).r.ok); assert((await A3.act({ t: 'put', ...chest, i: 'egg', n: 7 })).r.ok); A3.send({ t: 'stuff', d: { gold: 100, life: { x: 3 } } }); await wait(40); const day = W.valley.day; A3.send({ t: 'bed', on: true }); for (let i = 0; i < 100 && !A3.last('day'); i++) await wait(20); assert.equal(A3.last('day').d.v.day, day + 1);
  const l = (await list()).list; assert(l.length >= 1 && l[0].why === 'morning' && l[0].day === day + 1); assert.equal((await list(bob.token)).status, 403); assert.equal((await call(`/valleys/${v.id}/backups`, bob.token, 'POST', { id: l[0].id })).status, 403); assert.equal((await call(`/valleys/${v.id}/backups`, ann.token, 'POST', { id: 99999 })).status, 404); assert.equal((await call(`/valleys/${v.id}/backups`, ann.token, 'POST', { id: 'x' })).status, 400);
  assert((await A3.act({ t: 'take', ...chest, i: 'egg', n: 7 })).r.ok); assert((await A3.act({ t: 'dig', ...chest, lv: 1 })).r.ok); assert((await A3.act({ t: 'dig', x: fx, y: 8, z: fz, lv: 1 })).r.ok); A3.send({ t: 'stuff', d: { gold: 555, life: { x: 4 } } }); await wait(60);
  assert((await call(`/valleys/${v.id}/backups`, ann.token, 'POST', { id: l[0].id })).ok); await wait(80); assert.equal(A3.code, 4005); assert(A3.last('back')); let R = await join(v.id, ann.token), rw = new World(W.seed), h = R.last('hi'); rw.loadEdits(R.land); assert.equal(rw.getBlock(fx, 9, fz), B.CHEST, 'the chest is back'); assert.equal(rw.getBlock(fx, 8, fz), B.GRASS); assert.deepEqual(h.valley.chests.find(([k]) => k === `${fx},9,${fz}`)[1].items, { egg: 7 }); assert.equal(h.stuff.gold, 555, 'bags stay as they are');
  const l2 = (await list()).list; assert.equal(l2[0].why, 'before'); assert((await call(`/valleys/${v.id}/backups`, ann.token, 'POST', { id: l[0].id, bags: true })).ok); await wait(80); R = await join(v.id, ann.token); assert.equal(R.last('hi').stuff.gold, 100, 'unless you ask');
  assert((await call(`/valleys/${v.id}/backups`, ann.token, 'POST', { id: l2[0].id, bags: true })).ok); await wait(80); R = await join(v.id, ann.token); rw = new World(W.seed); rw.loadEdits(R.land); assert.equal(rw.getBlock(fx, 8, fz), B.AIR, 'going back can be undone'); assert.equal(R.last('hi').stuff.gold, 555);
  for (let i = 0; i < 9; i++) { const was = R.got.filter(m => m.t === 'day').length; R.send({ t: 'bed', on: true }); for (let k = 0; k < 100 && R.got.filter(m => m.t === 'day').length === was; k++) await wait(10); } const l3 = (await list()).list; assert.equal(l3.length, 6, 'old copies are cleared away'); assert.equal(l3[0].day, R.last('day').d.v.day);
  const found = await call('/admin/valleys?owner=bob', ann.token); assert(found.valleys.some(q => q.id === bv.id)); assert.equal((await call('/admin/valleys?owner=ann', bob.token)).status, 403); assert.equal((await call(`/valleys/${bv.id}/backups`, ann.token)).status, 200, 'the admin can put one right'); assert.equal((await call(`/valleys/${bv.id}/backups`, cat.token)).status, 403); R.ws.close(); await wait(50);
}
const A4 = await join(v.id, ann.token), N5 = await join(v.id, bob.token);

// the same person twice: the older one steps out. Then removal, a full house and deleting
const N3 = await join(v.id, bob.token); await wait(80); assert.equal(N2.code, 4005); assert.equal(N5.code, 4001); assert.equal(N3.ws.readyState, 1);
const bobId = bi.people.find(p => p.name === 'Bob').id; await call(`/valleys/${v.id}/role`, ann.token, 'POST', { user: bobId, role: null }); await wait(80); assert.equal(N3.code, 4003); await assert.rejects(join(v.id, bob.token));
const fresh = await call(`/valleys/${v.id}/code`, ann.token, 'POST'); assert.equal((await call('/join', bob.token, 'POST', { code: info.code })).status, 404, 'the old code stops working');
const crowd = []; for (let i = 0; i < 8; i++) { const p = await call('/register', null, 'POST', { user: 'Extra' + i, pass: 'extra-password' }); crowd.push(p); assert.equal((await call('/join', p.token, 'POST', { code: fresh.code })).id, v.id); } assert.equal((await call('/join', bob.token, 'POST', { code: fresh.code })).status, 403, 'eight friends at most');
assert.equal((await call('/register', null, 'POST', { user: 'TooMany1', pass: 'extra-password' })).token !== undefined, true); assert.equal((await call('/register', null, 'POST', { user: 'TooMany2', pass: 'extra-password' })).status, 429, 'a limit on new accounts a day');
assert.equal((await call('/admin/usage', bob.token)).status, 403); assert.equal((await call('/admin/usage', ann.token)).status, 200);
assert.equal((await call('/account/delete', ann.token, 'POST', { pass: 'nope' })).status, 403); assert((await call('/account/delete', ann.token, 'POST', { pass: 'ann-password' })).ok); await wait(150); assert.equal(A4.code, 4003); assert.equal((await call('/valleys', crowd[0].token)).valleys.length, 0, 'the valley is gone for everyone'); assert.equal((await call('/me', ann.token)).status, 401);
console.log('server tests pass'); process.exit(0);
