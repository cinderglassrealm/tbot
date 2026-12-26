// A small stand-in for Cloudflare (Worker + D1 + Durable Objects), so the real server code can be tested here.
// node tests/fake-cloudflare.mjs <folder> <port>      POST /__sleep puts every valley to sleep, as Cloudflare does to quiet ones.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { DatabaseSync } from 'node:sqlite';
const need = ['../package.json', '/opt/npm-tools/package.json'].map(p => createRequire(new URL(p, import.meta.url))); let WS; for (const r of need) { try { WS = r('ws'); break; } catch (_) {} }
const root = path.resolve(process.argv[2]), port = +process.argv[3] || 8787, quiet = { waitUntil(p) { Promise.resolve(p).catch(e => console.error('waitUntil', e)); } };

const RealResponse = globalThis.Response;
globalThis.Response = class extends RealResponse { constructor(b, i = {}) { if (i.status === 101) { super(null, { headers: i.headers }); Object.defineProperty(this, 'status', { value: 101 }); this.webSocket = i.webSocket; } else super(b, i); } static json(o, i) { return new Response(JSON.stringify(o), { ...i, headers: { 'content-type': 'application/json' } }); } };
globalThis.WebSocketRequestResponsePair = class { constructor(a, b) { this.a = a; this.b = b; } };
class Side {                                      // the server's end of a connection
  constructor() { this.readyState = 1; this.held = []; this.tag = null; }
  send(t) { if (this.readyState !== 1) throw new Error('closed'); if (this.out) this.out.send(t); else this.held.push(t); }
  close(code) { if (this.readyState > 1) return; this.readyState = 2; const go = () => this.out && this.out.close(code || 1000); if (this.out) go(); else this.onOut = go; }
  serializeAttachment(v) { const t = JSON.stringify(v); if (t.length > 2048) throw new Error('attachment too big'); this.tag = t; }
  deserializeAttachment() { return this.tag ? JSON.parse(this.tag) : null; }
  attach(out) { this.out = out; for (const t of this.held) out.send(t); this.held = []; if (this.onOut) this.onOut(); }
}
globalThis.WebSocketPair = class { constructor() { const s = new Side(); this[0] = { side: s }; this[1] = s; } };

const { default: worker, ValleyRoom } = await import(path.join(root, '_worker.js'));
const d1 = new DatabaseSync(':memory:');
const stmt = (q, args = []) => ({ bind: (...a) => stmt(q, a), async first() { return d1.prepare(q).get(...args) ?? null; }, async all() { return { results: d1.prepare(q).all(...args) }; }, async run() { const r = d1.prepare(q).run(...args); return { success: true, meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } }; } });
const DB = { prepare: (q) => stmt(q), async batch(l) { d1.exec('BEGIN'); try { const o = []; for (const s of l) o.push(await s.run()); d1.exec('COMMIT'); return o; } catch (e) { d1.exec('ROLLBACK'); throw e; } } };

const rooms = new Map();
function room(name) {
  let r = rooms.get(name); if (r) return r; let db = new DatabaseSync(':memory:'); const socks = new Set();
  const ctx = {
    waitUntil: quiet.waitUntil, abort() { r.obj = null; }, getWebSockets: () => [...socks], setWebSocketAutoResponse(p) { r.auto = p; }, acceptWebSocket(s) { socks.add(s); },
    storage: { sql: { exec(q, ...a) { const s = db.prepare(q); return /^\s*select/i.test(q) ? s.all(...a) : (s.run(...a), []); } }, async deleteAll() { db = new DatabaseSync(':memory:'); } }
  };
  r = { socks, obj: null, get() { return this.obj || (this.obj = new ValleyRoom(ctx, env)); } }; rooms.set(name, r); return r;
}
const env = { DB, VALLEYS: { idFromName: (n) => n, get: (n) => ({ async fetch(a, b) { return room(n).get().fetch(a instanceof Request ? a : new Request(a, b)); } }) }, ASSETS: { async fetch(req) {
  let p = decodeURIComponent(new URL(req.url).pathname); if (p === '/') p = '/index.html'; const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || path.basename(f).startsWith('_')) return new Response('Not found', { status: 404 });
  return new Response(fs.readFileSync(f), { headers: { 'content-type': { '.html': 'text/html', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }[path.extname(f)] || 'text/plain' } });
} } };

const wss = new WS.Server({ noServer: true, handleProtocols: () => 'tb' });
http.createServer(async (q, res) => {
  const parts = []; for await (const c of q) parts.push(c);
  if (q.url === '/__sleep') { for (const r of rooms.values()) if (r.obj && !r.obj.timer) r.obj = null; else if (r.obj) { r.obj.flush(); r.obj = null; } res.end('ok'); return; }
  const r = await worker.fetch(new Request(`http://localhost:${port}${q.url}`, { method: q.method, headers: q.headers, body: ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(parts) }), env, quiet);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).on('upgrade', async (q, sock, head) => {
  const id = (q.url.match(/valleys\/(\d+)/) || [])[1], h = new Headers(); for (const [k, v] of Object.entries(q.headers)) h.set(k, v);
  const r = await worker.fetch({ url: `http://localhost:${port}${q.url}`, method: 'GET', headers: h }, env, quiet);
  if (r.status !== 101) { sock.write(`HTTP/1.1 ${r.status} No\r\nConnection: close\r\n\r\n`); sock.destroy(); return; }
  const side = r.webSocket.side, rm = room('v' + id);
  wss.handleUpgrade(q, sock, head, (out) => {
    side.attach(out);
    out.on('message', (d, bin) => { const t = String(d); if (rm.auto && t === rm.auto.a) { out.send(rm.auto.b); return; } try { rm.get().webSocketMessage(side, bin ? d : t); } catch (e) { console.error('MESSAGE FAILED', e); } });
    out.on('close', (c) => { side.readyState = 3; rm.socks.delete(side); try { rm.get().webSocketClose(side, c); } catch (e) { console.error('CLOSE FAILED', e); } });
  });
}).listen(port, () => console.log('fake cloudflare on', port));
