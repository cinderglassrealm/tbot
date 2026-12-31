// Turnip Bottom's server on Cloudflare: accounts, valleys, invite codes, and the way into each live valley.
//
//   GET  /api/health                         is the server up
//   POST /api/register {user, pass}          -> {token, user, recovery}   (the recovery code is shown once)
//   POST /api/login {user, pass}             -> {token, user}
//   POST /api/reset {user, code, pass}       forgotten password: recovery code + new password
//   POST /api/logout | GET /api/me | POST /api/recovery | POST /api/account/delete {pass}
//   GET  /api/valleys                        valleys you own or joined, and your look (null if you haven't made one)
//   POST /api/look {look}                    how your character looks, in every valley
//   POST /api/valleys {name}                 start one        POST /api/join {code}   join a friend's
//   GET  /api/valleys/:id                    its people, and its code if you own it
//   POST /api/valleys/:id/code               new invite code (the old one stops working)
//   POST /api/valleys/:id/role {user, role}  owner: 1 may build, 0 may only visit, null removes them
//   POST /api/valleys/:id/open {on}              owner: people you share a valley with may drop by
//   GET  /api/visits                         friends' valleys that are open to you
//   GET | POST /api/valleys/:id/stuff {d}    your own things there, fetched and saved while you're out visiting
//   GET  /api/valleys/:id/backups            owner or admin: saved copies     POST {id, bags}   go back to one
//   GET  /api/admin/valleys?owner=name       admin: whose valleys, to put one right for somebody
//   POST /api/valleys/:id/leave | DELETE /api/valleys/:id
//   GET  /api/valleys/:id/ws                 the live connection (sign-in goes in the WebSocket protocol list, not the address)
//   POST /api/report {who, text}             report a chat line
//   GET  /api/admin/usage | /api/admin/reports   the first account made, or names listed in ADMIN
//
// Passwords: PBKDF2-SHA256, 100,000 rounds. Sign-in tokens are stored only as SHA-256. Five wrong tries lock an account for 5 minutes.
import { NameFilter, isRude } from './names.js';
import { cleanLook, isMade } from '../js/looks.js';
export { ValleyRoom } from './room.js';

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL COLLATE NOCASE, salt TEXT NOT NULL, hash TEXT NOT NULL, rsalt TEXT, rhash TEXT, created INTEGER NOT NULL, fails INTEGER NOT NULL DEFAULT 0, lock_until INTEGER NOT NULL DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS valleys(id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER NOT NULL, name TEXT NOT NULL, code TEXT UNIQUE NOT NULL, seed INTEGER NOT NULL, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS members(valley INTEGER NOT NULL, user_id INTEGER NOT NULL, role INTEGER NOT NULL, joined INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(valley, user_id))',
  'CREATE INDEX IF NOT EXISTS members_user ON members(user_id)',
  'CREATE TABLE IF NOT EXISTS looks(user_id INTEGER PRIMARY KEY, look TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS open_valleys(valley INTEGER PRIMARY KEY)',
  'CREATE TABLE IF NOT EXISTS usage(day TEXT NOT NULL, k TEXT NOT NULL, n REAL NOT NULL DEFAULT 0, PRIMARY KEY(day, k))',
  'CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, reporter TEXT, who TEXT, t TEXT)',
  'CREATE TABLE IF NOT EXISTS signups(k TEXT PRIMARY KEY, n INTEGER NOT NULL)'
];
const ROUNDS = 100000, SESSION_DAYS = 90, MAX_VALLEYS = 3, MAX_JOINED = 20, MAX_PEOPLE = 9, SIGNUPS_A_DAY = 12;
const enc = new TextEncoder(), hex = (b) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), randHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function pbkdf2(pass, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ROUNDS }, k, 256)); }
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const fail = (error, status = 400) => json({ error }, status);
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';           // no 0/O or 1/I to mix up
const letters = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => ABC[b % 32]).join('');
const plainCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const body = async (req) => { try { const b = await req.json(); return b && typeof b === 'object' ? b : {}; } catch (_) { return {}; } };

let ready = false;
async function setup(db) { if (ready) return; await db.batch(SCHEMA.map(s => db.prepare(s))); ready = true; }
let hits = 0, hitsAt = 0;
function countHits(db, ctx) {
  hits++; const now = Date.now(); if (now - hitsAt < 60000 && hits < 200) return; const n = hits; hits = 0; hitsAt = now;
  ctx.waitUntil(db.prepare('INSERT INTO usage(day,k,n) VALUES(?,?,?) ON CONFLICT(day,k) DO UPDATE SET n=n+excluded.n').bind(new Date(now).toISOString().slice(0, 10), 'req', n).run().catch(() => {}));
}

async function newSession(db, id) { const token = randHex(32); await db.prepare('INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)').bind(await sha256(token), id, Date.now() + SESSION_DAYS * 864e5).run(); return token; }
async function setRecovery(db, id) { const code = letters(16), salt = randHex(16); await db.prepare('UPDATE users SET rsalt=?,rhash=? WHERE id=?').bind(salt, await pbkdf2(code, salt), id).run(); return code.match(/.{4}/g).join('-'); }
async function whoIs(db, token) {
  if (!/^[0-9a-f]{64}$/.test(token || '')) return null;
  const r = await db.prepare('SELECT u.id,u.name,s.expires FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?').bind(await sha256(token)).first();
  return r && r.expires > Date.now() ? r : null;
}
async function wrongTry(db, u) { const f = u.fails + 1; await db.prepare('UPDATE users SET fails=?,lock_until=? WHERE id=?').bind(f >= 5 ? 0 : f, f >= 5 ? Date.now() + 300000 : 0, u.id).run(); }
const locked = (u) => u.lock_until > Date.now() ? fail('Too many tries. Wait a few minutes and try again.', 429) : null;

const room = (env, id) => env.VALLEYS.get(env.VALLEYS.idFromName('v' + id));
const tellRoom = (env, id, path, o) => room(env, id).fetch('https://room' + path, { method: 'POST', body: JSON.stringify(o || {}) });
async function dropValley(db, env, id) { await tellRoom(env, id, '/delete'); await db.batch([db.prepare('DELETE FROM members WHERE valley=?').bind(id), db.prepare('DELETE FROM open_valleys WHERE valley=?').bind(id), db.prepare('DELETE FROM valleys WHERE id=?').bind(id)]); }

// Friends here means people who share a valley: anyone in one of yours, or in one you've joined. An owner has to open theirs first
const OPEN_TO = 'FROM open_valleys q JOIN valleys v ON v.id=q.valley JOIN users o ON o.id=v.owner WHERE v.owner IN (SELECT b.user_id FROM members a JOIN members b ON a.valley=b.valley WHERE a.user_id=?1) AND v.id NOT IN (SELECT valley FROM members WHERE user_id=?1)';

async function api(req, env, ctx, path) {
  const db = env.DB, M = req.method; await setup(db); countHits(db, ctx);
  if (path === '/api/health') return json({ ok: true, game: 'turnip-bottom', build: __BUILD__, live: !!env.VALLEYS });

  if (path === '/api/register' && M === 'POST') {
    const b = await body(req), user = String(b.user || '').trim(), pass = String(b.pass || '');
    if (!/^[A-Za-z0-9_-]{3,16}$/.test(user)) return fail('Pick a name of 3 to 16 letters or numbers.');
    const bad = NameFilter.check(user); if (bad) return fail(bad);
    if (pass.length < 8 || pass.length > 200) return fail('Use a password of at least 8 characters.');
    const spot = (await sha256((req.headers.get('cf-connecting-ip') || 'x') + '|turnip')).slice(0, 20) + new Date().toISOString().slice(0, 10);
    const s = await db.prepare('SELECT n FROM signups WHERE k=?').bind(spot).first(); if (s && s.n >= SIGNUPS_A_DAY) return fail('Too many new accounts from here today. Try again tomorrow.', 429);
    if (await db.prepare('SELECT id FROM users WHERE name=?').bind(user).first()) return fail('That name is taken.', 409);
    const salt = randHex(16), r = await db.prepare('INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?)').bind(user, salt, await pbkdf2(pass, salt), Date.now()).run(), id = r.meta.last_row_id;
    await db.prepare('INSERT INTO signups(k,n) VALUES(?,1) ON CONFLICT(k) DO UPDATE SET n=n+1').bind(spot).run();
    return json({ token: await newSession(db, id), user, recovery: await setRecovery(db, id) });
  }
  if (path === '/api/login' && M === 'POST') {
    const b = await body(req), u = await db.prepare('SELECT * FROM users WHERE name=?').bind(String(b.user || '').trim()).first();
    if (!u) return fail('Wrong name or password.', 401); const l = locked(u); if (l) return l;
    if (!same(await pbkdf2(String(b.pass || ''), u.salt), u.hash)) { await wrongTry(db, u); return fail('Wrong name or password.', 401); }
    await db.batch([db.prepare('UPDATE users SET fails=0,lock_until=0 WHERE id=?').bind(u.id), db.prepare('DELETE FROM sessions WHERE user_id=? AND expires<?').bind(u.id, Date.now())]);
    return json({ token: await newSession(db, u.id), user: u.name });
  }
  if (path === '/api/reset' && M === 'POST') {
    const b = await body(req), pass = String(b.pass || ''), u = await db.prepare('SELECT * FROM users WHERE name=?').bind(String(b.user || '').trim()).first();
    if (!u || !u.rhash) return fail('That name and recovery code don\'t match.', 401); const l = locked(u); if (l) return l;
    if (!same(await pbkdf2(plainCode(b.code), u.rsalt), u.rhash)) { await wrongTry(db, u); return fail('That name and recovery code don\'t match.', 401); }
    if (pass.length < 8 || pass.length > 200) return fail('Use a password of at least 8 characters.');
    const salt = randHex(16); await db.batch([db.prepare('UPDATE users SET salt=?,hash=?,fails=0,lock_until=0 WHERE id=?').bind(salt, await pbkdf2(pass, salt), u.id), db.prepare('DELETE FROM sessions WHERE user_id=?').bind(u.id)]);
    return json({ token: await newSession(db, u.id), user: u.name, recovery: await setRecovery(db, u.id) });
  }

  // ---- everything below needs a signed-in player
  const live = path.match(/^\/api\/valleys\/(\d+)\/ws$/);
  const token = live ? (req.headers.get('sec-websocket-protocol') || '').split(',').map(s => s.trim())[1] : (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const me = await whoIs(db, token); if (!me) return fail('Please sign in.', 401);

  if (live) {
    if ((req.headers.get('upgrade') || '').toLowerCase() !== 'websocket') return fail('This address is for the game.', 426);
    let visit = false; const id = +live[1]; let m = await db.prepare('SELECT m.role,v.seed,l.look FROM members m JOIN valleys v ON v.id=m.valley LEFT JOIN looks l ON l.user_id=m.user_id WHERE m.valley=? AND m.user_id=?').bind(id, me.id).first();
    if (!m) { m = await db.prepare(`SELECT 0 AS role,v.seed,(SELECT look FROM looks WHERE user_id=?1) AS look ${OPEN_TO} AND v.id=?2`).bind(me.id, id).first(); visit = true; }
    if (!m) return fail('You\'re not part of that valley.', 403);
    if (!visit) ctx.waitUntil(db.prepare('UPDATE members SET seen=? WHERE valley=? AND user_id=?').bind(Date.now(), id, me.id).run());
    const h = new Headers(req.headers); h.delete('sec-websocket-protocol'); h.set('x-uid', me.id); h.set('x-name', encodeURIComponent(me.name)); h.set('x-role', m.role); h.set('x-seed', m.seed); h.set('x-look', m.look || ''); h.set('x-visit', visit ? '1' : '');
    return room(env, id).fetch(new Request('https://room/ws', { headers: h }));
  }

  const isAdmin = async () => { const names = String(env.ADMIN || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean); return names.length ? names.includes(me.name.toLowerCase()) : (await db.prepare('SELECT MIN(id) AS id FROM users').first()).id === me.id; };
  if (path === '/api/me') return json({ user: me.name, id: me.id, admin: await isAdmin() });
  if (path === '/api/logout' && M === 'POST') { await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(token)).run(); return json({ ok: true }); }
  if (path === '/api/look' && M === 'POST') { const look = cleanLook((await body(req)).look); if (!isMade(look)) return fail('That look didn\'t work.'); await db.prepare('INSERT INTO looks(user_id,look) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET look=excluded.look').bind(me.id, look).run(); return json({ ok: true }); }
  if (path === '/api/recovery' && M === 'POST') return json({ recovery: await setRecovery(db, me.id) });
  if (path === '/api/account/delete' && M === 'POST') {
    const b = await body(req), u = await db.prepare('SELECT * FROM users WHERE id=?').bind(me.id).first(); const l = locked(u); if (l) return l;
    if (!same(await pbkdf2(String(b.pass || ''), u.salt), u.hash)) { await wrongTry(db, u); return fail('Wrong password.', 403); }
    for (const v of (await db.prepare('SELECT id FROM valleys WHERE owner=?').bind(me.id).all()).results) await dropValley(db, env, v.id);
    for (const m of (await db.prepare('SELECT valley FROM members WHERE user_id=?').bind(me.id).all()).results) await tellRoom(env, m.valley, '/role', { uid: me.id, role: null, wipe: true });
    await db.batch([db.prepare('DELETE FROM members WHERE user_id=?').bind(me.id), db.prepare('DELETE FROM sessions WHERE user_id=?').bind(me.id), db.prepare('DELETE FROM looks WHERE user_id=?').bind(me.id), db.prepare('DELETE FROM users WHERE id=?').bind(me.id)]);
    return json({ ok: true });
  }

  if (path === '/api/valleys' && M === 'GET') {
    const r = await db.prepare('SELECT v.id,v.name,m.role,o.name AS owner,(SELECT COUNT(*) FROM members q WHERE q.valley=v.id) AS people FROM members m JOIN valleys v ON v.id=m.valley JOIN users o ON o.id=v.owner WHERE m.user_id=? ORDER BY m.seen DESC,v.id DESC').bind(me.id).all();
    const mine = await db.prepare('SELECT look FROM looks WHERE user_id=?').bind(me.id).first();
    return json({ admin: await isAdmin(), look: mine ? mine.look : null, valleys: r.results, canMake: r.results.filter(v => v.role === 2).length < MAX_VALLEYS });
  }
  if (path === '/api/visits' && M === 'GET') return json({ valleys: (await db.prepare(`SELECT v.id,v.name,o.name AS owner,v.owner AS uid,(SELECT MAX(seen) FROM members WHERE valley=v.id) AS seen ${OPEN_TO} ORDER BY seen DESC LIMIT 40`).bind(me.id).all()).results });
  if (path === '/api/valleys' && M === 'POST') {
    const b = await body(req), name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 24) || `${me.name}'s Valley`;
    if (isRude(name)) return fail('Try a different name for the valley.');
    if ((await db.prepare('SELECT COUNT(*) AS n FROM valleys WHERE owner=?').bind(me.id).first()).n >= MAX_VALLEYS) return fail(`You can have ${MAX_VALLEYS} valleys.`, 403);
    const seed = 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 2000000000, now = Date.now();
    const id = (await db.prepare('INSERT INTO valleys(owner,name,code,seed,created) VALUES(?,?,?,?,?)').bind(me.id, name, letters(6), seed, now).run()).meta.last_row_id;
    await db.prepare('INSERT INTO members(valley,user_id,role,joined,seen) VALUES(?,?,2,?,?)').bind(id, me.id, now, now).run();
    return json({ id, name });
  }
  if (path === '/api/join' && M === 'POST') {
    const v = await db.prepare('SELECT id,name FROM valleys WHERE code=?').bind(plainCode((await body(req)).code)).first(); if (!v) return fail('No valley has that code. Check it with your friend.', 404);
    if (await db.prepare('SELECT 1 AS y FROM members WHERE valley=? AND user_id=?').bind(v.id, me.id).first()) return json({ id: v.id, name: v.name });
    if ((await db.prepare('SELECT COUNT(*) AS n FROM members WHERE valley=?').bind(v.id).first()).n >= MAX_PEOPLE) return fail('That valley is full (8 friends).', 403);
    if ((await db.prepare('SELECT COUNT(*) AS n FROM members WHERE user_id=?').bind(me.id).first()).n >= MAX_JOINED) return fail('You\'re in too many valleys. Leave one first.', 403);
    await db.prepare('INSERT INTO members(valley,user_id,role,joined,seen) VALUES(?,?,0,?,?)').bind(v.id, me.id, Date.now(), Date.now()).run();
    return json({ id: v.id, name: v.name });
  }

  const one = path.match(/^\/api\/valleys\/(\d+)(?:\/(code|role|leave|open|stuff|backups))?$/);
  if (one) {
    const id = +one[1], what = one[2], mine = await db.prepare('SELECT m.role,v.name,v.code FROM members m JOIN valleys v ON v.id=m.valley WHERE m.valley=? AND m.user_id=?').bind(id, me.id).first();
    if (what === 'backups') {
      if (!(mine && mine.role === 2) && !await isAdmin()) return fail('Only the owner can do that.', 403); if (!mine && !await db.prepare('SELECT 1 AS y FROM valleys WHERE id=?').bind(id).first()) return fail('No such valley.', 404);
      if (M === 'GET') return json(await (await tellRoom(env, id, '/backups')).json()); if (M !== 'POST') return fail('Not found.', 404); const b = await body(req); if (!Number.isInteger(b.id)) return fail('Pick a day.');
      return (await (await tellRoom(env, id, '/backups', { id: b.id, bags: !!b.bags })).json()).ok ? json({ ok: true }) : fail('That copy isn\'t there any more. Nothing was changed.', 404);
    }
    if (!mine) return fail('You\'re not part of that valley.', 403); const owner = mine.role === 2;
    if (!what && M === 'GET') {
      const people = (await db.prepare('SELECT u.id,u.name,m.role FROM members m JOIN users u ON u.id=m.user_id WHERE m.valley=? ORDER BY m.role DESC,m.joined').bind(id).all()).results;
      return json({ id, name: mine.name, role: mine.role, code: owner ? mine.code : null, open: !!(await db.prepare('SELECT 1 AS y FROM open_valleys WHERE valley=?').bind(id).first()), people });
    }
    if (what === 'stuff') { const r = await tellRoom(env, id, '/stuff', { uid: me.id, d: M === 'POST' ? (await body(req)).d || null : undefined }), o = await r.json(); return o.busy ? fail('That valley is open on another device.', 409) : o.ok ? json({ d: o.d }) : fail('That didn\'t save.'); }
    if (what === 'leave' && M === 'POST') { if (owner) return fail('You own this valley. Delete it instead.'); await db.prepare('DELETE FROM members WHERE valley=? AND user_id=?').bind(id, me.id).run(); await tellRoom(env, id, '/role', { uid: me.id, role: null }); return json({ ok: true }); }
    if (!owner) return fail('Only the owner can do that.', 403);
    if (what === 'code' && M === 'POST') { const code = letters(6); await db.prepare('UPDATE valleys SET code=? WHERE id=?').bind(code, id).run(); return json({ code }); }
    if (what === 'open' && M === 'POST') { const on = !!(await body(req)).on; await db.prepare(on ? 'INSERT INTO open_valleys(valley) VALUES(?) ON CONFLICT(valley) DO NOTHING' : 'DELETE FROM open_valleys WHERE valley=?').bind(id).run(); if (!on) await tellRoom(env, id, '/shut'); return json({ open: on }); }
    if (what === 'role' && M === 'POST') {
      const b = await body(req), uid = +b.user, role = b.role == null ? null : b.role ? 1 : 0; if (!Number.isInteger(uid) || uid === me.id) return fail('Pick somebody else.');
      await (role == null ? db.prepare('DELETE FROM members WHERE valley=? AND user_id=?').bind(id, uid) : db.prepare('UPDATE members SET role=? WHERE valley=? AND user_id=? AND role<2').bind(role, id, uid)).run();
      await tellRoom(env, id, '/role', { uid, role }); return json({ ok: true });
    }
    if (!what && M === 'DELETE') { await dropValley(db, env, id); return json({ ok: true }); }
  }

  if (path === '/api/report' && M === 'POST') {
    const b = await body(req), who = String(b.who || '').slice(0, 40), text = String(b.text || '').slice(0, 300), now = Date.now(); if (!who) return fail('Who?');
    const last = await db.prepare('SELECT MAX(at) AS t FROM reports WHERE reporter=?').bind(me.name).first(); if (last && last.t && now - last.t < 10000) return fail('One report every 10 seconds, please.', 429);
    await db.prepare('INSERT INTO reports(at,reporter,who,t) VALUES(?,?,?,?)').bind(now, me.name, who, text).run(); return json({ ok: true });
  }
  if (path.startsWith('/api/admin/')) {
    if (!await isAdmin()) return fail('Not allowed.', 403);
    if (path === '/api/admin/usage') return json({ days: (await db.prepare('SELECT day,k,n FROM usage ORDER BY day DESC LIMIT 60').all()).results, free: { req: 100000, dor: 100000, dos: 13000 }, players: (await db.prepare('SELECT COUNT(*) AS n FROM users').first()).n, valleys: (await db.prepare('SELECT COUNT(*) AS n FROM valleys').first()).n, played: (await db.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM members WHERE seen>?').bind(Date.now() - 864e5).first()).n });
    if (path === '/api/admin/valleys') return json({ valleys: (await db.prepare('SELECT v.id,v.name,o.name AS owner FROM valleys v JOIN users o ON o.id=v.owner WHERE o.name=? ORDER BY v.id').bind(new URL(req.url).searchParams.get('owner') || '').all()).results });
    if (path === '/api/admin/reports') return json({ reports: (await db.prepare('SELECT at,reporter,who,t FROM reports ORDER BY id DESC LIMIT 200').all()).results });
  }
  return fail('Not found.', 404);
}

export default {
  async fetch(req, env, ctx) {
    const path = new URL(req.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(req);
    try { return await api(req, env, ctx, path); } catch (e) { console.error(path, e && e.stack || e); return fail('Something went wrong on our side. Try again in a moment.', 500); }
  }
};
