// One valley, live. Cloudflare keeps one copy of this per valley, and everyone playing there is connected to it.
// It holds the real world: phones ask to do things, this checks and does them, then tells everybody.
import { cleanLook, isMade } from '../js/looks.js';
import { Valley, MINUTES_PER_SECOND, chestable } from '../js/valley.js';
import { readPet, writePet } from '../js/critters.js';
import { isRude } from './names.js';

/* global __BUILD__ */
export const MAX_ONLINE = 9;                       // the owner and eight friends
const DAY = 864e5, PART = 600000, KEEP_NEW = 6, KEEP_DAYS = 7;      // copies: the newest few, and the last one from each of the past seven days
const FLUSH_MS = 3000, STUFF_MAX = 40000, CHAT_KEEP = 25;
const tidy = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
const mild = (t) => t.split(' ').map(w => isRude(w) ? '*'.repeat(w.length) : w).join(' ');
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : 0));

export class ValleyRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql; this.valley = null; this.dirty = new Set(); this.stateDirty = false; this.timer = null; this.use = { dor: 0, dos: 0 }; this.lastBeat = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));       // answers "still there?" without waking anything
    this.sql.exec('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS edits(k TEXT PRIMARY KEY, d TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS people(uid INTEGER PRIMARY KEY, d TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS backups(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, day INTEGER, season INTEGER, why TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS backup_parts(id INTEGER, n INTEGER, d TEXT, PRIMARY KEY(id, n))');
  }

  // ---- storage
  get(k) { const r = [...this.sql.exec('SELECT v FROM kv WHERE k=?', k)][0]; return r ? JSON.parse(r.v) : null; }
  set(k, v) { this.sql.exec('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', k, JSON.stringify(v)); }

  // ---- copies of the whole valley (land, chests, animals, town, and everyone's own things), so a bad day can be undone.
  // Taken each morning, when nobody's been in for a day, and just before going back to an older one. Made from what's stored, so they're exact
  backup(why) {
    const valley = this.get('valley'); if (!valley) return 0; const text = JSON.stringify({ valley, clock: this.get('clock'), edits: [...this.sql.exec('SELECT k,d FROM edits')].map(r => [r.k, r.d]), people: [...this.sql.exec('SELECT uid,d FROM people')].map(r => [r.uid, r.d]) });
    this.sql.exec('INSERT INTO backups(at,day,season,why) VALUES(?,?,?,?)', Date.now(), valley.day, valley.season, why); const id = [...this.sql.exec('SELECT MAX(id) AS id FROM backups')][0].id;
    for (let at = 0, n = 0; at < text.length; n++) { let to = Math.min(text.length, at + PART); const c = text.charCodeAt(to); if (c >= 0xDC00 && c <= 0xDFFF) to--; this.sql.exec('INSERT INTO backup_parts(id,n,d) VALUES(?,?,?)', id, n, text.slice(at, to)); at = to; }      // never cut through the middle of an emoji
    const all = this.backups(), days = new Set(); all.forEach((b, i) => { const d = Math.floor(b.at / DAY), last = !days.has(d); days.add(d); if (i >= KEEP_NEW && !(last && Date.now() - b.at < KEEP_DAYS * DAY)) { this.sql.exec('DELETE FROM backups WHERE id=?', b.id); this.sql.exec('DELETE FROM backup_parts WHERE id=?', b.id); } }); return id;
  }
  backups() { return [...this.sql.exec('SELECT id,at,day,season,why FROM backups ORDER BY id DESC')].map(r => ({ id: r.id, at: r.at, day: r.day, season: r.season, why: r.why })); }
  // Puts the valley back as it was. Everyone keeps their own bag and gold unless `bags` is set. Everybody comes back in fresh
  rollBack(id, bags) {
    const parts = [...this.sql.exec('SELECT d FROM backup_parts WHERE id=? ORDER BY n', id)].map(r => r.d); if (!parts.length) return false; let old; try { old = JSON.parse(parts.join('')); } catch (_) { return false; } if (!old.valley || !Array.isArray(old.edits)) return false;
    if (this.valley) this.flush(); this.backup('before'); clearTimeout(this.timer); this.timer = null; this.dirty.clear(); this.stateDirty = false;
    this.sql.exec('DELETE FROM edits WHERE 1'); for (const [k, d] of old.edits) this.sql.exec('INSERT INTO edits(k,d) VALUES(?,?)', k, d); this.set('valley', old.valley); this.set('clock', { minutes: (old.clock && old.clock.minutes) || old.valley.minutes || 480, at: 0 });
    if (bags) for (const [uid, d] of old.people || []) this.sql.exec('INSERT INTO people(uid,d) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET d=excluded.d', uid, d);
    for (const q of this.here()) { q.ws.serializeAttachment({ ...q.p, gone: true }); this.send(q.ws, { t: 'back', bags: !!bags }); try { q.ws.close(4005, 'back'); } catch (_) {} } this.valley = null; return true;
  }

  // Brings the valley into memory (the first time, or after Cloudflare put a quiet valley to sleep)
  open(seed) {
    if (this.valley) return;
    const saved = this.get('valley'), last = saved && this.backups()[0]; if (saved && (!last || Date.now() - last.at > DAY * 0.8)) { try { this.backup('open'); } catch (e) { console.error('backup', e); } }
    const v = new Valley(saved ? saved.seed : seed);
    if (saved) v.fromSave(saved, [...this.sql.exec('SELECT d FROM edits')].map(r => JSON.parse(r.d)));
    if (v.moved) { for (const e of v.world.edits.values()) this.dirty.add(e.cx + ',' + e.cz); this.stateDirty = true; this.later(); }     // the town grew: save it the new way
    this.valley = v; this.chat = this.get('chat') || [];
    this.clock = this.get('clock') || { minutes: v.minutes, at: 0 };       // at = when `minutes` was right, 0 while time is stopped
    if (this.clock.at && !this.here().length) this.clock.at = 0;            // we were restarted while nobody was here
    v.world.onChange = (x, y, z) => { this.dirty.add((x >> 4) + ',' + (z >> 4)); this.later(); };
    if (!saved) { this.stateDirty = true; this.flush(); }
  }
  minutes() { const c = this.clock; return (c.minutes + (c.at ? (Date.now() - c.at) / 1000 * MINUTES_PER_SECOND : 0)) % 1440; }
  setClock(minutes, running) { this.clock = { minutes, at: running ? Date.now() : 0 }; this.set('clock', this.clock); this.valley.minutes = minutes; }

  later() { if (!this.timer) this.timer = setTimeout(() => this.flush(), FLUSH_MS); }
  flush() {
    clearTimeout(this.timer); this.timer = null; if (!this.valley) return;
    const w = this.valley.world;
    if (this.dirty.size) { for (const e of w.edits.values()) { const k = e.cx + ',' + e.cz; if (this.dirty.has(k)) this.sql.exec('INSERT INTO edits(k,d) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET d=excluded.d', k, JSON.stringify([e.cx, e.cz, [...e.cells].flat()])); } this.dirty.clear(); }
    if (this.stateDirty) { this.valley.minutes = this.minutes(); this.set('valley', this.valley.toSave()); this.stateDirty = false; }
    if (w.chunks.size > 500) for (const c of [...w.chunks.values()]) w.forget(c.cx, c.cz);   // they can always be made again
    if (this.clock.at) this.setClock(this.minutes(), true);
    this.countUse();
  }
  countUse() {
    const { dor, dos } = this.use; if (!this.env.DB || (dor < 5 && dos < 5)) return; this.use = { dor: 0, dos: 0 };
    const day = new Date().toISOString().slice(0, 10), q = 'INSERT INTO usage(day,k,n) VALUES(?,?,?) ON CONFLICT(day,k) DO UPDATE SET n=n+excluded.n';
    this.ctx.waitUntil(this.env.DB.batch([['dor', dor], ['dos', dos]].map(([k, n]) => this.env.DB.prepare(q).bind(day, k, Math.round(n * 100) / 100))).catch(() => {}));
  }
  beat() { const now = Date.now(); this.use.dor += 0.05; this.use.dos += Math.min(10, (now - this.lastBeat) / 1000) * 0.128; this.lastBeat = now; }

  // ---- people
  who(ws) { try { return ws.deserializeAttachment(); } catch (_) { return null; } }
  here() { return this.ctx.getWebSockets().map(ws => ({ ws, p: this.who(ws) })).filter(q => q.p && !q.p.gone && q.ws.readyState <= 1); }
  send(ws, o) { try { ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (_) {} }
  all(o, except) { const t = JSON.stringify(o); for (const q of this.here()) if (q.ws !== except) this.send(q.ws, t); }
  card(p) { return { u: p.uid, n: p.name, l: p.look || 0, p: p.at || null, z: !!p.asleep, r: p.role, e: p.pet || '', v: p.visit ? 1 : 0 }; }
  petOf(d) { const l = d && d.life && d.life.pet, q = l && readPet(`${l.kind},${l.col},${tidy(l.name, 14)}`); return q ? writePet({ ...q, name: mild(q.name) }) : ''; }

  async fetch(req) {
    const h = req.headers, path = new URL(req.url).pathname;
    if (path === '/ws') {
      const p = { uid: +h.get('x-uid'), name: decodeURIComponent(h.get('x-name')), role: +h.get('x-role'), look: 0, at: null, asleep: false }; if (h.get('x-visit')) p.visit = true;
      this.open(+h.get('x-seed'));
      const old = this.here().filter(q => q.p.uid === p.uid);
      if (!old.length && this.here().length >= (p.visit ? MAX_ONLINE - 2 : MAX_ONLINE)) return new Response('full', { status: 409 });
      for (const q of old) { q.ws.serializeAttachment({ ...q.p, gone: true }); try { q.ws.close(4001, 'elsewhere'); } catch (_) {} }
      const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]];
      this.ctx.acceptWebSocket(server);
      if (!this.clock.at) this.setClock(this.minutes(), true);
      const stuff = p.visit ? null : [...this.sql.exec('SELECT d FROM people WHERE uid=?', p.uid)][0];
      const own = cleanLook(h.get('x-look') || 0); if (isMade(own)) p.look = own; else if (stuff) { try { p.look = cleanLook(JSON.parse(stuff.d).look); } catch (_) {} }      // one look for every valley; before that was made, the one kept here
      if (stuff) { try { p.pet = this.petOf(JSON.parse(stuff.d)); } catch (_) {} }
      server.serializeAttachment(p); this.beat();

      const v = this.valley; v.minutes = this.minutes();
      const { seed, gen, ...rest } = v.toSave();
      this.send(server, { t: 'hi', build: __BUILD__, you: p.uid, role: p.role, visit: !!p.visit, now: Date.now(), seed, gen, valley: rest, stuff: stuff ? JSON.parse(stuff.d) : null, look: isMade(own) ? own : null, slimes: v.slimes, people: this.here().filter(q => q.p.uid !== p.uid).map(q => this.card(q.p)), chat: this.chat });
      let part = [], size = 0;                                          // the changed land, in pieces
      for (const e of v.world.edits.values()) { const one = [e.cx, e.cz, [...e.cells].flat()]; part.push(one); size += one[2].length; if (size > 24000) { this.send(server, { t: 'land', l: part }); part = []; size = 0; } }
      this.send(server, { t: 'land', l: part, end: true });
      const box = this.get('post' + p.uid); if (box) { this.sql.exec('DELETE FROM kv WHERE k=?', 'post' + p.uid); for (const g of box) this.send(server, g); }
      this.all({ t: 'in', p: this.card(p) }, server); this.tellBeds();
      return new Response(null, { status: 101, webSocket: client, headers: { 'sec-websocket-protocol': 'tb' } });
    }
    if (path === '/role') {                                             // the owner changed what someone may do
      const { uid, role, wipe } = await req.json(); if (wipe) this.sql.exec('DELETE FROM people WHERE uid=?', uid);
      for (const q of this.here()) if (q.p.uid === uid) {
        if (role == null) { q.ws.serializeAttachment({ ...q.p, gone: true }); this.send(q.ws, { t: 'out' }); try { q.ws.close(4003, 'removed'); } catch (_) {} this.gone(q.p); }
        else { q.ws.serializeAttachment({ ...q.p, role }); this.send(q.ws, { t: 'role', role }); this.all({ t: 'in', p: this.card({ ...q.p, role }) }, q.ws); this.tellBeds(); }
      }
      return new Response('ok');
    }
    if (path === '/shut') { for (const q of this.here()) if (q.p.visit) { q.ws.serializeAttachment({ ...q.p, gone: true }); this.send(q.ws, { t: 'out' }); try { q.ws.close(4004, 'closed'); } catch (_) {} this.gone(q.p); } return new Response('ok'); }
    if (path === '/stuff') {                                            // somebody's own things, while they're out visiting somewhere else
      const { uid, d } = await req.json(), was = [...this.sql.exec('SELECT d FROM people WHERE uid=?', uid)][0]; if (d === undefined) return Response.json({ ok: true, d: was ? JSON.parse(was.d) : null });
      if (this.here().some(q => q.p.uid === uid)) return Response.json({ busy: true }); const text = d && typeof d === 'object' && !Array.isArray(d) ? JSON.stringify(d) : ''; if (!text || text.length > STUFF_MAX) return Response.json({ ok: false });
      this.sql.exec('INSERT INTO people(uid,d) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET d=excluded.d', uid, text); return Response.json({ ok: true });
    }
    if (path === '/backups') { const { id, bags } = await req.json(); if (id === undefined) return Response.json({ list: this.backups() }); return Response.json({ ok: this.rollBack(id, bags) }); }
    if (path === '/online') return Response.json(this.here().map(q => q.p.uid));
    if (path === '/delete') { for (const q of this.here()) { q.ws.serializeAttachment({ ...q.p, gone: true }); this.send(q.ws, { t: 'out' }); try { q.ws.close(4003, 'gone'); } catch (_) {} } this.valley = null; clearTimeout(this.timer); this.timer = null; await this.ctx.storage.deleteAll(); this.ctx.abort && setTimeout(() => this.ctx.abort('deleted'), 100); return new Response('ok'); }
    return new Response('?', { status: 404 });
  }

  webSocketMessage(ws, raw) {
    const p = this.who(ws); if (!p || p.gone || typeof raw !== 'string' || raw.length > STUFF_MAX + 200) return;
    let m; try { m = JSON.parse(raw); } catch (_) { return; } if (!m || typeof m !== 'object') return;
    this.open(1); this.beat();
    const keep = () => ws.serializeAttachment(p);

    if (m.t === 'p') {                                                  // moved
      if (!Array.isArray(m.p)) return;
      p.at = [num(m.p[0], -512, 4000), num(m.p[1], -40, 80), num(m.p[2], -512, 1400), num(m.p[3], -1e4, 1e4), num(m.p[4], 0, 15) | 0, num(m.p[5], 0, 9) | 0]; keep();
      this.all({ t: 'p', u: p.uid, p: p.at }, ws);
    } else if (m.t === 'a') {                                           // did something
      const spot = p.at ? { x: p.at[0], y: p.at[1], z: p.at[2] } : {};
      const tooFast = this.tooFast(p.uid), r = tooFast ? { ok: false, why: 'fast' } : this.valley.apply(m.a, { trusted: p.role > 0, uid: p.uid, name: p.name, ...spot }), d = this.valley.takeDelta();
      if (d) { this.stateDirty = true; this.later(); if (d.v) d.v.minutes = this.minutes(); this.all({ t: 'd', d, u: p.uid }, ws); }
      if (r.ok && m.a.t === 'gift' && !this.gift(p, m.a.to, m.a.i, m.a.n)) { r.ok = false; r.why = 'nobody'; }
      for (const u of r.share || []) this.gift(p, u, r.crop, r.n, 'giant');
      this.send(ws, { t: 'r', n: m.n, r, d: d || undefined, fix: r.ok ? undefined : this.valley.truthNear(m.a || {}) });
    } else if (m.t === 'stuff') {                                       // their own bag, gold and so on
      if (!m.d || typeof m.d !== 'object') return;
      const look = cleanLook(m.d.look); const pet = this.petOf(m.d); if (look !== p.look || pet !== (p.pet || '')) { p.look = look; p.pet = pet; keep(); this.all({ t: 'in', p: this.card(p) }, ws); } if (p.visit) return;      // a visitor's things are kept in their own valley
      if (!m.d.life) { const was = [...this.sql.exec('SELECT d FROM people WHERE uid=?', p.uid)][0], old = was && JSON.parse(was.d); if (old && old.life) m.d.life = old.life; }     // a tab left open from an older version doesn't know about skills and quests
      this.sql.exec('INSERT INTO people(uid,d) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET d=excluded.d', p.uid, JSON.stringify(m.d));
    } else if (m.t === 'help') {                                       // lending a hand with a big fish
      for (const q of this.here()) if (q.p.uid === m.to) this.send(q.ws, { t: 'help', u: p.uid, n: p.name });
    } else if (m.t === 'say') {
      const now = Date.now(), text = mild(tidy(m.m, 140)); if (!text || now - (p.said || 0) < 800) return;
      p.said = now; keep(); const line = { n: p.name, u: p.uid, m: text, at: now };
      this.chat.push(line); if (this.chat.length > CHAT_KEEP) this.chat.shift(); this.set('chat', this.chat); this.all({ t: 'say', l: line });
    } else if (m.t === 'bed') {
      p.asleep = !!m.on; keep(); this.all({ t: 'in', p: this.card(p) }, ws);
      const crew = this.crew(); if (crew.length && crew.every(q => q.p.asleep)) this.morning(); else this.tellBeds();
    }
  }

  // Hands something over. If they aren't here it waits for them
  gift(from, to, i, n, why) {
    if (to === from.uid || !(chestable(i) || i === 'chests')) return false; const g = { t: 'gift', f: from.name, u: from.uid, i, n, why }, there = this.here().filter(q => q.p.uid === to); if (there.length) { this.send(there[0].ws, g); return true; }
    if (![...this.sql.exec('SELECT uid FROM people WHERE uid=?', to)].length) return false; const box = this.get('post' + to) || []; if (box.length >= 60) return false; box.push(g); this.set('post' + to, box); return true;
  }

  // Everyone who counts toward ending the day: people who can build here, or everyone if none of them are on
  crew() { const all = this.here(), b = all.filter(q => q.p.role > 0); return b.length ? b : []; }
  tellBeds() { const c = this.crew(); this.all({ t: 'bed', n: c.filter(q => q.p.asleep).length, of: c.length }); }
  morning() {
    const report = this.valley.newDay(), d = this.valley.takeDelta(); this.sql.exec("DELETE FROM edits WHERE CAST(k AS INTEGER) >= 188");       // the Burrow starts over
    this.setClock(this.valley.minutes, true); this.stateDirty = true;
    for (const q of this.here()) if (q.p.asleep) q.ws.serializeAttachment({ ...q.p, asleep: false });
    this.all({ t: 'day', d, report }); this.flush(); try { this.backup('morning'); } catch (e) { console.error('backup', e); }
  }

  tooFast(uid) {
    const now = Date.now(), b = (this.pace || (this.pace = new Map())).get(uid) || { n: 40, at: now };
    b.n = Math.min(40, b.n + (now - b.at) / 1000 * 15); b.at = now; this.pace.set(uid, b); if (b.n < 1) return true; b.n--; return false;
  }

  gone(p) {
    if (this.here().some(q => q.p.uid === p.uid)) return;
    this.all({ t: 'off', u: p.uid });
    const crew = this.crew();
    if (!this.here().length) { this.setClock(this.minutes(), false); this.stateDirty = true; this.flush(); }     // time stops when nobody is here
    else if (crew.length && crew.every(q => q.p.asleep)) this.morning(); else this.tellBeds();
  }
  webSocketClose(ws) { try { ws.close(); } catch (_) {} const p = this.who(ws); if (!p || p.gone) return; this.open(1); try { ws.serializeAttachment({ ...p, gone: true }); } catch (_) {} this.gone(p); }
  webSocketError(ws) { this.webSocketClose(ws); }
}
