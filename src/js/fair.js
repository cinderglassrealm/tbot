// The festival games, one for each season: an egg hunt, a fishing derby, runaway pumpkins, and a snowball toss.
// They run on each phone, with everything in the same places for everybody that day. Best scores go on the valley's board.
import { B, NATURAL, NON_SOLID, hash3 } from './world.js';

export const GAMES = [
  { icon: '🥚', name: 'Egg Hunt', text: 'Painted eggs are hidden all over town. Walk into as many as you can.', time: 70, medals: [6, 11, 16], of: 'eggs' },
  { icon: '🎣', name: 'Fishing Derby', text: 'Two minutes at the water. Rarer fish score more, and they bite fast today.', time: 120, medals: [6, 14, 24], of: 'points' },
  { icon: '🎃', name: 'Runaway Pumpkins', text: 'The pumpkins have grown legs. Run them down before they\'re gone.', time: 60, medals: [4, 7, 10], of: 'pumpkins' },
  { icon: '❄️', name: 'Snowball Toss', text: 'Targets pop up around the square. Tap them before they duck.', time: 45, medals: [8, 15, 22], of: 'hits' }
];
const PRIZES = [0, 100, 250, 500], MEDAL = ['', '🥉 Bronze', '🥈 Silver', '🥇 Gold'];
const EGGS = [[.98, .62, .72], [.62, .82, .98], [.99, .86, .48], [.70, .88, .60], [.80, .68, .96]];

export function createFair(G) {
  let g = null; const el = document.getElementById('fair-pill');
  // Good open spots around town, the same for everybody today
  function spots(n, kind, x0, z0, w, d, gap) {
    const out = [], day = G.state.day, seed = G.world.seed; for (let i = 0; i < 900 && out.length < n; i++) {
      const x = x0 + Math.floor(hash3(i, day, kind, seed) * w), z = z0 + Math.floor(hash3(i, day, kind + 9, seed) * d), y = G.world.topAt(x, z), b = G.world.getBlock(x, y, z);
      if ((NATURAL[b] || b === B.COBBLE || b === B.PLANKS) && y > 6 && y < 12 && G.world.getBlock(x, y + 1, z) === B.AIR && G.world.getBlock(x, y + 2, z) === B.AIR && out.every(o => Math.hypot(o.x - x, o.z - z) > gap)) out.push({ x: x + 0.5, y: y + 1, z: z + 0.5, i: out.length });
    } return out;
  }
  function start() {
    const kind = G.state.seasonIdx, q = GAMES[kind]; g = { kind, left: q.time + 3, ready: 3, score: 0, things: [], shots: [] };
    if (kind === 0) g.things = spots(20, 40, 2, 6, 32, 28, 3.4); if (kind === 2) g.things = spots(13, 42, 11, 13, 21, 19, 3).map(o => ({ ...o, yaw: o.i, walk: 0 })); if (kind === 3) g.things = spots(15, 43, 14, 13, 20, 20, 2.6).map(o => ({ ...o, up: 0, down: 0 }));
    G.sfx('festival'); G.toast(`${q.icon} ${q.name}: get ready...`, 'gold'); draw2d();
  }
  function stop(quit) {
    if (!g) return; const q = GAMES[g.kind], n = g.score, L = G.state.life; g = null; el.classList.add('hidden'); if (quit) return;
    const tier = q.medals.filter(m => n >= m).length, was = L.fair && L.fair.day === G.state.day ? L.fair : (L.fair = { day: G.state.day, tier: 0, won: (L.fair && L.fair.won) || [] }), pay = Math.max(0, PRIZES[tier] - PRIZES[was.tier]); was.tier = Math.max(was.tier, tier); G.state.gold += pay; let extra = '';
    if (tier === 3 && !was.won.includes(G.state.seasonIdx)) { was.won.push(G.state.seasonIdx); G.life.supply('trophies', 1); extra = ' and a 🏆 trophy for your house'; }
    G.act({ t: 'score', n }, { quiet: true }); G.sfx(tier ? 'festival' : 'miss'); G.banner(q.icon, tier ? `${MEDAL[tier]}! ${n} ${q.of}` : `${n} ${q.of}`, tier ? (pay ? `+${pay} gold${extra}` : 'Nicely done, again!') : `${q.medals[0]} gets you a medal. Have another go!`); G.life.event('game', null, 1); G.hud(); G.save();
  }
  function draw2d() { const q = GAMES[g.kind], s = Math.max(0, Math.ceil(Math.min(g.left, q.time))); el.classList.remove('hidden'); document.getElementById('fair-text').innerHTML = g.ready > 0 ? `${q.icon} Starts in ${Math.ceil(g.ready)}` : `${q.icon} <b class="text-amber-200 text-base">${g.score}</b> · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  function point(n, o, c) { g.score += n; G.sfx('found'); G.burst(o.x, o.y + 0.5, o.z, c, 14); }

  function update(dt, t) {
    if (!g || G.state.modalOpen) return; const p = G.player; if (g.ready > 0) { g.ready -= dt; g.left -= dt; draw2d(); return; }
    g.left -= dt; if (g.left <= 0) return stop(false); if (!G.state.festivalActive) return stop(true);
    for (const o of g.things) {
      if (o.gone) continue; const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (g.kind === 0 && d < 1.15 && Math.abs(o.y - p.y) < 2) { o.gone = true; point(1, o, EGGS[o.i % 5]); }
      if (g.kind === 2) {
        if (d < 0.95 && Math.abs(o.y - p.y) < 1.6) { o.gone = true; point(1, o, [.96, .56, .2]); continue; }
        let a = d < 6 ? Math.atan2(o.z - p.z, o.x - p.x) + Math.sin(t * 1.3 + o.i) * 0.6 : hash3(Math.floor(t / 2 + o.i), o.i, 5, 3) * 6.28, v = d < 6 ? 3.7 : 0.8; const go = (q) => { const x = o.x + Math.cos(q) * v * dt, z = o.z + Math.sin(q) * v * dt, y = G.footing(x, z, o.y); if (y === null || x < 9 || x > 34 || z < 10 || z > 34 || !NON_SOLID.has(G.world.getBlock(Math.floor(x + Math.cos(q) * .3), y, Math.floor(z + Math.sin(q) * .3)))) return false; o.x = x; o.z = z; o.y = y; o.yaw = Math.atan2(-Math.cos(q), -Math.sin(q)); return true; };
        if (!go(a)) for (const s of [0.8, -0.8, 1.6, -1.6, 2.4]) if (go(a + s)) break; o.walk += dt * (4 + v * 4);
      }
      if (g.kind === 3) { const turn = Math.floor((t + o.i * 1.7) / 3.4), k = ((t + o.i * 1.7) / 3.4) - turn, on = hash3(turn, o.i, 8, G.state.day) < 0.72 && k < 0.74 && o.down !== turn; o.turn = turn; o.on = on; o.up += ((on ? 1 : 0) - o.up) * Math.min(1, dt * 12); }
    }
    for (const s of g.shots) { s.u += dt / s.long; if (s.u >= 1 && !s.done) { s.done = true; if (s.o.on && s.o.down !== s.o.turn) { s.o.down = s.o.turn; point(1, s.o, [.92, .97, 1]); } else G.burst(s.o.x, s.o.y + .3, s.o.z, [.92, .97, 1], 6); } } g.shots = g.shots.filter(s => !s.done);
    if (Math.floor(g.left * 4) !== g.tick) { g.tick = Math.floor(g.left * 4); draw2d(); }
  }
  // Tapping a target throws a snowball at it
  function tap(o) { if (!g || g.kind !== 3 || g.ready > 0) return; const p = G.player, d = Math.hypot(o.x - p.x, o.z - p.z); g.shots.push({ o, u: 0, long: 0.18 + d * 0.022, from: [p.x, p.y + 1.3, p.z] }); G.sfx('place'); }
  function draw(d, arr, shadows, t, critter) {
    if (!g) return;
    for (const o of g.things) {
      if (o.gone || Math.hypot(o.x - G.player.x, o.z - G.player.z) > 46) continue; const y = G.ground(o.x, o.y, o.z);
      if (g.kind === 0) { const c = EGGS[o.i % 5], e = EGGS[(o.i + 2) % 5], bob = Math.sin(t * 3 + o.i) * 0.03; d.disc(shadows, o.x, y, o.z, .3); d.ball(arr, o.x, y + .23 + bob, o.z, .16, .22, .16, ...c, 8, 11, .15); d.ball(arr, o.x, y + .24 + bob, o.z, .163, .05, .163, ...e, 5, 11, .15); d.ball(arr, o.x, y + .35 + bob, o.z, .125, .025, .125, 1, 1, 1, 4, 10, .2); }
      if (g.kind === 2) critter('pumpkin', o.x, y, o.z, o.yaw, o.walk);
      if (g.kind === 3 && o.up > 0.05) { const h = o.up * 1.15; d.disc(shadows, o.x, y, o.z, .35); d.cyl(arr, o.x, y - .1, o.z, .05, .05, h, .52, .36, .24, 6); const a = Math.atan2(G.player.x - o.x, G.player.z - o.z), nx = Math.sin(a), nz = Math.cos(a); d.ball(arr, o.x, y + h + .2, o.z, .36, .36, .36, .96, .97, 1, 8, 12); d.ball(arr, o.x + nx * .2, y + h + .2, o.z + nz * .2, .26, .26, .26, .90, .36, .36, 7, 11); d.ball(arr, o.x + nx * .32, y + h + .2, o.z + nz * .32, .16, .16, .16, 1, 1, 1, 6, 10, .1); d.ball(arr, o.x + nx * .43, y + h + .2, o.z + nz * .43, .07, .07, .07, .90, .36, .36, 5, 8, .1); }
    }
    for (const s of g.shots) { const u = Math.min(1, s.u), to = [s.o.x, s.o.y + 1.2, s.o.z]; d.ball(arr, s.from[0] + (to[0] - s.from[0]) * u, s.from[1] + (to[1] - s.from[1]) * u + Math.sin(u * 3.14) * .9, s.from[2] + (to[2] - s.from[2]) * u, .13, .13, .13, 1, 1, 1, 6, 8, .2); }
  }
  document.getElementById('fair-stop').addEventListener('click', () => stop(true));
  return { start, stop, update, tap, draw, get on() { return !!g; }, get kind() { return g ? g.kind : -1; }, get score() { return g ? g.score : 0; }, targets: () => g && g.kind === 3 && g.ready <= 0 ? g.things.filter(o => o.on).map(o => ({ o, x: o.x, y: o.y, z: o.z })) : [], things: () => g ? g.things : [], caught(sell) { if (g && g.kind === 1 && g.ready <= 0) { const n = Math.max(1, Math.round(sell / 22)); g.score += n; draw2d(); return n; } return 0; }, hurry(s) { if (g) g.left = s; } };
}
