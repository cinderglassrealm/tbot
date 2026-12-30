// The map: land you've walked near, who's where, and your own pins. Tap a spot to walk there.
// The land is worked out from the seed, one 16x16 picture at a time, and only redrawn where something was built.
import { B, columnAt, WORLD_LIMIT } from './world.js';
import { placeOf, PLACES } from './places.js';

const SIDE = 64, HALF = 32, NEAR = 3;                       // the valley is 64 by 64 chunks; walking uncovers this many around you
const BLOCK_COL = { [B.PLANKS]: '#c39461', [B.COBBLE]: '#b9b2a6', [B.BRICK]: '#b5604a', [B.PLASTER]: '#efe4cf', [B.TILE]: '#5f8ba0', [B.TILLED]: '#8a5f3f', [B.WET_TILLED]: '#6a4730', [B.HOUSE_PART]: '#c4694f', [B.GLASS]: '#cfe9f0', [B.WOOD]: '#7d5a3a', [B.SAND]: '#ead9a4', [B.DIRT]: '#a87b52', [B.STONE]: '#a5a6a4', [B.WATER]: '#5cb0d3', [B.SNOW]: '#f2f5f7', [B.CHEST]: '#a86f3c', [B.CAMPFIRE]: '#f29b4b', [B.HAY]: '#e6c35c', [B.RUG]: '#c8505a', [B.LEAVES]: '#4f8a4a' };
const rgb = (h) => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
for (const k in BLOCK_COL) BLOCK_COL[k] = rgb(BLOCK_COL[k]);
const LAND = [{ meadow: '#a3cf72', forest: '#78ad5e', highland: '#a9b48c', dunes: '#ecdba6' }, { meadow: '#b1cc62', forest: '#6da352', highland: '#b0b283', dunes: '#f0dca0' }, { meadow: '#d9b45f', forest: '#c98a4b', highland: '#bba278', dunes: '#e8d2a0' }, { meadow: '#eaf0f2', forest: '#cfdfdc', highland: '#dde3e8', dunes: '#efe9d8' }].map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, rgb(v)])));
const WATER = rgb('#5cb0d3'), DEEP = rgb('#3f93bd'), PEAK = rgb('#f3f6f8'), ROCK = rgb('#a9aaa6');

// Which chunks you've been near, kept as a short piece of text
export function readSeen(t) { const a = new Uint8Array(SIDE * SIDE / 8); try { const s = atob(t || ''); for (let i = 0; i < Math.min(a.length, s.length); i++) a[i] = s.charCodeAt(i); } catch (_) {} return a; }
export const writeSeen = (a) => btoa(String.fromCharCode(...a));

const X = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const PIN_ICONS = ['📍', '⭐', '🍄', '💎', '🐟', '🏕️'];

export function createMap(G) {
  const el = document.getElementById('map'), cv = document.getElementById('map-canvas'), pins = document.getElementById('map-pins'), sheet = document.getElementById('map-sheet'), c2 = cv.getContext('2d');
  let on = false, seen = null, seenText = null, tiles = new Map(), stamp = '', cx = 18, cz = 18, px = 6, spot = null, moved = 0, dirty = true;
  const fingers = new Map(); let pinch = null;

  const life = () => G.state.life;
  const load = () => { if (life().seen !== seenText) { seenText = life().seen || ''; seen = readSeen(seenText); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) mark(a, b); } };
  const bit = (a, b) => (a + HALF) + (b + HALF) * SIDE, been = (a, b) => a >= -HALF && a < HALF && b >= -HALF && b < HALF && (seen[bit(a, b) >> 3] >> (bit(a, b) & 7)) & 1;
  function mark(a, b) { if (a < -HALF || a >= HALF || b < -HALF || b >= HALF) return false; const i = bit(a, b), was = seen[i >> 3]; seen[i >> 3] |= 1 << (i & 7); return was !== seen[i >> 3]; }
  // Called now and then as you walk
  function explore(x, z) {
    if (placeOf(x, z) !== 'valley') return; load(); const a = Math.floor(x) >> 4, b = Math.floor(z) >> 4; let news = false;
    for (let i = -NEAR; i <= NEAR; i++) for (let j = -NEAR; j <= NEAR; j++) if (i * i + j * j <= NEAR * NEAR + 1 && mark(a + i, b + j)) news = true;
    if (news) { seenText = life().seen = writeSeen(seen); dirty = true; }
  }

  // ---- drawing the land
  function tile(a, b) {
    const w = G.world, far = a * 16 >= 1000, key = a + ',' + b, e = w.edits.get((a + 2048) * 4096 + (b + 2048)), home = a >= 0 && a < 3 && b >= 0 && b < 3, rev = e ? [...e.cells].length : 0, old = tiles.get(key); if (old && old.rev === rev) return old.cv;
    const cv1 = document.createElement('canvas'); cv1.width = cv1.height = 16; const g = cv1.getContext('2d'), im = g.createImageData(16, 16), season = LAND[G.state.seasonIdx], real = far || e || home ? w.chunk(a, b) : null, h = new Int16Array(17 * 17), col = [];
    for (let z = -1; z < 16; z++) for (let x = -1; x < 16; x++) {
      const wx = a * 16 + x, wz = b * 16 + z; let top, c = null;
      if (real) { let y = 47; const bl = (q) => w.getBlock(wx, q, wz); while (y > -30 && (bl(y) === B.AIR || bl(y) === B.TORCH)) y--; top = y; const id = bl(y); c = BLOCK_COL[id] || (id === B.GRASS ? null : id > 9 && id !== B.LEAVES ? BLOCK_COL[B.PLANKS] : null); if (id === B.DEEPSTONE) c = ROCK; if (far && id === B.AIR) c = [30, 26, 34]; if (far && !c) c = season.meadow; }
      else { const q = columnAt(wx, wz, w.seed); top = q.water ? 8 : q.top; if (q.water) c = q.top < 5 ? DEEP : WATER; else if (q.shore) c = season.dunes; else if (q.biome === 'highland' && q.top > 24) c = PEAK; else if (q.biome === 'highland' && q.top > 19) c = ROCK; }
      h[x + 1 + (z + 1) * 17] = top; if (x >= 0 && z >= 0) col.push(c || season[columnAt(wx, wz, w.seed).biome] || season.meadow);
    }
    for (let i = 0; i < 256; i++) { const x = i & 15, z = i >> 4, d = h[x + 1 + (z + 1) * 17] - (h[x + (z + 1) * 17] + h[x + 1 + z * 17]) / 2, k = 1 + Math.max(-0.22, Math.min(0.16, d * 0.07)); for (let q = 0; q < 3; q++) im.data[i * 4 + q] = col[i][q] * k; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); tiles.set(key, { cv: cv1, rev }); return cv1;
  }
  const toScreen = (x, z) => [cv.clientWidth / 2 + (x - cx) * px, cv.clientHeight / 2 + (z - cz) * px], toLand = (sx, sy) => [cx + (sx - cv.clientWidth / 2) / px, cz + (sy - cv.clientHeight / 2) / px];
  const here = () => { const p = G.player, w = placeOf(p.x, p.z); return w === 'valley' ? { x: p.x, z: p.z } : w === 'house' ? { x: 8.5, z: 16.5 } : w === 'burrow' ? { x: 31, z: 4 } : { x: p.x, z: p.z }; };

  function frame() {
    if (!on) return; const now = `${G.world.seed}:${G.state.seasonIdx}`; if (now !== stamp) { stamp = now; tiles.clear(); dirty = true; } load();
    const q = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * q), h = Math.round(cv.clientHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = true; }
    if (dirty) {
      dirty = false; const t0 = performance.now(), size = 16 * px * q; c2.fillStyle = placeOf(cx, cz) === 'cove' ? '#5cb0d3' : '#e9dcc0'; c2.fillRect(0, 0, w, h); c2.imageSmoothingEnabled = px < 2.5;
      const [x0, z0] = toLand(0, 0), [x1, z1] = toLand(cv.clientWidth, cv.clientHeight), cove = placeOf(cx, cz) === 'cove';
      for (let b = Math.floor(z0) >> 4; b <= Math.floor(z1) >> 4; b++) for (let a = Math.floor(x0) >> 4; a <= Math.floor(x1) >> 4; a++) {
        if (cove ? !G.world.within(a * 16, b * 16) : !been(a, b)) continue; const have = tiles.has(a + ',' + b); if (!have && performance.now() - t0 > 14) { dirty = true; continue; }
        const [sx, sy] = toScreen(a * 16, b * 16); c2.drawImage(tile(a, b), Math.floor(sx * q), Math.floor(sy * q), Math.ceil(size) + 1, Math.ceil(size) + 1);
        // Soft edges where you haven't been
        if (!cove) { c2.fillStyle = 'rgba(233,220,192,.55)'; const s = size * 0.18, X0 = sx * q, Y0 = sy * q; if (!been(a - 1, b)) c2.fillRect(X0, Y0, s, size + 1); if (!been(a + 1, b)) c2.fillRect(X0 + size - s, Y0, s + 1, size + 1); if (!been(a, b - 1)) c2.fillRect(X0, Y0, size + 1, s); if (!been(a, b + 1)) c2.fillRect(X0, Y0 + size - s, size + 1, s + 1); }
      }
      const way = G.trip(); if (way) { const [ax, ay] = toScreen(here().x, here().z), [bx, by] = toScreen(way.x, way.z); c2.strokeStyle = '#d9573f'; c2.lineWidth = 3 * q; c2.setLineDash([7 * q, 7 * q]); c2.beginPath(); c2.moveTo(ax * q, ay * q); c2.lineTo(bx * q, by * q); c2.stroke(); c2.setLineDash([]); }
    }
    drawPins(); requestAnimationFrame(frame);
  }
  const PLACE_NAMES = [['Your farm', 8, 21], ['Turnip Square', 24, 21], ['The Soggy Crust', 30.5, 31.5], ['Gil\'s', 6.5, 32.5], ['Hazel\'s', 4.5, 5.5], ['The Old Turnip', 10.5, 7.5]];
  function things() {
    const me = here(), cove = placeOf(cx, cz) === 'cove', out = [], put = (kind, x, z, html, label, find, y) => { if ((placeOf(x, z) === 'cove') === cove) out.push({ kind, x, z, html, label, find, y }); };
    if (!cove && px > 3) for (const [n, x, z] of PLACE_NAMES) put('name', x, z, n);
    for (const n of G.places()) put('name', n.x, n.z, n.name);
    put('home', 11.5, 16.5, '🏡', 'your farmhouse'); put('home', 29.5, 5.5, '⛏️', 'the mine', null, 3); put('home', 22, 25, '⛴️', 'the ferry'); put('home', PLACES.cove.x + 47.5, 80.5, '⛴️', 'the ferry'); (life().pins || []).forEach((p, i) => put('pin', p.x, p.z, p.icon, 'your pin'));
    for (const n of G.folk()) put('folk', n.x, n.z, n.emoji, n.name, n.find); for (const f of G.friends()) put('friend', f.x, f.z, X(f.name[0] || '?').toUpperCase(), f.name, f.find);
    if (spot) put('spot', spot.x, spot.z, ''); put('me', me.x, me.z, '', 'you'); return out;
  }
  const LOOK = { name: 'text-[11px] font-bold text-stone-800 whitespace-nowrap', home: 'text-xl', pin: 'text-xl', folk: 'w-7 h-7 rounded-full bg-white border-2 border-amber-500 text-base flex items-center justify-center shadow', friend: 'w-7 h-7 rounded-full bg-sky-600 border-2 border-white text-white text-sm font-bold flex items-center justify-center shadow', spot: 'w-4 h-4 rounded-full border-4 border-rose-600 bg-white', me: 'w-5 h-5 rounded-full bg-rose-600 border-[3px] border-white shadow-lg' };
  let shown = [];
  function drawPins() {
    shown = things(); let html = ''; for (const t of shown) { const [x, y] = toScreen(t.x, t.z); if (x < -30 || y < -30 || x > cv.clientWidth + 30 || y > cv.clientHeight + 30) continue; html += `<div class="absolute -translate-x-1/2 ${t.kind === 'pin' ? '-translate-y-full' : '-translate-y-1/2'} ${LOOK[t.kind]}"${t.kind === 'name' ? ' style="text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff;' : ' style="'}left:${x.toFixed(1)}px;top:${y.toFixed(1)}px">${t.kind === 'me' ? `<span class="absolute left-1/2 top-1/2 w-0 h-0" style="transform:translate(-50%,-50%) rotate(${(-(G.player.face ?? G.player.yaw) * 180 / Math.PI).toFixed(0)}deg)"><span class="absolute -left-[5px] -top-[19px] border-x-[5px] border-x-transparent border-b-[8px] border-b-rose-600"></span></span>` : t.html}</div>`; }
    if (html !== pins.last) { pins.innerHTML = html; pins.last = html; }
  }

  // ---- what a tap offers
  function choose(sx, sy) {
    const near = shown.filter(t => t.kind !== 'name' && t.kind !== 'spot' && t.kind !== 'me').map(t => { const [x, y] = toScreen(t.x, t.z); return [Math.hypot(x - sx, y - (t.kind === 'pin' ? -10 : 0) - sy), t]; }).filter(q => q[0] < 26).sort((p, q) => p[0] - q[0])[0];
    if (near) spot = { x: near[1].x, z: near[1].z, label: near[1].label, kind: near[1].kind, who: near[1] }; else { const [x, z] = toLand(sx, sy); if (placeOf(x, z) === 'valley' && (Math.abs(x) > WORLD_LIMIT || Math.abs(z) > WORLD_LIMIT)) return; spot = { x: Math.floor(x) + 0.5, z: Math.floor(z) + 0.5 }; }
    drawSheet();
  }
  function drawSheet() {
    const big = 'px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer '; sheet.classList.toggle('hidden', !spot); if (!spot) return; const me = here(), far = Math.round(Math.hypot(spot.x - me.x, spot.z - me.z)), pin = (life().pins || []).findIndex(p => p.x === spot.x && p.z === spot.z);
    sheet.innerHTML = `<div class="flex items-center justify-between gap-2 mb-2"><b class="text-sm text-white">${spot.label ? X(spot.label[0].toUpperCase() + spot.label.slice(1)) : been(Math.floor(spot.x) >> 4, Math.floor(spot.z) >> 4) || placeOf(spot.x, spot.z) === 'cove' ? 'This spot' : 'Somewhere new'} <span class="text-white/65 font-normal">${far} steps away</span></b><button data-m="none" class="text-white/70 text-lg px-1 cursor-pointer" aria-label="Close">✕</button></div>
      <div class="flex gap-2 items-center flex-wrap"><button data-m="walk" class="${big}bg-amber-400 text-slate-950">👣 Walk there</button>${pin >= 0 ? `<button data-m="unpin" class="${big}bg-white/15 text-white">Remove pin</button>` : spot.kind ? '' : '<span class="basis-full h-0"></span><span class="text-xs text-white/75 mr-1">Pin it:</span>' + PIN_ICONS.map(i => `<button data-m="pin" data-i="${i}" class="w-9 h-9 rounded-xl bg-white/12 text-lg cursor-pointer" aria-label="Pin ${i}">${i}</button>`).join('')}</div>`;
  }
  sheet.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, list = life().pins || (life().pins = []);
    if (m === 'walk') { const s = spot; close(); G.walk(s); return; }
    if (m === 'pin') { if (list.length >= 12) { G.toast('That\'s all your pins. Remove one first.', 'warn'); return; } list.push({ x: spot.x, z: spot.z, icon: b.dataset.i }); G.save(); }
    if (m === 'unpin') { const i = list.findIndex(p => p.x === spot.x && p.z === spot.z); if (i >= 0) list.splice(i, 1); G.save(); }
    spot = null; drawSheet();
  });

  const zoom = (k, sx = cv.clientWidth / 2, sy = cv.clientHeight / 2) => { const [ax, az] = toLand(sx, sy); px = Math.max(0.7, Math.min(20, px * k)); const [bx, bz] = toLand(sx, sy); cx += ax - bx; cz += az - bz; hold(); };
  const hold = () => { if (placeOf(cx, cz) === 'cove') { const p = PLACES.cove; cx = Math.max(p.x, Math.min(p.x + p.w, cx)); cz = Math.max(p.z, Math.min(p.z + p.d, cz)); } else { cx = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, cx)); cz = Math.max(-WORLD_LIMIT, Math.min(WORLD_LIMIT, cz)); } dirty = true; };
  cv.addEventListener('pointerdown', (e) => { fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) moved = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} pinch = null; });
  cv.addEventListener('pointermove', (e) => {
    const old = fingers.get(e.pointerId); if (!old) return; fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 1) { const dx = e.clientX - old[0], dz = e.clientY - old[1]; moved += Math.abs(dx) + Math.abs(dz); if (moved > 8) { cx -= dx / px; cz -= dz / px; hold(); } }
    else { moved = 99; const [a, b] = [...fingers.values()], gap = Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), r = cv.getBoundingClientRect(); if (pinch) zoom(gap / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = gap; }
  });
  const up = (e, tap) => { if (!fingers.delete(e.pointerId)) return; pinch = null; if (tap && !fingers.size && moved <= 8) { const r = cv.getBoundingClientRect(); choose(e.clientX - r.left, e.clientY - r.top); } };
  cv.addEventListener('pointerup', (e) => up(e, true)); cv.addEventListener('pointercancel', (e) => up(e, false)); cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.002), e.offsetX, e.offsetY); }, { passive: false });
  document.getElementById('map-in').addEventListener('click', () => zoom(1.5)); document.getElementById('map-out').addEventListener('click', () => zoom(1 / 1.5)); document.getElementById('map-x').addEventListener('click', () => close());
  document.getElementById('map-me').addEventListener('click', () => { const h = here(); cx = h.x; cz = h.z; dirty = true; });

  function open() { if (on) return; on = true; const h = here(); cx = h.x; cz = h.z; spot = null; px = Math.max(3.4, Math.min(8, cv.clientWidth ? cv.clientWidth / 62 : innerWidth / 62)); el.classList.remove('hidden'); G.opened(); load(); drawSheet(); dirty = true; frame(); }
  function close() { if (!on) return; on = false; spot = null; fingers.clear(); el.classList.add('hidden'); G.closed(); }
  return { open, close, explore, get on() { return on; }, toScreen, been: (a, b) => { load(); return !!been(a, b); }, choose };
}
