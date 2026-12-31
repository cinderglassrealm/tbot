// The rules of a valley: what happens when somebody digs, builds, plants, waters, pets, brews or sleeps.
// The server runs this file for shared valleys, and each phone runs it too: on its own when playing alone,
// and as a quick guess (which the server then confirms or corrects) when playing together.
//
// What belongs to the valley lives here. What belongs to one player (gold, bag, energy, tools) stays with the player.
// `apply()` takes one action and returns { ok, why, got, note }. `got` is what the player gets to keep.
// Everything that changed is collected in a "delta", which other players' phones load with `load()`.
import { World, HOUSE_SPINS, B, NATURAL, NON_SOLID, GEN_VERSION, NEW_IN_2, NEW_CELLS, Y_MIN, hash3 } from './world.js';
import { HOUSE_SIZES, WALLS, FLOORS } from './places.js';
import { placeOf, floorOf } from './places.js';
import { floorPlan, damage, themeOf } from './burrow.js';
import { SHEDS, SHED_ROOM, MAX_SHEDS, shedBlocks, shedSize, inShed } from './sheds.js';
import { PROJECTS, CHEERS, STICKERS, goalsFor, weekOf, doneSoFar, built, partDone, siteAt } from './town.js';
import { ANIMALS, CROPS, SEASON_CROPS, SEASON_DAYS, SUPPLIES, ITEMS, BUNDLES, FISH, MOST_FRUIT, isTree, waterAt, plain, item, brewable, inGroup, bundleDone, rainOn } from './content.js';

export const BUILDS = {
  planks: B.PLANKS, cobble: B.COBBLE, bricks: B.BRICK, plasters: B.PLASTER, tiles: B.TILE, dirt: B.DIRT, sand: B.SAND, glass: B.GLASS, torches: B.TORCH, sprinklers: B.SPRINKLER, sprinklers2: B.SPRINKLER2, sprinklers3: B.SPRINKLER3, traps: B.TRAP,
  beehives: B.BEEHIVE, scarecrows: B.SCARECROW, kegs: B.KEG, coops: B.COOP, chests: B.CHEST,
  campfires: B.CAMPFIRE, fences: B.FENCE, chairs: B.CHAIR, tables: B.TABLE, benches: B.BENCH, lamps: B.LAMP, shelves: B.SHELF, pots: B.POT, rugs: B.RUG, beds: B.BED, hays: B.HAY, gnomes: B.GNOME,
  stoves: B.STOVE, fireplaces: B.FIREPLACE, sofas: B.SOFA, pictures: B.PICTURE, plants: B.PLANT, clocks: B.CLOCK, tubs: B.TUB, trophies: B.TROPHY, shelllamps: B.SHELLLAMP, anchors: B.ANCHOR
};
// What a chest will take: anything in the bag, starred or not, seeds, and building supplies
export const chestable = (k) => typeof k === 'string' && k.length < 24 && ((!!item(k)) || k === 'seeds' || (k.startsWith('s_') && Object.prototype.hasOwnProperty.call(CROPS, k.slice(2))) || (Object.prototype.hasOwnProperty.call(SUPPLIES, k) && k !== 'chests'));
export const inBag = (k) => !!item(k);          // goes in the pack rather than with the supplies
export const SPINS = new Set([B.CHAIR, B.BENCH, B.SHELF, B.BED, B.CHEST, B.STOVE, B.FIREPLACE, B.SOFA, B.CLOCK]);
export const CHEST_MAX = 9999, MAX_ANIMALS = 24, MAX_TRAPS = 8, MAX_HIVES = 16, MAX_KEGS = 20;
export const SPRAYS = { [B.SPRINKLER]: 1, [B.SPRINKLER2]: 2, [B.SPRINKLER3]: 3 };          // how far each sprinkler reaches
export const FIXTURES = new Set([B.SHIPPING_BIN, B.DOOR, B.HOUSE_PART, B.FESTIVAL_BOOTH, B.FURNACE, B.SHRINE, B.BOARD, B.MAILBOX, B.FERRY, B.HATCH, B.LADDER, B.TROVE, B.RADISH, B.PLANS, B.GUESTBOOK, B.BIGCLOCK, B.NESTBOX]);
const IN_BURROW = new Set(['torches', 'planks', 'cobble', 'dirt', 'sand', 'campfires', 'lamps']);          // it's all gone by morning, so nothing with anything in it
export const MINUTES_PER_SECOND = 2.5;

const ANIMAL_NAMES = ['Pippin', 'Buttercup', 'Nutmeg', 'Daisy', 'Pebble', 'Maple', 'Waffles', 'Cloud', 'Dumpling', 'Clementine', 'Moss', 'Peaches', 'Button', 'Marble', 'Olive', 'Tater'];
const ORE = { [B.COPPER_ORE]: 'copper', [B.IRON_ORE]: 'iron', [B.GOLD_ORE]: 'gold' };
const DIG_GIVES = {
  [B.PLANKS]: 'planks', [B.STONE]: 'cobble', [B.COBBLE]: 'cobble', [B.DEEPSTONE]: 'cobble', [B.GRASS]: 'dirt', [B.DIRT]: 'dirt', [B.SNOW]: 'dirt',
  [B.TILLED]: 'dirt', [B.WET_TILLED]: 'dirt', [B.SAND]: 'sand', [B.GLASS]: 'glass', [B.TORCH]: 'torches', [B.SPRINKLER]: 'sprinklers', [B.SCARECROW]: 'scarecrows',
  [B.COOP]: 'coops', [B.BEEHIVE]: 'beehives', [B.KEG]: 'kegs', [B.CHEST]: 'chests'
};
for (const [k, id] of Object.entries(BUILDS)) if (!DIG_GIVES[id]) DIG_GIVES[id] = k;
const LEVEL_TILES = { 1: [[0, 0]], 2: [[-1, 0], [0, 0], [1, 0]], 3: [[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]] };
const GUESTS_MAY = new Set(['slime', 'offer', 'bonk', 'score', 'gift', 'heave', 'chip', 'cheer', 'sign', 'water']);
const whole = (n) => Number.isInteger(n);
const no = (why) => ({ ok: false, why });

export class Valley {
  constructor(seed) { this.world = new World(seed); this.crops = new Map(); this.kegs = new Map(); this.hives = new Map(); this.chests = new Map(); this.traps = new Map(); this.sheds = []; this.spins = new Map(); this.foes = new Map(); this.heaves = new Map(); this.scores = { day: 0, list: [] }; this.shrine = {}; this.town = {}; this.fresh(seed); }

  fresh(seed) {
    this.home = { lv: 1, wall: 0, floor: 0 }; this.world.houseLv = 1; this.world.reset(seed); this.world.loadEdits([]);
    for (const m of [this.crops, this.kegs, this.hives, this.chests, this.traps, this.spins]) m.clear(); this.sheds = []; this.shrine = {}; this.town = {}; this.stars = 0; this.week = { n: 0, size: 1, got: {}, done: [] }; this.last = null; this.book = []; for (const [k, r] of HOUSE_SPINS) this.spins.set(k, r);
    this.day = 1; this.world.setDay(1); this.foes.clear(); this.heaves.clear(); this.scores = { day: 0, list: [] }; this.seasonIdx = 0; this.minutes = 8 * 60 + 20; this.festival = false;
    this.animals = [{ id: 'a1', kind: 'chicken', name: 'Clover', hearts: 1, pettedToday: false, readyDrop: false }, { id: 'a2', kind: 'sheep', name: 'Mallow', hearts: 1, pettedToday: false, readyDrop: false }];
    this.slimes = [{ id: 's1', hp: 2, alive: true }, { id: 's2', hp: 2, alive: true }];
    this.kegs.set('11,9,18', { item: null, ready: false });
    for (const [k, stage] of [['9,9,22', 2], ['9,9,23', 2], ['10,9,22', 1], ['10,9,23', 1]]) this.crops.set(k, { id: 'turnip', stage, wateredToday: true });
    this.delta = null;
  }

  // ---- saving
  toSave() {
    return {
      gen: GEN_VERSION, seed: this.world.seed, day: this.day, season: this.seasonIdx, minutes: this.minutes, festival: this.festival, animals: this.animals,
      crops: [...this.crops], kegs: [...this.kegs], hives: [...this.hives], chests: [...this.chests], spins: [...this.spins], shrine: this.shrine, home: this.home, foes: [...this.foes], scores: this.scores,
      town: this.town, stars: this.stars, week: this.week, last: this.last, book: this.book, traps: [...this.traps], sheds: this.sheds
    };
  }
  fromSave(s, edits) {
    const gen = s.gen || 1; this.moved = gen < GEN_VERSION; const cells = new Set(NEW_CELLS.filter(([v]) => gen < v).map(([, c]) => c)), keeps = new Set(NEW_CELLS.filter(([v]) => v >= 5).map(([, c]) => c));      // from version 5 on, anything a player put there stays, and the new thing does without                 // from before the town grew
    if (this.moved) edits = (edits || []).map(([cx, cz, flat]) => {
      const keep = []; for (let i = 0; i < flat.length; i += 2) { const x = cx * 16 + (flat[i] & 15), z = cz * 16 + ((flat[i] >> 4) & 15), y = (flat[i] >> 8) + Y_MIN; if ((!cells.has(`${x},${y},${z}`) || (keeps.has(`${x},${y},${z}`) && flat[i + 1] !== B.AIR)) && (gen >= 2 || y < 8 || !NEW_IN_2.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d))) keep.push(flat[i], flat[i + 1]); }
      return [cx, cz, keep];
    });
    this.fresh(s.seed); if (s.home) this.home = { ...this.home, ...s.home }; this.world.houseLv = this.home.lv; this.world.loadEdits(edits); this.shrine = s.shrine || {};
    Object.assign(this, { day: s.day, seasonIdx: s.season, festival: !!s.festival }); this.world.day = s.day; for (const [k, v] of s.foes || []) this.foes.set(k, v); if (s.scores && Array.isArray(s.scores.list)) this.scores = s.scores;
    if (Number.isFinite(s.minutes)) this.minutes = s.minutes; this.town = s.town || {}; this.stars = s.stars || 0; if (s.week) this.week = s.week; this.last = s.last || null; this.book = s.book || []; this.thisWeek();
    if (Array.isArray(s.animals)) this.animals = s.animals.map(a => ({ id: a.id, kind: a.kind, name: a.name, hearts: a.hearts || 1, pettedToday: !!a.pettedToday, readyDrop: !!a.readyDrop, ...(a.home ? { home: a.home } : {}) })); this.sheds = s.sheds || [];
    for (const [map, list] of [[this.crops, s.crops], [this.kegs, s.kegs], [this.hives, s.hives], [this.chests, s.chests], [this.traps, s.traps], [this.spins, s.spins]]) { map.clear(); for (const [k, v] of list || []) map.set(k, v); }
    if (!s.home) for (const [k, r] of HOUSE_SPINS) this.spins.set(k, r);                                   // from before the farmhouse had a real inside
    if (this.moved) for (const map of [this.crops, this.kegs, this.hives, this.chests]) for (const k of [...map.keys()]) { const [x, y, z] = k.split(',').map(Number), under = this.world.getBlock(x, y, z); if (map === this.crops && isTree(map.get(k).id)) continue; if (map === this.crops ? this.world.getBlock(x, y - 1, z) !== B.TILLED && this.world.getBlock(x, y - 1, z) !== B.WET_TILLED : under !== B.KEG && under !== B.BEEHIVE && under !== B.CHEST) map.delete(k); }
  }

  // ---- changing things (every change is noted so it can be sent on)
  note(kind, v) { const d = this.delta || (this.delta = {}); (d[kind] || (d[kind] = [])).push(v); }
  takeDelta() { const d = this.delta; this.delta = null; return d; }
  setB(x, y, z, id) { if (this.world.setBlock(x, y, z, id)) this.note('b', [x, y, z, id]); }
  put(kind, map, key, v) { if (v) map.set(key, v); else map.delete(key); this.note(kind, [key, v ? { ...v } : null]); }
  setCrop(k, v) { this.put('c', this.crops, k, v); }
  setKeg(k, v) { this.put('k', this.kegs, k, v); }
  setHive(k, v) { this.put('h', this.hives, k, v); }
  setChest(k, v) { this.put('x', this.chests, k, v); }
  setTrap(k, v) { this.put('t', this.traps, k, v); }
  setSpin(k, r) { if (r) this.spins.set(k, r); else if (!this.spins.delete(k)) return; this.note('r', [k, r || 0]); }
  setHome(h) { this.home = { ...this.home, ...h }; this.world.setHouse(this.home.lv); (this.delta || (this.delta = {})).m = { ...this.home }; }
  setShrine(id, v) { this.shrine[id] = v; this.note('o', [id, { ...v }]); }
  // ---- the town and the week's goals
  has(id) { return built(this.town, id); }
  goals(week = this.week) { return goalsFor(this.world.seed, week.n, week.size); }
  // Starts a new week when it's time. How much is asked goes by how many people helped last week
  thisWeek() { const n = weekOf(this.day); if (this.week.n === n) return; const names = new Set(Object.values(this.week.got).flat().map(([q]) => q)); this.last = this.week.n === n - 1 ? this.week : null; this.week = { n, size: Math.max(1, names.size), got: {}, done: [] }; this.noteWeek(); }
  noteWeek() { (this.delta || (this.delta = {})).j = { week: this.week, last: this.last, stars: this.stars }; }
  tally(k, n, name) {
    this.thisWeek(); const w = this.week, g = this.goals().find(q => q.k === k); if (!g || w.done.includes(k) || !(n > 0)) return; const who = name || 'You', list = [...(w.got[k] || [])], i = list.findIndex(([q]) => q === who);
    n = Math.min(n, g.n - doneSoFar(w, k)); if (i < 0) list.push([who, n]); else list[i] = [who, list[i][1] + n]; const now = { ...w, got: { ...w.got, [k]: list } }; if (doneSoFar(now, k) >= g.n) { now.done = [...w.done, k]; this.stars += now.done.length === 3 ? 2 : 1; } this.week = now; this.noteWeek();
  }
  // Puts up as much of a building as has been paid for
  raise(id) { const p = PROJECTS[id], part = partDone(this.town, id); for (const [x, y, z, b, r] of [...p.ground, ...p.cells.slice(0, Math.floor(part * p.cells.length + 1e-6))]) { const k = `${x},${y},${z}`; if (this.crops.has(k) && this.world.getBlock(x, y - 1, z) !== B.TILLED) this.setCrop(k, null); if (b === B.TILLED && this.world.getBlock(x, y, z) === B.WET_TILLED) continue; this.setB(x, y, z, b); if (r && this.spins.get(k) !== r) this.setSpin(k, r); } }
  // Has somebody built where this is meant to go?
  inTheWay(id) { const p = PROJECTS[id], own = new Map(p.cells.map(([x, y, z, b]) => [`${x},${y},${z}`, b])); for (const c of p.columns) { const [x, z] = c.split(',').map(Number); for (let y = 8; y <= 21; y++) { const b = this.world.getBlock(x, y, z); if (b !== own.get(`${x},${y},${z}`) && b !== B.AIR && b !== B.WATER && b !== B.WOOD && b !== B.LEAVES && !NATURAL[b] && !(b === B.COBBLE && y === 8)) return [x, y, z]; if (this.crops.has(`${x},${y},${z}`)) return [x, y, z]; } } return null; }
  setTown(id, v) { this.town = { ...this.town, [id]: v }; this.note('w', [id, { ...v }]); }

  blessed(id) { return bundleDone(this.shrine, id); }
  rainy(day = this.day) { return rainOn(hash3, this.world.seed, day, this.seasonIdx); }
  noteWhen() { const d = this.delta || (this.delta = {}); d.v = { day: this.day, season: this.seasonIdx, festival: this.festival, minutes: this.minutes }; }

  // Loads changes made somewhere else. Values are complete, so loading one twice is harmless.
  load(d) {
    if (d.v && d.v.day !== this.day) { this.world.setDay(d.v.day); this.foes.clear(); }
    for (const [k, v] of d.f || []) this.foes.set(k, v); if (d.g) this.scores = d.g; for (const [id, v] of d.w || []) this.town = { ...this.town, [id]: v }; if (d.j) { this.week = d.j.week; this.last = d.j.last; this.stars = d.j.stars; } if (d.q) this.book = d.q; if (d.y) this.sheds = d.y;
    if (d.m) { this.home = d.m; this.world.setHouse(d.m.lv); }                    // first, so there's room for what comes next
    for (const [x, y, z, id] of d.b || []) this.world.setBlock(x, y, z, id);
    for (const [kind, map] of [['c', this.crops], ['k', this.kegs], ['h', this.hives], ['x', this.chests], ['t', this.traps]]) for (const [k, v] of d[kind] || []) { if (v) map.set(k, v); else map.delete(k); }
    for (const [kind, list] of [['a', this.animals], ['s', this.slimes]]) for (const v of d[kind] || []) { const old = list.find(q => q.id === v.id); if (old) Object.assign(old, v); else list.push({ ...v }); }
    for (const [k, r] of d.r || []) { if (r) this.spins.set(k, r); else this.spins.delete(k); }
    for (const [id, v] of d.o || []) this.shrine[id] = v;
    if (d.v) Object.assign(this, { day: d.v.day, seasonIdx: d.v.season, festival: d.v.festival, minutes: d.v.minutes });
  }

  // How things really stand around an action, to put right a phone that guessed wrong
  truthNear(a) {
    const d = { b: [], c: [], k: [], h: [], x: [], t: [] };
    if (whole(a.x) && whole(a.y) && whole(a.z)) {
      const wide = a.t === 'water' ? 1 : 0;
      for (let dx = -wide; dx <= wide; dx++) for (let dz = -wide; dz <= wide; dz++) for (let dy = -2; dy <= 2; dy++) {
        const x = a.x + dx, y = a.y + dy, z = a.z + dz, k = `${x},${y},${z}`;
        d.b.push([x, y, z, this.world.getBlock(x, y, z)]);
        for (const [kind, map] of [['c', this.crops], ['k', this.kegs], ['h', this.hives], ['x', this.chests], ['t', this.traps]]) d[kind].push([k, map.get(k) || null]);
      }
    }
    if (a.t === 'pet') d.a = this.animals.filter(q => q.id === a.id);
    if (a.t === 'gather') d.a = this.animals.filter(q => q.home === a.id);
    if (a.t === 'shed' || a.t === 'unshed') { d.y = this.sheds; d.a = this.animals; if (whole(a.x) && whole(a.z)) for (let x = a.x; x < a.x + 7; x++) for (let z = a.z; z < a.z + 7; z++) for (let y = (whole(a.y) ? a.y : 9) - 5; y < (whole(a.y) ? a.y : 9) + 8; y++) d.b.push([x, y, z, this.world.getBlock(x, y, z)]); }
    if (a.t === 'slime') d.s = this.slimes.filter(q => q.id === a.id);
    if (a.t === 'bonk' && this.foes.has(a.id)) d.f = [[a.id, this.foes.get(a.id)]];
    if (a.t === 'home') d.m = { ...this.home };
    if (a.t === 'chip' && Object.prototype.hasOwnProperty.call(PROJECTS, a.b)) { d.w = Object.entries(this.town); if (!this.town[a.b]) d.w.push([a.b, undefined]); d.b = [...PROJECTS[a.b].ground, ...PROJECTS[a.b].cells].map(([x, y, z]) => [x, y, z, this.world.getBlock(x, y, z)]); }
    if (a.t === 'offer') d.o = Object.entries(this.shrine);
    return d;
  }

  hasNear(x, y, z, id, r) { for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (this.world.getBlock(x + dx, y, z + dz) === id) return true; return false; }
  // Where a town building stands: nothing may be dug or built there
  townLand(x, y, z) { return (y >= 5 && y <= 22 && siteAt(this.town, x, z) !== null) || this.sheds.some(s => y >= s.y - 1 && y < s.y + 8 && inShed(s, x, z)); }
  // Can a coop or barn go here? Level, open ground, nothing on it. Returns the height it would stand at, or why not
  shedFits(k, x, z, r) {
    if (this.sheds.length >= MAX_SHEDS) return { why: 'sheds' }; const [w, d] = shedSize(k, r), W = this.world, tops = [];
    for (let a = x; a < x + w; a++) for (let c = z; c < z + d; c++) {
      if (placeOf(a, c) !== 'valley' || !W.canEdit(a, 8, c)) return { why: 'bottom' }; if (siteAt(this.town, a, c) || Object.values(PROJECTS).some(p => p.columns.has(`${a},${c}`))) return { why: 'townspot' }; if (this.sheds.some(s => inShed(s, a, c))) return { why: 'taken' };
      let t = 46; while (t > Y_MIN && W.getBlock(a, t, c) === B.AIR) t--; const b = W.getBlock(a, t, c); if (!NATURAL[b] && b !== B.COBBLE && b !== B.PLANKS || W.getBlock(a, t + 1, c) !== B.AIR) return { why: b === B.WATER ? 'wet' : 'clear' }; tops.push(t); if (this.crops.has(`${a},${t + 1},${c}`)) return { why: 'clear' };
    }
    tops.sort((a, b) => a - b); if (tops[tops.length - 1] - tops[0] > 3) return { why: 'level' }; return { ok: true, y: tops[tops.length >> 1] + 1 };       // a gentle slope gets leveled
  }
  setSheds(list) { this.sheds = list; (this.delta || (this.delta = {})).y = list; }
  roomIn(s) { return SHED_ROOM - this.animals.filter(a => a.home === s.id).length; }
  // Gives homeless animals a place in any coop or barn that suits them
  houseAll() { for (const s of this.sheds) for (const a of this.animals) if (!a.home && SHEDS[s.k].kinds.includes(a.kind) && this.roomIn(s) > 0) { a.home = s.id; this.note('a', { ...a }); } }
  room() { return MAX_ANIMALS + this.sheds.length * SHED_ROOM; }
  underGlass(x, y, z) { for (let dy = 1; dy <= 7; dy++) if (this.world.getBlock(x, y + dy, z) === B.GLASS) return true; return false; }

  // ---- one action. who = { trusted, x, y, z } (position is only checked when it's known)
  apply(a, who = { trusted: true }) {
    if (!a || typeof a.t !== 'string') return no('huh');
    if (!who.trusted && !GUESTS_MAY.has(a.t)) return no('guest');
    const fn = Object.prototype.hasOwnProperty.call(ACTIONS, a.t) ? ACTIONS[a.t] : null; if (!fn) return no('huh');
    if ('x' in a || fn.spot) {
      if (!whole(a.x) || !whole(a.y) || !whole(a.z)) return no('huh');
      if (Number.isFinite(who.x) && Math.hypot(a.x + 0.5 - who.x, a.y - who.y, a.z + 0.5 - who.z) > 13) return no('far');
    }
    return fn(this, a, `${a.x},${a.y},${a.z}`, who) || { ok: true };
  }

  // ---- a new morning
  newDay() {
    const w = this.world;
    this.day++; if ((this.day - 1) % SEASON_DAYS === 0) this.seasonIdx = (this.seasonIdx + 1) % 4;
    this.minutes = 7 * 60 + 30; this.world.setDay(this.day); this.foes.clear();
    const report = { grown: 0, frosted: 0, watered: 0, kegs: 0, honey: 0, rain: false, dew: 0 };
    if (this.festival) this.setB(24, 9, 20, B.AIR);
    this.festival = this.day % SEASON_DAYS === 0;
    if (this.festival) this.setB(24, 9, 20, B.FESTIVAL_BOOTH);

    for (const [k, keg] of this.kegs) if (keg.item && !keg.ready) { this.setKeg(k, { ...keg, ready: true }); report.kegs++; }
    for (const [k] of this.hives) { this.setHive(k, { ready: true }); report.honey++; }
    for (const an of this.animals) { an.readyDrop = true; an.pettedToday = false; this.note('a', { ...an }); }
    for (const sl of this.slimes) { sl.alive = true; sl.hp = 2; this.note('s', { ...sl }); }

    for (const [k] of this.traps) { const [x, , z] = k.split(',').map(Number), c = this.trapped(x, z); this.setTrap(k, c); if (c.item) report.traps = (report.traps || 0) + 1; }
    for (const [k, c] of this.crops) {
      const [x, y, z] = k.split(',').map(Number);
      if (isTree(c.id)) { const t = CROPS[c.id]; if (c.stage < t.days - 1) { this.setCrop(k, { ...c, stage: c.stage + 1 }); report.grown++; } else if (t.seasons.includes(this.seasonIdx) && c.stage < t.days - 1 + MOST_FRUIT) { this.setCrop(k, { ...c, stage: c.stage + 1 }); report.fruit = (report.fruit || 0) + 1; } continue; }
      const next = { ...c, wateredToday: false };
      if (c.wateredToday || w.getBlock(x, y - 1, z) === B.WET_TILLED) {
        if (CROPS[c.id].season !== this.seasonIdx && !this.underGlass(x, y, z)) report.frosted++;                 // out of season: it waits, it doesn't die
        else if (c.stage < CROPS[c.id].days) { next.stage++; report.grown++; }
      }
      this.setCrop(k, next);
    }
    // Nine of the same ripe crop in a square sometimes grow into one enormous one
    for (const [k, c] of this.crops) {
      if (c.giant || c.of || CROPS[c.id].again || c.stage < CROPS[c.id].days) continue; const [x, y, z] = k.split(',').map(Number); if (hash3(x, this.day, z, w.seed + 5) > 0.3) continue;
      const all = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) all.push([`${x + a},${y},${z + b}`, a || b]); if (!all.every(([q]) => { const o = this.crops.get(q); return o && o.id === c.id && !o.giant && !o.of && o.stage >= CROPS[o.id].days; })) continue;
      for (const [q, side] of all) this.setCrop(q, side ? { ...this.crops.get(q), of: k } : { ...c, giant: true }); report.giants = (report.giants || 0) + 1;
    }
    for (const [x, y, z] of w.all(B.WET_TILLED)) this.setB(x, y, z, B.TILLED);
    if (this.rainy()) { report.rain = true; for (const [x, y, z] of w.all(B.TILLED)) this.wet(x, y, z); }
    else if (this.blessed('garden')) for (const [x, y, z] of w.all(B.TILLED)) if (this.crops.has(`${x},${y + 1},${z}`) && hash3(x, this.day, z, w.seed) < 0.4) { this.wet(x, y, z); report.dew++; }
    for (const b in SPRAYS) for (const [x, y, z] of w.all(+b)) report.watered += this.sprinkle(x, y, z, SPRAYS[b]);

    // Grass creeps back over open dirt next to it
    const regrow = [];
    for (const e of w.edits.values()) for (const [i, id] of e.cells) {
      if (id !== B.DIRT) continue;
      const x = e.cx * 16 + (i & 15), z = e.cz * 16 + ((i >> 4) & 15), y = (i >> 8) + Y_MIN;
      if (w.topAt(x, z) === y && w.getBlock(x, y + 1, z) === B.AIR && [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dz]) => [-1, 0, 1].some(dy => w.getBlock(x + dx, y + dy, z + dz) === B.GRASS))) regrow.push([x, y, z]);
    }
    for (const [x, y, z] of regrow) this.setB(x, y, z, B.GRASS);
    if (this.has('glass')) for (const [x, y, z, b] of PROJECTS.glass.ground) if (b === B.TILLED && w.getBlock(x, y, z) === B.TILLED) this.wet(x, y, z);
    this.thisWeek(); this.noteWhen();
    return report;
  }

  // What a trap has in it this morning: something from that water, in that season. The rare ones are too clever for it
  trapped(x, z) {
    const where = waterAt(x, z), pool = Object.entries(FISH).filter(([, f]) => f.where.includes(where) && !f.rain && !f.hours && !f.level && f.odds > 1 && (!f.when || f.when.includes(this.seasonIdx))), seed = this.world.seed; let at = hash3(x, this.day, z, seed + 31) * pool.reduce((a, [, f]) => a + f.odds, 0);
    for (const [k, f] of pool) { at -= f.odds; if (at <= 0) return { item: k, n: k !== 'boot' && hash3(z, this.day, x, seed + 32) < 0.35 ? 2 : 1 }; } return { item: null, n: 0 };
  }
  sprinkle(x, y, z, r = 1) {
    let n = 0;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      const b = this.world.getBlock(x + dx, y - 1, z + dz); if (b !== B.TILLED && b !== B.WET_TILLED) continue;
      this.wet(x + dx, y - 1, z + dz); n++;
    }
    return n;
  }
  wet(x, y, z) { this.setB(x, y, z, B.WET_TILLED); const k = `${x},${y + 1},${z}`, c = this.crops.get(k); if (c && !c.wateredToday) this.setCrop(k, { ...c, wateredToday: true }); }

  // Water beside or above a new hole flows in and drops to the bottom
  letWaterIn(x, y, z) {
    const w = this.world;
    if (![[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]].some(([dx, dy, dz]) => w.getBlock(x + dx, y + dy, z + dz) === B.WATER)) return;
    for (let n = 0; n < 24 && w.getBlock(x, y - n, z) === B.AIR; n++) this.setB(x, y - n, z, B.WATER);
  }
}

const ACTIONS = {
  dig(v, { x, y, z, lv }, key, who) {
    const w = v.world, block = w.getBlock(x, y, z);
    if (block === B.AIR || block === B.WATER) return no('gone');
    if (!w.canEdit(x, y, z)) return no(placeOf(x, z) === 'cove' ? 'cove' : 'bottom');
    if (v.townLand(x, y, z)) return no('town');
    if (FIXTURES.has(block) || FIXTURES.has(w.getBlock(x, y + 1, z))) return no('fixture');
    { const c = v.crops.get(`${x},${y + 1},${z}`); if (c && (c.giant || c.of)) return no('giant'); }
    const got = { inv: {}, pack: {} }, tree = block === B.WOOD ? w.treeAt(x, y, z) : null; let note = null;
    if (ORE[block]) v.tally('ore', 1, who.name); if (ORE[block]) got.pack[ORE[block]] = (lv >= 2 ? 2 : 1) + (v.blessed('deep') ? 1 : 0);
    else if (block === B.WOOD) got.inv.planks = tree ? 4 : 2;
    else if (block === B.CRYSTAL) got.pack[themeOf(floorOf(z)).gem] = 1; else if (block === B.GLOWCAP) got.pack.glowcap = 1;
    else if (DIG_GIVES[block]) got.inv[DIG_GIVES[block]] = 1;
    if (tree) note = 'tree';
    if (block === B.CHEST) { const c = v.chests.get(key); if (c && Object.keys(c.items).length) return no('chestfull'); v.setChest(key, null); }
    if (block === B.BEEHIVE) { const h = v.hives.get(key); if (h && h.ready) { got.pack.honey = 1; note = 'honey'; } v.setHive(key, null); }
    if (block === B.KEG) {
      const k = v.kegs.get(key);
      if (k && k.ready) { got.pack.artisan = 1; note = 'brew'; } else if (k && k.item) { got.pack[k.item] = 1; note = 'unbrew'; }
      v.setKeg(key, null);
    }
    if (block === B.TRAP) { const t = v.traps.get(key); if (t && t.item) { got.pack[t.item] = t.n; note = 'trap'; } v.setTrap(key, null); }
    if (v.spins.has(key)) v.setSpin(key, 0);
    const above = `${x},${y + 1},${z}`; if (v.crops.has(above)) { const c = v.crops.get(above); if (isTree(c.id)) { got.inv['s_' + c.id] = 1; note = 'sapling'; } v.setCrop(above, null); }
    if (tree) { v.setB(x, tree.y, z, B.AIR); v.setB(x, tree.y + 1, z, B.AIR); } else { v.setB(x, y, z, B.AIR); v.letWaterIn(x, y, z); }
    return { ok: true, got, note, block };
  },

  place(v, { x, y, z, i, r }, key, who) {
    const w = v.world, id = Object.prototype.hasOwnProperty.call(BUILDS, i) ? BUILDS[i] : 0, now = w.getBlock(x, y, z);
    if (!id) return no('huh'); if (placeOf(x, z) === 'burrow' && !IN_BURROW.has(i)) return no('burrow'); if (placeOf(x, z) === 'cove') return no('cove');
    if (!w.canEdit(x, y, z) || (now !== B.AIR && now !== B.WATER) || v.crops.has(key)) return no('taken');
    if (v.townLand(x, y, z)) return no('town');
    if (id === B.TRAP) { if (now !== B.AIR || w.getBlock(x, y - 1, z) !== B.WATER || placeOf(x, z) !== 'valley') return no('dry'); if (siteAt(v.town, x, z)) return no('town'); if (v.traps.size >= MAX_TRAPS) return no('traps'); v.setTrap(key, { item: null, n: 0 }); }
    if ((id === B.BEEHIVE && v.hives.size >= MAX_HIVES) || (id === B.KEG && v.kegs.size >= MAX_KEGS)) return no(id === B.KEG ? 'kegs' : 'hives');      // older valleys may have more, and keep them
    v.setB(x, y, z, id); v.tally('build', 1, who.name); let n = 0; if (SPINS.has(id) && (r === 1 || r === 2 || r === 3)) v.setSpin(key, r);
    if (SPRAYS[id]) n = v.sprinkle(x, y, z, SPRAYS[id]);
    if (id === B.BEEHIVE) v.setHive(key, { ready: false });
    if (id === B.KEG) v.setKeg(key, { item: null, ready: false });
    if (id === B.CHEST) v.setChest(key, { items: {} });
    let covers = false; if (id === B.GLASS) for (let dy = 1; dy <= 7; dy++) if (v.crops.has(`${x},${y - dy},${z}`)) covers = true;
    return { ok: true, n, covers };
  },

  till(v, { x, y, z }) {
    if (v.townLand(x, y, z)) return no('town');
    const b = v.world.getBlock(x, y, z); if (b !== B.GRASS && b !== B.DIRT) return no('gone'); if (!v.world.canEdit(x, y, z)) return no(placeOf(x, z) === 'cove' ? 'cove' : 'bottom'); if (placeOf(x, z) === 'burrow') return no('burrow');
    if (v.world.getBlock(x, y + 1, z) !== B.AIR || v.crops.has(`${x},${y + 1},${z}`)) return no('taken');
    v.setB(x, y, z, B.TILLED);
  },
  water(v, { x, y, z, lv }) {
    let n = 0;
    for (const [dx, dz] of LEVEL_TILES[lv] || LEVEL_TILES[1]) { const b = v.world.getBlock(x + dx, y, z + dz); if (b === B.TILLED || b === B.WET_TILLED) { v.wet(x + dx, y, z + dz); n++; } }
    if (!n) return no('gone');
  },
  plant(v, { x, y, z, i }, _, who) {                     // x, y, z is the soil; the crop grows above it
    const b = v.world.getBlock(x, y, z), key = `${x},${y + 1},${z}`;
    if (typeof i === 'string' && isTree(i)) {     // a sapling goes in open grass, with room around it
      if (b !== B.GRASS && b !== B.DIRT) return no('grass'); if (placeOf(x, z) !== 'valley' || !v.world.canEdit(x, y, z)) return no('bottom'); if (v.townLand(x, y, z)) return no('town'); for (let u = 1; u <= 3; u++) if (v.world.getBlock(x, y + u, z) !== B.AIR) return no('taken'); if (v.crops.has(key)) return no('taken');
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let u = 0; u <= 2; u++) { const o = v.crops.get(`${x + a},${y + u},${z + c}`); if ((o && isTree(o.id)) || v.world.getBlock(x + a, y + u, z + c) === B.WOOD) return no('crowded'); }
      v.setCrop(key, { id: i, stage: 0, wateredToday: false }); v.tally('plant', 1, who.name); return { ok: true, tree: true };
    }
    if (b !== B.TILLED && b !== B.WET_TILLED) return no('gone');
    if (v.crops.has(key) || v.world.getBlock(x, y + 1, z) !== B.AIR) return no('taken');
    const crop = i == null ? SEASON_CROPS[v.seasonIdx] : i; if (typeof crop !== 'string' || !Object.prototype.hasOwnProperty.call(CROPS, crop)) return no('huh');
    if (CROPS[crop].season !== v.seasonIdx && !v.underGlass(x, y + 1, z)) return no('season');
    v.setCrop(key, { id: crop, stage: 0, wateredToday: b === B.WET_TILLED }); v.tally('plant', 1, who.name);
    return { ok: true, covers: v.underGlass(x, y + 1, z) };
  },
  harvest(v, { x, y, z }, key, who) {
    const c = v.crops.get(key); if (!c) return no('gone'); if (c.giant || c.of) return no('giant'); const def = CROPS[c.id]; if (c.stage < def.days) return no('unripe');
    if (def.tree) { const got = c.stage - def.days + 1; v.setCrop(key, { ...c, stage: def.days - 1 }); v.tally('harvest', got, who.name); return { ok: true, got: { pack: { [c.id]: got } }, crop: c.id, n: got, tree: true }; }
    const n = v.hasNear(x, y, z, B.SCARECROW, 3) ? 2 : 1; v.setCrop(key, def.again ? { ...c, stage: def.days - def.again } : null); v.tally('harvest', 1, who.name);
    return { ok: true, got: { pack: { [c.id]: n } }, crop: c.id, n };
  },

  trap(v, { x, y, z }, key) {
    const t = v.traps.get(key); if (!t || !t.item || v.world.getBlock(x, y, z) !== B.TRAP) return no('gone'); v.setTrap(key, { item: null, n: 0 }); return { ok: true, got: { pack: { [t.item]: t.n } }, item: t.item, n: t.n };
  },
  keg(v, { x, y, z, i }, key) {
    if (v.world.getBlock(x, y, z) !== B.KEG) return no('gone');
    const k = v.kegs.get(key) || { item: null, ready: false };
    if (i == null) { if (!k.ready) return no('gone'); v.setKeg(key, { item: null, ready: false }); return { ok: true, got: { pack: { artisan: 1 } } }; }
    if (k.item || typeof i !== 'string' || !brewable(i)) return no('taken');
    v.setKeg(key, { item: i, ready: false });
  },
  hive(v, { x, y, z }, key) {
    const h = v.hives.get(key); if (!h || !h.ready || v.world.getBlock(x, y, z) !== B.BEEHIVE) return no('gone');
    v.setHive(key, { ready: false }); return { ok: true, got: { pack: { honey: 1 } } };
  },
  pet(v, { id }, _, who) {
    const an = v.animals.find(q => q.id === id); if (!an) return no('gone');
    if (!an.readyDrop && an.pettedToday) return no('petted');
    const item = ANIMALS[an.kind].gives, n = an.readyDrop ? (v.world.all(B.COOP).length ? 2 : 1) : 0, first = !an.pettedToday;
    an.readyDrop = false; if (first) { an.pettedToday = true; an.hearts = Math.min(5, an.hearts + 1); v.tally('care', 1, who.name); }
    v.note('a', { ...an }); return { ok: true, got: n ? { pack: { [item]: n } } : null, item, n, first };
  },
  // Everything a coop or barn's animals made overnight, all at once. Quick, but the extra one from a Nest House is only for patting them yourself
  gather(v, { id }) {
    const s = v.sheds.find(q => q.id === id); if (!s) return no('gone'); const each = 1, pack = {}; for (const an of v.animals) if (an.home === id && an.readyDrop) { an.readyDrop = false; const k = ANIMALS[an.kind].gives; pack[k] = (pack[k] || 0) + each; v.note('a', { ...an }); }
    if (!Object.keys(pack).length) return no('basket'); return { ok: true, got: { pack }, all: pack };
  },
  // Putting up a coop or barn, and taking one down again (half the wood and stone comes back)
  shed(v, { k, x, z, r }, _, who) {
    if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(SHEDS, k) || !whole(x) || !whole(z) || !whole(r) || r < 0 || r > 3) return no('huh'); if (Number.isFinite(who.x) && Math.hypot(x - who.x, z - who.z) > 16) return no('far');
    const fit = v.shedFits(k, x, z, r); if (!fit.ok) return no(fit.why); let n = 1; while (v.sheds.some(s => s.id === 'h' + n)) n++; const s = { id: 'h' + n, k, x, y: fit.y, z, r }; const [w, d] = shedSize(k, r); for (let a = x; a < x + w; a++) for (let c = z; c < z + d; c++) { let t = 46; while (t > Y_MIN && v.world.getBlock(a, t, c) === B.AIR) t--; for (let y = t; y >= fit.y; y--) v.setB(a, y, c, B.AIR); for (let y = t + 1; y < fit.y - 1; y++) v.setB(a, y, c, B.COBBLE); v.setB(a, fit.y - 1, c, B.GRASS); } for (const [a, b, c, id] of shedBlocks(s)) v.setB(a, b, c, id); v.setSheds([...v.sheds, s]); v.houseAll(); return { ok: true, id: s.id };
  },
  unshed(v, { id }) {
    const s = v.sheds.find(q => q.id === id); if (!s) return no('gone'); for (const [a, b, c] of shedBlocks(s)) v.setB(a, b, c, b < s.y ? B.GRASS : B.AIR); v.setSheds(v.sheds.filter(q => q !== s)); for (const an of v.animals) if (an.home === id) { an.home = ''; v.note('a', { ...an }); } v.houseAll();
    return { ok: true, got: { inv: Object.fromEntries(Object.entries(SHEDS[s.k].needs).filter(([k]) => k !== '$').map(([k, n]) => [k, Math.floor(n / 2)])) } };
  },
  slime(v, { id, lv }) {
    const s = v.slimes.find(q => q.id === id); if (!s || !s.alive) return no('gone');
    s.hp -= lv >= 2 ? 2 : 1; if (s.hp <= 0) s.alive = false; v.note('s', { ...s });
    return { ok: true, popped: !s.alive, got: s.alive ? null : { pack: { jelly: 1, copper: 1 } } };
  },
  // Heaving a giant crop out of the ground. Slow going alone; quick when somebody else pulls at the same time. Everyone who helped gets a share
  heave(v, { x, y, z }, key, who) {
    const c = v.crops.get(key); if (!c || !c.giant) return no('gone'); if (who.guess) return { ok: true, left: -1 };
    const h = v.heaves.get(key) || { n: 0, by: {} }, now = Date.now(), me = who.uid || 0, others = Object.entries(h.by).filter(([u, t]) => +u !== me && now - t < 7000).map(([u]) => +u); h.n += 1 + others.length * 2; h.by[me] = now; v.heaves.set(key, h);
    if (h.n < 9) return { ok: true, left: 9 - h.n, together: others.length > 0 }; v.heaves.delete(key);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v.setCrop(`${x + a},${y},${z + b}`, null); return { ok: true, popped: true, crop: c.id, n: 14, got: { pack: { [c.id]: 14 } }, share: Object.keys(h.by).map(Number).filter(u => u !== me) };
  },
  // The best festival scores in the valley today
  score(v, { n }, key, who) {
    if (!v.festival || !whole(n) || n < 0 || n > 999) return no('huh'); const name = who.name || 'You', old = v.scores.day === v.day ? v.scores.list : [], mine = old.find(q => q.n === name), list = [...old.filter(q => q.n !== name), { n: name, s: Math.max(n, mine ? mine.s : 0) }].sort((a, b) => b.s - a.s).slice(0, 9);
    v.scores = { day: v.day, list }; (v.delta || (v.delta = {})).g = v.scores;
  },
  gift(v, { i, n, to }) { if (!chestable(i) && i !== 'chests' || !whole(n) || n < 1 || n > CHEST_MAX || !whole(to)) return no('huh'); },      // the server passes it on

  // Bonking something in the Burrow. Which ones there are comes from the day, so only how much puff they have left is kept
  bonk(v, { id, lv }, key, who) {
    const m = /^(\d{1,2}):(\d)$/.exec(String(id)), n = m ? +m[1] : 0; if (n < 1 || n > 20) return no('huh'); const foe = floorPlan(v.world.seed, v.day, n).foes[+m[2]]; if (!foe) return no('huh');
    if (Number.isFinite(who.x) && (placeOf(who.x, who.z) !== 'burrow' || floorOf(who.z) !== n)) return no('far');
    let hp = v.foes.has(id) ? v.foes.get(id) : foe.hp; if (hp <= 0) return no('gone'); hp = Math.max(0, hp - damage(lv)); v.foes.set(id, hp); v.note('f', [id, hp]); if (hp) return { ok: true, hp }; v.tally('bonk', 1, who.name);
    const luck = hash3(n, v.day, +m[2], v.world.seed + 71), ore = n > 12 ? 'gold' : n > 5 ? 'iron' : 'copper', got = { slime: ['pack', 'jelly', 1], mole: ['pack', ore, 2], bat: ['pack', 'velvet', 1], cap: ['pack', 'glowcap', 2], crab: luck < 0.4 ? ['pack', themeOf(n).gem, 1] : ['inv', 'cobble', 5], wisp: ['pack', 'wisplight', 1] }[foe.kind];
    return { ok: true, hp: 0, popped: true, kind: foe.kind, got: { [got[0]]: { [got[1]]: got[2] } }, item: got[1], n: got[2] };
  },
  animal(v, { kind }) {
    if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(ANIMALS, kind)) return no('huh'); if (v.animals.length >= v.room()) return no('full');
    let n = 1; while (v.animals.some(q => q.id === 'a' + n)) n++;
    const an = { id: 'a' + n, kind, name: ANIMAL_NAMES[(v.animals.length - 2) % ANIMAL_NAMES.length] || 'Pippin', hearts: 1, pettedToday: false, readyDrop: false };
    v.animals.push(an); v.note('a', { ...an }); v.houseAll(); return { ok: true, name: an.name };
  },

  put(v, { x, y, z, i, n }, key) {
    const c = v.chests.get(key); if (!c || v.world.getBlock(x, y, z) !== B.CHEST) return no('gone');
    if (!chestable(i) || !whole(n) || n < 1) return no('huh');
    const have = c.items[i] || 0; if (have + n > CHEST_MAX) return no('full');
    v.setChest(key, { items: { ...c.items, [i]: have + n } });
  },
  take(v, { x, y, z, i, n }, key) {
    const c = v.chests.get(key); if (!c || v.world.getBlock(x, y, z) !== B.CHEST) return no('gone');
    if (!chestable(i) || !whole(n) || n < 1 || (c.items[i] || 0) < n) return no('gone');
    const items = { ...c.items, [i]: c.items[i] - n }; if (!items[i]) delete items[i];
    v.setChest(key, { items }); return { ok: true, raw: true, got: { [inBag(i) ? 'pack' : 'inv']: { [i]: n } } };
  },

  // Giving something to the Old Turnip: it goes to the first project that still needs it
  offer(v, { b, i, n }) {
    if (typeof b !== 'string' || !Object.prototype.hasOwnProperty.call(BUNDLES, b) || typeof i !== 'string' || !item(i) || !whole(n) || n < 1) return no('huh');
    const need = Object.keys(BUNDLES[b].needs).find(g => inGroup(i, g) && ((v.shrine[b] || {})[g] || 0) < BUNDLES[b].needs[g]); if (!need) return no('full');
    const have = (v.shrine[b] || {})[need] || 0; if (n > BUNDLES[b].needs[need] - have) return no('full');
    v.setShrine(b, { ...v.shrine[b], [need]: have + n }); return { ok: true, need, finished: v.blessed(b) ? b : null };
  },

  // Bringing something for one of the town's buildings. It goes up a bit more each time
  chip(v, { b, i, n }) {
    if (typeof b !== 'string' || !Object.prototype.hasOwnProperty.call(PROJECTS, b) || typeof i !== 'string' || !whole(n) || n < 1) return no('huh'); const p = PROJECTS[b]; if (v.stars < p.stars) return no('stars');
    const was = v.town[b], need = Object.keys(p.needs).find(k => k === i || (item(i) && inGroup(i, k))); if (!need) return no('huh'); const have = (was || {})[need] || 0; if (n > p.needs[need] - have) return no('full');
    if (!was) { const at = v.inTheWay(b); if (at) return { ok: false, why: 'intheway', at }; }
    v.setTown(b, { ...was, [need]: have + n }); v.raise(b); return { ok: true, need, finished: v.has(b) ? b : null };
  },
  // Your phone saying you caught, gathered or cooked something, for the team goals
  cheer(v, { k, n }, _, who) { if (!CHEERS.has(k) || !whole(n) || n < 1 || n > 3) return no('huh'); v.tally(k, n, who.name); },
  // A sticker in the guest book. One each a day
  sign(v, { s }, _, who) { if (!whole(s) || !STICKERS[s]) return no('huh'); const n = who.name || 'You'; v.book = [{ n, s, d: v.day }, ...v.book.filter(q => q.n !== n || q.d !== v.day)].slice(0, 40); (v.delta || (v.delta = {})).q = v.book; },

  // Changing the farmhouse: a new wallpaper or floor, or the next size up
  home(v, { lv, wall, floor }) {
    const h = {}; if (lv !== undefined) { if (lv !== v.home.lv + 1 || lv > HOUSE_SIZES.length) return no('huh'); h.lv = lv; }
    if (wall !== undefined) { if (!whole(wall) || !WALLS[wall]) return no('huh'); h.wall = wall; } if (floor !== undefined) { if (!whole(floor) || !FLOORS[floor]) return no('huh'); h.floor = floor; }
    if (!Object.keys(h).length) return no('huh'); v.setHome(h);
  },

  festival(v) {
    if (v.festival) return no('taken'); v.festival = true; v.setB(24, 9, 20, B.FESTIVAL_BOOTH); v.noteWhen();
  }
};
for (const k of ['dig', 'place', 'till', 'water', 'plant', 'harvest', 'heave', 'trap', 'keg', 'hive', 'put', 'take']) ACTIONS[k].spot = true;

export { NON_SOLID };
