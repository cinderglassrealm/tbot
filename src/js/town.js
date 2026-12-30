// What a valley does together: the week's team goals, and the buildings everyone chips in for.
// Goals earn the valley stars. Stars unlock buildings. Buildings go up bit by bit as people bring things, and give everyone something.
// Pure code, shared with the server. The buildings are real blocks, put down by `raise` in valley.js, and nobody can dig them up.
import { B, hash3 } from './world.js';
import { SEASON_DAYS } from './content.js';

// ---- the week's goals: three for the whole valley, the same for everyone. n: how many for a valley of one
export const GOALS = {
  harvest: ['🌾', 'Pick crops', 30], fish: ['🐟', 'Catch fish', 10], forage: ['🍄', 'Gather wild things', 20], plant: ['🌱', 'Plant seeds', 30], ore: ['⛏️', 'Dig up ore', 15],
  bug: ['🦋', 'Catch bugs', 8], cook: ['🍳', 'Cook meals', 6], care: ['🐔', 'Pat the animals', 8], build: ['🧱', 'Put down blocks', 40], bonk: ['🕳️', 'Bonk things in the Burrow', 10]
};
export const CHEERS = new Set(['fish', 'forage', 'bug', 'cook']);          // things only your own phone sees happen; it tells the valley
const FIRST = ['harvest', 'forage', 'fish'];
export const weekOf = (day) => Math.floor((day - 1) / SEASON_DAYS);
export function goalsFor(seed, week, size = 1) {
  const keys = Object.keys(GOALS), pick = week === 0 ? FIRST : []; for (let i = 0; pick.length < 3; i++) { const k = keys[Math.floor(hash3(week, 17, i, seed) * keys.length)]; if (!pick.includes(k)) pick.push(k); }
  return pick.map(k => ({ k, icon: GOALS[k][0], text: GOALS[k][1], n: Math.round(GOALS[k][2] * (1 + 0.6 * (Math.max(1, Math.min(6, size)) - 1))) }));
}
export const GOAL_GOLD = 200, CUP_GOLD = 500;
export const doneSoFar = (week, k) => ((week && week.got[k]) || []).reduce((a, [, n]) => a + n, 0);

// ---- the buildings. needs: '$' is gold; the rest are supplies, finds, or a group in capitals. at: where to walk to
const site = () => { const cells = new Map(); return { cells, set(x, y, z, id, r) { cells.set(`${x},${y},${z}`, [x, y, z, id, r || 0]); } }; };
// Levels a patch: a floor to stand on and clear air above it
const clear = (s, x0, z0, x1, z1, top, floor) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { s.set(x, 8, z, floor); for (let y = 9; y <= top; y++) s.set(x, y, z, B.AIR); } };
const gable = (s, x0, x1, z0, z1, y, id) => { for (let i = 0; x0 + i <= x1 - i; i++) for (let z = z0; z <= z1; z++) { for (const x of [x0 + i, x1 - i]) { s.set(x, y + i, z, id); if (i) s.set(x, y + i - 1, z, id); } } };
export const PROJECTS = {
  lamps: { name: 'Lamp Lane', icon: '💡', stars: 0, gift: 'Quicker feet', text: 'A proper street, lit all night. Everyone walks a little faster in the valley.', at: [36.5, 24.5], needs: { $: 300, planks: 40, cobble: 60, iron: 6 }, build(s) {
    for (let x = 26; x <= 35; x++) { s.set(x, 8, 24, B.COBBLE); for (let y = 9; y <= 13; y++) s.set(x, y, 24, B.AIR); } for (let z = 13; z <= 36; z++) for (const x of [36, 37]) { s.set(x, 8, z, B.COBBLE); for (let y = 9; y <= 13; y++) s.set(x, y, z, B.AIR); }
    for (const [x, z] of [[29, 23], [35, 23], [35, 20], [35, 27], [35, 31], [35, 35]]) { s.set(x, 8, z, B.GRASS); s.set(x, 9, z, B.LAMP); } for (const z of [21, 29, 33]) { s.set(35, 8, z, B.GRASS); s.set(35, 9, z, B.BENCH, 3); }
  } },
  market: { name: 'Market Hall', icon: '🧺', stars: 1, gift: 'Better prices', text: 'Traders come from all over. Everything you sell from your bag fetches a tenth more.', at: [38.5, 24.5], needs: { $: 800, planks: 120, cobble: 60, CROP: 20 }, build(s) {
    clear(s, 38, 21, 44, 27, 16, B.COBBLE); for (const x of [39, 43]) for (const z of [21, 24, 27]) for (let y = 9; y <= 12; y++) s.set(x, y, z, B.BRICK); gable(s, 38, 44, 21, 27, 12, B.TILE);
    for (const z of [22, 23, 25, 26]) for (const x of [41, 42]) s.set(x, 9, z, B.PLANKS); s.set(41, 10, 22, B.POT); s.set(42, 10, 23, B.PLANT); s.set(42, 10, 22, B.TORCH); s.set(41, 10, 26, B.PLANT); s.set(42, 10, 25, B.POT); s.set(42, 10, 26, B.TORCH); s.set(43, 9, 22, B.HAY); s.set(43, 9, 26, B.HAY); s.set(43, 9, 25, B.HAY);
  } },
  stage: { name: 'Bandstand', icon: '🎶', stars: 3, gift: 'A song in your head', text: 'Somewhere to dance. Everyone learns their skills a tenth faster.', at: [36.5, 15.5], needs: { $: 1000, planks: 100, honey: 4, wool: 3 }, build(s) {
    clear(s, 31, 13, 35, 17, 16, B.PLANKS); for (const [x, z] of [[31, 13], [35, 13], [31, 17], [35, 17]]) for (let y = 9; y <= 11; y++) s.set(x, y, z, B.PLASTER);
    for (let i = 0; i <= 2; i++) for (let x = 31 + i; x <= 35 - i; x++) for (let z = 13 + i; z <= 17 - i; z++) if (i === 2 || x === 31 + i || x === 35 - i || z === 13 + i || z === 17 - i) { s.set(x, 12 + i, z, B.TILE); if (i) s.set(x, 11 + i, z, B.TILE); }
    s.set(32, 9, 13, B.FENCE); s.set(33, 9, 13, B.FENCE); s.set(34, 9, 13, B.FENCE); s.set(31, 9, 14, B.FENCE); s.set(31, 9, 16, B.FENCE); s.set(32, 9, 14, B.LAMP); s.set(32, 9, 16, B.LAMP);
  } },
  bath: { name: 'Bathhouse', icon: '♨️', stars: 5, gift: 'A long soak', text: 'Step into the hot water once a day. It fills your Focus and puts a spring in your step.', at: [38.5, 16], needs: { $: 1500, cobble: 150, iron: 10, glass: 12 }, build(s) {
    clear(s, 38, 13, 44, 19, 16, B.COBBLE); for (let x = 39; x <= 43; x++) for (let z = 13; z <= 19; z++) if (x === 39 || x === 43 || z === 13 || z === 19) { s.set(x, 9, z, B.BRICK); s.set(x, 10, z, B.PLASTER); s.set(x, 11, z, B.PLASTER); }
    for (let y = 9; y <= 10; y++) for (const z of [15, 16, 17]) s.set(39, y, z, B.AIR); s.set(43, 10, 15, B.GLASS); s.set(43, 10, 17, B.GLASS); s.set(41, 10, 13, B.GLASS); s.set(41, 10, 19, B.GLASS); gable(s, 38, 44, 13, 19, 12, B.TILE); for (const z of [13, 19]) { for (const x of [39, 40, 41, 42, 43]) s.set(x, 12, z, B.PLASTER); s.set(39, 13, z, B.TILE); s.set(43, 13, z, B.TILE); for (const x of [40, 41, 42]) s.set(x, 13, z, B.PLASTER); s.set(41, 14, z, B.PLASTER); }
    for (let x = 41; x <= 42; x++) for (let z = 15; z <= 17; z++) { s.set(x, 8, z, B.WATER); s.set(x, 7, z, B.STONE); } s.set(40, 9, 14, B.PLANT); s.set(42, 9, 14, B.LAMP); s.set(42, 9, 18, B.LAMP); s.set(40, 9, 18, B.PLANT);
  } },
  glass: { name: 'Glasshouse', icon: '🪴', stars: 7, gift: 'Summer all year', text: 'Eighteen beds for everyone. Any seed grows here in any season, and they water themselves.', at: [38.5, 33], needs: { $: 2000, glass: 60, copper: 12, CROP: 30 }, build(s) {
    clear(s, 39, 29, 43, 36, 13, B.COBBLE); for (let x = 39; x <= 43; x++) for (let z = 29; z <= 36; z++) { const rim = x === 39 || x === 43 || z === 29 || z === 36, post = (x === 39 || x === 43) && (z === 29 || z === 36); if (rim) { s.set(x, 9, z, B.BRICK); for (let y = 10; y <= 11; y++) s.set(x, y, z, post ? B.PLASTER : B.GLASS); } else s.set(x, 8, z, B.TILLED); s.set(x, 12, z, B.GLASS); if (x > 39 && x < 43) s.set(x, 13, z, B.GLASS); }
    for (const z of [32, 33]) for (let y = 9; y <= 10; y++) s.set(39, y, z, B.AIR);
  } },
  tower: { name: 'Clock Tower', icon: '🕰️', stars: 10, gift: 'Good timing', text: 'You can see it from everywhere, and it\'s nearly always right. Team goals pay double.', at: [31.5, 24.4], needs: { $: 4000, cobble: 200, iron: 20, gold: 10, relic: 5 }, build(s) {
    clear(s, 30, 25, 33, 28, 21, B.COBBLE); for (let y = 9; y <= 17; y++) for (let x = 30; x <= 33; x++) for (let z = 25; z <= 28; z++) if (x === 30 || x === 33 || z === 25 || z === 28 || y === 17) s.set(x, y, z, y < 13 ? B.BRICK : B.PLASTER);
    for (let x = 30; x <= 33; x++) for (let z = 25; z <= 28; z++) s.set(x, 18, z, B.TILE); for (let x = 31; x <= 32; x++) for (let z = 26; z <= 27; z++) s.set(x, 19, z, B.TILE);
    for (const x of [31, 32]) for (let y = 9; y <= 10; y++) s.set(x, y, 25, B.AIR); s.set(31, 9, 27, B.BENCH, 0); s.set(32, 9, 27, B.LAMP); s.set(31, 16, 26, B.BIGCLOCK);
  } }
};
// The cells of each building in the order they go up: the ground and clearing first, then from the bottom
for (const p of Object.values(PROJECTS)) { const s = site(); p.build(s); const all = [...s.cells.values()], first = (c) => c[3] === B.AIR || c[1] <= 8; p.ground = all.filter(first); p.cells = all.filter(c => !first(c)).sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2]); p.columns = new Set(all.map(c => `${c[0]},${c[2]}`)); }
export const partDone = (town, id) => { const got = (town && town[id]) || {}, needs = Object.entries(PROJECTS[id].needs); return needs.reduce((a, [k, n]) => a + Math.min(1, (got[k] || 0) / n), 0) / needs.length; };
export const built = (town, id) => !!(town && town[id]) && Object.entries(PROJECTS[id].needs).every(([k, n]) => (town[id][k] || 0) >= n);
export const townCount = (town) => Object.keys(PROJECTS).filter(id => built(town, id)).length;
// Which building (started or finished) stands on this column, if any
export const siteAt = (town, x, z) => { if (x < 26 || x > 44 || z < 13 || z > 36) return null; for (const id in PROJECTS) if (town[id] && PROJECTS[id].columns.has(`${x},${z}`)) return id; return null; };
// Stickers for the guest book. Pictures, not writing, so nobody can leave anything nasty
export const STICKERS = ['❤️', '🌟', '🥬', '😂', '👏', '🐔', '🌈', '🏆'];
