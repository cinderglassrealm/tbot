// Turnip Bottom: the game itself (screens, tools, villagers, controls, drawing).
import { B, NATURAL, NON_SOLID, WORLD_LIMIT, Y_MIN, hash3 } from './world.js';
import { Valley, BUILDS, SPRAYS, SPINS, FIXTURES, MINUTES_PER_SECOND } from './valley.js';
import { ANIMALS, CROPS, ITEMS, FISH, SUPPLIES, SEASON_DAYS, PERKS, item, plain, brewable, seedKey, bundlesDone, BUNDLES, isTree, waterAt } from './content.js';
import { FOLK, whereIs, bandNight, BAND } from './folk.js';
import { NEW_LOOK, personFor, isMade, readLook, writeLook, randomLook } from './looks.js';
import { createPeople } from './person.js';
import { findWay } from './walk.js';
import { createCreator } from './creator.js';
import { createWild, drawWild } from './wild.js';
import { createLife, freshLife } from './life.js';
import { createMusic } from './music.js';
import { createTerrain } from './terrain.js';
import { groundAt, cornerLift, underGround } from './mesher.js';
import { SHEDS, shedBlocks, shedSize, shedAhead, yardOf } from './sheds.js';
import { siteAt, PROJECTS } from './town.js';
import { createOnline, whyText, esc } from './online.js';
import { placeOf, HOUSE_X, HOUSE_Y, HOUSE_Z, houseSize, WALLS, FLOORS } from './places.js';
import { drawHouse, drawFurnitureMore } from './house.js';
import { createMap } from './map.js';
import { createSettings } from './settings.js';
import { createNews } from './news.js';
import { createGuide } from './guide.js';
import { createFair, GAMES } from './fair.js';
import { createCritters, readPet, writePet, PET_KINDS } from './critters.js';
import { floorPlan, floorStart, toWorld, themeOf, FOES, FLOOR_Y, SIZE } from './burrow.js';
import { floorOf } from './places.js';
import { COVE_X, COTTAGES, DOCK, LIGHT, RADISH, coveAt } from './cove.js';

// =========================================================================
// 1. CONSTANTS, BLOCKS, SEASONS, FESTIVALS, CROPS, RECIPES & BUILDINGS
// =========================================================================
const SAVE_KEY = 'turnip_bottom_v1';

const BLOCK_NAMES = {
  [B.GRASS]: 'Rolling Meadow',
  [B.DIRT]: 'Dirt',
  [B.SNOW]: 'Snow',
  [B.DEEPSTONE]: 'Deepstone',
  [B.TILLED]: 'Garden Bed (Needs Water)',
  [B.WET_TILLED]: 'Watered Garden Bed',
  [B.STONE]: 'Mossy Limestone',
  [B.COBBLE]: 'Stone Pavers',
  [B.WOOD]: 'Timber Pillar',
  [B.PLANKS]: 'Cedar Planks', [B.BRICK]: 'Red Bricks', [B.PLASTER]: 'White Plaster', [B.TILE]: 'Roof Tiles', [B.PLANS]: 'Town Plans (Tap to See)', [B.GUESTBOOK]: 'Guest Book (Tap to Sign)', [B.BIGCLOCK]: 'The Town Clock',
  [B.LEAVES]: 'Tree Canopy',
  [B.WATER]: 'Water (Fish or Refill)',
  [B.SAND]: 'Sand',
  [B.GLASS]: 'Conservatory Glass (Winter Shield)',
  [B.ROOF]: 'Terracotta Roof',
  [B.COPPER_ORE]: 'Copper Crystal Cluster',
  [B.IRON_ORE]: 'Silver-Iron Cluster',
  [B.GOLD_ORE]: 'Radiant Gold Cluster',
  [B.SHIPPING_BIN]: 'Shipping Chest (Tap to Sell)',
  [B.TORCH]: 'Cozy Garden Lantern',
  [B.FURNACE]: 'Blacksmith Hearth (Forge & Upgrades)',
  [B.AWNING]: 'Market Canopy',
  [B.DOOR]: 'Farmhouse Door (Tap to Enter Interior!)',
  [B.HOUSE_PART]: 'Storybook Cottage',
  [B.SPRINKLER]: 'Copper Sprinkler (Auto-Waters 3×3!)',
  [B.SPRINKLER2]: 'Iron Sprinkler (Waters 5×5)', [B.SPRINKLER3]: 'Golden Sprinkler (Waters 7×7)', [B.TRAP]: 'Fish Trap (Tap to Empty)', [B.NESTBOX]: 'Basket (Tap to Collect)',
  [B.KEG]: 'Artisan Keg (Brew 2.2× Goods!)',
  [B.BEEHIVE]: 'Wooden Beehive (Produces Honey Daily!)',
  [B.SCARECROW]: 'Cozy Scarecrow (2× Crop Yield nearby!)',
  [B.COOP]: 'Nest House (Patted Animals Give Two)',
  [B.FESTIVAL_BOOTH]: '🎉 Seasonal Festival Booth (Tap to Celebrate!)',
  [B.CHEST]: 'Wooden Chest (Tap to Open)', [B.CHAIR]: 'Cozy Chair', [B.TABLE]: 'Round Table', [B.BENCH]: 'Garden Bench', [B.LAMP]: 'Lamp Post', [B.SHELF]: 'Bookshelf', [B.POT]: 'Flower Pot',
  [B.FENCE]: 'Rail Fence', [B.CAMPFIRE]: 'Campfire (Tap to Cook)', [B.RUG]: 'Woven Rug', [B.BED]: 'Quilted Bed (Tap to Sleep)', [B.HAY]: 'Hay Bale', [B.GNOME]: 'Stone Turnip',
  [B.SHRINE]: 'The Old Turnip (Tap to Give)', [B.BOARD]: 'Notice Board (Tap to Read)', [B.MAILBOX]: 'Your Mailbox'
};

const NON_SOLID_BLOCKS = NON_SOLID;

const SEASONS = [
  {
    name: 'Spring', icon: '🌸',
    festivalName: 'Blossom Petal Fair', festivalIcon: '🌸🎉', festivalBanner: [0.98, 0.64, 0.80],
    festivalDesc: 'Turnip Square is decked in cherry blossoms! Enter a farm item in the Blossom Contest or enjoy sweet petal tea.',
    grassTop: [0.46, 0.74, 0.37], grassHill: [0.38, 0.66, 0.34], bankCol: [0.82, 0.75, 0.57],
    leafA: [0.40, 0.73, 0.38], leafB: [0.58, 0.84, 0.48], leafAccent: [1.0, 0.70, 0.82], accentMix: 0.86,
    skyZenith: [0.27, 0.60, 0.92], skyHorizon: [0.80, 0.92, 0.96],
    sunsetZenith: [0.34, 0.29, 0.58], sunsetHorizon: [0.99, 0.60, 0.44],
    nightZenith: [0.05, 0.08, 0.19], nightHorizon: [0.13, 0.19, 0.33],
    sunWarmth: [1.08, 1.02, 0.92], shadowTint: [0.68, 0.78, 0.95],
    particleCol: [1.0, 0.84, 0.92],
    flowerCols: [[1.0, 0.92, 0.42], [0.99, 0.68, 0.82], [0.98, 0.98, 1.0]],
    cropId: 'turnip', cropName: 'Spring Turnip', seedCost: 15, sellVal: 45, daysToGrow: 2
  },
  {
    name: 'Summer', icon: '☀️',
    festivalName: 'Sunfire Lantern Festival', festivalIcon: '🎇🎉', festivalBanner: [1.0, 0.76, 0.24],
    festivalDesc: 'Golden lanterns shimmer over Turnip Square! Enter your prized produce or grab a chilled Sunmelon skewer.',
    grassTop: [0.38, 0.70, 0.32], grassHill: [0.30, 0.60, 0.28], bankCol: [0.84, 0.77, 0.56],
    leafA: [0.26, 0.62, 0.30], leafB: [0.42, 0.76, 0.36], leafAccent: [0.66, 0.85, 0.38], accentMix: 0.28,
    skyZenith: [0.18, 0.55, 0.94], skyHorizon: [0.70, 0.90, 0.98],
    sunsetZenith: [0.32, 0.25, 0.54], sunsetHorizon: [0.99, 0.52, 0.32],
    nightZenith: [0.04, 0.07, 0.17], nightHorizon: [0.11, 0.17, 0.30],
    sunWarmth: [1.10, 1.04, 0.90], shadowTint: [0.64, 0.78, 0.95],
    particleCol: [1.0, 0.94, 0.56],
    flowerCols: [[1.0, 0.84, 0.24], [0.98, 0.44, 0.42], [0.56, 0.86, 1.0]],
    cropId: 'sunmelon', cropName: 'Sunmelon', seedCost: 30, sellVal: 85, daysToGrow: 3
  },
  {
    name: 'Fall', icon: '🍂',
    festivalName: 'Harvest Moon Fair', festivalIcon: '🎃🎉', festivalBanner: [0.94, 0.44, 0.18],
    festivalDesc: 'Maren hosts the annual Harvest Grange! Showcase a farm item for the Grand Prize or sip spiced cider.',
    grassTop: [0.77, 0.61, 0.33], grassHill: [0.68, 0.50, 0.27], bankCol: [0.76, 0.65, 0.48],
    leafA: [0.86, 0.42, 0.18], leafB: [0.96, 0.64, 0.22], leafAccent: [0.82, 0.24, 0.20], accentMix: 0.44,
    skyZenith: [0.34, 0.56, 0.84], skyHorizon: [0.94, 0.82, 0.70],
    sunsetZenith: [0.36, 0.24, 0.46], sunsetHorizon: [0.96, 0.46, 0.26],
    nightZenith: [0.06, 0.07, 0.16], nightHorizon: [0.16, 0.15, 0.28],
    sunWarmth: [1.12, 0.96, 0.80], shadowTint: [0.72, 0.72, 0.90],
    particleCol: [0.96, 0.50, 0.18],
    flowerCols: [[0.96, 0.62, 0.20], [0.88, 0.32, 0.24], [0.98, 0.84, 0.44]],
    cropId: 'pumpkin', cropName: 'Harvest Pumpkin', seedCost: 40, sellVal: 120, daysToGrow: 3
  },
  {
    name: 'Winter', icon: '❄️',
    festivalName: 'Starlight Hearth Festival', festivalIcon: '⭐🎉', festivalBanner: [0.48, 0.84, 0.99],
    festivalDesc: 'Snow sparkles beneath the Starlight Arch! Share a gift with the whole town and warm up with hot cocoa.',
    grassTop: [0.89, 0.93, 0.98], grassHill: [0.82, 0.88, 0.96], bankCol: [0.78, 0.84, 0.92],
    leafA: [0.54, 0.70, 0.78], leafB: [0.84, 0.91, 0.97], leafAccent: [0.95, 0.98, 1.0], accentMix: 0.55,
    skyZenith: [0.40, 0.58, 0.82], skyHorizon: [0.85, 0.91, 0.97],
    sunsetZenith: [0.30, 0.28, 0.52], sunsetHorizon: [0.88, 0.64, 0.76],
    nightZenith: [0.04, 0.07, 0.16], nightHorizon: [0.14, 0.20, 0.34],
    sunWarmth: [0.98, 1.00, 1.08], shadowTint: [0.72, 0.82, 0.98],
    particleCol: [0.96, 0.98, 1.0],
    flowerCols: [[0.76, 0.92, 1.0], [0.92, 0.96, 1.0], [0.66, 0.84, 0.98]],
    cropId: 'frostroot', cropName: 'Frostroot', seedCost: 25, sellVal: 75, daysToGrow: 2
  }
];

// =========================================================================
// 2. SOUND SYNTHESIZER
// =========================================================================
let audioCtx = null, muted = false, sfxGain = null, loud = 0.8;
function sfxOut() { if (!sfxGain) { sfxGain = audioCtx.createGain(); sfxGain.connect(audioCtx.destination); } sfxGain.gain.value = loud * 1.25; return sfxGain; }
const music = createMusic(() => audioCtx);
const TUNES = { found: [659, 784, 988], level: [523, 659, 784, 1047], reel: [330], miss: [330, 262], gem: [988, 1319, 1568] };
function playSfx(type) {
  if (type === 'level' || type === 'gem') settings.buzz(type); else if (type === 'festival') settings.buzz('treasure');
  if (muted || !loud) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    if (TUNES[type]) { TUNES[type].forEach((f, i) => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(), at = now + i * 0.085; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.10, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.32); o.connect(g); g.connect(sfxOut()); o.start(at); o.stop(at + 0.35); }); return; }
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(sfxOut());
    if (type === 'till') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(165, now); osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
      gain.gain.setValueAtTime(0.12, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09); osc.start(now); osc.stop(now + 0.1);
    } else if (type === 'water' || type === 'splash') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(720, now + 0.14);
      gain.gain.setValueAtTime(0.10, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16); osc.start(now); osc.stop(now + 0.17);
    } else if (type === 'place') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(240, now); osc.frequency.exponentialRampToValueAtTime(150, now + 0.06);
      gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07); osc.start(now); osc.stop(now + 0.08);
    } else if (type === 'mine' || type === 'slime') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(type === 'slime' ? 320 : 260, now); osc.frequency.exponentialRampToValueAtTime(115, now + 0.09);
      gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1); osc.start(now); osc.stop(now + 0.11);
    } else if (type === 'coin' || type === 'harvest' || type === 'festival') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(587.3, now); osc.frequency.setValueAtTime(880, now + 0.065);
      if (type === 'festival') osc.frequency.setValueAtTime(1046.5, now + 0.14);
      gain.gain.setValueAtTime(0.11, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28); osc.start(now); osc.stop(now + 0.30);
    } else if (type === 'npc' || type === 'pet') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(523.25, now); osc.frequency.setValueAtTime(659.25, now + 0.07);
      gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.20); osc.start(now); osc.stop(now + 0.21);
    } else if (type === 'sleep') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(392, now); osc.frequency.setValueAtTime(523.25, now + 0.14); osc.frequency.setValueAtTime(659.25, now + 0.28);
      gain.gain.setValueAtTime(0.10, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55); osc.start(now); osc.stop(now + 0.58);
    }
  } catch (_) {}
}

// =========================================================================
// 3. GAME STATE (Festivals, Farmhouse Interior, Beehives, Scarecrows, Coops!)
// =========================================================================
const newSeed = () => 1 + Math.floor(Math.random() * 2000000000);
const valley = new Valley(newSeed());       // everything that belongs to the place: land, crops, animals, chests, the date
const { world, crops, kegs, hives: beehives } = valley;
let link = null;                            // the live connection when playing with friends, otherwise null
const clouds = [];

for (let i = 0; i < 11; i++) {
  clouds.push({ x: (i * 5.6 + 2) % 56 - 10, y: 19.6 + (i % 3) * 1.5, z: 3 + ((i * 8.9) % 30), scale: 1.0 + (i % 3) * 0.35, speed: 0.20 + (i % 4) * 0.05 });
}

// `state` is one player's own things. The date, animals and so on come straight from the valley.
const FROM_VALLEY = { day: 'day', seasonIdx: 'seasonIdx', timeMinutes: 'minutes', festivalActive: 'festival', animals: 'animals', slimes: 'slimes' };
function createDefaultState() {
  const st = {
    gold: 200, energy: 100, maxEnergy: 100,
    waterLevel: 14, maxWater: 14,
    selectedSlot: 0, selectedId: 'walk', modalOpen: false,
    festivalEnteredToday: false,
    festivalTreatToday: false,
    lastPrizeSeason: -1,
    look: 0, seenDay: 0, life: freshLife(),
    tools: { canLevel: 1, pickLevel: 1, rodLevel: 1, netLevel: 1 },
    inv: {
      s_turnip: 6, seeds: 0, planks: 16, cobble: 16, glass: 8, dirt: 0, sand: 0, sprinklers: 1, beehives: 1, scarecrows: 1, kegs: 0, coops: 0, torches: 6, chests: 1,
      pack: { turnip: 1, egg: 1 }
    },
    stats: {
      harvested: 0, minedOres: 0, placedBlocks: 0, greenhouseCrops: 0,
      fished: 0, petted: 0, brewed: 0, slimesBonked: 0, cooked: 0, festivalsWon: 0, farthest: 0, deepest: 0
    },
    npcs: FOLK.map((f, i) => ({ ...f, hue: i * 1.7, x: 0, y: 9, z: 0, vx: 0, vz: 0, yaw: 0, alive: false }))
  };
  for (const [k, from] of Object.entries(FROM_VALLEY)) Object.defineProperty(st, k, { get: () => valley[from], set: (v) => { valley[from] = v; } });
  Object.defineProperty(st, 'place', { get: () => placeOf(player.x, player.z) }); Object.defineProperty(st, 'indoor', { get: () => placeOf(player.x, player.z) === 'house' });      // where you're standing
  Object.defineProperty(st, 'thirdPerson', { get: () => thirdView, set: (v) => { thirdView = !!v; cameraLabels(); } });
  return st;
}

let state = createDefaultState();
const clock = { m: 500, at: 0, shift: 0 };  // shared time: minutes at a moment, and how far this phone's clock is off the server's
let paused = false, soloLoaded = true;      // paused = a front-door screen is showing
const viewSeasonIdx = () => state.seasonIdx;

const player = {
  x: 11.5, y: 9.001, z: 26.2, vx: 0, vy: 0, vz: 0,
  yaw: -0.24, pitch: -0.24, onGround: true, walkPhase: 0, swingTimer: 0,
  savedOut: { x: 11.5, y: 9.001, z: 16.5, yaw: -1.5 }
};

const fishing = { active: false, biting: false, timer: null, biteTimer: null, bobber: null };

function getBlock(x, y, z) { return world.getBlock(x, y, z); }
// =========================================================================
// 4. WORLD GENERATION & AUTO-SAVE
// =========================================================================
// What one player owns, wherever it gets saved
function ownThings() {
  return {
    gold: state.gold, energy: state.energy, waterLevel: state.waterLevel, maxWater: state.maxWater, tools: state.tools, inv: state.inv, stats: state.stats,
    festivalEnteredToday: state.festivalEnteredToday, festivalTreatToday: state.festivalTreatToday, lastPrizeSeason: state.lastPrizeSeason,
    look: state.look, seenDay: state.seenDay, life: life.homeward(),
    player: { x: player.seat ? player.seat.from[0] : player.x, y: player.seat ? player.seat.from[1] : player.y, z: player.seat ? player.seat.from[2] : player.z, yaw: player.yaw, pitch: player.pitch }
  };
}
function loadThings(st) {
  const fresh = createDefaultState();
  Object.assign(state, {
    gold: st.gold, energy: st.energy, waterLevel: st.waterLevel, maxWater: st.maxWater || 14, look: st.look || 0, seenDay: st.seenDay || 0,
    festivalEnteredToday: !!st.festivalEnteredToday, festivalTreatToday: !!st.festivalTreatToday, lastPrizeSeason: Number.isInteger(st.lastPrizeSeason) ? st.lastPrizeSeason : -1,
    tools: Object.assign(fresh.tools, st.tools), stats: Object.assign(fresh.stats, st.stats),
    inv: Object.assign(fresh.inv, st.inv, { pack: Object.assign(fresh.inv.pack, st.inv && st.inv.pack) })
  });
  const l = freshLife(), old = st.life || {}; state.life = Object.assign(l, old, { folk: Object.assign(l.folk, old.folk) }); if (!st.life) life.upgrade(st); if (state.lastPrizeSeason > seasonNumber(state.day)) state.lastPrizeSeason = -1;
  const sp = st.player;
  if (sp && [sp.x, sp.y, sp.z, sp.yaw, sp.pitch].every(Number.isFinite)) { Object.assign(player, { x: sp.x, y: sp.y, z: sp.z, yaw: sp.yaw, pitch: sp.pitch, camY: null, seen: null }); if (st.indoor) putInHouse(); }      // older saves kept the farmhouse as a separate little room
}
function freshPlayer() {
  const look = state && state.look; state = createDefaultState(); state.look = look || 0;
  Object.assign(player, { x: 11.5, y: 9.001, z: 26.2, vx: 0, vy: 0, vz: 0, yaw: -0.24, pitch: -0.24, onGround: true, camY: null, seen: null });
}

// Saving is quick but not free, so changes are gathered up and written together a moment later.
// This is the game on this device. A shared valley is saved by the server instead (see online.js).
let saveTimer = null;
function saveGame() { if (!saveTimer && !link) saveTimer = setTimeout(saveNow, 1500); }
function saveNow() {
  clearTimeout(saveTimer); saveTimer = null;
  if (link) { link.saveStuff(true); return; }
  if (paused) return;
  try {
    const v = valley.toSave(), { gen, seed, day, season, minutes, festival, animals, crops, kegs, hives, chests, spins, shrine, home, ...more } = v;      // `more`: everything newer, so nothing added to a valley can be forgotten here
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      gen: v.gen, seed: v.seed, edits: world.saveEdits(), crops: v.crops, kegs: v.kegs, beehives: v.hives, chests: v.chests, spins: v.spins, shrine: v.shrine, home: v.home, more,
      state: { ...ownThings(), day: v.day, seasonIdx: v.season, timeMinutes: v.minutes, festivalActive: v.festival, animals: v.animals }
    }));
  } catch (_) {}
}

function loadGame() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!p || !p.state || !p.seed) return false;
    const st = p.state, OLD_BREWS = { 'Turnip Pickles': 'turnip', 'Sunmelon Wine': 'sunmelon', 'Spiced Pumpkin Jam': 'pumpkin', 'Frost Tonic': 'frostroot', 'Golden Mayo': 'egg', 'Cozy Woven Scarf': 'wool', 'Golden Honey Mead': 'honey', 'Smoked Trout': 'trout', 'Royal Koi Roe': 'koi' }, brewing = (name) => OLD_BREWS[name] || null;   // older saves kept the brew's name
    valley.fromSave({
      ...(p.more || {}),
      gen: p.gen, seed: p.seed, day: st.day, season: st.seasonIdx, minutes: st.timeMinutes, festival: st.festivalActive, animals: st.animals, crops: p.crops, hives: p.beehives, chests: p.chests, spins: p.spins, shrine: p.shrine, home: p.home,
      kegs: (p.kegs || []).map(([k, v]) => [k, { item: v.item || (v.itemName ? brewing(v.itemName) : null), ready: !!v.ready }])
    }, p.edits);
    freshPlayer(); loadThings(st); return true;
  } catch (e) { if (__TEST__) console.error(e); return false; }
}

// =========================================================================
// 5. TEXTURES
// =========================================================================
const TILE_SZ = 64, CELL = TILE_SZ * 2, ATLAS_GRID = 8; // each texture has its own pattern repeated around it, so far-off ground stays clean
const T = {
  WHITE: 0, PLANKS: 1, COBBLE: 2, ROOF: 3, GLASS: 4,
  TILLED: 5, WET_TILLED: 6, AWNING: 7, DOOR: 8, BIN: 9,
  LANTERN: 10, HEARTH: 11, FACE_SMILE: 12, FACE_BEARD: 13, SHADOW: 14, PLASTER: 15, RUG: 16,
  GRASS_TOP: 17, GRASS_SIDE: 18, DIRT: 19, STONE: 20, SAND: 21, SNOW: 22, SNOW_SIDE: 23, DEEP: 24, COPPER: 25, IRON: 26, GOLD: 27, WATER: 28
};
const atlasCanvas = document.createElement('canvas');
atlasCanvas.width = CELL * ATLAS_GRID; atlasCanvas.height = CELL * ATLAS_GRID;
const tileCanvas = document.createElement('canvas'); tileCanvas.width = tileCanvas.height = TILE_SZ;
const tctx = tileCanvas.getContext('2d');
const actx = atlasCanvas.getContext('2d');
function sRand(seed) { const v = Math.sin(seed * 91.3458) * 47453.5453; return v - Math.floor(v); }
function drawTile(tileIdx, fn) {
  tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, TILE_SZ, TILE_SZ); tctx.save(); fn(tctx, TILE_SZ); tctx.restore();
  const ox = (tileIdx % ATLAS_GRID) * CELL, oy = Math.floor(tileIdx / ATLAS_GRID) * CELL, h = TILE_SZ / 2;
  actx.save(); actx.beginPath(); actx.rect(ox, oy, CELL, CELL); actx.clip();
  for (const x of [-h, h, h + TILE_SZ]) for (const y of [-h, h, h + TILE_SZ]) actx.drawImage(tileCanvas, ox + x, oy + y);
  actx.restore();
}

// Which texture goes on the top, sides and bottom of each block
const BLOCK_TILES = Array.from({ length: 256 }, () => [T.WHITE, T.WHITE, T.WHITE]);
const same = (id, t) => { BLOCK_TILES[id] = [t, t, t]; };
BLOCK_TILES[B.GRASS] = [T.GRASS_TOP, T.GRASS_SIDE, T.DIRT]; BLOCK_TILES[B.SNOW] = [T.SNOW, T.SNOW_SIDE, T.DIRT];
BLOCK_TILES[B.TILLED] = [T.TILLED, T.DIRT, T.DIRT]; BLOCK_TILES[B.WET_TILLED] = [T.WET_TILLED, T.DIRT, T.DIRT];
same(B.DIRT, T.DIRT); same(B.STONE, T.STONE); same(B.COBBLE, T.COBBLE); same(B.PLANKS, T.PLANKS); same(B.SAND, T.SAND); same(B.DEEPSTONE, T.DEEP);
same(B.COPPER_ORE, T.COPPER); same(B.IRON_ORE, T.IRON); same(B.GOLD_ORE, T.GOLD); same(B.GLASS, T.GLASS); same(B.WATER, T.WATER);

// Ground textures, repainted in each season's colours
function paintGround(s) {
  const rgb = (c, k = 1, a = 1) => `rgba(${c.map(v => Math.round(Math.min(1, v * k) * 255)).join(',')},${a})`;
  const speckle = (c, S, seed, n, colors, r0, r1) => { for (let i = 0; i < n; i++) { c.fillStyle = colors[i % colors.length]; const r = r0 + sRand(seed + i * 3) * (r1 - r0), x = sRand(seed + i * 7) * S, y = sRand(seed + i * 13) * S; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { c.beginPath(); c.ellipse(x + ox, y + oy, r, r * 0.7, i, 0, 7); c.fill(); } } };
  const dirt = (c, S) => { c.fillStyle = '#9a6f4c'; c.fillRect(0, 0, S, S); speckle(c, S, 5, 16, ['rgba(122,84,54,0.55)', 'rgba(178,134,96,0.5)', 'rgba(108,72,46,0.45)'], 3, 8); speckle(c, S, 90, 7, ['rgba(206,186,160,0.75)'], 1.5, 3); };
  const grass = (c, S) => { c.fillStyle = rgb(s.grassTop); c.fillRect(0, 0, S, S); speckle(c, S, 21, 14, [rgb(s.grassTop, 1.10, 0.55), rgb(s.grassHill, 0.96, 0.5)], 5, 12); speckle(c, S, 61, 12, [rgb(s.grassTop, 1.22, 0.6), rgb(s.grassHill, 0.86, 0.5)], 1.2, 2.6); };
  const fringe = (c, S, color, deep) => { c.fillStyle = deep; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 8; i++) c.quadraticCurveTo(i * 8 - 4, 21 + sRand(i * 5 + 2) * 9, i * 8, 15 + sRand((i % 8) * 9 + 4) * 4); c.lineTo(S, 0); c.fill(); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 8; i++) c.quadraticCurveTo(i * 8 - 4, 17 + sRand(i * 5 + 2) * 8, i * 8, 11 + sRand((i % 8) * 9 + 4) * 4); c.lineTo(S, 0); c.fill(); };
  const stones = (c, S, back, tones) => {
    c.fillStyle = back; c.fillRect(0, 0, S, S);
    [[2,2,34,18],[39,2,23,24],[2,23,20,22],[25,23,12,14],[25,40,37,21],[40,29,22,9],[2,48,20,14]].forEach(([x, y, w, h], i) => { const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, tones[i % tones.length]); g.addColorStop(1, tones[(i + 1) % tones.length]); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 6); c.fill(); });
  };
  const rock = (c, S) => stones(c, S, '#7f858c', ['#a3a9b0', '#969ca4', '#aeb4ba']);
  const ore = (tile, gem, hi) => drawTile(tile, (c, S) => {
    rock(c, S);
    [[18, 20, 9], [44, 16, 7], [40, 42, 11], [15, 48, 7]].forEach(([x, y, r]) => { c.fillStyle = 'rgba(46,50,58,0.55)'; c.beginPath(); c.moveTo(x, y - r - 2); c.lineTo(x + r + 2, y); c.lineTo(x, y + r + 2); c.lineTo(x - r - 2, y); c.fill(); c.fillStyle = gem; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); c.fillStyle = hi; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y); c.lineTo(x - r, y); c.fill(); });
  });
  drawTile(T.GRASS_TOP, grass); drawTile(T.DIRT, dirt);
  drawTile(T.GRASS_SIDE, (c, S) => { dirt(c, S); fringe(c, S, rgb(s.grassTop), rgb(s.grassHill, 0.72)); });
  drawTile(T.STONE, rock); drawTile(T.DEEP, (c, S) => stones(c, S, '#474b57', ['#666b79', '#5b606e', '#707584']));
  drawTile(T.SAND, (c, S) => { c.fillStyle = rgb(s.bankCol, 1.06); c.fillRect(0, 0, S, S); speckle(c, S, 31, 12, [rgb(s.bankCol, 1.16, 0.6), rgb(s.bankCol, 0.92, 0.5)], 4, 10); speckle(c, S, 77, 14, [rgb(s.bankCol, 0.8, 0.5)], 0.8, 1.6); });
  const snow = (c, S) => { c.fillStyle = '#eef4fb'; c.fillRect(0, 0, S, S); speckle(c, S, 41, 10, ['rgba(255,255,255,0.8)', 'rgba(206,222,240,0.55)'], 5, 12); };
  drawTile(T.SNOW, snow); drawTile(T.SNOW_SIDE, (c, S) => { dirt(c, S); fringe(c, S, '#f2f7fd', '#c3d3e6'); });
  drawTile(T.WATER, (c, S) => { c.fillStyle = '#33addb'; c.fillRect(0, 0, S, S); });
  ore(T.COPPER, '#e8863f', '#ffc08a'); ore(T.IRON, '#dfe7ee', '#ffffff'); ore(T.GOLD, '#f8c22e', '#fff0a0');
}

function buildTextureAtlas() {
  actx.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
  paintGround(SEASONS[viewSeasonIdx()]);
  drawTile(T.WHITE, (c, S) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, S, S); });
  drawTile(T.PLANKS, (c, S) => {
    c.fillStyle = '#9a6d45'; c.fillRect(0, 0, S, S);
    for (let row = 0; row < 4; row++) {
      const y = row * 16, pg = c.createLinearGradient(0, y, 0, y + 15);
      pg.addColorStop(0, '#dcb07e'); pg.addColorStop(0.5, '#cc9a64'); pg.addColorStop(1, '#b6834e');
      c.fillStyle = pg; c.beginPath(); c.roundRect(1, y + 1, S - 2, 14, 2); c.fill();
      c.strokeStyle = 'rgba(128,84,46,0.14)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(2, y + 7); c.quadraticCurveTo(S/2, y + (row % 2 ? 4 : 10), S - 2, y + 7); c.stroke();
    }
  });
  drawTile(T.COBBLE, (c, S) => {
    c.fillStyle = '#968d80'; c.fillRect(0, 0, S, S);
    [[3,3,27,26], [33,3,28,20], [33,26,28,35], [3,32,27,29]].forEach(([x,y,w,h], i) => {
      const sg = c.createLinearGradient(x, y, x + w, y + h);
      sg.addColorStop(0, i % 2 ? '#dcd6cc' : '#d4cdc2'); sg.addColorStop(1, i % 2 ? '#bfb7aa' : '#b6ada2');
      c.fillStyle = sg; c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill();
    });
  });
  drawTile(T.ROOF, (c, S) => {
    c.fillStyle = '#8e3d33'; c.fillRect(0, 0, S, S);
    for (let row = 0; row < 4; row++) {
      const y = row * 16, off = (row % 2) * 8;
      for (let x = -8; x < S + 8; x += 16) {
        const sg = c.createLinearGradient(x + off, y, x + off, y + 16);
        sg.addColorStop(0, '#d86f58'); sg.addColorStop(0.75, '#b84f3f'); sg.addColorStop(1, '#7e3026');
        c.fillStyle = sg; c.beginPath(); c.moveTo(x + off + 1, y); c.lineTo(x + off + 15, y);
        c.lineTo(x + off + 15, y + 11); c.quadraticCurveTo(x + off + 8, y + 17, x + off + 1, y + 11); c.closePath(); c.fill();
      }
    }
  });
  drawTile(T.GLASS, (c, S) => {
    c.fillStyle = 'rgba(196, 240, 252, 0.34)'; c.fillRect(0, 0, S, S);
    c.fillStyle = 'rgba(255, 255, 255, 0.38)';
    c.beginPath(); c.moveTo(10, 4); c.lineTo(24, 4); c.lineTo(4, 24); c.lineTo(4, 10); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(248, 250, 252, 0.94)'; c.lineWidth = 4; c.strokeRect(2, 2, S - 4, S - 4);
    c.strokeStyle = 'rgba(240, 246, 250, 0.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(S/2, 2); c.lineTo(S/2, S - 2); c.stroke();
  });
  const paintSoil = (tile, a, b, hi, lo) => {
    drawTile(tile, (c, S) => {
      c.fillStyle = a; c.fillRect(0, 0, S, S);
      for (let row = 0; row < 4; row++) {
        const y = row * 16, rg = c.createLinearGradient(0, y, 0, y + 16);
        rg.addColorStop(0, lo); rg.addColorStop(0.3, hi); rg.addColorStop(0.7, b); rg.addColorStop(1, lo);
        c.fillStyle = rg; c.fillRect(0, y, S, 16);
      }
    });
  };
  paintSoil(T.TILLED, '#8d6140', '#7c5334', '#a87852', '#5b3922');
  paintSoil(T.WET_TILLED, '#4a3120', '#3f281a', '#61422e', '#2a180e');
  drawTile(T.AWNING, (c, S) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 === 0 ? '#df564e' : '#fffaf0'; c.fillRect(i * 16, 0, 16, S); } });
  drawTile(T.DOOR, (c, S) => {
    c.fillStyle = '#f4ead8'; c.fillRect(0, 0, S, S);
    c.fillStyle = '#6c4428'; c.beginPath(); c.arc(S/2, 24, 22, Math.PI, 0); c.lineTo(S/2 + 22, S); c.lineTo(S/2 - 22, S); c.closePath(); c.fill();
    c.fillStyle = '#b47a46'; c.beginPath(); c.arc(S/2, 24, 18, Math.PI, 0); c.lineTo(S/2 + 18, S); c.lineTo(S/2 - 18, S); c.closePath(); c.fill();
    c.fillStyle = '#fde68a'; c.beginPath(); c.arc(S/2 + 10, 38, 3.5, 0, Math.PI * 2); c.fill();
  });
  drawTile(T.BIN, (c, S) => {
    c.fillStyle = '#75492a'; c.fillRect(0, 0, S, S);
    c.fillStyle = '#c88b50'; c.beginPath(); c.roundRect(5, 5, S - 10, S - 10, 5); c.fill();
    c.fillStyle = '#6b4124'; c.fillRect(4, 22, S - 8, 3);
    c.fillStyle = '#fbbf24'; c.beginPath(); c.roundRect(S/2 - 6, 17, 12, 13, 3); c.fill();
  });
  drawTile(T.LANTERN, (c, S) => {
    const rg = c.createRadialGradient(S/2, S/2, 4, S/2, S/2, 30);
    rg.addColorStop(0, '#fffee4'); rg.addColorStop(0.55, '#fde047'); rg.addColorStop(1, '#f59e0b');
    c.fillStyle = rg; c.fillRect(0, 0, S, S);
    c.strokeStyle = '#3a2d28'; c.lineWidth = 4; c.strokeRect(2, 2, S - 4, S - 4);
  });
  drawTile(T.HEARTH, (c, S) => {
    c.fillStyle = '#cfc8bc'; c.fillRect(0, 0, S, S);
    const fg = c.createRadialGradient(S/2, S - 14, 4, S/2, S - 16, 22);
    fg.addColorStop(0, '#fff7b2'); fg.addColorStop(0.5, '#fb923c'); fg.addColorStop(1, '#991b1b');
    c.fillStyle = fg; c.beginPath(); c.arc(S/2, S - 14, 18, Math.PI, 0); c.lineTo(S/2 + 18, S); c.lineTo(S/2 - 18, S); c.closePath(); c.fill();
  });
  drawTile(T.SHADOW, (c, S) => {
    const rg = c.createRadialGradient(S/2, S/2, 2, S/2, S/2, S/2 - 2);
    rg.addColorStop(0, 'rgba(18, 26, 38, 0.36)'); rg.addColorStop(0.55, 'rgba(18, 26, 38, 0.18)'); rg.addColorStop(1, 'rgba(18, 26, 38, 0.0)');
    c.fillStyle = rg; c.fillRect(0, 0, S, S);
  });
  drawTile(T.PLASTER, (c, S) => {
    const g = c.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#fbf4e4'); g.addColorStop(1, '#ede1ca');
    c.fillStyle = g; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(180, 152, 118, 0.08)'; c.beginPath(); c.arc(sRand(i*11)*S, sRand(i*19)*S, 8, 0, Math.PI*2); c.fill(); }
    c.fillStyle = '#9a6d45'; c.fillRect(0, S - 10, S, 10); c.fillStyle = '#b68556'; c.fillRect(0, S - 12, S, 3);
  });
  drawTile(T.RUG, (c, S) => {
    c.fillStyle = '#9b3d38'; c.fillRect(0, 0, S, S);
    c.strokeStyle = '#f5d28b'; c.lineWidth = 5; c.strokeRect(5, 5, S - 10, S - 10);
    c.strokeStyle = '#e5a95c'; c.lineWidth = 2; c.strokeRect(12, 12, S - 24, S - 24);
    c.fillStyle = '#f5d28b'; c.beginPath(); c.moveTo(S/2, 18); c.lineTo(S-18, S/2); c.lineTo(S/2, S-18); c.lineTo(18, S/2); c.closePath(); c.fill();
  });
}

// =========================================================================
// 6. WEBGL RENDERER
// =========================================================================
const canvas = document.getElementById('game-canvas');
const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
if (!gl) { document.body.innerHTML = '<div class="p-8 text-white">This game needs WebGL, which this browser has turned off.</div>'; throw new Error('No WebGL'); }

const VS_SKY = `precision highp float; attribute vec2 aQuad; varying vec2 vNdc; void main() { vNdc = aQuad; gl_Position = vec4(aQuad, 0.999, 1.0); }`;
const FS_SKY = `
  precision mediump float;
  uniform mat4 uInvVP; uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunDir; uniform float uDaylight;
  varying vec2 vNdc;
  void main() {
    vec4 pFar = uInvVP * vec4(vNdc, 1.0, 1.0), pNear = uInvVP * vec4(vNdc, -1.0, 1.0);
    vec3 dir = normalize(pFar.xyz / pFar.w - pNear.xyz / pNear.w);
    vec3 col = mix(uHorizon, uZenith, pow(clamp(dir.y * 1.15 + 0.14, 0.0, 1.0), 0.62));
    float sunAmt = max(0.0, dot(dir, normalize(uSunDir)));
    vec3 sunCol = mix(vec3(1.0, 0.56, 0.28), vec3(1.0, 0.96, 0.84), smoothstep(0.35, 0.9, uDaylight));
    col += sunCol * (pow(sunAmt, 14.0)*0.44 + pow(sunAmt, 4.0)*0.15 + smoothstep(0.9965, 0.9985, sunAmt)*1.2) * smoothstep(0.24, 0.55, uDaylight);
    float nightAmt = clamp((0.50 - uDaylight) * 2.5, 0.0, 1.0);
    if (nightAmt > 0.01) {
      vec3 moonDir = normalize(vec3(-uSunDir.x, max(0.35, -uSunDir.y + 0.5), -uSunDir.z));
      float mAmt = max(0.0, dot(dir, moonDir));
      col += vec3(0.86, 0.92, 1.0) * (smoothstep(0.9975, 0.9988, mAmt)*0.95 + pow(mAmt, 24.0)*0.25) * nightAmt;
      vec2 sg = floor(dir.xz / max(0.25, abs(dir.y) + 0.25) * 38.0);
      float sh = fract(sin(dot(sg, vec2(12.9898, 78.233))) * 43758.5453);
      if (sh > 0.986 && dir.y > 0.08) col += vec3(0.85, 0.90, 1.0) * nightAmt * (sh - 0.986) * 55.0;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

const VS_WORLD = `
  precision highp float;
  attribute vec3 aPos; attribute vec3 aNormal; attribute vec2 aUv; attribute vec3 aColor; attribute float aGlow; attribute float aFlags;
  uniform mat4 uVP; uniform float uTime; uniform vec4 uPlace; // where to draw it: x, y, z, size
  uniform vec4 uTurn; uniform float uJoint; uniform vec2 uTint; // people only: turn and tip (cos, sin), the height of the joint, brightness and glow
  varying vec3 vNormal; varying vec2 vUv; varying vec3 vColor; varying float vGlow; varying float vFlags; varying float vDist; varying vec3 vWorldPos;
  void main() {
    vec3 at = aPos, n = aNormal; vec3 tone = aColor; float glow = aGlow;
    if (aFlags > 3.5) {
      at.y -= uJoint; at.yz = vec2(at.y * uTurn.z - at.z * uTurn.w, at.y * uTurn.w + at.z * uTurn.z); at.y += uJoint; n.yz = vec2(n.y * uTurn.z - n.z * uTurn.w, n.y * uTurn.w + n.z * uTurn.z);
      at.xz = vec2(at.x * uTurn.x + at.z * uTurn.y, at.z * uTurn.x - at.x * uTurn.y); n.xz = vec2(n.x * uTurn.x + n.z * uTurn.y, n.z * uTurn.x - n.x * uTurn.y);
      tone *= uTint.x; glow += uTint.y;
    }
    vec3 pos = at * uPlace.w + uPlace.xyz;
    if (aFlags > 1.5 && aFlags < 2.5) {
      pos.x += sin(uTime * 2.0 + pos.x * 0.7 + pos.z * 0.55) * 0.055;
      pos.z += cos(uTime * 1.7 + pos.z * 0.65) * 0.03;
    } else if (aFlags > 0.5 && aFlags < 1.5) {
      pos.y += sin(uTime * 2.4 + pos.x * 1.3 + pos.z * 1.1) * 0.02;
    }
    gl_Position = uVP * vec4(pos, 1.0);
    vNormal = n; vUv = aUv; vColor = tone; vGlow = glow; vFlags = aFlags; vDist = gl_Position.w; vWorldPos = pos;
  }
`;

const FS_WORLD = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D uAtlas; uniform vec3 uFogColor; uniform vec2 uFog; uniform vec3 uSunDir; uniform vec3 uSunWarmth; uniform vec3 uShadowTint; uniform vec3 uEyePos; uniform float uDaylight; uniform float uTime;
  varying vec3 vNormal; varying vec2 vUv; varying vec3 vColor; varying float vGlow; varying float vFlags; varying float vDist; varying vec3 vWorldPos;
  uniform float uFade;      // 0 to 1: how see-through (trees between you and the camera)
  void main() {
    if (uFade > 0.01 && fract(52.9829 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))) < uFade) discard;
    vec4 tex = texture2D(uAtlas, vUv);
    if (vFlags > 2.5 && vFlags < 3.5) {
      if (tex.a < 0.02) discard;
      gl_FragColor = vec4(tex.rgb * vColor, tex.a);
      return;
    }
    if (tex.a < 0.14) discard;
    vec3 N = normalize(vNormal), L = normalize(uSunDir), V = normalize(uEyePos - vWorldPos);
    vec3 baseCol = tex.rgb * vColor;

    float alpha = tex.a;
    if (vFlags > 0.5 && vFlags < 1.5) {
      float w1 = sin(vWorldPos.x * 3.6 + uTime * 2.3 + cos(vWorldPos.z * 2.8)) * 0.5 + 0.5;
      float w2 = sin(vWorldPos.z * 4.4 - uTime * 1.9 + vWorldPos.x * 2.1) * 0.5 + 0.5;
      float foam = smoothstep(0.75, 0.95, w1 * w2);
      float spec = pow(max(0.0, dot(N, normalize(L + V))), 30.0) * 0.60;
      baseCol = mix(baseCol, vec3(0.88, 0.98, 1.0), foam * 0.45) + vec3(1.0, 0.98, 0.92) * spec;
      alpha = 0.78;
    }

    float ndl = dot(N, L);
    vec3 shade = vFlags > 3.5 ? mix(uShadowTint, vec3(1.10, 0.96, 0.92) * dot(uShadowTint, vec3(0.34)), 0.75) : uShadowTint;      // people don't go gray in the shade
    vec3 lightCol = mix(mix(shade * 0.58, shade * 0.92, N.y * 0.5 + 0.5), uSunWarmth * 1.04, smoothstep(-0.35, 0.85, ndl));
    float rim = pow(1.0 - max(0.0, dot(N, V)), 3.2) * max(0.0, ndl * 0.5 + 0.5) * 0.24;
    float dayF = max(0.32, uDaylight);
    vec3 lit = baseCol * lightCol * mix(dayF, 1.06, clamp(vGlow * 0.85, 0.0, 1.0)) + uSunWarmth * rim * dayF;
    lit += vec3(0.45, 0.25, 0.08) * vGlow * (0.95 + 0.05 * sin(uTime * 6.5 + vWorldPos.x * 2.5)) * (1.28 - uDaylight * 0.55);

    float fog = clamp((vDist - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
    gl_FragColor = vec4(mix(lit, uFogColor, fog * fog), alpha);
  }
`;

const VS_LINE = `precision highp float; attribute vec3 aPos; uniform mat4 uVP; void main() { gl_Position = uVP * vec4(aPos, 1.0); }`;
const FS_LINE = `precision mediump float; uniform vec4 uColor; void main() { gl_FragColor = uColor; }`;
const VS_PARTICLE = `precision highp float; attribute vec3 aPos; attribute vec3 aColor; attribute float aSize; uniform mat4 uVP; varying vec3 vColor; void main() { gl_Position = uVP * vec4(aPos, 1.0); gl_PointSize = aSize * (28.0 / max(1.0, gl_Position.w)); vColor = aColor; }`;
const FS_PARTICLE = `precision mediump float; varying vec3 vColor; void main() { vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); if (d > 0.25) discard; gl_FragColor = vec4(vColor, smoothstep(0.25, 0.05, d) * 0.90); }`;

function compileShader(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('Shader:', gl.getShaderInfoLog(s)); return s; }
function createProgram(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error('Link:', gl.getProgramInfoLog(p)); return p; }

const progSky = createProgram(VS_SKY, FS_SKY), progWorld = createProgram(VS_WORLD, FS_WORLD), progLine = createProgram(VS_LINE, FS_LINE), progPart = createProgram(VS_PARTICLE, FS_PARTICLE);
const locSky = { aQuad: gl.getAttribLocation(progSky,'aQuad'), uInvVP: gl.getUniformLocation(progSky,'uInvVP'), uZenith: gl.getUniformLocation(progSky,'uZenith'), uHorizon: gl.getUniformLocation(progSky,'uHorizon'), uSunDir: gl.getUniformLocation(progSky,'uSunDir'), uDaylight: gl.getUniformLocation(progSky,'uDaylight') };
const locWorld = { aPos: gl.getAttribLocation(progWorld,'aPos'), aNormal: gl.getAttribLocation(progWorld,'aNormal'), aUv: gl.getAttribLocation(progWorld,'aUv'), aColor: gl.getAttribLocation(progWorld,'aColor'), aGlow: gl.getAttribLocation(progWorld,'aGlow'), aFlags: gl.getAttribLocation(progWorld,'aFlags'), uVP: gl.getUniformLocation(progWorld,'uVP'), uTime: gl.getUniformLocation(progWorld,'uTime'), uAtlas: gl.getUniformLocation(progWorld,'uAtlas'), uFogColor: gl.getUniformLocation(progWorld,'uFogColor'), uFog: gl.getUniformLocation(progWorld,'uFog'), uPlace: gl.getUniformLocation(progWorld,'uPlace'), uTurn: gl.getUniformLocation(progWorld,'uTurn'), uJoint: gl.getUniformLocation(progWorld,'uJoint'), uTint: gl.getUniformLocation(progWorld,'uTint'), uFade: gl.getUniformLocation(progWorld,'uFade'), uSunDir: gl.getUniformLocation(progWorld,'uSunDir'), uSunWarmth: gl.getUniformLocation(progWorld,'uSunWarmth'), uShadowTint: gl.getUniformLocation(progWorld,'uShadowTint'), uEyePos: gl.getUniformLocation(progWorld,'uEyePos'), uDaylight: gl.getUniformLocation(progWorld,'uDaylight') };
const locLine = { aPos: gl.getAttribLocation(progLine,'aPos'), uVP: gl.getUniformLocation(progLine,'uVP'), uColor: gl.getUniformLocation(progLine,'uColor') };
const locPart = { aPos: gl.getAttribLocation(progPart,'aPos'), aColor: gl.getAttribLocation(progPart,'aColor'), aSize: gl.getAttribLocation(progPart,'aSize'), uVP: gl.getUniformLocation(progPart,'uVP') };

const skyBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]), gl.STATIC_DRAW);
const atlasTex = gl.createTexture();
function uploadAtlas() {
  buildTextureAtlas(); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

const homeBuf = gl.createBuffer(), homeShadowBuf = gl.createBuffer();
const houseBuf = gl.createBuffer();
const dynBuf = gl.createBuffer(), dynAlphaBuf = gl.createBuffer(), lineBuf = gl.createBuffer(), partBuf = gl.createBuffer();
let homeVertCount = 0, homeShadowVertCount = 0, houseCount = 0, houseShown = '', houseLast = '', houseWait = 0;

// =========================================================================
// 7. SMOOTH 3D PRIMITIVES + COZY FARMHOUSE INTERIOR MESH!
// =========================================================================
function tileUV(tileIdx) {
  const u0 = (tileIdx % ATLAS_GRID + 0.25) / ATLAS_GRID, v0 = (Math.floor(tileIdx / ATLAS_GRID) + 0.25) / ATLAS_GRID, e = 0.004 / ATLAS_GRID, d = 0.5 / ATLAS_GRID;
  return [u0 + e, v0 + e, u0 + d - e, v0 + d - e];
}
// Shapes go into plain lists when they're built once and stored, or into one of these when they're redrawn every frame (much quicker)
class Verts {
  constructor(n) { this.f = new Float32Array(n * 13); this.length = 0; }
  room(n) { if (this.length + n > this.f.length) { const g = new Float32Array(Math.max(this.f.length * 2, this.length + n)); g.set(this.f.subarray(0, this.length)); this.f = g; } }
  get data() { return this.f.subarray(0, this.length); }
}
function pushVert(arr, x, y, z, nx, ny, nz, u, v, r, g, b, glow = 0, flags = 0) {
  if (!arr.f) { arr.push(x, y, z, nx, ny, nz, u, v, r, g, b, glow, flags); return; }
  if (arr.length + 13 > arr.f.length) arr.room(13); const f = arr.f; let i = arr.length; arr.length += 13;
  f[i++] = x; f[i++] = y; f[i++] = z; f[i++] = nx; f[i++] = ny; f[i++] = nz; f[i++] = u; f[i++] = v; f[i++] = r; f[i++] = g; f[i++] = b; f[i++] = glow; f[i] = flags;
}
function computeTriNormal(a, b, c) {
  const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2], vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
  const nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx, l = Math.hypot(nx, ny, nz) || 1;
  return [nx/l, ny/l, nz/l];
}
function pushTri(arr, a, b, c, tileIdx, r, g, bCol, glow = 0, flags = 0, nOv = null) {
  const [u0, v0, u1, v1] = tileUV(tileIdx), n = nOv || computeTriNormal(a, b, c);
  pushVert(arr, a[0],a[1],a[2], n[0],n[1],n[2], u0,v1, r,g,bCol, glow, flags);
  pushVert(arr, b[0],b[1],b[2], n[0],n[1],n[2], u1,v1, r,g,bCol, glow, flags);
  pushVert(arr, c[0],c[1],c[2], n[0],n[1],n[2], (u0+u1)*0.5,v0, r,g,bCol, glow, flags);
}
function pushQuad(arr, p0, p1, p2, p3, tileIdx, r, g, bCol, glow = 0, flags = 0, nOv = null) {
  const [u0, v0, u1, v1] = tileUV(tileIdx), n = nOv || computeTriNormal(p0, p1, p2);
  pushVert(arr, p0[0],p0[1],p0[2], n[0],n[1],n[2], u0,v1, r,g,bCol, glow, flags);
  pushVert(arr, p1[0],p1[1],p1[2], n[0],n[1],n[2], u1,v1, r,g,bCol, glow, flags);
  pushVert(arr, p2[0],p2[1],p2[2], n[0],n[1],n[2], u1,v0, r,g,bCol, glow, flags);
  pushVert(arr, p0[0],p0[1],p0[2], n[0],n[1],n[2], u0,v1, r,g,bCol, glow, flags);
  pushVert(arr, p2[0],p2[1],p2[2], n[0],n[1],n[2], u1,v0, r,g,bCol, glow, flags);
  pushVert(arr, p3[0],p3[1],p3[2], n[0],n[1],n[2], u0,v0, r,g,bCol, glow, flags);
}
function pushBox(arr, x0, y0, z0, x1, y1, z1, tileIdx, r, g, bCol, glow = 0, flags = 0) {
  pushQuad(arr, [x0,y1,z1], [x1,y1,z1], [x1,y1,z0], [x0,y1,z0], tileIdx, r, g, bCol, glow, flags, [0,1,0]);
  pushQuad(arr, [x0,y0,z0], [x1,y0,z0], [x1,y0,z1], [x0,y0,z1], tileIdx, r, g, bCol, glow, flags, [0,-1,0]);
  pushQuad(arr, [x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1], tileIdx, r, g, bCol, glow, flags, [1,0,0]);
  pushQuad(arr, [x0,y0,z0], [x0,y0,z1], [x0,y1,z1], [x0,y1,z0], tileIdx, r, g, bCol, glow, flags, [-1,0,0]);
  pushQuad(arr, [x0,y0,z1], [x1,y0,z1], [x1,y1,z1], [x0,y1,z1], tileIdx, r, g, bCol, glow, flags, [0,0,1]);
  pushQuad(arr, [x1,y0,z0], [x0,y0,z0], [x0,y1,z0], [x1,y1,z0], tileIdx, r, g, bCol, glow, flags, [0,0,-1]);
}
// The points of a round ball are worked out once for each level of detail, then moved and stretched
const BALLS = new Map();
function ballPoints(rings, segs) {
  const key = rings * 100 + segs; let b = BALLS.get(key); if (b) return b; const out = [];
  const pt = (i, j) => { const t = i / rings * Math.PI, p = j / segs * Math.PI * 2; return [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)]; };
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = pt(i, j), b2 = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); if (i > 0) out.push(...a, ...d, ...b2); if (i < rings - 1) out.push(...d, ...c, ...b2); }
  BALLS.set(key, b = new Float32Array(out)); return b;
}
const WHITE_AT = tileUV(T.WHITE), WU = (WHITE_AT[0] + WHITE_AT[2]) / 2, WV = (WHITE_AT[1] + WHITE_AT[3]) / 2;
function pushSphere(arr, cx, cy, cz, rx, ry, rz, r, g, bCol, rings = 6, segs = 10, glow = 0, flags = 0) {
  const p = ballPoints(rings, segs), n = p.length;
  if (!arr.f) { for (let k = 0; k < n; k += 3) arr.push(cx + p[k] * rx, cy + p[k + 1] * ry, cz + p[k + 2] * rz, p[k], p[k + 1], p[k + 2], WU, WV, r, g, bCol, glow, flags); return; }
  arr.room(n / 3 * 13); const f = arr.f; let i = arr.length; arr.length += n / 3 * 13;
  for (let k = 0; k < n; k += 3) { const nx = p[k], ny = p[k + 1], nz = p[k + 2]; f[i] = cx + nx * rx; f[i + 1] = cy + ny * ry; f[i + 2] = cz + nz * rz; f[i + 3] = nx; f[i + 4] = ny; f[i + 5] = nz; f[i + 6] = WU; f[i + 7] = WV; f[i + 8] = r; f[i + 9] = g; f[i + 10] = bCol; f[i + 11] = glow; f[i + 12] = flags; i += 13; }
}
function pushCylinder(arr, cx, y0, cz, rBot, rTop, h, r, g, bCol, segs = 10, glow = 0, flags = 0, capTop = true) {
  const [u0, v0, u1, v1] = tileUV(T.WHITE), um = (u0+u1)*0.5, vm = (v0+v1)*0.5, y1 = y0 + h;
  for (let i = 0; i < segs; i++) {
    const a0 = (i/segs)*Math.PI*2, a1 = ((i+1)/segs)*Math.PI*2;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const b0 = [cx+c0*rBot, y0, cz+s0*rBot], b1 = [cx+c1*rBot, y0, cz+s1*rBot];
    const t0 = [cx+c0*rTop, y1, cz+s0*rTop], t1 = [cx+c1*rTop, y1, cz+s1*rTop];
    pushVert(arr, b1[0],b1[1],b1[2], c1,0.15,s1, um,vm, r,g,bCol, glow, flags);
    pushVert(arr, b0[0],b0[1],b0[2], c0,0.15,s0, um,vm, r,g,bCol, glow, flags);
    pushVert(arr, t0[0],t0[1],t0[2], c0,0.15,s0, um,vm, r,g,bCol, glow, flags);
    pushVert(arr, b1[0],b1[1],b1[2], c1,0.15,s1, um,vm, r,g,bCol, glow, flags);
    pushVert(arr, t0[0],t0[1],t0[2], c0,0.15,s0, um,vm, r,g,bCol, glow, flags);
    pushVert(arr, t1[0],t1[1],t1[2], c1,0.15,s1, um,vm, r,g,bCol, glow, flags);
    if (capTop && rTop > 0.01) {
      pushVert(arr, cx,y1,cz, 0,1,0, um,vm, r,g,bCol, glow, flags);
      pushVert(arr, t1[0],t1[1],t1[2], 0,1,0, um,vm, r,g,bCol, glow, flags);
      pushVert(arr, t0[0],t0[1],t0[2], 0,1,0, um,vm, r,g,bCol, glow, flags);
    }
  }
}
function pushShadowDisc(shArr, x, y, z, rad) {
  const at = (px, pz) => [px, y + Math.max(-0.7, Math.min(0.7, groundAt(world, px, y, pz) - groundAt(world, x, y, z))) + 0.035, pz];      // lies along the slope
  pushQuad(shArr, at(x-rad, z+rad), at(x+rad, z+rad), at(x+rad, z-rad), at(x-rad, z-rad), T.SHADOW, 1, 1, 1, 0, 3, [0,1,0]);
}

// The inside of the farmhouse is redrawn when it grows or gets new walls or floors
function buildHouse() {
  const dusk = Math.round((1 - computeAtmosphere().daylight) * 6), key = JSON.stringify(valley.home) + dusk; if (houseWait > 0 && !--houseWait) houseShown = ''; if (key === houseShown) return; if (key !== houseLast) { houseLast = key; houseWait = 3; } houseShown = key; const arr = []; drawHouse(DRAW, arr, valley.home);
  for (let i = 0; i < arr.length; i += 13) { const lamp = world.lightAt(Math.floor(arr[i] + arr[i + 3] * 0.6), Math.floor(arr[i + 1] + 0.05 + arr[i + 4] * 0.4), Math.floor(arr[i + 2] + arr[i + 5] * 0.6))[1]; arr[i + 11] += lamp * (0.2 + dusk * 0.2); }      // lamps and the fire light up the walls and floor near them
  gl.bindBuffer(gl.ARRAY_BUFFER, houseBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); houseCount = arr.length / 13;
}

const roofs = new Map();                 // where the cottage roofs are, so the camera stays out of them
const inRoof = (x, y, z) => { for (const r of roofs.values()) { const s = Math.abs(x - r.cx) / r.half; if (s < 1.06 && z > r.z0 && z < r.z1 && y > r.low && y < r.eave + (r.peak - r.eave) * (1 - Math.min(1, s)) + 0.4) return true; } return false; };
function pushStorybookCottage(arr, shArr, x0, y0, z0, w, d, wallH, roofH, doorSide, hasChimney, tl, tint = [1, 1, 1]) {
  const x1 = x0+w, z1 = z0+d, yTop = y0+wallH, ov = 0.55, cx = (x0+x1)*0.5, cz = (z0+z1)*0.5;
  pushShadowDisc(shArr, cx, y0, cz, w*0.72);
  pushBox(arr, x0-0.08, y0-0.1, z0-0.08, x1+0.08, y0+0.45, z1+0.08, T.COBBLE, 0.96, 0.95, 0.92, tl);
  pushBox(arr, x0, y0+0.45, z0, x1, yTop, z1, T.PLASTER, 1, 1, 1, tl);
  [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([px,pz]) => pushCylinder(arr, px, y0, pz, 0.16, 0.16, wallH+0.05, 0.52, 0.34, 0.21, 8, tl));
  pushBox(arr, x0-0.12, yTop-0.18, z0-0.12, x1+0.12, yTop+0.06, z1+0.12, T.PLANKS, 0.84, 0.72, 0.58, tl);
  const peakY = yTop+roofH, eaveY = yTop-0.22, rx0 = x0-ov, rx1 = x1+ov, rz0 = z0-ov, rz1 = z1+ov, thick = 0.22; roofs.set(`${x0},${z0}`, { cx, half: w * 0.5 + ov, z0: rz0 - 0.3, z1: rz1 + 0.3, low: eaveY - 0.5, eave: eaveY, peak: peakY + thick });
  pushTri(arr, [x0,yTop,z1], [x1,yTop,z1], [cx,peakY,z1], T.PLASTER, 0.98, 0.96, 0.92, tl, 0, [0,0,1]);
  pushTri(arr, [x1,yTop,z0], [x0,yTop,z0], [cx,peakY,z0], T.PLASTER, 0.98, 0.96, 0.92, tl, 0, [0,0,-1]);
  pushQuad(arr, [rx0,eaveY,rz1], [cx,peakY+thick,rz1], [cx,peakY+thick,rz0], [rx0,eaveY,rz0], T.ROOF, ...tint, tl);
  pushQuad(arr, [rx0,eaveY-thick,rz0], [cx,peakY,rz0], [cx,peakY,rz1], [rx0,eaveY-thick,rz1], T.PLANKS, 0.65, 0.52, 0.40, tl);
  pushQuad(arr, [cx,peakY+thick,rz1], [rx1,eaveY,rz1], [rx1,eaveY,rz0], [cx,peakY+thick,rz0], T.ROOF, ...tint, tl);
  pushQuad(arr, [cx,peakY,rz0], [rx1,eaveY-thick,rz0], [rx1,eaveY-thick,rz1], [cx,peakY,rz1], T.PLANKS, 0.65, 0.52, 0.40, tl);
  pushQuad(arr, [rx0,eaveY-thick,rz1], [cx,peakY,rz1], [cx,peakY+thick,rz1], [rx0,eaveY,rz1], T.PLANKS, 0.72, 0.54, 0.36, tl, 0, [0,0,1]);
  pushQuad(arr, [cx,peakY,rz1], [rx1,eaveY-thick,rz1], [rx1,eaveY,rz1], [cx,peakY+thick,rz1], T.PLANKS, 0.72, 0.54, 0.36, tl, 0, [0,0,1]);
  pushBox(arr, cx-0.14, peakY+thick-0.06, rz0-0.05, cx+0.14, peakY+thick+0.14, rz1+0.05, T.ROOF, 0.92, 0.85, 0.80, tl);

  if (doorSide === '+X') {
    pushQuad(arr, [x1+0.03,y0+0.05,cz+0.58], [x1+0.03,y0+0.05,cz-0.58], [x1+0.03,y0+2.05,cz-0.58], [x1+0.03,y0+2.05,cz+0.58], T.DOOR, 1, 1, 1, tl, 0, [1,0,0]);
    pushBox(arr, x1, y0, cz-0.75, x1+0.55, y0+0.22, cz+0.75, T.PLANKS, 0.95, 0.92, 0.88, tl);
    pushBox(arr, cx-0.55, y0+1.15, z1-0.02, cx+0.55, y0+2.15, z1+0.10, T.LANTERN, 1, 0.96, 0.84, 0.55);
    pushBox(arr, cx-0.65, y0+0.92, z1, cx+0.65, y0+1.16, z1+0.34, T.PLANKS, 0.82, 0.64, 0.44, tl);
    pushSphere(arr, cx-0.32, y0+1.24, z1+0.18, 0.18, 0.14, 0.16, 0.98, 0.62, 0.72, 4, 6, tl);
    pushSphere(arr, cx+0.02, y0+1.26, z1+0.18, 0.20, 0.15, 0.16, 0.38, 0.74, 0.40, 4, 6, tl);
    pushSphere(arr, cx+0.34, y0+1.24, z1+0.18, 0.18, 0.14, 0.16, 1.00, 0.88, 0.40, 4, 6, tl);
  } else {
    pushQuad(arr, [x0-0.03,y0+0.05,cz-0.58], [x0-0.03,y0+0.05,cz+0.58], [x0-0.03,y0+2.05,cz+0.58], [x0-0.03,y0+2.05,cz-0.58], T.DOOR, 1, 1, 1, tl, 0, [-1,0,0]);
    pushBox(arr, x0-0.55, y0, cz-0.75, x0, y0+0.22, cz+0.75, T.PLANKS, 0.95, 0.92, 0.88, tl);
    pushBox(arr, cx-0.55, y0+1.15, z1-0.02, cx+0.55, y0+2.15, z1+0.10, T.LANTERN, 1, 0.96, 0.84, 0.55);
  }
  if (hasChimney) {
    pushBox(arr, x0+0.75, yTop+0.2, z0+0.85, x0+1.65, peakY+1.45, z0+1.75, T.COBBLE, 0.94, 0.92, 0.88, tl);
    pushBox(arr, x0+0.65, peakY+1.38, z0+0.75, x0+1.75, peakY+1.60, z0+1.85, T.COBBLE, 0.86, 0.84, 0.80, tl);
  }
}

function pushOrganicTree(arr, shArr, tx, ty, tz, h, seed, s, tl) {
  const cx = tx+0.5, cz = tz+0.5;
  pushShadowDisc(shArr, cx, ty, cz, 1.75);
  pushCylinder(arr, cx, ty-0.25, cz, 0.42, 0.26, 0.7, 0.48, 0.32, 0.20, 8, tl, 0, false);
  pushCylinder(arr, cx, ty+0.35, cz, 0.28, 0.19, h, 0.54, 0.36, 0.22, 8, tl, 0, false);
  const topY = ty+h+0.55;
  const puffs = [[0,0.45,0,1.38,1.12,1.38,s.leafB],[-0.75,-0.1,0.48,1.05,0.88,1.05,s.leafA],[0.78,-0.05,0.38,1.02,0.86,1.02,s.leafAccent],[0.1,-0.12,-0.8,1.06,0.88,1.06,s.leafA],[-0.35,0.82,-0.2,0.96,0.8,0.96,s.leafAccent]];
  puffs.forEach(([ox,oy,oz,rx,ry,rz,col], idxP) => {
    const ang = seed*0.7 + idxP*0.5, rotX = ox*Math.cos(ang)-oz*Math.sin(ang), rotZ = ox*Math.sin(ang)+oz*Math.cos(ang);
    const c = (idxP===2||idxP===4) ? [s.leafB[0]*(1-s.accentMix)+col[0]*s.accentMix, s.leafB[1]*(1-s.accentMix)+col[1]*s.accentMix, s.leafB[2]*(1-s.accentMix)+col[2]*s.accentMix] : col;
    pushSphere(arr, cx+rotX, topY+oy, cz+rotZ, rx, ry, rz, c[0], c[1], c[2], 6, 9, tl, 2);
  });
}

// =========================================================================
// 8. SCENERY: trees, flowers, crops, farm buildings and the town
// =========================================================================
// Light reaching a spot, used to darken things down in caves
function lightShade(x, y, z) { const [sky, lamp] = world.lightAt(x, y, z); return [Math.min(1, Math.max(x >= 3000 ? 0.8 : 0.5, sky * sky) + lamp * 0.7), lamp * 0.32 * (1 - sky * 0.6)]; }
function shadeFrom(arr, start, x, y, z) {
  const [f, glow] = lightShade(x, y, z); if (f > 0.99 && glow < 0.01) return;
  const q = arr.f || arr; for (let i = start; i < arr.length; i += 13) { if (q[i + 11] < 0.5) { q[i + 8] *= f; q[i + 9] *= f; q[i + 10] *= f; q[i + 11] += glow; } }
}

function pushFarmObject(op, sh, b, x, y, z, s, out) {
  const tl = 0;
  if (b === B.TORCH) {
    pushCylinder(op, x+0.5, y, z+0.5, 0.08, 0.06, 0.38, 0.22, 0.20, 0.22, 6, 0.15);
    pushBox(op, x+0.34, y+0.36, z+0.34, x+0.66, y+0.74, z+0.66, T.LANTERN, 1, 0.98, 0.90, 1.35);
    pushCylinder(op, x+0.5, y+0.74, z+0.5, 0.28, 0.04, 0.20, 0.22, 0.20, 0.22, 6, 0.25); return;
  }
  if (b === B.SHIPPING_BIN) {
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.65);
    pushBox(op, x+0.08, y, z+0.12, x+0.92, y+0.64, z+0.88, T.BIN, 1, 1, 1, tl);
    pushBox(op, x+0.06, y+0.64, z+0.10, x+0.94, y+0.84, z+0.90, T.PLANKS, 0.92, 0.80, 0.66, tl); return;
  }
  if (b === B.KEG) {
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.52);
    pushCylinder(op, x+0.5, y, z+0.5, 0.34, 0.38, 0.42, 0.64, 0.42, 0.22, 10, tl, 0, false);
    pushCylinder(op, x+0.5, y+0.42, z+0.5, 0.38, 0.33, 0.44, 0.68, 0.45, 0.24, 10, tl);
    pushCylinder(op, x+0.5, y+0.22, z+0.5, 0.38, 0.39, 0.08, 0.90, 0.72, 0.26, 10, tl, 0, false);
    pushCylinder(op, x+0.5, y+0.60, z+0.5, 0.38, 0.37, 0.08, 0.90, 0.72, 0.26, 10, tl, 0, false); return;
  }
  // Furniture faces the way it was put down: 0 looks along +z, then turns
  const spin = valley.spins.get(`${x},${y},${z}`) || 0, mx = x + 0.5, mz = z + 0.5;
  const turn = (lx, lz) => spin === 0 ? [lx, lz] : spin === 1 ? [lz, -lx] : spin === 2 ? [-lx, -lz] : [-lz, lx];
  const box = (x0, y0, z0, x1, y1, z1, tile, c, glow = 0) => { const [ax, az] = turn(x0, z0), [bx, bz] = turn(x1, z1); pushBox(op, mx + Math.min(ax, bx), y + y0, mz + Math.min(az, bz), mx + Math.max(ax, bx), y + y1, mz + Math.max(az, bz), tile, c[0], c[1], c[2], glow); };
  const oak = [0.86, 0.66, 0.46], dark = [0.58, 0.40, 0.27], cloth = [0.78, 0.34, 0.36];
  if (b === B.CHAIR) { pushShadowDisc(sh, mx, y, mz, 0.5); for (const [a, c] of [[-0.24, -0.24], [0.18, -0.24], [-0.24, 0.18], [0.18, 0.18]]) box(a, 0, c, a + 0.06, 0.42, c + 0.06, T.WHITE, dark); box(-0.27, 0.40, -0.27, 0.27, 0.48, 0.27, T.WHITE, oak); box(-0.23, 0.48, -0.20, 0.23, 0.55, 0.23, T.WHITE, cloth); box(-0.27, 0.48, -0.27, -0.21, 1.05, -0.20, T.WHITE, dark); box(0.21, 0.48, -0.27, 0.27, 1.05, -0.20, T.WHITE, dark); box(-0.21, 0.70, -0.25, 0.21, 0.80, -0.21, T.WHITE, oak); box(-0.21, 0.88, -0.25, 0.21, 1.0, -0.21, T.WHITE, oak); return; }
  if (b === B.TABLE) { pushShadowDisc(sh, mx, y, mz, 0.7); pushCylinder(op, mx, y, mz, 0.24, 0.08, 0.10, ...dark, 10); pushCylinder(op, mx, y, mz, 0.07, 0.07, 0.66, ...dark, 8); pushCylinder(op, mx, y + 0.64, mz, 0.48, 0.48, 0.09, ...oak, 14); pushCylinder(op, mx + 0.1, y + 0.73, mz - 0.06, 0.07, 0.09, 0.10, 0.92, 0.94, 0.96, 8); return; }
  if (b === B.BENCH) { pushShadowDisc(sh, mx, y, mz, 0.65); for (const a of [-0.42, 0.34]) { box(a, 0, -0.24, a + 0.08, 0.42, 0.22, T.WHITE, dark); box(a, 0.42, -0.26, a + 0.08, 0.95, -0.18, T.WHITE, dark); } for (const c of [-0.18, -0.02, 0.14]) box(-0.48, 0.42, c, 0.48, 0.48, c + 0.12, T.WHITE, oak); for (const h of [0.60, 0.80]) box(-0.48, h, -0.24, 0.48, h + 0.12, -0.19, T.WHITE, oak); return; }
  if (b === B.LAMP) { pushShadowDisc(sh, mx, y, mz, 0.4); pushCylinder(op, mx, y, mz, 0.15, 0.09, 0.16, 0.26, 0.26, 0.30, 8); pushCylinder(op, mx, y, mz, 0.05, 0.045, 1.5, 0.26, 0.26, 0.30, 7); pushSphere(op, mx, y + 1.62, mz, 0.18, 0.20, 0.18, 1.0, 0.92, 0.66, 6, 8, 1.4); pushCylinder(op, mx, y + 1.76, mz, 0.21, 0.03, 0.14, 0.26, 0.26, 0.30, 8); return; }
  if (b === B.SHELF) { pushShadowDisc(sh, mx, y, mz, 0.6); box(-0.46, 0, -0.42, 0.46, 1.55, -0.36, T.WHITE, dark); for (const a of [-0.48, 0.42]) box(a, 0, -0.42, a + 0.06, 1.58, 0.0, T.WHITE, oak); for (const h of [0.04, 0.52, 1.0, 1.52]) box(-0.46, h, -0.40, 0.46, h + 0.05, -0.02, T.WHITE, oak); [[0.09, 0], [0.57, 1], [1.05, 2]].forEach(([h, row]) => { for (let i = 0; i < 7; i++) { const r = sRand(i * 7 + row * 31 + 3), c = [[0.76, 0.34, 0.32], [0.32, 0.50, 0.66], [0.86, 0.70, 0.36], [0.42, 0.60, 0.42], [0.58, 0.42, 0.66]][(i + row * 2) % 5]; if (r > 0.88) continue; box(-0.41 + i * 0.118, h, -0.32, -0.41 + i * 0.118 + 0.09, h + 0.24 + r * 0.14, -0.08, T.WHITE, c); } }); return; }
  if (b === B.POT) { pushShadowDisc(sh, mx, y, mz, 0.42); pushCylinder(op, mx, y, mz, 0.18, 0.26, 0.34, 0.80, 0.46, 0.34, 10); pushCylinder(op, mx, y + 0.30, mz, 0.29, 0.29, 0.07, 0.86, 0.52, 0.38, 10); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.15 : 0, fc = s.flowerCols[i % s.flowerCols.length]; pushCylinder(op, mx + Math.cos(a) * r, y + 0.34, mz + Math.sin(a) * r, 0.02, 0.015, 0.24 + (i % 3) * 0.06, 0.36, 0.62, 0.34, 4, 0, 2); pushSphere(op, mx + Math.cos(a) * r * 1.3, y + 0.62 + (i % 3) * 0.06, mz + Math.sin(a) * r * 1.3, 0.085, 0.06, 0.085, fc[0], fc[1], fc[2], 4, 7, 0.05, 2); } return; }
  if (b === B.FENCE) { pushCylinder(op, mx, y, mz, 0.09, 0.08, 0.92, ...oak, 7); pushSphere(op, mx, y + 0.92, mz, 0.10, 0.07, 0.10, ...oak, 4, 7); for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const o = getBlock(x + dx, y, z + dz); if (o !== B.FENCE && !(NON_SOLID.has(o) === false && !NATURAL[o] && o !== B.WOOD && !FARM_OBJECTS.has(o))) continue; for (const h of [0.34, 0.66]) pushBox(op, mx + Math.min(0, dx * 0.5) - (dx ? 0 : 0.035), y + h, mz + Math.min(0, dz * 0.5) - (dz ? 0 : 0.035), mx + Math.max(0, dx * 0.5) + (dx ? 0 : 0.035), y + h + 0.10, mz + Math.max(0, dz * 0.5) + (dz ? 0 : 0.035), T.WHITE, 0.90, 0.72, 0.52); } return; }
  if (b === B.CAMPFIRE) { pushShadowDisc(sh, mx, y, mz, 0.6); for (let i = 0; i < 9; i++) { const a = i * 0.698; pushSphere(op, mx + Math.cos(a) * 0.38, y + 0.07, mz + Math.sin(a) * 0.38, 0.12, 0.10, 0.11, 0.60, 0.59, 0.60, 4, 7); } for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; pushCylinder(op, mx + Math.cos(a) * 0.13, y, mz + Math.sin(a) * 0.13, 0.07, 0.05, 0.36, 0.44, 0.29, 0.19, 6); } pushSphere(op, mx, y + 0.30, mz, 0.17, 0.30, 0.17, 1.0, 0.56, 0.18, 5, 8, 1.5, 2); pushSphere(op, mx, y + 0.26, mz, 0.10, 0.20, 0.10, 1.0, 0.88, 0.44, 5, 7, 1.8, 2); out.fires.push({ x, y, z }); return; }
  if (b === B.RUG) { const link2 = (dx, dz) => getBlock(x + dx, y, z + dz) === B.RUG, e = 0.03, x0 = link2(-1, 0) ? x : x + e, x1 = link2(1, 0) ? x + 1 : x + 1 - e, z0 = link2(0, -1) ? z : z + e, z1 = link2(0, 1) ? z + 1 : z + 1 - e; pushBox(op, x0, y, z0, x1, y + 0.035, z1, T.WHITE, 0.74, 0.32, 0.34); const g = 0.10; pushBox(op, link2(-1, 0) ? x : x + g, y + 0.035, link2(0, -1) ? z : z + g, link2(1, 0) ? x + 1 : x + 1 - g, y + 0.040, link2(0, 1) ? z + 1 : z + 1 - g, T.WHITE, 0.92, 0.78, 0.56); pushBox(op, x + 0.30, y + 0.040, z + 0.30, x + 0.70, y + 0.045, z + 0.70, T.WHITE, 0.42, 0.56, 0.62); return; }
  if (b === B.BED) { pushShadowDisc(sh, mx, y, mz, 0.75); box(-0.46, 0.06, -0.48, 0.46, 0.30, 0.48, T.WHITE, dark); box(-0.43, 0.30, -0.45, 0.43, 0.44, 0.46, T.WHITE, [0.96, 0.94, 0.88]); box(-0.45, 0.32, -0.12, 0.45, 0.48, 0.48, T.WHITE, [0.44, 0.60, 0.74]); box(-0.45, 0.33, -0.12, 0.45, 0.50, 0.02, T.WHITE, [0.96, 0.84, 0.56]); box(-0.30, 0.44, -0.42, 0.30, 0.56, -0.18, T.WHITE, [1, 0.98, 0.94]); box(-0.48, 0, -0.50, 0.48, 0.86, -0.44, T.WHITE, oak); return; }
  if (b === B.HAY) { pushShadowDisc(sh, mx, y, mz, 0.7); pushBox(op, x + 0.06, y, z + 0.10, x + 0.94, y + 0.72, z + 0.90, T.WHITE, 0.92, 0.78, 0.42); for (const a of [0.28, 0.66]) pushBox(op, x + a, y - 0.01, z + 0.08, x + a + 0.06, y + 0.74, z + 0.92, T.WHITE, 0.70, 0.46, 0.28); return; }
  if (b === B.GNOME || b === B.SHRINE) {
    if (b === B.SHRINE && getBlock(x, y - 1, z) === B.SHRINE) return;
    const n = b === B.SHRINE ? bundlesDone(valley.shrine) : 0, k = b === B.SHRINE ? 1.5 : 0.44, st = b === B.SHRINE ? [0.74 + n * 0.035, 0.72, 0.74 + n * 0.03] : [0.74, 0.72, 0.72], glow = n * 0.16; pushShadowDisc(sh, mx, y, mz, 1.0 * k);
    pushCylinder(op, mx, y, mz, 0.62 * k, 0.50 * k, 0.22 * k, 0.60, 0.58, 0.58, 12); pushSphere(op, mx, y + 0.72 * k, mz, 0.56 * k, 0.50 * k, 0.56 * k, st[0], st[1], st[2], 9, 14, glow); pushSphere(op, mx, y + 0.98 * k, mz, 0.42 * k, 0.26 * k, 0.42 * k, st[0] * (n ? 0.98 : 0.94), st[1] * (n ? 0.74 : 0.92), st[2] * (n ? 1.04 : 0.94), 7, 12, glow);
    for (const e of [-0.19, 0.19]) pushSphere(op, mx + e * k, y + 0.78 * k, mz + 0.52 * k, 0.055 * k, 0.07 * k, 0.04 * k, 0.22, 0.20, 0.24, 5, 7, n === 4 ? 0.8 : 0); pushBox(op, mx - 0.09 * k, y + 0.60 * k, mz + 0.53 * k, mx + 0.09 * k, y + 0.625 * k, mz + 0.57 * k, T.WHITE, 0.22, 0.20, 0.24); for (const e of [-1, 1]) pushBox(op, mx + e * 0.105 * k - 0.02 * k, y + 0.615 * k, mz + 0.52 * k, mx + e * 0.105 * k + 0.02 * k, y + 0.665 * k, mz + 0.57 * k, T.WHITE, 0.22, 0.20, 0.24);
    for (let i = 0; i < 5; i++) { const a = i * 1.2566, green = i < n + (n === 4 ? 1 : 0); pushSphere(op, mx + Math.cos(a) * 0.20 * k, y + 1.38 * k, mz + Math.sin(a) * 0.20 * k, 0.12 * k, 0.30 * k, 0.07 * k, green ? 0.40 : 0.62, green ? 0.74 : 0.64, green ? 0.40 : 0.60, 5, 8, green ? 0.25 : 0, 2); } return;
  }
  if (b === B.BOARD) { pushShadowDisc(sh, mx, y, mz, 0.7); for (const a of [-0.55, 0.47]) pushBox(op, mx + a, y, mz - 0.05, mx + a + 0.08, y + 1.5, mz + 0.05, T.WHITE, ...dark); pushBox(op, mx - 0.6, y + 0.55, mz - 0.04, mx + 0.6, y + 1.35, mz + 0.04, T.PLANKS, 1, 0.94, 0.84); pushBox(op, mx - 0.68, y + 1.42, mz - 0.18, mx + 0.68, y + 1.52, mz + 0.18, T.ROOF, 1, 1, 1); [[-0.45, 0.72, 0.98, 0.95, 0.80], [-0.08, 0.80, 0.98, 0.84, 0.80], [0.24, 0.68, 0.84, 0.94, 0.96]].forEach(([a, h, r, g, bl]) => { for (const f of [-0.055, 0.045]) pushBox(op, mx + a, y + h, mz + f, mx + a + 0.26, y + h + 0.36, mz + f + 0.01, T.WHITE, r, g, bl, 0.15); }); return; }
  if (b === B.MAILBOX) { pushShadowDisc(sh, mx, y, mz, 0.4); pushBox(op, mx - 0.05, y, mz - 0.05, mx + 0.05, y + 0.85, mz + 0.05, T.WHITE, ...oak); pushBox(op, mx - 0.16, y + 0.82, mz - 0.26, mx + 0.16, y + 1.04, mz + 0.26, T.WHITE, 0.36, 0.56, 0.72); pushCylinder(op, mx, y + 1.02, mz, 0.16, 0.10, 0.10, 0.36, 0.56, 0.72, 8); pushBox(op, mx + 0.16, y + 0.96, mz - 0.02, mx + 0.19, y + 1.24, mz + 0.03, T.WHITE, 0.90, 0.30, 0.26, 0.2); return; }
  if (b === B.CHEST) {
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.6);
    pushBox(op, x+0.10, y, z+0.18, x+0.90, y+0.46, z+0.82, T.PLANKS, 0.86, 0.62, 0.40, tl);
    pushBox(op, x+0.07, y+0.46, z+0.15, x+0.93, y+0.70, z+0.85, T.PLANKS, 0.98, 0.76, 0.50, tl);
    for (const px of [0.20, 0.70]) pushBox(op, x+px, y, z+0.13, x+px+0.10, y+0.72, z+0.87, T.WHITE, 0.40, 0.36, 0.36, tl);
    for (const fz of [0.10, 0.84]) pushBox(op, x+0.44, y+0.36, z+fz, x+0.56, y+0.54, z+fz+0.06, T.WHITE, 0.96, 0.78, 0.30, 0.2); return;
  }
  if (SPRAYS[b]) {
    const r = SPRAYS[b], c = [[0.82, 0.46, 0.24], [0.66, 0.70, 0.76], [0.98, 0.78, 0.28]][r - 1], k = 0.9 + r * 0.1;
    out.sprinklers.push({ x, y, z, r });
    pushCylinder(op, x+0.5, y, z+0.5, 0.22*k, 0.14*k, 0.28, ...c, 10, tl); if (r > 1) pushCylinder(op, x+0.5, y+0.10, z+0.5, 0.25*k, 0.25*k, 0.05, c[0]*0.8, c[1]*0.8, c[2]*0.8, 12, tl);
    pushCylinder(op, x+0.5, y+0.28, z+0.5, 0.07*k, 0.07*k, 0.26, 0.92, 0.76, 0.34, 8, tl); if (r === 3) pushSphere(op, x+0.5, y+0.60, z+0.5, 0.09, 0.09, 0.09, 1, 0.86, 0.36, 6, 9, 0.3); return;
  }
  if (b === B.BEEHIVE) {
    // Cute 3D Tiered Golden Wooden Beehive!
    out.hives.push({ x, y, z });
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.55);
    pushCylinder(op, x+0.5, y, z+0.5, 0.30, 0.30, 0.22, 0.54, 0.36, 0.22, 8, tl);
    pushBox(op, x+0.16, y+0.22, z+0.16, x+0.84, y+0.82, z+0.84, T.PLANKS, 1.0, 0.86, 0.44, tl);
    pushBox(op, x+0.10, y+0.82, z+0.10, x+0.90, y+0.98, z+0.90, T.ROOF, 0.96, 0.82, 0.54, tl);
    pushSphere(op, x+0.5, y+0.48, z+0.85, 0.10, 0.08, 0.05, 0.22, 0.14, 0.08, 4, 6, tl); return;
  }
  if (b === B.SCARECROW) {
    // Cute 3D Straw-Hat Cozy Scarecrow (2x nearby crop harvest!)
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.55);
    pushCylinder(op, x+0.5, y, z+0.5, 0.07, 0.07, 1.35, 0.54, 0.36, 0.22, 7, tl);
    pushBox(op, x+0.02, y+0.92, z+0.44, x+0.98, y+1.04, z+0.56, T.PLANKS, 0.88, 0.72, 0.46, tl); // outstretched arms
    pushCylinder(op, x+0.5, y+0.55, z+0.5, 0.22, 0.18, 0.52, 0.78, 0.36, 0.28, 8, tl); // flannel shirt
    pushSphere(op, x+0.5, y+1.30, z+0.5, 0.24, 0.22, 0.24, 0.96, 0.84, 0.56, 5, 8, tl); // burlap head
    pushCylinder(op, x+0.5, y+1.46, z+0.5, 0.44, 0.42, 0.05, 0.92, 0.78, 0.42, 10, tl); // straw hat brim
    pushCylinder(op, x+0.5, y+1.51, z+0.5, 0.26, 0.06, 0.34, 0.90, 0.76, 0.40, 10, tl); return;
  }
  if (b === B.COOP) {
    // Cute 3D Miniature Red-Roofed Pasture Barn Coop!
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.95);
    pushBox(op, x+0.02, y, z+0.02, x+0.98, y+0.90, z+0.98, T.PLASTER, 0.98, 0.95, 0.90, tl);
    pushQuad(op, [x-0.12,y+0.85,z+1.1],[x+0.5,y+1.48,z+1.1],[x+0.5,y+1.48,z-0.1],[x-0.12,y+0.85,z-0.1], T.ROOF, 1, 1, 1, tl);
    pushQuad(op, [x+0.5,y+1.48,z+1.1],[x+1.12,y+0.85,z+1.1],[x+1.12,y+0.85,z-0.1],[x+0.5,y+1.48,z-0.1], T.ROOF, 1, 1, 1, tl);
    pushQuad(op, [x+0.26,y+0.04,z+1.00],[x+0.74,y+0.04,z+1.00],[x+0.74,y+0.62,z+1.00],[x+0.26,y+0.62,z+1.00], T.DOOR, 1, 1, 1, tl, 0, [0,0,1]); return;
  }
  if (b === B.FESTIVAL_BOOTH) {
    // Glowing Seasonal Festival Prize Booth in Turnip Square!
    const fc = s.festivalBanner;
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.82);
    pushBox(op, x+0.04, y, z+0.08, x+0.96, y+0.88, z+0.92, T.PLANKS, 1, 0.96, 0.88, 0.75);
    pushBox(op, x+0.02, y+0.88, z+0.05, x+0.98, y+1.00, z+0.95, T.WHITE, fc[0], fc[1], fc[2], 0.85);
    pushSphere(op, x+0.5, y+1.26, z+0.5, 0.24, 0.24, 0.24, 1.0, 0.88, 0.32, 6, 8, 1.25); return;
  }
  if (b === B.RADISH && getBlock(x, y - 1, z) === B.RADISH) return;
  if (b === B.WOOD) { pushCylinder(op, x+0.5, y, z+0.5, 0.34, 0.32, 1.0, 0.56, 0.38, 0.24, 10, tl); return; }
  drawFurnitureMore(DRAW, B, b, op, sh, mx, y, mz, (x0, y0, z0, x1, y1, z1, c, glow) => box(x0, y0, z0, x1, y1, z1, T.WHITE, c, glow), (dx, dz) => !NON_SOLID.has(getBlock(x + dx, y, z + dz)));
}
const FARM_OBJECTS = new Set([B.TORCH, B.SHIPPING_BIN, B.KEG, B.SPRINKLER, B.BEEHIVE, B.SCARECROW, B.COOP, B.FESTIVAL_BOOTH, B.WOOD, B.CHEST, B.CHAIR, B.TABLE, B.BENCH, B.LAMP, B.SHELF, B.POT, B.FENCE, B.CAMPFIRE, B.RUG, B.BED, B.HAY, B.GNOME, B.SHRINE, B.BOARD, B.MAILBOX, B.STOVE, B.FIREPLACE, B.SOFA, B.PICTURE, B.PLANT, B.CLOCK, B.TUB, B.FERRY, B.HATCH, B.LADDER, B.TROVE, B.CRYSTAL, B.GLOWCAP, B.TROPHY, B.SHELLLAMP, B.RADISH, B.ANCHOR, B.PLANS, B.GUESTBOOK, B.BIGCLOCK, B.SPRINKLER2, B.SPRINKLER3, B.TRAP, B.NESTBOX]);
const DRAW = { basket: (x, z) => { const s = valley.sheds.find(q => shedBlocks(q).some(c => c[3] === B.NESTBOX && c[0] === x && c[2] === z)); return s ? state.animals.filter(a => a.home === s.id && a.readyDrop).length : 0; }, minutes: () => state.timeMinutes, T, ball: pushSphere, cyl: pushCylinder, box: pushBox, quad: pushQuad, disc: pushShadowDisc, rand: sRand, opened: (x, z) => life.opened(`${x},${z}`), gem: (z) => themeOf(floorOf(z)).gem, mended: () => state.life.done.includes('t6') };

function pushFlower(op, fp, s) {
  const sc = fp.scale, tl = 0, tuftC = [s.grassTop[0]*1.05, s.grassTop[1]*1.08, s.grassTop[2]*0.96];
  if (fp.kind === 'pebble') pushSphere(op, fp.x, fp.y+0.04, fp.z, 0.14*sc, 0.07*sc, 0.11*sc, 0.72, 0.70, 0.66, 4, 6, tl);
  else {
    pushCylinder(op, fp.x, fp.y-0.02, fp.z, 0.03*sc, 0.015*sc, 0.24*sc, tuftC[0], tuftC[1], tuftC[2], 5, tl, 2);
    pushCylinder(op, fp.x+0.05*sc, fp.y-0.02, fp.z+0.03*sc, 0.025*sc, 0.01*sc, 0.18*sc, tuftC[0]*0.9, tuftC[1]*0.95, tuftC[2]*0.9, 5, tl, 2);
    if (fp.kind === 'flower') { const fc = s.flowerCols[fp.colorIdx % s.flowerCols.length]; pushSphere(op, fp.x, fp.y+0.24*sc, fp.z, 0.10*sc, 0.07*sc, 0.10*sc, fc[0], fc[1], fc[2], 4, 6, tl, 2); }
  }
}

function pushCrop(op, c, cx, cy, cz) {
  if (c.of) return; if (c.giant) { const from = op.length; pushCrop(op, { ...c, giant: false }, cx, cy, cz); for (let i = from; i < op.length; i += 13) { op[i] = cx + 0.5 + (op[i] - cx - 0.5) * 3.7; op[i + 1] = cy + (op[i + 1] - cy) * 3.3; op[i + 2] = cz + 0.5 + (op[i + 2] - cz - 0.5) * 3.7; } return; }
  const def = CROPS[c.id], ratio = Math.min(1, c.stage / def.days), x = cx + 0.5, z = cz + 0.5, L = def.leaf, C = def.body, A = def.accent, ripe = ratio >= 1;
  if (def.tree) {
    const g = Math.min(1, (c.stage + 1) / def.days), grown = c.stage >= def.days - 1, h = 0.35 + g * 1.05, sn = SEASONS[viewSeasonIdx()], cold = viewSeasonIdx() === 3, fall = viewSeasonIdx() === 2 && !def.seasons.includes(2), blossom = grown && c.stage < def.days && def.seasons.includes(viewSeasonIdx()), leaf = fall ? [0.86, 0.58, 0.28] : L;
    pushCylinder(op, x, cy - 0.05, z, 0.05 + g * 0.08, 0.03 + g * 0.05, h + 0.2, 0.50, 0.36, 0.26, 8); if (g > 0.5) { pushCylinder(op, x + 0.10, cy + h * 0.62, z, 0.05, 0.02, h * 0.5, 0.50, 0.36, 0.26, 6); }
    const R = 0.16 + g * 0.46, puffs = [[0, h + R * 0.75, 0, 1], [R * 0.72, h + R * 0.35, R * 0.18, 0.74], [-R * 0.70, h + R * 0.42, -R * 0.22, 0.76], [R * 0.06, h + R * 0.34, -R * 0.74, 0.70], [-R * 0.10, h + R * 0.30, R * 0.74, 0.72]];
    puffs.forEach(([a, b, d, k], i) => { const m = 0.92 + i * 0.04; pushSphere(op, x + a, cy + b, z + d, R * k, R * k * 0.86, R * k, leaf[0] * m, leaf[1] * m, leaf[2] * m, 7, 10, 0, 1); if (cold) pushSphere(op, x + a, cy + b + R * k * 0.30, z + d, R * k * 0.84, R * k * 0.64, R * k * 0.84, 0.95, 0.97, 1, 6, 10, 0, 1); });
    if (blossom) for (let i = 0; i < 12; i++) { const a = i * 2.4, u = 0.2 + (i % 4) * 0.22; pushSphere(op, x + Math.cos(a) * R * 1.42, cy + h + R * u, z + Math.sin(a) * R * 1.42, 0.06, 0.05, 0.06, A[0], A[1], A[2], 4, 6, 0.1, 1); }
    const n = Math.max(0, c.stage - def.days + 1); for (let i = 0; i < n * 4; i++) { const a = i * 2.4 + 1.2, v = 0.05 + (i % 3) * 0.32, q = R * (1.5 - (i % 3) * 0.12); pushSphere(op, x + Math.cos(a) * q, cy + h + R * v, z + Math.sin(a) * q, 0.115, 0.12, 0.115, C[0], C[1], C[2], 6, 9, 0.12, 1); } return;
  }
  const leafy = (n, r, h, w) => { for (let i = 0; i < n; i++) { const a = i * 6.283 / n; pushSphere(op, x + Math.cos(a) * r, cy + h, z + Math.sin(a) * r, w, w * 0.45, w * 0.75, L[0], L[1], L[2], 4, 6, 0, 2); } };
  if (c.stage === 0) { pushSphere(op, cx+0.36, cy+0.05, cz+0.38, 0.08, 0.05, 0.08, 0.88, 0.76, 0.46, 4, 6); pushSphere(op, cx+0.62, cy+0.05, cz+0.60, 0.08, 0.05, 0.08, 0.88, 0.76, 0.46, 4, 6); return; }
  if (def.shape === 'stalk' || def.shape === 'vine') {
    const h = def.shape === 'stalk' ? 0.5 + ratio * 0.95 : 0.4 + ratio * 0.65;
    if (def.shape === 'vine') { pushCylinder(op, x, cy, z, 0.035, 0.03, h + 0.12, 0.62, 0.46, 0.30, 5); } else pushCylinder(op, x, cy, z, 0.07, 0.04, h, L[0]*0.9, L[1]*0.95, L[2]*0.9, 6, 0, 2);
    for (let i = 0; i < 6; i++) { const a = i * 2.2, y = cy + h * (0.2 + i * 0.13); pushSphere(op, x + Math.cos(a)*0.16, y, z + Math.sin(a)*0.16, 0.18, 0.06, 0.11, L[0], L[1], L[2], 4, 6, 0, 2); }
    if (ripe) for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.5, y = cy + h * (0.35 + i * 0.14); if (def.shape === 'stalk') pushSphere(op, x + Math.cos(a)*0.13, y, z + Math.sin(a)*0.13, 0.07, 0.17, 0.07, C[0], C[1], C[2], 5, 7, 0.05, 2); else for (const o of [0, 0.09]) pushSphere(op, x + Math.cos(a)*0.2, y - o, z + Math.sin(a)*0.2, 0.09, 0.09, 0.09, C[0], C[1], C[2], 5, 7, 0.05, 2); }
    return;
  }
  if (def.shape === 'bush') {
    const r = 0.18 + ratio * 0.16; pushSphere(op, x, cy + r * 0.8, z, r * 1.1, r * 0.9, r * 1.1, L[0], L[1], L[2], 5, 8, 0, 2); pushSphere(op, x + 0.12, cy + r * 1.1, z - 0.08, r * 0.7, r * 0.6, r * 0.7, L[0]*1.08, L[1]*1.08, L[2]*1.05, 4, 7, 0, 2);
    if (ripe) for (let i = 0; i < 7; i++) { const a = i * 0.9; pushSphere(op, x + Math.cos(a) * r, cy + 0.12 + (i % 3) * 0.13, z + Math.sin(a) * r, 0.065, 0.07, 0.065, C[0], C[1], C[2], 4, 6, 0.08, 2); }
    return;
  }
  if (!ripe) { const h = 0.18 + ratio * 0.24; pushCylinder(op, x, cy, z, 0.05, 0.035, h, L[0], L[1], L[2], 6, 0, 2); leafy(3 + Math.round(ratio * 2), 0.15, h, 0.16); return; }
  if (def.shape === 'ball') { pushSphere(op, x, cy + 0.25, z, 0.33, 0.27, 0.33, C[0], C[1], C[2], 6, 10); for (let i = 0; i < 6; i++) { const a = i * 1.047; pushSphere(op, x + Math.cos(a)*0.22, cy + 0.25, z + Math.sin(a)*0.22, 0.14, 0.245, 0.14, C[0]*0.95, C[1]*0.93, C[2]*0.9, 5, 6); } pushCylinder(op, x, cy + 0.48, z, 0.05, 0.03, 0.13, A[0]*0.7, A[1]*0.8, A[2]*0.6, 5); leafy(4, 0.34, 0.08, 0.17); return; }
  pushSphere(op, x, cy + 0.20, z, 0.26, 0.24, 0.26, C[0], C[1], C[2], 6, 9); pushSphere(op, x, cy + 0.36, z, 0.17, 0.11, 0.17, A[0], A[1], A[2], 5, 8); leafy(4, 0.14, 0.54, 0.15); pushCylinder(op, x, cy + 0.40, z, 0.03, 0.02, 0.22, L[0], L[1], L[2], 5, 0, 2);
}

// Grass you can see the blades of, on open meadow
function pushGrass(op, cx, cz, s) {
  const base = s.grassTop, snowy = viewSeasonIdx() === 3;
  for (let i = 0; i < 256; i++) {
    const x = cx * 16 + (i & 15), z = cz * 16 + (i >> 4), r = hash3(x, 21, z, 9); if (r > (snowy ? 0.10 : 0.34)) continue;
    const y = world.topAt(x, z); if (getBlock(x, y, z) !== B.GRASS || getBlock(x, y + 1, z) !== B.AIR) continue;
    const gx = x + 0.15 + hash3(x, 22, z, 9) * 0.7, gz = z + 0.15 + hash3(x, 23, z, 9) * 0.7, gy = groundAt(world, gx, y + 1, gz) - 0.03, tall = 0.16 + hash3(x, 24, z, 9) * 0.20;
    for (let b = 0; b < 4; b++) {
      const a = b * 1.9 + r * 20, dx = Math.cos(a), dz = Math.sin(a), bx = gx + dx * 0.10, bz = gz + dz * 0.10, h = tall * (0.75 + (b % 3) * 0.2), k = 0.92 + (b % 2) * 0.14, c = [base[0] * k, base[1] * k * 1.02, base[2] * k];
      const p = [bx - dz * 0.035, gy, bz + dx * 0.035], q = [bx + dz * 0.035, gy, bz - dx * 0.035], t = [bx + dx * 0.09, gy + h, bz + dz * 0.09];
      pushTri(op, p, q, t, T.WHITE, c[0], c[1], c[2], 0, 2, [0, 1, 0]); pushTri(op, q, p, t, T.WHITE, c[0], c[1], c[2], 0, 2, [0, 1, 0]);
    }
  }
}

// Everything in one chunk that isn't a plain block
function buildDecor(cx, cz) {
  const out = { op: [], sh: [], sprinklers: [], hives: [], fires: [], trees: [] }, { op, sh } = out, s = SEASONS[viewSeasonIdx()], c = world.chunk(cx, cz), x0 = cx * 16, z0 = cz * 16;
  for (const t of c.trees) {
    if (getBlock(t.x, t.y, t.z) !== B.WOOD) continue;
    const y = groundAt(world, t.x + 0.5, t.y, t.z + 0.5) - 0.08;
    out.trees.push({ ...t, y }); pushShadowDisc(sh, t.x + 0.5, y, t.z + 0.5, t.kind > 3 ? 1.3 : 1.75);
  }
  for (let i = 0; i < c.data.length; i++) {
    const b = c.data[i]; if (!FARM_OBJECTS.has(b)) continue;
    const x = x0 + (i & 15), z = z0 + ((i >> 4) & 15), y = (i >> 8) + Y_MIN;
    if (b === B.WOOD && c.trees.some(t => t.x === x && t.z === z && (t.y === y || t.y + 1 === y))) continue;
    const from = op.length; pushFarmObject(op, sh, b, x, y, z, s, out); shadeFrom(op, from, x, y, z);
  }
  for (const f of c.flora) {
    const x = Math.floor(f.x), z = Math.floor(f.z);
    if (getBlock(x, f.y - 1, z) === B.GRASS && getBlock(x, f.y, z) === B.AIR) pushFlower(op, { x: f.x, y: groundAt(world, f.x, f.y, f.z), z: f.z, kind: f.kind, colorIdx: f.color, scale: f.size }, s);
  }
  { const from = op.length; pushGrass(op, cx, cz, s); if (from === op.length) op.length = from; }
  for (const [key, crop] of crops) {
    const [x, y, z] = key.split(',').map(Number);
    if (x >> 4 === cx && z >> 4 === cz) { const from = op.length; pushCrop(op, crop, x, y, z); shadeFrom(op, from, x, y, z); }
  }
  return out;
}

// A few tree shapes, drawn wherever trees stand. Far ones use a simpler shape.
const treeShapes = [];
function buildTreeShapes() {
  const s = SEASONS[viewSeasonIdx()], save = (slot, arr) => { const f = new Float32Array(arr), t = treeShapes[slot] || (treeShapes[slot] = { buf: gl.createBuffer() }); gl.bindBuffer(gl.ARRAY_BUFFER, t.buf); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); t.count = f.length / 13; };
  for (let k = 0; k < 4; k++) {
    const near = [], far = [], h = 2.6 + (k % 3) * 0.5; pushOrganicTree(near, [], -0.5, 0, -0.5, h, k * 17 + 3, s, 0); save(k, near);
    pushCylinder(far, 0, 0, 0, 0.32, 0.22, h + 0.4, 0.52, 0.35, 0.21, 5, 0, 0, false);
    pushSphere(far, 0, h + 0.85, 0, 1.75, 1.35, 1.75, s.leafA[0] * 0.5 + s.leafB[0] * 0.5, s.leafA[1] * 0.5 + s.leafB[1] * 0.5, s.leafA[2] * 0.5 + s.leafB[2] * 0.5, 4, 6, 0, 2); save(k + 8, far);
  }
  const puff = [];                                          // clouds share the same store
  pushSphere(puff, 0, 0, 0, 1.5, 0.72, 1.1, 1, 0.99, 0.98, 5, 8, 0.25); pushSphere(puff, 1.1, 0.25, 0.2, 1.2, 0.65, 0.95, 1, 0.99, 0.98, 5, 8, 0.25); pushSphere(puff, -1.0, 0.1, -0.15, 1.1, 0.58, 0.9, 0.98, 0.98, 0.99, 5, 8, 0.22);
  save(14, puff);
  // Palms, for the Cove
  for (const [slot, n, segs] of [[6, 8, 7], [16, 6, 5]]) { const a = []; let x = 0, z = 0; for (let i = 0; i < 7; i++) { pushCylinder(a, x, i * 0.52 - 0.15, z, 0.20 - i * 0.012, 0.17 - i * 0.012, 0.56, 0.62 - (i % 2) * 0.06, 0.48 - (i % 2) * 0.05, 0.33, segs, 0, 0, false); x += 0.035 * i; z += 0.018 * i; }
    for (let i = 0; i < n + 1; i++) {                       // long leaves that rise, then droop, with a fold down the middle
      const g = i * 6.283 / (n + 1) + 0.3, c = i % 2 ? [0.34, 0.64, 0.32] : [0.46, 0.74, 0.38], cs = Math.cos(g), sn = Math.sin(g), droop = 0.9 + (i % 3) * 0.25; const at = (u, w, dip) => { const r = 0.05 + u * 2.15; return [x + cs * r - sn * w, 3.55 + Math.sin(u * 2.3) * 0.62 - u * u * droop - dip, z + sn * r + cs * w]; };
      for (let k = 0; k < 5; k++) { const u = k / 5, v = (k + 1) / 5, w0 = Math.sin(0.25 + u * 2.7) * 0.40, w1 = k === 4 ? 0.01 : Math.sin(0.25 + v * 2.7) * 0.40, m = c.map(q => q * (1 - u * 0.12)); for (const e of [-1, 1]) for (const [p, q, r, o] of [[at(u, 0, 0), at(v, 0, 0), at(v, w1 * e, 0.13), at(u, w0 * e, 0.13)]]) { pushTri(a, p, q, r, T.WHITE, ...m, 0, 2, [0, 1, 0]); pushTri(a, p, r, o, T.WHITE, ...m, 0, 2, [0, 1, 0]); pushTri(a, q, p, r, T.WHITE, ...m.map(b => b * 0.86), 0, 2, [0, 1, 0]); pushTri(a, r, p, o, T.WHITE, ...m.map(b => b * 0.86), 0, 2, [0, 1, 0]); } }
    }
    for (let i = 0; i < 3; i++) pushSphere(a, x + Math.cos(i * 2.1) * 0.2, 3.42, z + Math.sin(i * 2.1) * 0.2, 0.13, 0.13, 0.13, 0.46, 0.32, 0.22, 5, 7); save(slot, a); }
  for (let k = 4; k < 6; k++) {
    const snow = viewSeasonIdx() === 3 ? 0.45 : 0, c = [0.20 + snow * 0.6, 0.46 + snow * 0.42, 0.34 + snow * 0.62], h = k === 4 ? 1 : 1.25;
    for (const [slot, segs] of [[k, 9], [k + 8, 5]]) {
      const a = []; pushCylinder(a, 0, -0.2, 0, 0.26, 0.18, 1.3, 0.44, 0.30, 0.20, segs - 1, 0, 0, false);
      [[0.85, 1.45, 1.5], [1.75, 1.15, 1.4], [2.6, 0.8, 1.35]].forEach(([y, r, t], i) => { const m = 0.9 + i * 0.1; pushCylinder(a, 0, y * h, 0, r, 0.02, t * h, c[0] * m, c[1] * m, c[2] * m, segs, 0, 2, false); pushCylinder(a, 0, y * h - 0.02, 0, 0.1, r, 0.03, c[0] * 0.6, c[1] * 0.6, c[2] * 0.6, segs, 0, 2, false); });
      save(slot, a);
    }
  }
}

// Saltbutton Cove's cottages, lighthouse and dock, and the open sea around the island. Drawn once
const coveBuf = gl.createBuffer(), coveShadowBuf = gl.createBuffer(), seaBuf = gl.createBuffer(); let coveCount = 0, coveShadowCount = 0, seaCount = 0;
function buildCoveMesh() {
  const op = [], sh = [], sea = [], X = COVE_X, white = [0.96, 0.95, 0.92], red = [0.86, 0.36, 0.32], wood = [0.56, 0.42, 0.30];
  COTTAGES.forEach(([x, z, tint], i) => pushStorybookCottage(op, sh, X + x, 9, z, 5, 5, 2.8, 2.2, i ? '-X' : '+X', true, 0.45, tint));
  for (const [x, z] of [[45.9, 74], [49.1, 74], [45.9, 78], [49.1, 78], [45.9, 82], [49.1, 82], [43.9, 85], [51.1, 85]]) pushCylinder(op, X + x, 5, z, 0.15, 0.14, 4.7, ...wood, 8);
  // The lighthouse: a striped tower with a gallery and a lamp room
  const lx = X + LIGHT[0] + 0.5, lz = LIGHT[1] + 0.5, y = coveAt(...LIGHT).top + 0.6; pushShadowDisc(sh, lx, y + 0.35, lz, 3.4); pushCylinder(op, lx, y - 0.4, lz, 2.7, 2.5, 0.9, 0.66, 0.64, 0.62, 20);
  for (let i = 0; i < 6; i++) { const r0 = 2.2 - i * 0.16, c = i % 2 ? red : white; pushCylinder(op, lx, y + 0.5 + i * 1.5, lz, r0, r0 - 0.16, 1.5, ...c, 22, 0, 0, false); }
  const t = y + 9.5; pushCylinder(op, lx, t, lz, 1.75, 1.75, 0.16, 0.40, 0.34, 0.34, 20); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; pushCylinder(op, lx + Math.cos(a) * 1.65, t + 0.16, lz + Math.sin(a) * 1.65, 0.035, 0.035, 0.6, 0.36, 0.32, 0.34, 5); } pushCylinder(op, lx, t + 0.74, lz, 1.70, 1.70, 0.06, 0.36, 0.32, 0.34, 20, 0, 0, false);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; pushCylinder(op, lx + Math.cos(a) * 0.95, t + 0.16, lz + Math.sin(a) * 0.95, 0.05, 0.05, 1.5, 0.36, 0.32, 0.34, 5); } pushCylinder(op, lx, t + 1.62, lz, 1.25, 0.1, 1.1, ...red, 18); pushSphere(op, lx, t + 2.8, lz, 0.14, 0.14, 0.14, 0.95, 0.80, 0.36, 6, 8);
  pushQuad(op, [lx - 0.55, y + 0.5, lz + 2.24], [lx + 0.55, y + 0.5, lz + 2.24], [lx + 0.55, y + 2.4, lz + 2.0], [lx - 0.55, y + 2.4, lz + 2.0], T.DOOR, 1, 1, 1, 0, 0, [0, 0, 1]); for (const h of [4.4, 7.2]) pushSphere(op, lx, y + h, lz + 1.9 - h * 0.1, 0.28, 0.4, 0.1, 1, 0.92, 0.66, 7, 9, 0.5);
  // Broken bits of an old stone ring round the radish
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, x = X + RADISH[0] + 0.5 + Math.cos(a) * 4, z = RADISH[1] + 0.5 + Math.sin(a) * 4, h = 0.5 + sRand(i * 7) * 1.5; pushCylinder(op, x, 8.9, z, 0.34, 0.30, h, 0.70, 0.69, 0.66, 9); if (i % 3 === 0) pushCylinder(op, x, 8.9 + h, z, 0.40, 0.40, 0.18, 0.76, 0.75, 0.71, 9); pushShadowDisc(sh, x, 9, z, 0.6); }
  for (const [x0, z0, x1, z1] of [[-260, -260, 356, 0], [-260, 96, 356, 356], [-260, 0, 0, 96], [96, 0, 356, 96]]) for (let x = x0; x < x1; x += 52) for (let z = z0; z < z1; z += 52) { const a = Math.min(x1, x + 52), b = Math.min(z1, z + 52); pushQuad(sea, [X + x, 8.88, b], [X + a, 8.88, b], [X + a, 8.88, z], [X + x, 8.88, z], T.WHITE, 0.30, 0.66, 0.80, 0, 1, [0, 1, 0]); }
  const up = (buf, a) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return a.length / 13; }; coveCount = up(coveBuf, op); coveShadowCount = up(coveShadowBuf, sh); seaCount = up(seaBuf, sea);
}
// Captain Otto's boat, rocking at its mooring
function pushBoat(arr, x, y, z, t, k = 1) {
  const b = Math.sin(t * 1.3) * 0.05, hull = [0.30, 0.44, 0.62], trim = [0.96, 0.93, 0.86], wood = [0.72, 0.52, 0.34]; y += b;
  for (let i = -6; i <= 6; i++) { const u = i / 6.5, w = Math.sqrt(1 - u * u * 0.92) * 0.86; pushBox(arr, x - w * k, y + (0.06 + u * u * 0.22) * k, z + (i * 0.32 - 0.17) * k, x + w * k, y + (0.62 + u * u * 0.34) * k, z + (i * 0.32 + 0.17) * k, T.WHITE, ...hull); pushBox(arr, x - (w + 0.05) * k, y + (0.62 + u * u * 0.34) * k, z + (i * 0.32 - 0.17) * k, x + (w + 0.05) * k, y + (0.72 + u * u * 0.34) * k, z + (i * 0.32 + 0.17) * k, T.WHITE, ...(Math.abs(i) > 4 ? trim : wood)); }
  pushBox(arr, x - 0.46 * k, y + 0.7 * k, z - 0.2 * k, x + 0.46 * k, y + 1.5 * k, z + 0.8 * k, T.WHITE, ...trim); pushBox(arr, x - 0.56 * k, y + 1.5 * k, z - 0.3 * k, x + 0.56 * k, y + 1.6 * k, z + 0.9 * k, T.WHITE, 0.86, 0.36, 0.32); pushBox(arr, x - 0.30 * k, y + 1.0 * k, z - 0.22 * k, x + 0.30 * k, y + 1.35 * k, z - 0.19 * k, T.WHITE, 0.62, 0.84, 0.94, 0.4); pushCylinder(arr, x, y + 1.6 * k, z + 0.5 * k, 0.12 * k, 0.12 * k, 0.5 * k, 0.86, 0.36, 0.32, 9); pushCylinder(arr, x, y + 2.1 * k, z + 0.5 * k, 0.13 * k, 0.13 * k, 0.12 * k, ...trim, 9);
}

// The cottages, forge, market stall, bridge rails and festival decorations
function buildHomeMesh() {
  const op = [], sh = [], s = SEASONS[viewSeasonIdx()];
  pushStorybookCottage(op, sh, 6.0, 9.0, 14.0, 5.0, 5.0, 3.0, 2.2, '+X', true, 0.62);
  pushStorybookCottage(op, sh, 27.0, 9.0, 18.0, 5.0, 5.0, 3.0, 2.0, '-X', false, 0.62);
  pushStorybookCottage(op, sh, 28.0, 9.0, 29.0, 5.0, 5.0, 3.0, 2.6, '-X', true, 0.62, [0.78, 0.74, 1.12]);      // the Soggy Crust
  pushStorybookCottage(op, sh, 4.0, 9.0, 30.0, 5.0, 5.0, 2.7, 1.8, '+X', false, 0.62, [0.62, 1.06, 1.24]);       // Gil's
  pushStorybookCottage(op, sh, 2.0, 9.0, 3.0, 5.0, 5.0, 2.8, 2.9, '+X', true, 0.62, [0.74, 1.24, 0.80]);         // Hazel's
  pushBox(op, 27.3, 11.0, 32.7, 27.4, 11.12, 33.6, T.WHITE, 0.4, 0.3, 0.24); pushCylinder(op, 27.35, 10.42, 33.25, 0.30, 0.30, 0.12, 0.92, 0.72, 0.44, 12); pushCylinder(op, 27.35, 10.53, 33.25, 0.24, 0.20, 0.10, 0.78, 0.46, 0.28, 12);      // a pie for a sign

  // Pond Fishing Pier
  [[7.05,27.05],[7.05,27.95],[8.95,27.05],[8.95,27.95]].forEach(([px,pz]) => pushCylinder(op, px, 7.8, pz, 0.11, 0.11, 1.55, 0.50, 0.34, 0.20, 7));

  // Pip's Market Stall
  const pTl = 0.22;
  pushShadowDisc(sh, 26.0, 9.0, 26.0, 2.4);
  pushBox(op, 24.05, 9.0, 25.85, 27.95, 10.05, 26.95, T.PLANKS, 1, 1, 1, pTl);
  [[24.2,25.2],[27.8,25.2],[24.2,26.8],[27.8,26.8]].forEach(([px,pz]) => pushCylinder(op, px, 9.0, pz, 0.13, 0.11, 2.35, 0.54, 0.36, 0.22, 8, pTl));
  pushQuad(op, [23.7,11.75,27.2],[28.3,11.75,27.2],[28.3,11.15,24.8],[23.7,11.15,24.8], T.AWNING, 1, 1, 1, pTl);
  pushQuad(op, [23.7,11.12,24.8],[28.3,11.12,24.8],[28.3,11.72,27.2],[23.7,11.72,27.2], T.AWNING, 0.85, 0.82, 0.78, pTl);
  pushQuad(op, [28.3,10.82,24.8],[23.7,10.82,24.8],[23.7,11.15,24.8],[28.3,11.15,24.8], T.AWNING, 0.96, 0.94, 0.92, pTl, 0, [0,0,-1]);
  pushSphere(op, 24.8, 10.22, 26.4, 0.24, 0.18, 0.24, 0.96, 0.56, 0.22, 5, 7, pTl);
  pushSphere(op, 26.6, 10.22, 26.4, 0.24, 0.18, 0.24, 0.42, 0.80, 0.38, 5, 7, pTl);

  // Bram's Hearth & Mine Portal
  const bTl = 0.22;
  pushShadowDisc(sh, 24.0, 9.0, 11.5, 2.5);
  pushBox(op, 22.0, 9.0, 11.0, 26.0, 11.4, 12.1, T.COBBLE, 0.96, 0.95, 0.92, bTl);
  pushBox(op, 22.7, 11.4, 11.1, 25.3, 12.8, 12.0, T.COBBLE, 0.92, 0.90, 0.88, bTl);
  pushQuad(op, [22.9,9.05,12.13],[24.6,9.05,12.13],[24.6,10.65,12.13],[22.9,10.65,12.13], T.HEARTH, 1, 1, 1, 0.95, 0, [0,0,1]);
  pushBox(op, 25.2, 9.0, 13.1, 25.85, 9.48, 13.55, T.WHITE, 0.30, 0.32, 0.36, bTl);
  pushBox(op, 25.05, 9.48, 13.02, 26.0, 9.76, 13.62, T.WHITE, 0.36, 0.38, 0.42, bTl);
  pushCylinder(op, 26.5, 8.8, 11.4, 0.32, 0.28, 3.4, 0.46, 0.30, 0.18, 8, bTl);
  pushCylinder(op, 30.5, 8.8, 11.4, 0.32, 0.28, 3.4, 0.46, 0.30, 0.18, 8, bTl);
  pushBox(op, 26.0, 11.8, 10.9, 31.0, 12.45, 11.9, T.PLANKS, 0.78, 0.62, 0.46, bTl);

  // Creek Bridge & Pasture Fence
  const brTl = 0.22;
  [15.4, 17.8, 20.6].forEach(bx => {
    pushCylinder(op, bx, 8.95, 19.05, 0.14, 0.12, 1.05, 0.54, 0.36, 0.22, 8, brTl);
    pushCylinder(op, bx, 8.95, 21.95, 0.14, 0.12, 1.05, 0.54, 0.36, 0.22, 8, brTl);
  });
  pushBox(op, 15.2, 9.75, 18.96, 20.8, 9.90, 19.14, T.PLANKS, 0.90, 0.78, 0.64, brTl);
  pushBox(op, 15.2, 9.75, 21.86, 20.8, 9.75+0.15, 22.04, T.PLANKS, 0.90, 0.78, 0.64, brTl);

  for (let z = 21; z <= 25; z++) pushCylinder(op, 7.6, 8.9, z+0.5, 0.09, 0.08, 0.85, 0.62, 0.44, 0.28, 6);
  pushBox(op, 7.55, 9.48, 21.4, 7.65, 9.60, 25.6, T.PLANKS, 0.90, 0.78, 0.64);
  pushBox(op, 7.55, 9.18, 21.4, 7.65, 9.28, 25.6, T.PLANKS, 0.90, 0.78, 0.64);

  // 🎉 SEASONAL FESTIVAL ARCH & PENNANTS IN BROOKSIDE PLAZA (When Festival Active!)
  if (state.festivalActive) {
    const fc = s.festivalBanner;
    pushCylinder(op, 21.4, 9.0, 19.2, 0.14, 0.12, 3.3, 0.95, 0.90, 0.80, 8, 0.6);
    pushCylinder(op, 21.4, 9.0, 22.8, 0.14, 0.12, 3.3, 0.95, 0.90, 0.80, 8, 0.6);
    pushCylinder(op, 26.2, 9.0, 19.2, 0.14, 0.12, 3.3, 0.95, 0.90, 0.80, 8, 0.6);
    pushCylinder(op, 26.2, 9.0, 22.8, 0.14, 0.12, 3.3, 0.95, 0.90, 0.80, 8, 0.6);
    // Festive glowing garland spheres strung across the plaza!
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, sag = Math.sin(t * Math.PI) * 0.45;
      const col = i % 2 === 0 ? fc : [1.0, 0.92, 0.48];
      pushSphere(op, 21.4 + t * 4.8, 12.2 - sag, 19.2, 0.20, 0.20, 0.20, col[0], col[1], col[2], 5, 7, 1.15);
      pushSphere(op, 21.4 + t * 4.8, 12.2 - sag, 22.8, 0.20, 0.20, 0.20, col[0], col[1], col[2], 5, 7, 1.15);
      pushSphere(op, 21.4, 12.2 - sag, 19.2 + t * 3.6, 0.18, 0.18, 0.18, col[0], col[1], col[2], 5, 7, 1.15);
    }
  }
  const a = new Float32Array(op), b = new Float32Array(sh);
  gl.bindBuffer(gl.ARRAY_BUFFER, homeBuf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); homeVertCount = a.length / 13;
  gl.bindBuffer(gl.ARRAY_BUFFER, homeShadowBuf); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); homeShadowVertCount = b.length / 13;
}

const terrain = createTerrain(gl, { world, tiles: BLOCK_TILES, createProgram, buildDecor });
world.onChange = (x, y, z) => { terrain.changed(x, y, z); if (x >= 1000) houseWait = 3; }; world.onRemake = terrain.remade;
const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 560;
let sharp = 2;

// Call after crops, the season or the festival change. Blocks redraw themselves.
let seasonShown = -1, festivalShown = null, cropChunks = new Set();
const treeSpots = new Map();         // the cells a fruit tree fills, so any part of it can be tapped
function rebuildWorldMesh() {
  if (seasonShown !== viewSeasonIdx()) { seasonShown = viewSeasonIdx(); festivalShown = null; uploadAtlas(); buildTreeShapes(); terrain.allDecorChanged(); }
  if (festivalShown !== state.festivalActive) { festivalShown = state.festivalActive; buildHomeMesh(); }
  treeSpots.clear(); for (const [k, c] of crops) if (isTree(c.id)) { const [x, y, z] = k.split(',').map(Number); for (let u = 0; u < (c.stage < 3 ? 1 : 3); u++) treeSpots.set(`${x},${y + u},${z}`, y); }
  const now = new Set(); for (const k of crops.keys()) { const [x, , z] = k.split(','); now.add((x >> 4) + ',' + (z >> 4)); }
  for (const k of new Set([...now, ...cropChunks])) { const [cx, cz] = k.split(',').map(Number); terrain.decorChanged(cx * 16, cz * 16); }
  cropChunks = now;
}

// =========================================================================
// 9. MATRIX MATH & RAYCASTING (Outdoor + Enterable Farmhouse Interior!)
// =========================================================================
function mat4Perspective(fovRad, aspect, near, far) { const f = 1.0/Math.tan(fovRad/2), nf = 1/(near-far); return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,(2*far*near)*nf,0]); }
function mat4LookAt(eye, target, up) {
  let zx = eye[0]-target[0], zy = eye[1]-target[1], zz = eye[2]-target[2], len = Math.hypot(zx,zy,zz)||1; zx/=len; zy/=len; zz/=len;
  let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx; len = Math.hypot(xx,xy,xz)||1; xx/=len; xy/=len; xz/=len;
  const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
  return new Float32Array([xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0, -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1]);
}
function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
  return out;
}
function mat4Invert(m) {
  const inv = new Float32Array(16);
  inv[0] = m[5]*m[10]*m[15]-m[5]*m[11]*m[14]-m[9]*m[6]*m[15]+m[9]*m[7]*m[14]+m[13]*m[6]*m[11]-m[13]*m[7]*m[10];
  inv[4] = -m[4]*m[10]*m[15]+m[4]*m[11]*m[14]+m[8]*m[6]*m[15]-m[8]*m[7]*m[14]-m[12]*m[6]*m[11]+m[12]*m[7]*m[10];
  inv[8] = m[4]*m[9]*m[15]-m[4]*m[11]*m[13]-m[8]*m[5]*m[15]+m[8]*m[7]*m[13]+m[12]*m[5]*m[11]-m[12]*m[7]*m[9];
  inv[12] = -m[4]*m[9]*m[14]+m[4]*m[10]*m[13]+m[8]*m[5]*m[14]-m[8]*m[6]*m[13]-m[12]*m[5]*m[10]+m[12]*m[6]*m[9];
  inv[1] = -m[1]*m[10]*m[15]+m[1]*m[11]*m[14]+m[9]*m[2]*m[15]-m[9]*m[3]*m[14]-m[13]*m[2]*m[11]+m[13]*m[3]*m[10];
  inv[5] = m[0]*m[10]*m[15]-m[0]*m[11]*m[14]-m[8]*m[2]*m[15]+m[8]*m[3]*m[14]+m[12]*m[2]*m[11]-m[12]*m[3]*m[10];
  inv[9] = -m[0]*m[9]*m[15]+m[0]*m[11]*m[13]+m[8]*m[1]*m[15]-m[8]*m[3]*m[13]-m[12]*m[1]*m[11]+m[12]*m[3]*m[9];
  inv[13] = m[0]*m[9]*m[14]-m[0]*m[10]*m[13]-m[8]*m[1]*m[14]+m[8]*m[2]*m[13]+m[12]*m[1]*m[10]-m[12]*m[2]*m[9];
  inv[2] = m[1]*m[6]*m[15]-m[1]*m[7]*m[14]-m[5]*m[2]*m[15]+m[5]*m[3]*m[14]+m[13]*m[2]*m[7]-m[13]*m[3]*m[6];
  inv[6] = -m[0]*m[6]*m[15]+m[0]*m[7]*m[14]+m[4]*m[2]*m[15]-m[4]*m[3]*m[14]-m[12]*m[2]*m[7]+m[12]*m[3]*m[6];
  inv[10] = m[0]*m[5]*m[15]-m[0]*m[7]*m[13]-m[4]*m[1]*m[15]+m[4]*m[3]*m[13]+m[12]*m[1]*m[7]-m[12]*m[3]*m[5];
  inv[14] = -m[0]*m[5]*m[14]+m[0]*m[6]*m[13]+m[4]*m[1]*m[14]-m[4]*m[2]*m[13]-m[12]*m[1]*m[6]+m[12]*m[2]*m[5];
  inv[3] = -m[1]*m[6]*m[11]+m[1]*m[7]*m[10]+m[5]*m[2]*m[11]-m[5]*m[3]*m[10]-m[9]*m[2]*m[7]+m[9]*m[3]*m[6];
  inv[7] = m[0]*m[6]*m[11]-m[0]*m[7]*m[10]-m[4]*m[2]*m[11]+m[4]*m[3]*m[10]+m[8]*m[2]*m[7]-m[8]*m[3]*m[6];
  inv[11] = -m[0]*m[5]*m[11]+m[0]*m[7]*m[9]+m[4]*m[1]*m[11]-m[4]*m[3]*m[9]-m[8]*m[1]*m[7]+m[8]*m[3]*m[5];
  inv[15] = m[0]*m[5]*m[10]-m[0]*m[6]*m[9]-m[4]*m[1]*m[10]+m[4]*m[2]*m[9]+m[8]*m[1]*m[6]-m[8]*m[2]*m[5];
  let det = m[0]*inv[0]+m[1]*inv[4]+m[2]*inv[8]+m[3]*inv[12]; if (!det) return null; det = 1.0/det;
  for (let i = 0; i < 16; i++) inv[i] *= det; return inv;
}
function projectToScreen(vp, x, y, z, w, h) {
  const cx = vp[0]*x+vp[4]*y+vp[8]*z+vp[12], cy = vp[1]*x+vp[5]*y+vp[9]*z+vp[13], cw = vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
  if (cw <= 0.1) return null;
  return { x: (cx/cw*0.5 + 0.5)*w, y: (1 - (cy/cw*0.5 + 0.5))*h, depth: cw };
}

let lastVP = new Float32Array(16), lastInvVP = new Float32Array(16), lastEye = [0,0,0];
let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2, hoveredHit = null;

function screenToRay(sx, sy) {
  if (!lastInvVP) return { origin: lastEye, dir: [0,0,-1] };
  const ndcX = (sx / canvas.clientWidth)*2 - 1, ndcY = 1 - (sy / canvas.clientHeight)*2;
  const unproj = (ndcZ) => {
    const x = lastInvVP[0]*ndcX + lastInvVP[4]*ndcY + lastInvVP[8]*ndcZ + lastInvVP[12];
    const y = lastInvVP[1]*ndcX + lastInvVP[5]*ndcY + lastInvVP[9]*ndcZ + lastInvVP[13];
    const z = lastInvVP[2]*ndcX + lastInvVP[6]*ndcY + lastInvVP[10]*ndcZ + lastInvVP[14];
    const w = lastInvVP[3]*ndcX + lastInvVP[7]*ndcY + lastInvVP[11]*ndcZ + lastInvVP[15];
    return [x/w, y/w, z/w];
  };
  const pNear = unproj(-1), pFar = unproj(1);
  let dx = pFar[0]-pNear[0], dy = pFar[1]-pNear[1], dz = pFar[2]-pNear[2], len = Math.hypot(dx,dy,dz)||1;
  return { origin: lastEye, dir: [dx/len, dy/len, dz/len] };
}

// Indoors the near walls aren't drawn, so a tap passes through them: how far along this line the room begins (null = it misses the room)
function intoRoom(ray) {
  const [w, d] = houseSize(valley.home.lv), lo = [HOUSE_X + 0.001, HOUSE_Y - 1, HOUSE_Z + 0.001], hi = [HOUSE_X + w - 0.001, HOUSE_Y + 4.4, HOUSE_Z + d - 0.001]; let a = 0, b = 99;
  for (let i = 0; i < 3; i++) { if (Math.abs(ray.dir[i]) < 1e-6) { if (ray.origin[i] < lo[i] || ray.origin[i] > hi[i]) return null; continue; } const p = (lo[i] - ray.origin[i]) / ray.dir[i], q = (hi[i] - ray.origin[i]) / ray.dir[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); }
  return a < b ? a : null;
}

const REACH = 6.8;
function toolWantsWater() { const id = currentSlot().id; return id === 'water' || id === 'rod' || id === 'traps'; }

// Walks along a line, cell by cell, to the first block (or crop) in the way
function castRay(o, d, maxT, stopAtWater) {
  let x = Math.floor(o[0]), y = Math.floor(o[1]), z = Math.floor(o[2]), nx = 0, ny = 0, nz = 0, t = 0;
  const sx = d[0] > 0 ? 1 : -1, sy = d[1] > 0 ? 1 : -1, sz = d[2] > 0 ? 1 : -1;
  const ix = Math.abs(1 / d[0]), iy = Math.abs(1 / d[1]), iz = Math.abs(1 / d[2]);
  let tx = (d[0] > 0 ? x + 1 - o[0] : o[0] - x) * ix, ty = (d[1] > 0 ? y + 1 - o[1] : o[1] - y) * iy, tz = (d[2] > 0 ? z + 1 - o[2] : o[2] - z) * iz;
  while (t < maxT) {
    const b = getBlock(x, y, z);
    if (b !== B.AIR && (b !== B.WATER || stopAtWater)) return { x, y, z, nx, ny, nz, t, block: b };
    const under = getBlock(x, y - 1, z);
    if ((under === B.TILLED || under === B.WET_TILLED) && crops.has(`${x},${y},${z}`)) return { x, y, z, nx, ny, nz, t, block: b, crop: true };
    if (treeSpots.size) { const base = treeSpots.get(`${x},${y},${z}`); if (base !== undefined) return { x, y: base, z, nx, ny, nz, t, block: 0, crop: true }; }
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += ix; nx = -sx; ny = 0; nz = 0; }
    else if (ty < tz) { y += sy; t = ty; ty += iy; nx = 0; ny = -sy; nz = 0; }
    else { z += sz; t = tz; tz += iz; nx = 0; ny = 0; nz = -sz; }
  }
  return null;
}

// Taps land on the rolling ground you see, not on the hidden square blocks under it
function groundHit(o, d, maxT, hit) {
  const square = hit && NATURAL[hit.block] && [0, 1].some(a => [0, 1].some(c => Math.abs(cornerLift(world, hit.x + a, hit.y + 1, hit.z + c)) > 0.02)), end = !hit ? maxT : square ? Math.min(maxT, hit.t + 3) : hit.t;
  for (let t = 0.4; t < end; t += 0.1) {
    const x = o[0] + d[0] * t, z = o[2] + d[2] * t, top = underGround(world, x, o[1] + d[1] * t, z);
    if (top !== null) { const bx = Math.floor(x), bz = Math.floor(z); return { x: bx, y: top - 1, z: bz, nx: 0, ny: 1, nz: 0, t, block: getBlock(bx, top - 1, bz) }; }
  }
  return hit;
}

// What's under your finger. With `far` it can be anything in sight, and says if it's too far to touch from here
function pickTarget(sx, sy, far = false) {
  const ray = screenToRay(sx, sy), into = state.indoor ? intoRoom(ray) : 0; if (into === null) return null;
  const maxDist = far ? 60 : state.thirdPerson ? Math.max(15.5, 10.5 + eyeGap) : 8.5;
  let bestEntity = null, bestDist = maxDist;
  const checkSphereEntity = (list, type, yOff, rad) => {
    for (const ent of list) {
      if (ent.alive === false) continue;
      const cx = ent.x, cy = ent.y + yOff, cz = ent.z;
      const ocx = cx-ray.origin[0], ocy = cy-ray.origin[1], ocz = cz-ray.origin[2];
      const t = ocx*ray.dir[0] + ocy*ray.dir[1] + ocz*ray.dir[2];
      if (t < 0.2 || t > bestDist) continue;
      const px = ray.origin[0]+ray.dir[0]*t-cx, py = ray.origin[1]+ray.dir[1]*t-cy, pz = ray.origin[2]+ray.dir[2]*t-cz;
      if (px*px+py*py+pz*pz < rad*rad) { const tooFar = Math.hypot(ent.x-player.x, ent.z-player.z) >= 8.5; if (!tooFar || far) { bestDist = t; bestEntity = { type, entity: ent, tooFar }; } }
    }
  };
  checkSphereEntity(state.npcs, 'npc', 0.9, 0.72);
  checkSphereEntity(state.animals, 'animal', 0.45, 0.62);
  if (state.place === 'valley') checkSphereEntity(state.slimes, 'slime', 0.42, 0.68);
  checkSphereEntity(friendsHere().map(q => ({ q, x: q.at[0], y: q.at[1], z: q.at[2] })), 'friend', 0.9, 0.62); { const was = bestDist; bestDist = 60; checkSphereEntity(fair.targets(), 'target', 1.2, 0.75); if (!bestEntity || bestEntity.type !== 'target') bestDist = was; else { bestEntity.tooFar = false; return bestEntity; } }
  checkSphereEntity(foesNow, 'foe', 0.45, 0.75); if (state.life.pet && pets.has(0)) checkSphereEntity([pets.get(0)], 'pet', 0.3, 0.42);
  checkSphereEntity(wildNow.filter(w => w.type === 'forage'), 'forage', 0.2, 0.42); checkSphereEntity(wildNow.filter(w => w.type === 'bug' && w.at).map(w => ({ w, x: w.at.x, y: w.at.y, z: w.at.z })), 'bug', 0.05, 0.55);

  let from = ray.origin.map((v, i) => v + ray.dir[i] * into), past = into; if (state.thirdPerson && !state.indoor) while (past < eyeGap + 2) { const h = castRay(from, ray.dir, eyeGap + 2 - past, false); if (!h || (h.block !== B.WOOD && h.block !== B.LEAVES)) break; if (past + h.t > eyeGap - 1 && !(currentSlot().id !== 'pick' && terrain.visible.some(m => m.extras.trees.some(t => t.x === h.x && t.z === h.z && t.fade > 0.3)))) break; past += h.t + 1.3; from = ray.origin.map((v, i) => v + ray.dir[i] * past); }      // past any see-through tree
  if (state.place === 'burrow') {                             // through the walls that aren't drawn, the same ones terrain.js leaves out
    if (state.thirdPerson) { const way = [player.x - ray.origin[0], player.y + 1.1 - ray.origin[1], player.z - ray.origin[2]], l = Math.hypot(...way), cut = (t) => { const q = ray.dir.map(v => v * t), a = (q[0] * way[0] + q[1] * way[1] + q[2] * way[2]) / l; return ray.origin[1] + q[1] > player.y + 0.35 && a < l - 0.5 && Math.hypot(...q.map((v, i) => v - way[i] * a / l)) < 1.1 + (l - a) * 0.42; }; while (past < bestDist && cut(past)) past += 0.1; }
    from = ray.origin.map((v, i) => v + ray.dir[i] * past);
  }
  const straight = castRay(from, ray.dir, bestDist - past, toolWantsWater()), hit = state.place === 'burrow' ? straight : groundHit(from, ray.dir, bestDist - past, straight);
  if (hit) {
    const { x, y, z } = hit;
    const tooFar = Math.hypot(x + 0.5 - player.x, y + 0.5 - (player.y + 0.9), z + 0.5 - player.z) > REACH; if (tooFar && !far) return null;
    return { tooFar, type: hit.crop ? 'crop' : 'block', x, y, z, nx: hit.nx, ny: hit.ny, nz: hit.nz, block: hit.block };
  }
  return bestEntity;
}

// =========================================================================
// 10. PARTICLES
// =========================================================================
const burstParticles = [], ambientParticles = [], smokeParticles = [], fireflies = [];
for (let i = 0; i < 75; i++) ambientParticles.push({ x: Math.random()*36, y: 9.0 + Math.random()*10, z: 8 + Math.random()*36, phase: Math.random()*6.28 });
for (let i = 0; i < 9; i++) smokeParticles.push({ x: 7.2, y: 15.8 + i*0.45, z: 15.3, age: i*0.45 });
for (let i = 0; i < 24; i++) fireflies.push({ x: 4 + Math.random()*28, y: 9.6 + Math.random()*2.5, z: 5 + Math.random()*25, phase: Math.random()*6.28 });

function spawnBurst(x, y, z, color, count = 10) {
  for (let i = 0; i < count; i++) burstParticles.push({ x: x+(Math.random()-0.5)*0.4, y: y+(Math.random()-0.5)*0.3, z: z+(Math.random()-0.5)*0.4, vx: (Math.random()-0.5)*2.4, vy: 1.5+Math.random()*2.2, vz: (Math.random()-0.5)*2.4, life: 0.45+Math.random()*0.35, color });
}

// =========================================================================
// 11. GAMEPLAY SYSTEMS (Interiors, Cooking, Festivals, Farm Buildings, Fishing)
// =========================================================================
// Everything that changes the valley goes through here. Alone, it happens at once. With friends it shows at once,
// and the server has the last word: only then do you get what you dug up, and if it says no, things go back.
//   energy: what it costs   pay(k): takes (k = 1) or gives back (k = -1) other costs   now(r): sounds and sparks   done(r): it really happened
function act(a, w = {}) {
  const pay = (k) => { if (w.energy) state.energy = Math.max(0, Math.min(life.maxFocus(), state.energy - k * w.energy)); if (w.pay) w.pay(k); };
  const job = { quiet: w.quiet, done: w.done, undo: () => pay(-1), now: (r) => { pay(1); if (w.now) w.now(r); } };
  if (link) { const r = link.act(a, job); updateHUD(); return r; }
  const r = valley.apply(a);
  if (!r.ok) { if (r.why !== 'gone') showToast(whyText(r.why), 'warn'); return r; }
  job.now(r); settle(valley.takeDelta()); keep(r); if (w.done) w.done(r);
  updateHUD(); saveGame(); return r;
}
// Puts what you got into your bag
function keep(r) {
  const got = r && r.got; if (!got) return;
  for (const [k, n] of Object.entries(got.inv || {})) life.supply(k, n);
  for (const [k, n] of Object.entries(got.pack || {})) { if (r.raw) state.inv.pack[k] = (state.inv.pack[k] || 0) + n; else r.said = life.give(k, n, r.crop ? 'farm' : null); }
  if (got.inv && got.inv.seeds) life.sortSeeds();
}
// Blocks redraw themselves, but crops, seasons and festivals need asking
function settle(d) { if (!d) return; if (d.c || d.v) rebuildWorldMesh(); if (d.o) terrain.decorChanged(10, 7); if (d.w || d.j) life.hall.news(); if (d.y || d.a) for (const s of valley.sheds) terrain.decorChanged(s.x + 2, s.z + 2); if (d.y || d.a) for (const s of valley.sheds) for (const c of shedBlocks(s)) if (c[3] === B.NESTBOX) terrain.decorChanged(c[0], c[2]); for (const [k] of d.r || []) { const [x, , z] = k.split(',').map(Number); terrain.decorChanged(x, z); } }

function putInHouse() { const [, d] = houseSize(valley.home.lv); Object.assign(player, { x: HOUSE_X + 4, y: HOUSE_Y + 0.001, z: HOUSE_Z + d - 1.3, vx: 0, vy: 0, vz: 0, yaw: 0, face: 0, faceTo: 0, pitch: -0.42, onGround: true, camY: null, seen: null, cam: null }); }
// A quick dip to dark while you go from one place to another
const curtain = document.getElementById('curtain');
function goTo(move) { stopFishing(); trip = journey = null; player.seat = null; player.emote = 0; if (fair.on) fair.stop(true); resetJoystick(); curtain.style.transition = 'none'; curtain.style.opacity = '1'; move(); freePlayer(); terrain.update(player.x, player.z, 300); wildNow = []; wildWait = 0; requestAnimationFrame(() => requestAnimationFrame(() => { curtain.style.transition = 'opacity .35s'; curtain.style.opacity = '0'; })); updateHUD(); saveGame(); }
function enterFarmhouse() {
  goTo(putInHouse); playSfx('place'); const L = state.life; if (!L.sawHouse) { L.sawHouse = 1; showToast('🏠 Your farmhouse! Tap 🛋️ Decorate to make it yours.', 'good'); }
}

// ---- the Burrow
let foesNow = [], foesFor = '', hearts = 5, sore = 0, mend = 0, bonkWait = 0;
const MAX_HP = 5;
function goFloor(n) {
  const first = state.place !== 'burrow', [x, z] = floorStart(world.seed, state.day, n); if (first) hearts = MAX_HP;
  goTo(() => { Object.assign(player, { x: x + 0.5, y: FLOOR_Y + 0.001, z: z + 1.4, vx: 0, vy: 0, vz: 0, yaw: 0.5, face: 0.5, faceTo: 0.5, pitch: -0.62, camY: null, seen: null, cam: null }); });
  const L = state.life, th = themeOf(n); if (n > (L.deep || 0)) L.deep = n; life.event('floor', null, 1); life.check(); playSfx('place'); drawHearts();
  if (first || n % 5 === 1) banner('🕳️', `Floor ${n}`, th.name); else showToast(`Floor ${n}${n % 5 === 0 ? '. Something\'s glinting near the trapdoor.' : ''}`, 'info');
}
function toMine() { goTo(() => Object.assign(player, { x: 30.2, y: 3.001, z: 4.4, vx: 0, vy: 0, vz: 0, yaw: 0.6, face: 0.6, faceTo: 0.6, pitch: -0.3, camY: null, seen: null, cam: null })); drawHearts(); }
function leaveBurrow() { toMine(); playSfx('place'); showToast('Back up in the mine.', 'info'); }
function drawHearts() { const el = document.getElementById('hearts'), on = state.place === 'burrow'; el.classList.toggle('hidden', !on); if (on) { const n = floorOf(player.z); el.innerHTML = `${'❤️'.repeat(hearts)}<span class="opacity-35">${'🤍'.repeat(Math.max(0, MAX_HP - hearts))}</span><br>Floor ${n} · ${themeOf(n).name}`; } }
// The creatures on this floor. They potter about their own spot, and come over if somebody gets close
function updateFoes(dt, t) {
  bonkWait -= dt; sore -= dt; if (state.place !== 'burrow') { if (foesNow.length) { foesNow = []; foesFor = ''; } return; }
  const n = floorOf(player.z), key = `${world.seed}:${state.day}:${n}`;
  if (key !== foesFor) { foesFor = key; foesNow = floorPlan(world.seed, state.day, n).foes.map((f, i) => { const [x, z] = toWorld(n, f.x + 0.5, f.z + 0.5); return { ...f, i, x, z, hx: x, hz: z, y: FLOOR_Y, yaw: i, walk: i, go: 0, kx: 0, kz: 0, phase: 0 }; }); }
  if (hearts < MAX_HP && (mend += dt) > 22) { mend = 0; hearts++; drawHearts(); }
  const near = [{ x: player.x, z: player.z, me: true }, ...friendsHere().map(q => ({ x: q.at[0], z: q.at[2] }))];
  for (const f of foesNow) {
    const k = FOES[f.kind], left = valley.foes.has(f.id) ? valley.foes.get(f.id) : f.hp; f.alive = left > 0; f.left = left; if (!f.alive) continue;
    const who = near.map(p => [Math.hypot(p.x - f.x, p.z - f.z), p]).sort((a, b) => a[0] - b[0])[0], keen = who[0] < 5.5 && Math.hypot(f.hx - who[1].x, f.hz - who[1].z) < 10 && !(who[1].me && (sore > 0 || state.modalOpen)); let gx, gz, pace = k.speed;
    if (keen) { gx = who[1].x; gz = who[1].z; pace *= 1.35; } else { [gx, gz] = roam(400 + f.i + n * 10, Math.floor(t / 3.1 + f.i * 0.37), f.hx, f.hz, 2.6, 2.6); pace *= 0.7; }
    const dx = gx - f.x, dz = gz - f.z, d = Math.hypot(dx, dz) || 1, move = d > (keen ? 0.55 : 0.12) ? pace : 0, hopping = ['slime', 'cap'].includes(f.kind) ? 0.35 + Math.abs(Math.sin(f.walk * 0.5)) * 1.1 : 1;
    const step = (vx, vz) => { const x = f.x + vx * dt, z = f.z + vz * dt, bad = (a, b) => { const c = getBlock(Math.floor(a), FLOOR_Y, Math.floor(b)); return !NON_SOLID.has(c) || (!k.high && getBlock(Math.floor(a), FLOOR_Y - 1, Math.floor(b)) === B.WATER); }; if (!bad(x + Math.sign(vx) * 0.25, f.z)) f.x = x; if (!bad(f.x, z + Math.sign(vz) * 0.25)) f.z = z; };
    if (move) step(dx / d * move * hopping, dz / d * move * hopping); if (f.kx || f.kz) { step(f.kx, f.kz); const q = Math.exp(-dt * 7); f.kx *= q; f.kz *= q; if (Math.hypot(f.kx, f.kz) < 0.2) f.kx = f.kz = 0; }
    f.go += ((move ? 1 : 0) - f.go) * Math.min(1, dt * 8); f.walk += dt * (5 + move * 3); if (move) { let turn = (Math.atan2(-dx, -dz) - f.yaw) % 6.2832; if (turn > 3.1416) turn -= 6.2832; if (turn < -3.1416) turn += 6.2832; f.yaw += turn * Math.min(1, dt * 7); }
    if (f.flash > 0) f.flash -= dt;
    if (who[1].me && who[0] < 0.72 && sore <= 0 && !state.modalOpen && Math.abs(player.y - f.y) < 1.3) hurt(f);
  }
}
function hurt(f) {
  sore = 1.3; mend = 0; hearts--; settings.buzz('hurt'); playSfx('slime'); const d = Math.hypot(player.x - f.x, player.z - f.z) || 1; player.push = [(player.x - f.x) / d * 7, (player.z - f.z) / d * 7]; spawnBurst(player.x, player.y + 1, player.z, [1, 0.4, 0.45], 12); trip = null; drawHearts();
  if (hearts <= 0) { toMine(); hearts = MAX_HP; banner('💫', 'Bonked!', 'Somebody carried you back up to the mine. You kept everything you found.'); }
}
function bonkFoe(f) {
  if (bonkWait > 0 || !f.alive) return; if (Math.hypot(f.x - player.x, f.z - player.z) > 3.4) { startTrip({ type: 'foe', entity: f }, { type: 'foe', entity: f }); return; } bonkWait = 0.32; const d = Math.hypot(f.x - player.x, f.z - player.z) || 1, dir = [(f.x - player.x) / d, (f.z - player.z) / d];
  act({ t: 'bonk', id: f.id, lv: state.tools.pickLevel }, {
    quiet: true, energy: 1, now() { playSfx('slime'); f.kx = dir[0] * 6; f.kz = dir[1] * 6; f.flash = 0.2; spawnBurst(f.x, f.y + 0.6 + (FOES[f.kind].high || 0), f.z, [1, 0.95, 0.7], 9); },
    done(r) { if (!r.popped) return; playSfx('coin'); state.stats.slimesBonked++; spawnBurst(f.x, f.y + 0.6, f.z, [0.9, 0.9, 1], 22); const what = life.look(r.item); showToast(`${FOES[f.kind].name} ran off! +${r.n} ${what.join(' ')}`, 'gold'); life.event('bonk', f.kind, 1); life.learn('mine', 6 + f.hp * 3); }
  });
}
// ---- the ferry to Saltbutton Cove
function ferry() {
  const home = state.place === 'cove', at = home ? { x: 22.6, y: 9.001, z: 24.6, yaw: 0.6 } : { x: COVE_X + DOCK[0] + 0.5, y: 9.001, z: DOCK[1] - 1.5, yaw: 0 };
  goTo(() => Object.assign(player, { ...at, face: at.yaw, faceTo: at.yaw, vx: 0, vy: 0, vz: 0, pitch: -0.24, camY: null, seen: null, cam: null })); playSfx('splash');
  if (home) showToast('⛴️ Back in Turnip Bottom.', 'good'); else { banner('⛴️', 'Saltbutton Cove', 'Mind the third plank.'); life.event('visit', 'cove', 1); }
}

// ---- pets: each one trots after its own person, worked out on every phone from where that person is
const pets = new Map();
function updatePets(dt, t) {
  const list = []; if (state.life.pet) list.push([0, player, state.life.pet]); if (link) for (const q of friendsHere()) { const e = readPet(q.pet); if (e) list.push([q.uid, { x: q.at[0], y: q.at[1], z: q.at[2], face: q.at[3], wait: q.asleep }, e]); }
  const on = new Set(list.map(q => q[0])); for (const k of pets.keys()) if (!on.has(k)) pets.delete(k);
  for (const [k, who, look] of list) {
    let q = pets.get(k); const face = who.face ?? who.yaw ?? 0, bx = who.x + Math.sin(face) * 1.1 + Math.cos(face) * 0.7, bz = who.z + Math.cos(face) * 1.1 - Math.sin(face) * 0.7;
    if (!q || Math.hypot(q.x - who.x, q.z - who.z) > 11 || Math.abs(q.y - who.y) > 5) { q = { x: who.x + 0.6, y: who.y, z: who.z + 0.4, yaw: face, walk: 0, go: 0, sit: 0, rest: 0, happy: 0, ...(q ? { happy: q.happy } : {}) }; pets.set(k, q); }
    q.look = look; const dx = bx - q.x, dz = bz - q.z, d = Math.hypot(dx, dz), gap = Math.hypot(q.x - who.x, q.z - who.z), run = q.go > 0.3 ? d > 0.35 : gap > 2.3; q.happy = Math.max(0, q.happy - dt);
    const v = run ? Math.min(7.5, 1.6 + d * 2.0) : 0; if (v) { q.x += dx / d * Math.min(d, v * dt); q.z += dz / d * Math.min(d, v * dt); let turn = (Math.atan2(-dx, -dz) - q.yaw) % 6.2832; if (turn > 3.1416) turn -= 6.2832; if (turn < -3.1416) turn += 6.2832; q.yaw += turn * Math.min(1, dt * 9); q.rest = 0; } else q.rest += dt;
    q.go += ((v ? 1 : 0) - q.go) * Math.min(1, dt * 9); q.walk += dt * (v ? 7 + v * 1.7 : 0); q.sit += ((q.rest > 2.6 ? 1 : 0) - q.sit) * Math.min(1, dt * 5);
    const g = footingAt(q.x, q.z, Math.max(q.y, who.y) + 0.2), wet = getBlock(Math.floor(q.x), Math.floor(who.y + 0.1), Math.floor(q.z)) === B.WATER; const to = g === null ? (wet ? Math.floor(who.y + 0.1) + 0.72 : who.y) : groundAt(world, q.x, g, q.z); q.wet = wet; q.y += (to - q.y) * Math.min(1, dt * 11);
  }
}
const critters = createCritters(DRAW), critterStore = new Map();
function critterOf(kind, v, far) { const k = kind + v + (far ? 'f' : ''); let m = critterStore.get(k); if (!m) { m = critters.build(kind, v, far ? 0.55 : 1); m.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW); m.data = null; critterStore.set(k, m); } return m; }
function drawCritter(alphaArr, kind, v, x, y, z, yaw, how, size = 1, light = [1, 0], shadow = 0.4) {
  const m = critterOf(kind, v, Math.hypot(x - lastEye[0], z - lastEye[2]) > 9), k = size; gl.uniform2f(locWorld.uTint, light[0], light[1]); setupWorldBuffer(m.buf);
  for (const [piece, tip, joint, lift, back] of critters.pose(m, how)) { placeAt(x + back * Math.sin(yaw) * k, y + lift * k, z + back * Math.cos(yaw) * k, k); gl.uniform4f(locWorld.uTurn, Math.cos(yaw), Math.sin(yaw), Math.cos(tip), Math.sin(tip)); gl.uniform1f(locWorld.uJoint, joint); gl.drawArrays(gl.TRIANGLES, ...m.at[piece]); }
  doneWorldBuffer(); placeAt(0, 0, 0, 1); if (shadow) pushShadowDisc(alphaArr, x, y, z, shadow * k);
}

function goHome() {
  stopFishing(); trip = journey = null; player.seat = null; player.emote = 0;
  Object.assign(player, { x: 12.2, y: 9.001, z: 16.5, vx: 0, vy: 0, vz: 0, yaw: 1.55, pitch: -0.2, camY: null, seen: null, cam: null });
  freePlayer(); terrain.update(player.x, player.z, 250); playSfx('sleep'); showToast('🏠 Home sweet home!', 'good'); updateHUD(); saveGame();
}

function exitFarmhouse() { goTo(() => Object.assign(player, { x: 12.2, y: 9.001, z: 16.5, vx: 0, vy: 0, vz: 0, yaw: -1.55, face: -1.55, faceTo: -1.55, pitch: -0.22, camY: null, seen: null, cam: null })); playSfx('place'); }

// Seasons last a week; the Grand Prize can be won once per season, however many festivals are hosted
function seasonNumber(day) { return Math.floor((day - 1) / SEASON_DAYS); }
function festivalPrizeTaken() { return state.lastPrizeSeason === seasonNumber(state.day); }

function startFestivalNow() {
  if (state.festivalActive) { openFestivalModal(); return; }
  act({ t: 'festival' }, { done: festivalBegins });
}
function festivalBegins() {
  state.festivalEnteredToday = false; state.festivalTreatToday = false; playSfx('festival');
  const s = SEASONS[state.seasonIdx]; showToast(`${s.festivalIcon} ${s.festivalName} has begun in Turnip Square!`, 'gold'); updateHUD();
}

const getPackCount = () => Object.values(state.inv.pack).reduce((a, b) => a + b, 0);

const HOE = '<svg viewBox="0 0 24 24" class="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true"><path d="M4.2 20.8 16.6 6.2" stroke="#c98f56" stroke-width="2.6" stroke-linecap="round"/><path d="M13.2 3.2c3.4-.9 6.6.5 7.9 3.4.5 1.2.5 2.6 0 4.2l-1.7-.5c.2-2.2-1-3.6-3.6-3.8z" fill="#cfd6de" stroke="#8d97a5" stroke-width=".8" stroke-linejoin="round"/></svg>';
function getHotbarSlots() {
  const tier = (lv) => ['', 'Iron', 'Copper', 'Gold'][lv], crop = CROPS[state.life.seed], seeds = state.inv[seedKey(state.life.seed)] || 0, now = crop.season === state.seasonIdx || crop.tree;
  const base = [
    { id: 'walk',  icon: '👣', name: 'Just walking', badge: '', hint: 'Tap anywhere to walk there' },
    { id: 'hoe',   icon: HOE, name: 'Iron Hoe', badge: '', hint: 'Tap grass to make a garden bed' },
    { id: 'water', icon: '💧', name: `${tier(state.tools.canLevel)} Watering Can`, badge: `${state.waterLevel}/${state.maxWater}`, hint: 'Tap a bed to water it, or tap water to refill' },
    { id: 'pick',  icon: '⛏️', name: `${tier(state.tools.pickLevel)} Pickaxe`, badge: '', hint: 'Hold on anything to dig. Chops trees too' },
    { id: 'rod',   icon: '🎣', name: ['', 'Bamboo Rod', 'Cedar Rod', 'Silver Rod'][state.tools.rodLevel], badge: '', hint: 'Tap water to cast' },
    { id: 'net',   icon: '🥅', name: ['', 'String Net', 'Silk Net', 'Moonsilk Net'][state.tools.netLevel], badge: '', hint: 'You tiptoe with the net out. Tap a bug to catch it' },
    { id: 'seeds', icon: seeds ? crop.icon : '🌱', name: seeds ? `${crop.name} ${crop.tree ? 'Sapling' : 'Seeds'}` : 'Seeds', badge: String(seeds), hint: seeds ? (crop.tree ? 'Tap open grass, with room around it' : now ? 'Tap a bed. Tap again to switch' : `Grows in ${SEASONS[crop.season].name}, or under glass. Tap again to switch`) : 'Tap again to pick or buy seeds' }
  ];
  for (const k of Object.keys(BUILDS)) if (state.inv[k] > 0) base.push({ id: k, icon: SUPPLIES[k][0], name: SUPPLIES[k][1], badge: String(state.inv[k]), hint: HINTS[k] || 'Tap to place it' });
  return base;
}
const HINTS = { planks: 'Build walls and floors. Stack like stairs for a roof', cobble: 'Paths and stone walls', dirt: 'Fills holes. Grass grows back on it', glass: 'Windows, or over a bed to grow anything any time', torches: 'Lights up caves and paths', sprinklers: 'Waters the 8 beds around it', sprinklers2: 'Waters 5 by 5, the 24 beds around it', sprinklers3: 'Waters 7 by 7, the 48 beds around it', traps: 'Tap the river or the pond. Fish by morning', beehives: 'Honey every morning', scarecrows: 'Doubles crops within 3 steps', kegs: 'Turns food into brews overnight', coops: 'One more egg and wool a day', chests: 'Holds anything. Friends who can build can use it', campfires: 'Cook anywhere', fences: 'Joins up by itself' };

// The chosen item is remembered by name, so it stays put when others come and go
function currentSlot() {
  const slots = getHotbarSlots(); let i = slots.findIndex(s => s.id === state.selectedId);
  if (i < 0) { i = 0; state.selectedId = slots[0].id; }
  state.selectedSlot = i; return slots[i];
}
function selectSlot(i) { const s = getHotbarSlots()[i]; if (s) { state.selectedId = s.id; updateHUD(); } }

function showToast(msg, tone = 'info') {
  const box = document.getElementById('toast-container'), el = document.createElement('div');
  const colors = { info: 'border-white/20 text-white', gold: 'border-amber-400/60 text-amber-200', good: 'border-emerald-400/60 text-emerald-200', warn: 'border-rose-400/60 text-rose-200' };
  el.className = `hud-glass toast-anim px-3.5 py-1.5 rounded-full text-xs font-medium border ${colors[tone] || colors.info}`;
  el.textContent = msg; box.appendChild(el);
  setTimeout(() => el.remove(), 2550);
}

// Fishing: cast, wait for the bite, tap, then hold to lift the green bar and let go to drop it
const fishOverlay = document.getElementById('fish-overlay'), btnReel = document.getElementById('btn-reel'), reelBox = document.getElementById('reel');
const waterKind = waterAt;
function pickFish(where) {
  const h = state.timeMinutes / 60, lv = life.level('fish'), pool = Object.entries(FISH).filter(([, f]) => f.where.includes(where) && (!f.when || f.when.includes(state.seasonIdx)) && (!f.rain || raining()) && (!f.level || lv >= f.level) && (!f.hours || (f.hours[0] < f.hours[1] ? h >= f.hours[0] && h < f.hours[1] : h >= f.hours[0] || h < f.hours[1])));
  let at = Math.random() * pool.reduce((a, [, f]) => a + f.odds, 0); for (const [k, f] of pool) { at -= f.odds; if (at <= 0) return k; } return 'boot';
}
function startFishing(bx, bz) {
  if (fishing.active) return; if (siteAt(valley.town, bx, bz) === 'bath') { showToast('It\'s a bath. The only thing in there is Gil\'s sock.', 'info'); return; } life.tire(2);
  Object.assign(fishing, { active: true, biting: false, reeling: false, bobber: { x: bx+0.5, y: 8.8, z: bz+0.5 }, fish: pickFish(waterKind(bx, bz)) });
  playSfx('splash'); spawnBurst(bx+0.5, 8.85, bz+0.5, [0.7,0.94,1.0], 8);
  btnReel.textContent = '🎣 Waiting for a bite...'; btnReel.classList.remove('bite-pulse', 'bg-sky-500/80', 'hidden'); reelBox.classList.add('hidden'); fishOverlay.classList.remove('hidden'); updateHUD();
  const quick = (valley.blessed('river') ? 0.5 : 1) * (state.tools.rodLevel === 3 ? 0.75 : 1) * (fair.kind === 1 ? 0.4 : 1);
  const pal = friendsHere().some(q => Math.hypot(q.at[0] - player.x, q.at[2] - player.z) < 12); fishing.big = pal && fair.kind !== 1 && fishing.fish !== 'boot' && Math.random() < 0.25; fishing.helped = 0; fishing.bigLeft = 22;
  fishing.timer = setTimeout(() => {
    if (!fishing.active) return; fishing.biting = true; settings.buzz('bite'); playSfx('water'); spawnBurst(fishing.bobber.x, 8.92, fishing.bobber.z, [0.95,0.99,1], 14); if (navigator.vibrate) try { navigator.vibrate(60); } catch (_) {}
    btnReel.textContent = '💦 A bite! Tap!'; btnReel.classList.add('bite-pulse', 'bg-sky-500/80');
    fishing.biteTimer = setTimeout(() => { if (fishing.active && fishing.biting && !fishing.reeling) { stopFishing(); showToast('It wandered off. Tap as soon as it bites.', 'info'); } }, 2600);
  }, (1200 + Math.random() * 2200) * quick);
}
function stopFishing() { clearTimeout(fishing.timer); clearTimeout(fishing.biteTimer); Object.assign(fishing, { active: false, biting: false, reeling: false, hold: false, bobber: null }); fishOverlay.classList.add('hidden'); reelBox.classList.add('hidden'); }
function hook() {
  if (!fishing.active || fishing.reeling) return; if (!fishing.biting) { stopFishing(); showToast('Too soon! Wait for the splash.', 'info'); return; }
  clearTimeout(fishing.biteTimer); const f = FISH[fishing.fish];
  Object.assign(fishing, { reeling: true, hold: true, y: 0.3, v: 0, at: 0.35, goal: 0.5, next: 0, done: 0.38, size: Math.min(0.55, 0.22 + life.level('fish') * 0.013 + (state.tools.rodLevel - 1) * 0.05 + (life.perk('angler') ? 0.09 : 0)), pull: f.pull * (fishing.big ? 0.8 : 1) });
  if (fishing.big) showToast('It\'s a whopper! Hang on until a friend taps you to help.', 'gold');
  btnReel.classList.add('hidden'); reelBox.classList.remove('hidden'); document.getElementById('reel-zone').style.height = `${fishing.size * 100}%`;
}
function updateReel(dt) {
  const f = fishing; if (!f.reeling) return; if (state.modalOpen) return;
  const up = f.hold || keys['Space']; f.v += (up ? 1.9 : -1.6) * dt; f.v *= 1 - dt * 1.6; f.y += f.v * dt; const top = 1 - f.size; if (f.y < 0) { f.y = 0; f.v = Math.abs(f.v) * 0.25; } if (f.y > top) { f.y = top; f.v = -Math.abs(f.v) * 0.25; }
  f.next -= dt; if (f.next <= 0) { f.next = 0.5 + Math.random() * (1.5 - f.pull * 0.9); f.goal = Math.max(0.05, Math.min(0.95, f.at + (Math.random() - 0.5) * (0.6 + f.pull * 1.2))); }
  f.at += Math.max(-1, Math.min(1, (f.goal - f.at) * 5)) * (0.22 + f.pull * 0.95) * dt;
  const inside = f.at > f.y - 0.01 && f.at < f.y + f.size + 0.01; f.done += inside ? dt * 0.28 : -dt * (0.15 + f.pull * 0.18);
  if (f.big && !f.helped) { f.done = Math.min(0.72, Math.max(0.12, f.done)); f.bigLeft -= dt; if (f.bigLeft <= 0) f.done = 0; }
  document.getElementById('reel-zone').style.bottom = `${f.y * 100}%`; document.getElementById('reel-zone').style.opacity = inside ? 1 : 0.55; document.getElementById('reel-fish').style.bottom = `calc(${f.at * 100}% - 12px)`; document.getElementById('reel-done').style.height = `${Math.max(0, Math.min(1, f.done)) * 100}%`;
  if (f.done <= 0) { const name = FISH[f.fish].name; stopFishing(); playSfx('miss'); showToast(f.fish === 'boot' ? 'Whatever it was, it got away.' : `So close! The ${name} got away.`, 'info'); life.learn('fish', 3); }
  else if (f.done >= 1) {
    const bob = f.bobber, k = f.fish, fish = FISH[k], h = state.timeMinutes / 60, big = f.big && f.helped; stopFishing(); state.stats.fished++; playSfx('gem'); spawnBurst(bob.x, 9.1, bob.z, [1,0.88,0.36], 16);
    const pts = fair.caught(fish.sell); showToast(life.give(k, big ? 3 : 1, 'fish') + '!' + (pts ? ` ${pts} points` : ''), fish.sell > 110 ? 'gold' : 'good'); if (big) { act({ t: 'gift', to: big, i: k, n: 3, why: 'fish' }, { quiet: true }); banner('🎣', 'What a whopper!', `Three ${fish.name} each`); life.event('whopper', k, 1); } life.event('fish', k); if (h >= 20 || h < 5) life.event('nightfish', k); life.learn('fish', 9 + fish.sell / 9); updateHUD(); saveGame();
  }
}
btnReel.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); hook(); });
const reelPad = document.getElementById('reel-pad'); reelPad.addEventListener('pointerdown', (e) => { e.preventDefault(); fishing.hold = true; }); for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { fishing.hold = false; });
document.getElementById('reel-stop').addEventListener('pointerdown', (e) => { e.stopPropagation(); stopFishing(); });

// Wild things: anyone can pick them, and everyone gets their own
let wildNow = [], wildWait = 0; const wild = createWild(world);
const takenToday = () => { const t = state.life.taken; if (t.day !== state.day) { t.day = state.day; t.keys = []; } return new Set(t.keys); };
function takeWild(w) { state.life.taken.keys.push(w.key); wildNow = wildNow.filter(q => q !== w); }
function pickForage(w) {
  const k = wild.kindOf(w); takenToday(); takeWild(w); player.swingTimer = 0.25; const n = Math.random() < life.level('forage') * 0.035 ? 2 : 1;
  playSfx('harvest'); spawnBurst(w.x, w.y + 0.3, w.z, k.col, 10); showToast(life.give(w.id, n, 'forage'), 'good'); life.event('forage', w.id); if (state.place === 'cove') life.event('covefind', w.id); life.learn('forage', 8 + k.sell / 7); updateHUD(); saveGame();
}
function swingNet(w) {
  const k = wild.kindOf(w); player.swingTimer = 0.25; if (Math.hypot(w.at.x - player.x, w.at.z - player.z) > 3.4 + state.tools.netLevel * 0.7) { showToast('A bit closer. Slowly...', 'info'); return; }
  const odds = 0.80 + life.level('bug') * 0.025 + (state.tools.netLevel - 1) * 0.08 + (life.perk('angler') ? 0.12 : 0) - k.shy * 0.35; life.tire(1);
  if (Math.random() > odds) { w.away = 0.01; playSfx('miss'); showToast(`Missed! The ${k.name} fluttered off.`, 'info'); return; }
  takenToday(); takeWild(w); playSfx('gem'); spawnBurst(w.at.x, w.at.y, w.at.z, k.col, 12); showToast(life.give(w.id, 1, 'bug') + '!', 'good');
  life.event('bug', w.id); if (k.glow) life.event('glowbug', w.id); life.learn('bug', 11 + k.sell / 7); updateHUD(); saveGame();
}
function updateWild(dt, t, moving) {
  wildWait -= dt; if (wildWait <= 0) { wildWait = 0.4; wildNow = state.place !== 'valley' && state.place !== 'cove' ? [] : wild.near(player, state.day, state.seasonIdx, state.timeMinutes / 60, valley.blessed('meadow'), takenToday()); for (const w of wildNow) if (w.gy == null) w.gy = groundAt(world, w.x, w.y, w.z); }
  const tiptoe = currentSlot().id === 'net';
  for (const w of wildNow) if (w.type === 'bug') {
    const k = wild.kindOf(w); wild.pose(w, t);
    if (w.away) { w.away += dt * 0.9; if (w.away > 2.6) { w.away = 0; const a = Math.random() * 6.28; w.ox = Math.cos(a) * 4; w.oz = Math.sin(a) * 4; } continue; }
    const d = Math.hypot(w.at.x - player.x, w.at.z - player.z, w.at.y - player.y - 0.8); if (d > 3.2 || !moving) continue;
    if (Math.random() < dt * k.shy * (tiptoe ? 0.35 : 2.6) * (1 - life.level('bug') * 0.05) * (1.2 - state.tools.netLevel * 0.2)) { w.away = 0.01; }
  }
}
const raining = () => (state.place === 'valley' || state.place === 'cove') && valley.rainy();

function interactKeg(x, y, z) {
  const keg = kegs.get(`${x},${y},${z}`) || { item: null, ready: false };
  if (keg.ready) {
    act({ t: 'keg', x, y, z }, { now() { playSfx('harvest'); spawnBurst(x+0.5, y+0.9, z+0.5, [1,0.84,0.3], 14); }, done() { state.stats.brewed++; showToast('Collected 🍾 Artisan Reserve! (Worth 175g!)', 'gold'); } });
    return;
  }
  if (keg.item) { showToast(`Still brewing ${item(keg.item).name}. Ready in the morning!`, 'info'); return; }
  const i = Object.keys(state.inv.pack).filter(k => state.inv.pack[k] > 0 && brewable(k)).sort((a, b) => item(a).sell - item(b).sell)[0];
  if (!i) { showToast('Bring a crop, berry, fish, egg, wool or honey to brew.', 'info'); return; }
  act({ t: 'keg', x, y, z, i }, {
    pay: (k) => { state.inv.pack[i] = (state.inv.pack[i] || 0) - k; }, now() { playSfx('place'); spawnBurst(x+0.5, y+0.9, z+0.5, [0.95,0.72,0.32], 10); },
    done() { showToast(`Brewing your ${item(i).name}! Ready in the morning.`, 'good'); life.learn('cook', 6); }
  });
}

function interactBeehive(x, y, z) {
  const bh = beehives.get(`${x},${y},${z}`);
  if (!bh || !bh.ready) { showToast('🐝 Bees are busy gathering nectar. Wildflower Honey ready tomorrow morning!', 'info'); return; }
  act({ t: 'hive', x, y, z }, { now() { playSfx('harvest'); spawnBurst(x+0.5, y+0.8, z+0.5, [1.0, 0.84, 0.24], 14); }, done() { showToast('Collected 🍯 Wildflower Honey! (90g, or cook Honey Glazed Feast!)', 'gold'); } });
}

function emptyTrap(x, y, z) {
  const t = valley.traps.get(`${x},${y},${z}`); if (!t || !t.item) { showToast('Nothing yet. It fills up overnight.', 'info'); return; }
  act({ t: 'trap', x, y, z }, { now() { playSfx('splash'); spawnBurst(x+0.5, y+0.2, z+0.5, [0.7,0.94,1.0], 12); }, done(r) { showToast(`${r.said || `+${r.n} ${item(r.item).name}`} from the trap`, 'good'); life.event('trapfish', r.item, r.n); life.learn('fish', 5); } });
}
function interactAnimal(ani) {
  playSfx('pet');
  if (ani.pettedToday && !ani.readyDrop) { showToast(`${ani.name} is cozy and content today!`, 'info'); return; }
  act({ t: 'pet', id: ani.id }, {
    now(r) { spawnBurst(ani.x, ani.y+0.9, ani.z, r.n ? [1,0.92,0.52] : [1,0.42,0.60], 14); },
    done(r) {
      if (r.n) showToast(`Collected +${r.n} ${ITEMS[r.item].icon} ${ITEMS[r.item].name} from ${ani.name}!`, 'gold');
      if (r.first) { state.stats.petted++; life.learn('farm', 4); showToast(`${ani.name} loved being petted! (${'❤️'.repeat(ani.hearts)})`, 'good'); }
    }
  });
}

function interactSlime(sl) {
  act({ t: 'slime', id: sl.id, lv: state.tools.pickLevel }, {
    energy: 2, now() { playSfx('slime'); spawnBurst(sl.x, sl.y+0.5, sl.z, sl.color, 12); },
    done(r) {
      if (r.popped) { state.stats.slimesBonked++; playSfx('coin'); showToast('Popped Cave Slime! +1 🟢 Slime Jelly & +1 🟠 Copper Ore!', 'gold'); }
      else showToast('Bonked Cave Slime! Hit once more to pop it.', 'info');
    }
  });
}

function harvestCropAt(x, y, z) {
  const c = crops.get(`${x},${y},${z}`); if (!c) return false;
  if (c.giant || c.of) { heave(...(c.of ? c.of.split(',').map(Number) : [x, y, z])); return true; }
  const def = CROPS[c.id];
  if (c.stage < def.days) {
    if (def.tree) { showToast(c.stage < def.days - 1 ? `${def.name} tree: ${def.days - 1 - c.stage} more night${def.days - c.stage > 2 ? 's' : ''} to grow. It needs no water.` : def.seasons.includes(state.seasonIdx) ? 'Fruit by morning.' : `It fruits in ${def.seasons.map(q => SEASONS[q].name).join(' and ')}.`, 'info'); return true; }
    showToast(CROPS[c.id].season !== state.seasonIdx && !valley.underGlass(x, y, z) ? `${def.name} is waiting for ${SEASONS[def.season].name}. Glass overhead would help.` : `${def.name}: ${def.days - c.stage} more watered day${def.days - c.stage > 1 ? 's' : ''}`, 'info'); return true; }
  act({ t: 'harvest', x, y, z }, {
    now() { playSfx('harvest'); spawnBurst(x+0.5, y+0.4, z+0.5, def.body, 14); },
    done(r) { state.stats.harvested += r.n; showToast((r.said || `+${r.n} ${def.icon} ${def.name}`) + (r.n > 1 && !r.tree ? ' (scarecrow doubled it!)' : ''), 'good'); life.event('harvest', c.id, r.n); if (def.shape === 'bush' || c.id === 'duskgrape') life.event('harvestberry', c.id, r.n); life.learn('farm', (9 + def.sell / 9) * (r.n > 1 ? 1.4 : 1)); }
  });
  return true;
}

// Giant crops: pull, and pull again. A friend pulling at the same time makes it easy
function heave(x, y, z) {
  const c = crops.get(`${x},${y},${z}`); if (!c || bonkWait > 0) return; bonkWait = 0.35; const def = CROPS[c.id];
  act({ t: 'heave', x, y, z }, { quiet: true, energy: 1, now() { playSfx('till'); spawnBurst(x + 0.5, y + 0.4, z + 0.5, def.leaf, 12); }, done(r) {
    if (!r.popped) { showToast(r.together ? `Heave! Together! ${r.left} to go.` : `Heave! ${r.left} to go${link ? '. A friend would make this much easier.' : '.'}`, 'info'); return; }
    playSfx('festival'); spawnBurst(x + 0.5, y + 1.2, z + 0.5, def.body, 40); banner(def.icon, `A giant ${def.name}!`, `+${r.n} ${def.name} in your bag${r.share && r.share.length ? ', and the same for your helpers' : ''}`); life.event('giant', c.id, 1); life.event('harvest', c.id, 9); life.learn('farm', 60);
  } });
}

// ---- waving, dancing and sitting. 0 nothing, 1 wave, 2 dance, 3 clap, 4 cheer, 5 sit on the ground, 6 sit on something, 7 stuck with a big fish
const EMOTES = [[1, '👋', 'Wave'], [2, '💃', 'Dance'], [3, '👏', 'Clap'], [4, '🙌', 'Cheer'], [5, '🧘', 'Sit']];
const emoteNow = () => player.seat ? 6 : fishing.big && fishing.reeling && !fishing.helped ? 7 : player.emote || 0;
function doEmote(n) {
  trip = journey = null; if (player.seat) standUp(); player.emote = n; player.emoteLeft = n === 1 ? 2.6 : n === 3 || n === 4 ? 3 : 1e9; document.getElementById('emote-row').classList.add('hidden');
  if (n < 5) for (const q of state.npcs) if (q.alive && Math.hypot(q.x - player.x, q.z - player.z) < 6 && state.place === 'valley') { q.hey = n === 1 ? 1 : n; q.heyLeft = 2.8; life.event('wave', q.id, 1); }
}
function sitOn(x, y, z) {
  if (friendsHere().some(q => Math.hypot(q.at[0] - x - 0.5, q.at[2] - z - 0.5) < 0.5)) { showToast('Somebody\'s sitting there.', 'info'); return; } trip = journey = null; player.emote = 0;
  const r = valley.spins.get(`${x},${y},${z}`) || 0, yaw = Math.PI + r * Math.PI / 2; player.seat = { x, y, z, from: player.seat ? player.seat.from : [player.x, player.y, player.z], b: getBlock(x, y, z) }; Object.assign(player, { x: x + 0.5, y: y + 0.001, z: z + 0.5, vy: 0, seen: y, face: yaw, faceTo: yaw, onGround: true }); playSfx('place');
}
function standUp() { const s = player.seat; if (!s) return; player.seat = null; Object.assign(player, { x: s.from[0], y: s.from[1], z: s.from[2], vy: 0 }); freePlayer(); }

// Something arrived from a friend
function gotGift(m) {
  if (life.supplyKind(m.i)) life.supply(m.i, m.n); else if (item(m.i)) { const k = plain(m.i); state.inv.pack[m.i] = (state.inv.pack[m.i] || 0) + m.n; if (!state.life.found[k]) state.life.found[k] = m.n; } else return;
  const what = `${m.n} ${life.look(m.i).join(' ')}`; playSfx('gem'); if (m.why === 'giant') banner(item(m.i).icon, 'Your share!', `+${what} from the giant you helped with`); else if (m.why === 'fish') banner('🎣', 'You landed it together!', `${m.f} gave you ${what}`); else banner('🎁', `From ${m.f}`, what); life.check(); updateHUD(); if (link) link.saveStuff(true);
}
function helpedBy(m) { if (!fishing.reeling || !fishing.big) return; if (!fishing.helped) { fishing.helped = m.u; showToast(`${m.n} has got hold of you. PULL!`, 'gold'); playSfx('level'); } fishing.done = Math.min(1, fishing.done + 0.12); }

function interactTarget(hit, secondaryBreak = false) {
  if (fishing.active || !hit) return; trip = null; faceAt(hit);
  player.swingTimer = 0.25;

  if (hit.type === 'npc') { playSfx('npc'); life.screens.talk(hit.entity.id); updateHUD(); saveGame(); return; }
  if (hit.type === 'forage') { pickForage(hit.entity); return; }
  if (hit.type === 'bug') { swingNet(hit.entity.w); return; }
  if (hit.type === 'animal') { interactAnimal(hit.entity); return; }
  if (hit.type === 'slime') { interactSlime(hit.entity); return; }
  if (hit.type === 'foe') { bonkFoe(hit.entity); return; }
  if (hit.type === 'target') { fair.tap(hit.entity.o); return; }
  if (hit.type === 'friend') { const q = hit.entity.q; if (q.at[5] === 7) { link.help(q.uid); spawnBurst(q.at[0], q.at[1] + 1, q.at[2], [0.6, 0.85, 1], 10); showToast(`Pull, ${q.name}, pull!`, 'good'); return; } life.screens.friend(q.uid); return; }
  if (hit.type === 'pet') { const q = pets.get(0); q.happy = 1.4; spawnBurst(q.x, q.y + 0.6, q.z, [1, 0.45, 0.58], 9); life.patPet(); return; }

  let { x, y, z, nx, ny, nz, block } = hit;
  const slot = currentSlot();

  // The plant sits in front of its soil, so a watering tap on a growing crop goes to the bed below it
  const tappedCrop = hit.type === 'crop' ? crops.get(`${x},${y},${z}`) : null;
  const wateringCrop = !!tappedCrop && !secondaryBreak && slot.id === 'water' && !isTree(tappedCrop.id) && tappedCrop.stage < CROPS[tappedCrop.id].days;
  if (wateringCrop) { y -= 1; block = getBlock(x, y, z); }

  if (tappedCrop && isTree(tappedCrop.id) && (slot.id === 'pick' || secondaryBreak)) { digBlock(x, y - 1, z, getBlock(x, y - 1, z)); return; }
  if (hit.type === 'crop' && !wateringCrop && harvestCropAt(x, y, z)) return;
  if (crops.has(`${x},${y+1},${z}`)) {
    const cAbove = crops.get(`${x},${y+1},${z}`);
    if (cAbove.stage >= CROPS[cAbove.id].days) { harvestCropAt(x, y+1, z); return; }
  }

  if ((!secondaryBreak && slot.id !== 'pick') || FIXTURES.has(block)) {
    if (block === B.SHIPPING_BIN) { life.screens.pack(); return; }
    if (block === B.HATCH) { if (state.place === 'burrow') goFloor(floorOf(player.z) + 1); else life.screens.burrow(); return; }
    if (block === B.LADDER) { leaveBurrow(); return; }
    if (block === B.FERRY) { ferry(); return; }
    if (block === B.RADISH) { life.screens.radish(); return; }
    if (block === B.TROVE) { life.trove(floorOf(z), `${x},${z}`); terrain.decorChanged(x, z); return; }
    if (block === B.SHRINE) { life.screens.shrine(); return; }
    if (block === B.BOARD) { life.screens.board(); return; } if (block === B.PLANS) { life.screens.town(); return; } if (block === B.GUESTBOOK) { life.screens.book(); return; }
    if (block === B.MAILBOX) { life.screens.journal('mail'); return; }
    if (block === B.CAMPFIRE || block === B.STOVE) { life.screens.kitchen(); return; }
    if (block === B.BED) { sleepNextDay(); return; }
    if (SEATS.has(block)) { sitOn(x, y, z); return; }
    if (block === B.DOOR) { if (state.indoor) exitFarmhouse(); else enterFarmhouse(); return; }
    if (block === B.FURNACE) { life.screens.shop('tools'); return; }
    if (block === B.KEG) { interactKeg(x, y, z); return; } if (block === B.TRAP) { emptyTrap(x, y, z); return; } if (block === B.NESTBOX) { const s = valley.sheds.find(q => shedBlocks(q).some(c => c[3] === B.NESTBOX && c[0] === x && c[2] === z)); if (s) life.screens.shed(s.id); return; }
    if (block === B.BEEHIVE) { interactBeehive(x, y, z); return; }
    if (block === B.FESTIVAL_BOOTH) { openFestivalModal(); return; }
    if (block === B.CHEST) { openChestModal(x, y, z); return; }
  }

  if (slot.id === 'rod' && !secondaryBreak) {
    if (block === B.WATER) { startFishing(x, z); return; }
    showToast('Tap some water to cast.', 'info'); return;
  }

  if (secondaryBreak || slot.id === 'pick') { digBlock(x, y, z, block); return; }

  if (slot.id === 'hoe') {
    if (block === B.GRASS || block === B.DIRT) {
      if (getBlock(x, y+1, z) !== B.AIR) { showToast('Clear the space above before tilling!', 'warn'); return; }
      act({ t: 'till', x, y, z }, { energy: 2, now() { playSfx('till'); spawnBurst(x+0.5, y+1.0, z+0.5, [0.54,0.36,0.22], 8); }, done() { life.event('till'); life.learn('farm', 2); } });
    } else showToast('Use the Hoe on Meadow Grass to till garden beds.', 'info');
    return;
  }

  if (slot.id === 'water') {
    if (block === B.WATER) { state.waterLevel = state.maxWater; playSfx('water'); spawnBurst(x+0.5, y+0.9, z+0.5, [0.42,0.80,0.98], 10); showToast('Refilled Watering Can!', 'good'); updateHUD(); return; }
    if (block === B.TILLED || block === B.WET_TILLED) {
      if (state.waterLevel <= 0) { showToast('Watering Can empty! Tap water to refill.', 'warn'); return; }
      const lv = state.tools.canLevel, offsets = lv >= 3 ? [[-1,-1],[0,-1],[1,-1],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]] : lv === 2 ? [[-1,0],[0,0],[1,0]] : [[0,0]];
      act({ t: 'water', x, y, z, lv }, {
        energy: 1, pay: (k) => { state.waterLevel -= k; },
        now() { playSfx('water'); for (const [ox, oz] of offsets) if (getBlock(x+ox, y, z+oz) === B.WET_TILLED) spawnBurst(x+ox+0.5, y+1.05, z+oz+0.5, [0.38,0.78,0.98], 6); },
        done() { life.event('water'); if (crops.has(`${x},${y+1},${z}`)) life.learn('farm', 2); }
      });
    } else showToast('Use Watering Can on Garden Beds, or tap Water to refill.', 'info');
    return;
  }

  if (slot.id === 'seeds' && isTree(state.life.seed) && state.inv[seedKey(state.life.seed)] > 0) {
    if (block !== B.GRASS && block !== B.DIRT) { showToast('Saplings go in open grass.', 'info'); return; } const seed = state.life.seed, key = seedKey(seed), crop = CROPS[seed];
    act({ t: 'plant', x, y, z, i: seed }, { pay: (k) => { state.inv[key] -= k; }, now() { playSfx('till'); spawnBurst(x+0.5, y+1.2, z+0.5, [0.45,0.85,0.35], 12); }, done() { life.event('plant', seed); life.learn('farm', 12); showToast(`Planted a ${crop.name} tree ${crop.icon} Fruit in ${crop.days} nights, in season.`, 'good'); } }); return;
  }
  if (slot.id === 'seeds') {
    if (block === B.TILLED || block === B.WET_TILLED) {
      const cy = y+1, seed = state.life.seed, key = seedKey(seed), crop = CROPS[seed];
      if (crops.has(`${x},${cy},${z}`) || getBlock(x, cy, z) !== B.AIR) { showToast('Something is already planted here!', 'info'); return; }
      if (!(state.inv[key] > 0)) { life.sortSeeds(); if (!(state.inv[seedKey(state.life.seed)] > 0)) { showToast('Out of seeds! Pip sells them at the stall.', 'warn'); return; } updateHUD(); showToast(`Switched to ${CROPS[state.life.seed].name} seeds.`, 'info'); return; }
      act({ t: 'plant', x, y, z, i: seed }, {
        pay: (k) => { state.inv[key] -= k; }, now() { playSfx('till'); spawnBurst(x+0.5, cy+0.2, z+0.5, [0.45,0.85,0.35], 8); },
        done(r) { if (r.covers) state.stats.greenhouseCrops++; life.event('plant', seed); life.learn('farm', 3); showToast(`Planted ${crop.icon} ${crop.name}`, 'good'); }
      });
    } else showToast('Make a bed with the hoe first, then plant.', 'info');
    return;
  }

  const pm = PUT_DOWN[slot.id] || (BUILDS[slot.id] ? { col: [0.86, 0.66, 0.46] } : null);
  if (pm) {
    pm.key = slot.id; const id = BUILDS[pm.key], home = FURNITURE.has(id);
    if (state.inv[pm.key] <= 0) { showToast(`Out of ${slot.name}!`, 'warn'); return; }
    let px = x+nx, py = y+ny, pz = z+nz; if (id === B.TRAP) { if (block !== B.WATER) { showToast(whyText('dry'), 'info'); return; } px = x; py = y + 1; pz = z; }
    if (!world.canEdit(px, py, pz) || (getBlock(px, py, pz) !== B.AIR && getBlock(px, py, pz) !== B.WATER) || crops.has(`${px},${py},${pz}`)) return;
    const inWay = (p) => !NON_SOLID_BLOCKS.has(id) && Math.abs((px+0.5)-p.x) < 0.8 && Math.abs((pz+0.5)-p.z) < 0.8 && py + 1 > p.y + 0.05 && py < p.y + 1.7;
    if (inWay(player)) { showToast('Step back slightly to place that!', 'info'); return; }
    if (link) for (const q of link.people.values()) if (q.at && inWay({ x: q.at[0], y: q.at[1], z: q.at[2] })) { showToast(`${q.name} is standing there!`, 'info'); return; }
    act({ t: 'place', x: px, y: py, z: pz, i: pm.key, r: SPINS.has(id) ? ((Math.round(player.yaw / (Math.PI / 2)) % 4) + 4) % 4 : 0 }, {
      pay: (k) => { state.inv[pm.key] -= k; }, now() { playSfx('place'); spawnBurst(px+0.5, py+0.5, pz+0.5, pm.col, 8); },
      done(r) {
        state.stats.placedBlocks++; if (home) life.event('decor', pm.key);
        if (SPRAYS[id]) showToast(`💦 Watered ${r.n} bed${r.n===1?'':'s'}, and will every morning.`, 'good');
        else if (r.covers) { state.stats.greenhouseCrops++; showToast('Conservatory Glass placed above crop! Winter-proofed.', 'good'); }
        else if (pm.say) showToast(pm.say, 'good');
      }
    });
  }
}
const FURNITURE = new Set([B.CHAIR, B.TABLE, B.BENCH, B.LAMP, B.SHELF, B.POT, B.FENCE, B.CAMPFIRE, B.RUG, B.BED, B.HAY, B.GNOME, B.STOVE, B.FIREPLACE, B.SOFA, B.PICTURE, B.PLANT, B.CLOCK, B.TUB, B.TROPHY, B.SHELLLAMP, B.ANCHOR]);
const SEATS = new Set([B.CHAIR, B.BENCH, B.SOFA]);
const PUT_DOWN = {
  planks: { col: [0.82, 0.62, 0.38] }, dirt: { col: [0.60, 0.43, 0.29] }, sand: { col: [0.88, 0.80, 0.60] }, cobble: { col: [0.76, 0.72, 0.66] }, glass: { col: [0.76, 0.93, 0.98] }, sprinklers: { col: [0.92, 0.64, 0.30] }, sprinklers2: { col: [0.70, 0.74, 0.80] }, sprinklers3: { col: [0.98, 0.80, 0.30] }, traps: { col: [0.7, 0.94, 1.0], say: 'Set! Come back in the morning.' },
  beehives: { col: [1.0, 0.84, 0.32], say: 'The bees are moving in. Honey every morning!' }, scarecrows: { col: [0.92, 0.78, 0.42], say: 'Crops within 3 steps now come in twos!' }, kegs: { col: [0.72, 0.48, 0.24], say: 'Tap the keg to brew something.' },
  coops: { col: [0.92, 0.44, 0.36], say: 'The animals approve. Pat them yourself and each gives two!' }, torches: { col: [1.0, 0.86, 0.36] }, chests: { col: [0.86, 0.62, 0.40], say: 'Tap the chest to put things in.' }
};

const TIRING = new Set([B.STONE, B.DEEPSTONE, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE, B.WOOD]);

// Takes one block out of the world and into your pockets. Returns false if nothing was dug.
const ORE_SAYS = { [B.COPPER_ORE]: ['copper', '🟠 Copper Ore'], [B.IRON_ORE]: ['iron', '⚪ Iron Ore'], [B.GOLD_ORE]: ['gold', '🟡 Gold Ore'] };
function digBlock(x, y, z, block) {
  if (block === B.WATER || block === B.AIR) return false;
  if (FIXTURES.has(block)) { showToast(whyText('fixture'), 'info'); return false; }
  const tree = block === B.WOOD ? world.treeAt(x, y, z) : null;
  return act({ t: 'dig', x, y, z, lv: state.tools.pickLevel }, {
    energy: TIRING.has(block) ? (life.level('mine') >= 6 ? 0.5 : 1) : 0, quiet: true,
    now() { playSfx('mine'); spawnBurst(x + 0.5, y + 0.5, z + 0.5, DUST[block] || [0.78, 0.72, 0.64], 8); if (tree) spawnBurst(x + 0.5, y + 2.6, z + 0.5, SEASONS[viewSeasonIdx()].leafB, 22); },
    done(r) {
      const ore = ORE_SAYS[r.block];
      if (ore) { state.stats.minedOres++; showToast(`+${r.got.pack[ore[0]]} ${ore[1]}`, 'gold'); life.event('ore', ore[0]); life.learn('mine', 9); }
      else if (r.note === 'tree') { showToast('Timber! +4 Cedar Planks', 'good'); life.learn('forage', 5); }
      else if (r.block === B.STONE || r.block === B.DEEPSTONE) { life.learn('mine', 1.5); treasure(x, y, z); }
      else if (r.note === 'sapling') showToast('Dug up the tree. The sapling is in your bag, to plant somewhere else.', 'good');
      else if (r.note === 'honey') showToast('Packed up the Beehive and saved its 🍯 Wildflower Honey!', 'good');
      else if (r.note === 'brew') { state.stats.brewed++; showToast('Packed up the Keg and saved its 🍾 Artisan Reserve!', 'good'); }
      else if (r.note === 'unbrew') { const [k] = Object.keys(r.got.pack); showToast(`Packed up the keg. Your ${item(k).name} is back in your bag.`, 'info'); }
    }
  }).ok;
}
const DUST = { [B.GRASS]: [0.52, 0.66, 0.36], [B.DIRT]: [0.60, 0.43, 0.29], [B.SAND]: [0.88, 0.80, 0.60], [B.SNOW]: [0.95, 0.97, 1.0], [B.PLANKS]: [0.80, 0.61, 0.39], [B.WOOD]: [0.62, 0.43, 0.27], [B.DEEPSTONE]: [0.42, 0.44, 0.50], [B.COPPER_ORE]: [0.95, 0.56, 0.28], [B.GOLD_ORE]: [1.0, 0.84, 0.25] };

// Plain stone sometimes has something in it. A coin always turns up before too long.
function treasure(x, y, z) {
  const L = state.life, lv = life.level('mine'), r = Math.random(), deep = y < -14, mid = y < 0; L.dug++;
  const k = L.dug >= 32 || r < 0.018 ? 'relic' : r < 0.022 + lv * 0.0016 ? 'amethyst' : mid && r < 0.030 + lv * 0.0024 ? 'sunstone' : deep && r < 0.035 + lv * 0.003 ? 'starquartz' : null; if (!k) return;
  if (k === 'relic') L.dug = 0; playSfx('gem'); spawnBurst(x + 0.5, y + 0.5, z + 0.5, k === 'amethyst' ? [0.7, 0.4, 0.9] : [1, 0.86, 0.4], 18); showToast(`Something in the stone! ${life.give(k)}`, 'gold');
  life.event(k === 'relic' ? 'relic' : 'gem', k); life.learn('mine', k === 'relic' ? 14 : 26);
}

// Alone, going to bed brings the morning. With friends it comes when everybody who can build is in bed.
function sleepNextDay() {
  if (link) { link.bed(!link.asleep); return; }
  const report = valley.newDay(); valley.takeDelta(); morning(report);
}
function newDayForMe() {
  state.festivalEnteredToday = false; state.festivalTreatToday = false; state.energy = Math.max(state.energy, life.maxFocus()); state.seenDay = state.day; life.morning(); wildNow = []; wildWait = 0;
}
function morning(report) { const under = state.place === 'burrow'; if (under) toMine(); morningNews(report); if (under) showToast('The Burrow shifts overnight, so you\'re back in the mine.', 'info'); }
function morningNews({ traps, fruit, grown, watered, kegs: brews, honey, frosted, rain, dew }) {
  stopFishing(); newDayForMe();
  rebuildWorldMesh(); playSfx(state.festivalActive ? 'festival' : 'sleep');
  const s = SEASONS[state.seasonIdx];
  let msg = `Morning! ${s.icon} ${s.name} Day ${state.day}.`;
  if (state.festivalActive) msg = `${s.festivalIcon} ${s.festivalName} Today in Turnip Square!`;
  else {
    if (rain) msg += ' 🌧️ It\'s raining, so the garden\'s watered!';
    if (grown > 0) msg += ` ${grown} crop${grown>1?'s':''} grew.`; if (dew) msg += ` 💧 The Old Turnip watered ${dew}.`;
    if (watered > 0) msg += ` 💦 ${watered} auto-watered!`;
    if (fruit) msg += ` 🍎 Fresh fruit on ${fruit} tree${fruit > 1 ? 's' : ''}.`; if (traps) msg += ` 🪤 ${traps} trap${traps > 1 ? 's' : ''} full.`;
    if (bandNight(townBuilt(), state.day)) msg += ' 🎶 Band night at 6:30!';
    if (brews > 0) msg += ` 🍾 Keg ready!`;
    if (honey > 0) msg += ` 🍯 Honey ready!`;
    if (frosted > 0) msg += ` (${frosted} waiting for their season)`;
  }
  showToast(msg, state.festivalActive ? 'gold' : 'good');
  updateHUD(); saveGame();
}

// =========================================================================
// 12. MODALS (Kitchen Cooking, Festival Booth, Pack, Shop/Buildings/Forge, Town)
// =========================================================================
const modalBackdrop = document.getElementById('modal-backdrop'), modalCard = document.getElementById('modal-card');
function openModal(html) {
  state.modalOpen = true;
  if (typeof resetJoystick === 'function') resetJoystick();
  lookPointerId = null; jumpPointerId = null; keys['Space'] = false;
  modalCard.innerHTML = html; modalBackdrop.classList.remove('hidden');
}
function closeModal() { state.modalOpen = false; chestOpen = null; if (life) life.closed(); modalBackdrop.classList.add('hidden'); }
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

// Chests: what's in it on top, what you're carrying below
let chestOpen = null;
const itemLook = (k) => life.look(k);
const carried = (k) => (item(k) ? state.inv.pack[k] : state.inv[k]) || 0;
function openChestModal(x, y, z) {
  const key = `${x},${y},${z}`, chest = valley.chests.get(key); if (!chest) { closeModal(); return; }
  const row = (k, n, act, word) => `<div class="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2"><span>${itemLook(k)[0]} <b>${itemLook(k)[1]}</b> <span class="text-white/60">×${n}</span></span><span class="flex gap-1 shrink-0"><button onclick="window._chest('${act}','${k}',1)" class="bg-white/12 hover:bg-white/22 text-white font-bold px-2.5 py-1.5 rounded-lg cursor-pointer">${word} 1</button>${n > 1 ? `<button onclick="window._chest('${act}','${k}',${n})" class="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg cursor-pointer">All</button>` : ''}</span></div>`;
  const inside = Object.entries(chest.items).filter(([, n]) => n > 0), mine = [...Object.keys(state.inv.pack), ...Object.keys(state.inv).filter(k => k !== 'pack' && k !== 'chests' && k !== 'seeds')].filter(k => carried(k) > 0), at = chestOpen && chestOpen.key === key ? modalCard.scrollTop : 0;
  openModal(`
    <div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">🧰 Wooden Chest</h2><button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer" aria-label="Close">✕</button></div>
    <div class="text-xs font-semibold text-amber-200 mb-1.5">In the chest</div>
    <div class="space-y-1.5 text-xs mb-4">${inside.length ? inside.map(([k, n]) => row(k, n, 'take', 'Take')).join('') : '<div class="text-white/60 py-2">Nothing yet.</div>'}</div>
    <div class="text-xs font-semibold text-emerald-300 mb-1.5">On you</div>
    <div class="space-y-1.5 text-xs">${mine.length ? mine.map(k => row(k, carried(k), 'put', 'Put')).join('') : '<div class="text-white/60 py-2">Your bag is empty.</div>'}</div>`);
  modalCard.scrollTop = at; chestOpen = { x, y, z, key };
}
const redrawChest = () => { if (chestOpen && state.modalOpen) openChestModal(chestOpen.x, chestOpen.y, chestOpen.z); };
window._chest = (t, i, n) => {
  if (!chestOpen) return; const { x, y, z } = chestOpen, bag = item(i) ? state.inv.pack : state.inv;
  if (t === 'put') act({ t, x, y, z, i, n: Math.min(n, bag[i] || 0) }, { pay: (k) => { bag[i] -= k * n; }, now() { playSfx('place'); }, done: redrawChest });
  else act({ t, x, y, z, i, n }, { now() { playSfx('place'); }, done: redrawChest });
  redrawChest();
};

const PRIZE = 300;
function openFestivalModal() {
  const s = SEASONS[state.seasonIdx], won = festivalPrizeTaken(), best = Object.keys(state.inv.pack).filter(k => state.inv.pack[k] > 0 && item(k) && plain(k) !== 'boot').sort((a, b) => item(b).sell - item(a).sell)[0];
  const row = (icon, t, x, btn, on, act) => `<div class="bg-white/6 border border-white/10 rounded-2xl p-3 flex items-center justify-between gap-2 text-xs"><div><b class="text-sm text-white">${icon} ${t}</b><div class="text-white/75">${x}</div></div><button onclick="${act}" ${on ? '' : 'disabled'} class="px-3 py-2 rounded-xl font-bold shrink-0 ${on ? 'bg-amber-400 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/45'}">${btn}</button></div>`;
  const game = GAMES[state.seasonIdx], fairWon = state.life.fair && state.life.fair.day === state.day ? state.life.fair.tier : 0, board = valley.scores.day === state.day ? valley.scores.list : [];
  openModal(`<div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-amber-200">${s.festivalIcon} ${s.festivalName}</h2><button onclick="window._closeModal()" class="text-white/70 text-xl w-10 h-10 cursor-pointer" aria-label="Close">✕</button></div><p class="text-xs text-white/85 leading-relaxed mb-3">${s.festivalDesc}</p><div class="space-y-2">
    ${row(game.icon, game.name, `${game.text}<br><span class="text-amber-200">🥉 ${game.medals[0]} · 🥈 ${game.medals[1]} · 🥇 ${game.medals[2]} ${game.of}</span>${fairWon ? ` · best today ${['', '🥉', '🥈', '🥇'][fairWon]}` : ''}`, 'Play', true, 'window._fairStart()')}
    ${board.length ? `<div class="bg-white/6 rounded-2xl p-3 text-xs"><b class="text-amber-200">Today's best</b>${board.slice(0, 5).map((q, i) => `<div class="flex justify-between pt-1"><span>${i + 1}. ${esc(q.n)}</span><b>${q.s}</b></div>`).join('')}</div>` : ''}
    ${row('🏆', 'The Contest', won ? 'You won this season! Next one is next season.' : best ? `Enter your ${life.look(best).join(' ')} for ${PRIZE + item(best).sell} gold, and everyone will talk about it.` : 'Bring something you grew, caught or cooked.', won ? 'Won ✓' : 'Enter', !won && !!best, 'window._festivalContest()')}
    ${row('🍵', 'Free treat', 'Something warm. Fills your Focus.', state.festivalTreatToday ? 'Yum ✓' : 'Taste', !state.festivalTreatToday, 'window._festivalTreat()')}</div>`);
}
window._festivalContest = () => {
  const best = Object.keys(state.inv.pack).filter(k => state.inv.pack[k] > 0 && item(k) && plain(k) !== 'boot').sort((a, b) => item(b).sell - item(a).sell)[0]; if (festivalPrizeTaken() || !best) return;
  life.spend({ [best]: 1 }); state.festivalEnteredToday = true; state.lastPrizeSeason = seasonNumber(state.day); state.gold += PRIZE + item(best).sell; state.stats.festivalsWon++; for (const f of FOLK) if (state.life.folk[f.id].met) life.friend(f.id, 25);
  playSfx('festival'); spawnBurst(24.5, 10.6, 20.5, [1.0, 0.88, 0.30], 24); banner('🏆', 'You won!', `+${PRIZE + item(best).sell} gold, and everyone's impressed`); updateHUD(); saveGame(); openFestivalModal();
};
window._fairStart = () => { closeModal(); fair.start(); };
window._festivalTreat = () => { if (state.festivalTreatToday) return; state.festivalTreatToday = true; state.energy = life.maxFocus(); playSfx('harvest'); showToast('🍵 Delicious! Focus filled right up.', 'good'); updateHUD(); saveGame(); openFestivalModal(); };

// Big news, shown for a moment in the middle of the screen
let bannerTimer = null;
function banner(icon, title, sub) { const b = document.getElementById('level-banner'); b.innerHTML = `<div class="text-4xl">${icon}</div><div class="text-lg font-bold text-amber-200">${esc(title)}</div><div class="text-xs text-white/85">${esc(sub)}</div>`; b.classList.remove('hidden', 'banner-in'); void b.offsetWidth; b.classList.add('banner-in'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.add('hidden'), 3600); }
let chipTimer = null;
function xpChip(icon, name, lv, part, add, together) { const c = document.getElementById('xp-chip'); c.innerHTML = `<div class="flex justify-between gap-2 text-[11px] font-bold"><span>${icon} ${name} ${lv}${together ? ' 🤝' : ''}</span><span class="text-amber-200">+${add}</span></div><div class="h-1.5 rounded-full bg-white/15 overflow-hidden mt-1"><div class="h-full bg-amber-300" style="width:${Math.min(100, part * 100)}%"></div></div>`; c.classList.remove('hidden'); clearTimeout(chipTimer); chipTimer = setTimeout(() => c.classList.add('hidden'), 2600); }
function drawTracker() { const t = life.tracked(), el = document.getElementById('tracker'); el.classList.toggle('hidden', !t); if (t) el.innerHTML = `<span class="font-bold ${t.ready ? 'text-amber-200' : ''}">${t.icon} ${t.name}</span><br><span class="text-white/85">${t.text}</span>`; const n = life.unread() + life.readyCount(), b = document.getElementById('quest-badge'); b.textContent = n; b.classList.toggle('hidden', !n); }

const life = createLife({
  get state() { return state; }, valley, world, act, card: modalCard, toast: showToast, sfx: playSfx, banner, xpChip, tracker: () => drawTracker(), modal: openModal, close: closeModal, hud: updateHUD, save: saveGame,
  scroll(v) { if (v != null) modalCard.scrollTop = v; return modalCard.scrollTop; }, link: () => link, raining: () => valley.rainy(), season: () => SEASONS[state.seasonIdx], wardrobe: () => wardrobe(), canDoor: () => online.server, door: () => window._toDoor(), reset: () => window._resetSave(), festival: () => startFestivalNow(),
  friendsNear: () => !!link && [...link.people.values()].some(q => q.at && Math.hypot(q.at[0] - player.x, q.at[2] - player.z) < 22),
  band: () => bandOn(), placeShed: (k) => startPlacing(k), me: () => link ? link.my : 'You', badge(n) { const b = document.getElementById('town-badge'); b.textContent = n; b.classList.toggle('hidden', !n); },
  person: (uid) => link && link.people.get(uid), emote: doEmote, walkTo: (q) => walkFar({ x: q.at[0], z: q.at[2], label: q.name, who: { find: () => q.at ? { x: q.at[0], z: q.at[2] } : null } }),
  floor: goFloor, ate() { if (hearts < MAX_HP && state.place === 'burrow') { hearts = Math.min(MAX_HP, hearts + 2); drawHearts(); } },
  blessing(id) { playSfx('festival'); banner(BUNDLES[id].icon, BUNDLES[id].gift, BUNDLES[id].text); terrain.decorChanged(10, 7); }
});
const fair = createFair({ get state() { return state; }, world, player, act, toast: showToast, sfx: playSfx, banner, burst: spawnBurst, hud: updateHUD, save: saveGame, footing: footingAt, ground: (x, y, z) => groundAt(world, x, y, z), get life() { return life; } });
window._resetSave = () => {
  if (link) return; stopFishing(); try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  valley.fresh(newSeed()); freshPlayer(); life.start(); landChanged(); closeModal(); showToast('Started a fresh valley!', 'info');
};
window._toDoor = () => { closeModal(); saveNow(); online.start(); };
window._closeModal = closeModal;
window._hostFestival = () => { closeModal(); startFestivalNow(); };

// =========================================================================
// 13. HUD & MULTI-TOUCH INPUTS
// =========================================================================
function formatClock(mins) {
  const m = Math.floor(mins) % (24 * 60); let h = Math.floor(m / 60);
  return `${String(h % 12 || 12).padStart(2, '0')}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

let touchMineMode = false;
let bannerFor = '', bannerLeft = 4;
function updateHUD() {
  const s = SEASONS[state.seasonIdx];
  document.getElementById('season-icon').textContent = valley.rainy() ? '🌧️' : s.icon;
  document.getElementById('season-label').textContent = s.name;
  document.getElementById('day-label').textContent = `Day ${state.day}`;
  document.getElementById('clock-label').textContent = formatClock(state.timeMinutes);
  document.getElementById('gold-label').textContent = `${state.gold}g`;
  document.getElementById('energy-bar').style.width = `${Math.min(100, state.energy / life.maxFocus() * 100)}%`;
  document.getElementById('energy-text').textContent = String(Math.round(state.energy));
  document.getElementById('pack-badge').textContent = String(getPackCount());
  drawTracker(); const pk = state.life.perk, pe = document.getElementById('perk'); pe.classList.toggle('hidden', !pk); if (pk) pe.textContent = `${PERKS[pk.id].icon} ${PERKS[pk.id].name}`;

  const festBtn = document.getElementById('festival-banner');
  if (state.festivalActive && !state.indoor) {
    festBtn.textContent = `${s.festivalIcon} ${s.festivalName} in Turnip Square!`;
    festBtn.classList.remove('hidden');
  } else festBtn.classList.add('hidden');

  document.getElementById('indoor-exit-btn').classList.toggle('hidden', !state.indoor);
  drawHearts();
  document.getElementById('decorate-btn').classList.toggle('hidden', !state.indoor || !!(link && !link.role));

  const cur = currentSlot(), slots = getHotbarSlots();
  const hb = document.getElementById('hotbar');
  hb.innerHTML = slots.map((sl, i) => `
    <button data-slot="${i}" class="hotbar-slot ${i === state.selectedSlot ? 'active' : ''} relative w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-white/10 border border-white/15 flex flex-col items-center justify-center shrink-0 cursor-pointer">
      <span class="hidden sm:inline absolute top-0.5 left-1 text-[9px] font-mono text-white/50">${i < 9 ? i + 1 : (i === 9 ? 0 : '')}</span>
      <span class="text-xl sm:text-2xl leading-none">${sl.icon}</span>
      ${sl.badge ? `<span class="absolute bottom-0.5 right-0.5 text-[9px] font-bold bg-black/70 px-1 rounded text-amber-200">${sl.badge}</span>` : ''}
    </button>
  `).join('');
  hb.querySelectorAll('button').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); const n = Number(btn.dataset.slot); if (slots[n].id === 'seeds' && state.selectedId === 'seeds') life.screens.seeds(); else selectSlot(n); }));
  document.getElementById('selected-item-banner').textContent = touchMineMode ? '⛏️ Digging is on: tap any block to break it' : `${cur.name}: ${cur.hint}`; if (cur.id !== bannerFor || touchMineMode) { bannerFor = cur.id; bannerLeft = 4; } btnTouchMine.classList.toggle('hidden', cur.id !== 'pick' && !touchMineMode);
}

const btnTouchMine = document.getElementById('btn-touch-mine');
const keys = {}, joyVec = { x: 0, y: 0 };

// Holding down (or holding the right mouse button) keeps digging whatever is under your finger
const dig = { on: false, right: false, held: 0, wait: 0 };
const digPace = () => [0, 0.30, 0.22, 0.15][state.tools.pickLevel];
function updateDigging(dt) {
  if (state.modalOpen || fishing.active) { dig.on = dig.right = false; return; }
  if (lookPointerId !== null && !dig.on) {
    dig.held += dt;
    if (dig.held > 0.26 && lookDragDist < 12 && (touchMineMode || currentSlot().id === 'pick')) { dig.on = true; dig.wait = 0; }
  }
  if (!dig.on && !dig.right) return;
  dig.wait -= dt; if (dig.wait > 0) return;
  dig.wait = digPace();
  const hit = pickTarget(mouseX, mouseY); if (!hit) return;
  if (hit.type === 'slime') { player.swingTimer = 0.25; interactSlime(hit.entity); return; }
  if (hit.type === 'foe') { player.swingTimer = 0.25; bonkFoe(hit.entity); return; }
  if (hit.type === 'forage') { pickForage(hit.entity); return; }
  if (hit.type !== 'block') return;
  player.swingTimer = 0.25;
  if (!digBlock(hit.x, hit.y, hit.z, hit.block)) dig.on = dig.right = false;
}
let joyPointerId = null, jumpPointerId = null, lookPointerId = null, lookDragDist = 0, lastPtrX = 0, lastPtrY = 0, touchOverride = null;

const typing = (e) => /^(INPUT|TEXTAREA)$/.test(e.target && e.target.tagName);
window.addEventListener('blur', () => { fingers.clear(); pinch = null; for (const k in keys) keys[k] = false; });
window.addEventListener('focusin', (e) => { if (typing(e)) for (const k in keys) keys[k] = false; });
window.addEventListener('keydown', (e) => {
  if (paused || creator.on || typing(e)) return;
  if (map.on) { if (e.code === 'Escape' || e.code === 'KeyM') map.close(); return; }
  if (state.modalOpen) { if (e.code === 'Escape') closeModal(); return; }
  keys[e.code] = true;
  if (e.code >= 'Digit1' && e.code <= 'Digit9') selectSlot(Number(e.code.replace('Digit', '')) - 1);
  else if (e.code === 'Digit0') selectSlot(9);
  else if (e.code === 'KeyN') sleepNextDay();
  else if (e.code === 'Enter' && link) { e.preventDefault(); online.openChat(); }
  else if (e.code === 'KeyV') toggleCamera();
  else if (e.code === 'KeyM') map.open();
  else if (e.code === 'KeyG') document.getElementById('btn-emote').click();
  else if (e.code === 'KeyJ') life.screens.journal();
  else if (e.code === 'KeyB') life.screens.pack();
  else if (e.code === 'Space' && fishing.active && !fishing.reeling) hook();
  else if (e.code === 'KeyH' && !state.indoor) goHome();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

// ---- tap to move
// Would a tap here do something with what you're holding? If not, it means "walk there"
const OPENS = new Set([B.SHIPPING_BIN, B.SHRINE, B.BOARD, B.MAILBOX, B.CAMPFIRE, B.BED, B.DOOR, B.FURNACE, B.KEG, B.BEEHIVE, B.FESTIVAL_BOOTH, B.CHEST, B.STOVE, B.HATCH, B.LADDER, B.TROVE, B.FERRY, B.RADISH, B.PLANS, B.GUESTBOOK, B.TRAP, B.NESTBOX, B.CHAIR, B.BENCH, B.SOFA]);
function useful(hit) {
  if (hit.type !== 'block' && hit.type !== 'crop') return true;
  const { x, y, z, block } = hit, id = currentSlot().id, c = crops.get(`${x},${y},${z}`) || crops.get(`${x},${y + 1},${z}`), bed = block === B.TILLED || block === B.WET_TILLED;
  if (OPENS.has(block) || (c && c.stage >= CROPS[c.id].days)) return true; if (touchMineMode || id === 'pick') return true;
  if (id === 'hoe') return (block === B.GRASS || block === B.DIRT) && getBlock(x, y + 1, z) === B.AIR; if (id === 'water') return bed || hit.type === 'crop' || block === B.WATER;
  if (id === 'traps') return block === B.WATER; if (id === 'seeds') return isTree(state.life.seed) ? (block === B.GRASS || block === B.DIRT) && getBlock(x, y + 1, z) === B.AIR : bed; if (id === 'rod') return block === B.WATER; return id !== 'walk' && id !== 'net';
}
// Choosing where a coop or barn goes: its outline walks ahead of you, green where it fits
let placing = null; const placeBox = document.getElementById('placing');
function startPlacing(k) { closeModal(); stopFishing(); placing = { k, ok: false }; placeBox.classList.remove('hidden'); document.getElementById('placing-text').textContent = `Walk to where you want the ${SHEDS[k].name.toLowerCase()}. The door faces you.`; }
function stopPlacing() { placing = null; placeBox.classList.add('hidden'); }
document.getElementById('placing-no').addEventListener('click', stopPlacing);
document.getElementById('placing-yes').addEventListener('click', () => {
  if (!placing) return; const { k, at, why } = placing; if (why) { showToast(whyText(why), 'warn'); return; } const use = life.plan(Object.fromEntries(Object.entries(SHEDS[k].needs).filter(([q]) => q !== '$'))), gold = SHEDS[k].needs.$; if (!use || state.gold < gold) { showToast('You need a few more things for that.', 'warn'); stopPlacing(); return; }
  act({ t: 'shed', k, x: at.x, y: at.y, z: at.z, r: at.r }, { pay: (s) => { state.gold -= s * gold; if (s > 0) life.spend(use); else for (const [q, n] of Object.entries(use)) life.supply(q, n); }, now() { playSfx('festival'); spawnBurst(at.x + 2.5, at.y + 1.5, at.z + 2.5, [0.9, 0.8, 0.6], 40); }, done() { banner(SHEDS[k].icon, `A new ${SHEDS[k].name.toLowerCase()}!`, 'Eight animals can live here. Tap the basket by the door each morning.'); life.event('shed', k, 1); life.learn('craft', 60); } }); stopPlacing();
});
function drawPlacing(dyn) {
  if (state.place !== 'valley') { stopPlacing(); return; } const at = shedAhead(placing.k, player.x, player.z, player.faceTo ?? player.yaw), fit = valley.shedFits(placing.k, at.x, at.z, at.r), [w, d] = shedSize(placing.k, at.r), c = fit.ok ? [0.36, 0.95, 0.46] : [1, 0.36, 0.30];
  const y = fit.y || Math.floor(player.y + 0.05); placing.at = { ...at, y }; placing.why = fit.ok ? null : fit.why; const said = fit.ok ? `The door of your ${SHEDS[placing.k].name.toLowerCase()} faces you. Happy with it here?` : `${whyText(fit.why)}`; if (said !== placing.said) document.getElementById('placing-text').textContent = placing.said = said; const b = document.getElementById('placing-yes'); b.style.opacity = fit.ok ? 1 : 0.5; for (const h of [0.04, 1.4]) for (const [x0, z0, x1, z1] of [[0, 0, w, 0.12], [0, d - 0.12, w, d], [0, 0, 0.12, d], [w - 0.12, 0, w, d]]) pushBox(dyn, at.x + x0, y + h, at.z + z0, at.x + x1, y + h + 0.08, at.z + z1, T.WHITE, ...c, 0.7); for (const [a, e] of [[0, 0], [w - 0.12, 0], [0, d - 0.12], [w - 0.12, d - 0.12]]) pushBox(dyn, at.x + a, y, at.z + e, at.x + a + 0.12, y + 1.45, at.z + e + 0.12, T.WHITE, ...c, 0.7);
  const [hx, hz] = yardOf({ k: placing.k, x: at.x, z: at.z, r: at.r }); pushSphere(dyn, hx, y + 0.2, hz, 0.16, 0.16, 0.16, ...c, 6, 9, 0.7);
}
let trip = null;                         // where you're walking to: way (steps), goal, then (what to do on arrival)
const feet = () => { let y = Math.floor(player.y + 0.05); const x = Math.floor(player.x), z = Math.floor(player.z); for (let n = 0; n < 12 && !solidBlock(x, y - 1, z); n++) y--; return [x, y, z]; };
const solidBlock = (x, y, z) => !NON_SOLID_BLOCKS.has(getBlock(x, y, z)), wetBlock = (x, y, z) => getBlock(x, y, z) === B.WATER;
function tapAt(sx, sy) {
  if (fishing.active) return; journey = null;
  const hit = pickTarget(sx, sy, true); if (!hit) { trip = null; return; } const use = useful(hit), id = currentSlot().id;
  if (use && !hit.tooFar) return interactTarget(hit, touchMineMode);
  // Too far to reach: walk up to it. People, animals, finds, chests, crops and beds get used on arrival; digging, building and new beds wait for another tap
  const thing = hit.type !== 'block' && hit.type !== 'crop', then = use && (thing || OPENS.has(hit.block) || (!touchMineMode && ['water', 'seeds', 'rod'].includes(id)) || (id !== 'pick' && !touchMineMode && hit.type === 'crop')) ? hit : null;
  startTrip(hit, then);
}
function startTrip(hit, then) {
  const thing = hit.entity; let goal, near = 0;
  if (thing) { goal = [Math.floor(thing.x), Math.floor(thing.y + 0.2), Math.floor(thing.z)]; near = hit.type === 'forage' ? 1.5 : 2.2; }
  else { goal = [hit.x + hit.nx, hit.y + hit.ny, hit.z + hit.nz]; if (!hit.nx && !hit.ny && !hit.nz) goal = [hit.x, hit.y, hit.z]; if (then) near = hit.block === B.WATER ? 3.5 : 2.3; else for (let n = 0; n < 24 && !solidBlock(goal[0], goal[1] - 1, goal[2]) && !(wetBlock(...goal) && !wetBlock(goal[0], goal[1] + 1, goal[2])); n++) goal[1]--; }
  const from = feet(), way = findWay(solidBlock, wetBlock, from, goal, near); if (!way.length && !then) { trip = null; if (Math.hypot(goal[0] - from[0], goal[2] - from[2]) > 1.5) showToast('There\'s no way to walk there.', 'info'); return; }
  const end = way.length ? way[way.length - 1] : from; trip = { way, then, at: thing ? [thing.x, thing.z] : null, slot: currentSlot().id, end: [end[0] + 0.5, end[1], end[2] + 0.5], age: 0, stuck: 0, was: [player.x, player.z] };
}

// ---- longer walks, from the map: one stretch after another until you're there
let journey = null, lookAround = 0;
function walkFar(to) {
  if (placeOf(to.x, to.z) !== state.place) { if (state.indoor && placeOf(to.x, to.z) === 'valley') exitFarmhouse(); else { showToast('That\'s somewhere else. Head back home first.', 'info'); return; } }
  trip = null; journey = { ...to, best: 1e9, tries: 0 }; showToast(`👣 Walking to ${to.label || 'your spot'}. Move or tap to stop.`, 'info');
}
const journeyEnd = () => { const w = journey.who && journey.who.find && journey.who.find(); return w ? [w.x, w.z] : [journey.x, journey.z]; };
function nextLeg() {
  if (!player.onGround && !wetBlock(Math.floor(player.x), Math.floor(player.y + 0.45), Math.floor(player.z))) return;
  const [x, z] = journeyEnd(), gap = Math.hypot(x - player.x, z - player.z), label = journey.label || 'your spot'; if (gap < (journey.who ? 2.4 : 1.6) && !(journey.y && Math.abs(player.y - journey.y) > 2)) { journey = null; showToast(`Here we are: ${label}.`, 'good'); return; }
  if (gap > journey.best - 2) journey.tries++; else journey.tries = 0; journey.best = Math.min(journey.best, gap); if (journey.tries > 4) { journey = null; showToast('That\'s as close as I can get.', 'info'); return; }
  // Aim part of the way when it's far, a little to one side if the straight line got stuck
  const step = Math.min(1, 34 / gap), side = journey.tries ? (journey.tries % 2 ? 1 : -1) * journey.tries * 9 : 0, gx = Math.floor(player.x + (x - player.x) * step - (z - player.z) / gap * side), gz = Math.floor(player.z + (z - player.z) * step + (x - player.x) / gap * side); let gy = world.topAt(gx, gz) + 1; if (wetBlock(gx, 8, gz)) gy = 8; if (journey.y && step === 1 && !side) gy = journey.y;
  const from = feet(), way = findWay(solidBlock, wetBlock, from, [gx, gy, gz], step < 1 ? 5 : 1.4, 2600); if (!way.length) { journey.tries++; if (journey.tries > 4) { journey = null; showToast('That\'s as close as I can get.', 'info'); } return; }
  const end = way[way.length - 1]; trip = { way, then: null, at: null, slot: currentSlot().id, end: [end[0] + 0.5, end[1], end[2] + 0.5], age: 0, stuck: 0, was: [player.x, player.z] };
}
// Is this tree between the camera and you? (Then it goes see-through, and taps pass it by)
function inTheWay(t, eye) {
  const x = t.x + 0.5, z = t.z + 0.5, dx = player.x - eye[0], dz = player.z - eye[2], l = dx * dx + dz * dz; if (Math.hypot(x - player.x, z - player.z) > eyeGap + 3) return false;
  const k = l < 0.01 ? 1 : Math.max(0, Math.min(0.96, ((x - eye[0]) * dx + (z - eye[2]) * dz) / l)), y = eye[1] + (player.y + 1 - eye[1]) * k, off = Math.hypot(eye[0] + dx * k - x, eye[2] + dz * k - z); if (l > 0.01 && ((x - eye[0]) * dx + (z - eye[2]) * dz) / l > 1) return false;
  return y > t.y - 0.5 && y < t.y + 5.5 * t.size && off < (y > t.y + 1.6 ? 2.1 : 0.7) * t.size;
}
// Which way to go this moment, cutting straight across wherever the ground is flat and clear
function followTrip(dt) {
  const w = trip.way; trip.age += dt; if (trip.slot !== currentSlot().id && !journey) { trip = null; return null; }
  while (w.length > 1 && Math.hypot(w[0][0] + 0.5 - player.x, w[0][2] + 0.5 - player.z) < 0.3 && player.y >= w[0][1] - 0.6) w.shift();
  for (let i = Math.min(w.length - 1, 7); i > 0; i--) if (clearRun(w[i])) { w.splice(0, i); break; }
  const to = w.length ? [w[0][0] + 0.5, w[0][2] + 0.5] : [trip.end[0], trip.end[2]], x = to[0] - player.x, z = to[1] - player.z, left = Math.hypot(x, z);
  trip.stuck += dt; if (trip.stuck > 0.8) { const moved = Math.hypot(player.x - trip.was[0], player.z - trip.was[1]); trip.was = [player.x, player.z]; trip.stuck = 0; if (moved < 0.25) { if (trip.tried || !trip.then) { trip = null; return null; } const t = trip.then; startTrip(t, t); if (trip) trip.tried = true; return null; } }
  if (left < 0.06) { if (w.length) w.shift(); if (!w.length) trip.there = true; return null; } return { x: x / left, z: z / left, left };
}
function clearRun([a, h, b]) {
  if (Math.abs(player.y - h) > 0.2) return false; const dx = a + 0.5 - player.x, dz = b + 0.5 - player.z, n = Math.ceil(Math.hypot(dx, dz) / 0.25);
  for (let i = 1; i <= n; i++) { const x = player.x + dx * i / n, z = player.z + dz * i / n; if (collidesPlayer(x, h + 0.001, z) || !solidBlock(Math.floor(x), h - 1, Math.floor(z)) || wetBlock(Math.floor(x), h, Math.floor(z))) return false; } return true;
}
// Arrived? Then do what you came for. People and animals wander, so keep after them
function tripDone() {
  const t = trip.then; if (!t) { if (trip.there) trip = null; return; }
  const e = t.entity; if (e && (e.alive === false || (t.type === 'forage' && !wildNow.includes(e)))) { trip = null; return; }
  const gap = e ? Math.hypot(e.x - player.x, e.z - player.z) : Math.hypot(t.x + 0.5 - player.x, t.y + 0.5 - player.y - 0.9, t.z + 0.5 - player.z);
  if (gap < (e ? 2.6 : t.block === B.WATER ? 4.6 : 3.2) || (trip.there && gap < REACH)) { trip = null; if (e || getBlock(t.x, t.y, t.z) === t.block || t.type === 'crop') interactTarget({ ...t, tooFar: false, block: e ? 0 : getBlock(t.x, t.y, t.z) }); return; }
  if (e && trip.age > 0.6 && Math.hypot(e.x - trip.at[0], e.z - trip.at[1]) > 1) { const tries = (trip.tries || 0) + 1; if (tries > 25) { trip = null; return; } startTrip(t, t); if (trip) trip.tries = tries; } else if (trip.there) { trip = null; }
}
// Your body turns the way you walk, or toward what you tapped; the camera stays where you left it
function turnBody(dt) { if (player.face == null) player.face = player.yaw; if (fishing.active || !state.thirdPerson) player.faceTo = player.yaw; if (player.faceTo == null) return; let d = (player.faceTo - player.face) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; player.face += d * (1 - Math.exp(-dt * 13)); }
function faceAt(hit) { const x = (hit.entity ? hit.entity.x : hit.x + 0.5) - player.x, z = (hit.entity ? hit.entity.z : hit.z + 0.5) - player.z; if (Math.hypot(x, z) > 0.3) player.faceTo = Math.atan2(-x, -z); }
// A little ring where you're headed
function drawTrip(arr, tSec) {
  if (!trip || trip.way.length < 1) return; const [x, , z] = trip.end, r = 0.30 + Math.sin(tSec * 6) * 0.035, n = 20, c = trip.then ? [1, 0.80, 0.34] : [1, 0.97, 0.84], y = (px, pz) => groundAt(world, px, trip.end[1] + 0.001, pz) + (state.indoor ? 0.055 : 0.05);
  const p = (a, q) => { const px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q; return [px, y(px, pz), pz]; };
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; pushQuad(arr, p(b, r), p(a, r), p(a, r + 0.075), p(b, r + 0.075), T.WHITE, ...c, 0.55, 0, [0, 1, 0]); }
}

// The view is a choice for this device, so it stays the same from valley to valley. The button names the view you'd switch to.
let zoom = 5.4; try { const z = +localStorage.getItem('tb_zoom'); if (z >= 3 && z <= 14) zoom = z; } catch (_) {}
let thirdView = true; try { thirdView = localStorage.getItem('tb_view') !== '1'; } catch (_) {}
function toggleCamera() { thirdView = !thirdView; try { localStorage.setItem('tb_view', thirdView ? '3' : '1'); } catch (_) {} cameraLabels(); }
function cameraLabels() { const to = thirdView ? '1st person' : '3rd person'; document.getElementById('cam-label').textContent = `To ${to}`; document.getElementById('m-cam-label').textContent = `Switch to ${to}`; }
cameraLabels();
// How far back the camera sits. Zooming right in goes to 1st person, and zooming out of that comes back
const ZOOM_IN = 2.6, ZOOM_OUT = 14, fingers = new Map(); let pinch = null, eyeGap = 5.4;
function zoomTo(z) {
  const near = z < ZOOM_IN; if (near === thirdView) toggleCamera(); if (near) return;
  zoom = Math.max(3, Math.min(ZOOM_OUT, z)); try { localStorage.setItem('tb_zoom', zoom.toFixed(2)); } catch (_) {}
}
const zoomBy = (k) => zoomTo(thirdView ? (k < 1 && zoom <= 3.05 ? 0 : Math.max(3, zoom * k)) : k > 1 ? 3.4 : 0);
const fingerGap = () => { const [a, b] = [...fingers.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); };
const endPinch = (e) => { if (fingers.delete(e.pointerId) && !fingers.size) pinch = null; };
canvas.addEventListener('wheel', (e) => { if (state.modalOpen || paused) return; e.preventDefault(); zoomTo(e.deltaY < 0 && zoom <= 3.05 && thirdView ? 0 : !thirdView ? (e.deltaY > 0 ? 3.4 : 0) : Math.max(3, zoom * Math.exp(Math.max(-90, Math.min(90, e.deltaY)) * 0.0024))); }, { passive: false });
document.getElementById('btn-zoom-out').addEventListener('click', () => zoomBy(1.35)); document.getElementById('btn-zoom-in').addEventListener('click', () => zoomBy(1 / 1.35));
// Phones can also zoom the whole page (two fingers on a button, or a double tap), which is hard to get out of. Stop that, and undo it if it still happens
for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
if (window.visualViewport) { const tag = document.querySelector('meta[name=viewport]'), usual = tag.content; let again = 0; visualViewport.addEventListener('resize', () => { if (visualViewport.scale < 1.03 || Date.now() < again) return; again = Date.now() + 700; tag.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1'; setTimeout(() => { tag.content = usual; }, 300); }); }
function toggleMute() { muted = !muted; document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊'; }
function syncTouchVisibility() {
  const autoTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth < 768;
  const show = touchOverride !== null ? touchOverride : autoTouch;
  document.getElementById('touch-controls').classList.toggle('hidden', !show);
  document.getElementById('touch-actions').classList.toggle('hidden', !show);
}

canvas.addEventListener('pointerdown', (e) => {
  closeMobileMenu(); if (typing({ target: document.activeElement })) document.activeElement.blur(); if (state.modalOpen) return;
  if (e.button === 2) { mouseX = e.clientX; mouseY = e.clientY; dig.right = true; dig.wait = digPace(); interactTarget(pickTarget(e.clientX, e.clientY), true); return; }
  if (e.pointerType === 'touch') { if (e.isPrimary) { fingers.clear(); pinch = null; } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { pinch = { gap: fingerGap(), zoom: thirdView ? zoom : ZOOM_IN }; lookPointerId = null; dig.on = false; } if (fingers.size > 1) return; }
  if (lookPointerId !== null || e.pointerId === joyPointerId || e.pointerId === jumpPointerId) return;
  lookPointerId = e.pointerId; lookDragDist = 0; dig.held = 0; dig.on = false; lastPtrX = e.clientX; lastPtrY = e.clientY; mouseX = e.clientX; mouseY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mouseX = e.clientX; mouseY = e.clientY; }
  if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, [e.clientX, e.clientY]); if (pinch) { if (fingers.size > 1 && !state.modalOpen) zoomTo(pinch.zoom * pinch.gap / fingerGap()); return; } }
  if (e.pointerId === lookPointerId && !state.modalOpen) {
    const dx = e.clientX - lastPtrX, dy = e.clientY - lastPtrY; lookDragDist += Math.hypot(dx, dy);
    const sens = (e.pointerType === 'touch' ? 0.0068 : 0.0055) * settings.lookSpeed;
    player.yaw -= dx * sens; player.pitch = Math.max(-1.25, Math.min(0.85, player.pitch - dy*(sens*0.86)));
    lastPtrX = e.clientX; lastPtrY = e.clientY; mouseX = e.clientX; mouseY = e.clientY;
  }
});
function finishLookPointer(e, cancelled) {
  if (e.pointerId !== lookPointerId) return; lookPointerId = null; const wasDigging = dig.on; dig.on = false; if (cancelled || state.modalOpen || wasDigging) return;
  if (lookDragDist < (e.pointerType === 'touch' ? 14 : 7) && (e.button === 0 || e.pointerType === 'touch')) tapAt(e.clientX, e.clientY);
}
window.addEventListener('pointerup', (e) => { if (e.button === 2) dig.right = false; endPinch(e); finishLookPointer(e, false); });
window.addEventListener('pointercancel', (e) => { endPinch(e); finishLookPointer(e, true); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// After a tap, phones also send a pretend mouse click to whatever is there by then: it used to shut a villager's window the moment it opened
canvas.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });

const joyZone = document.getElementById('joy-zone'), joyKnob = document.getElementById('joy-knob'), JOY_MAX_R = 36;
function updateJoystick(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect(); let dx = clientX - (rect.left + rect.width/2), dy = clientY - (rect.top + rect.height/2);
  const dist = Math.hypot(dx, dy); if (dist > JOY_MAX_R) { dx = (dx/dist)*JOY_MAX_R; dy = (dy/dist)*JOY_MAX_R; }
  joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  const nx = dx/JOY_MAX_R, ny = -dy/JOY_MAX_R;
  if (Math.hypot(nx, ny) < 0.12) { joyVec.x = 0; joyVec.y = 0; } else { joyVec.x = nx; joyVec.y = ny; }
}
function resetJoystick() { joyPointerId = null; joyVec.x = 0; joyVec.y = 0; joyKnob.style.transform = 'translate(0px, 0px)'; }
joyZone.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (joyPointerId !== null) return; joyPointerId = e.pointerId; try { joyZone.setPointerCapture(e.pointerId); } catch (_) {} updateJoystick(e.clientX, e.clientY); });
joyZone.addEventListener('pointermove', (e) => { if (e.pointerId === joyPointerId) { e.preventDefault(); updateJoystick(e.clientX, e.clientY); } });
joyZone.addEventListener('pointerup', (e) => { if (e.pointerId === joyPointerId) resetJoystick(); });
joyZone.addEventListener('pointercancel', (e) => { if (e.pointerId === joyPointerId) resetJoystick(); });

const btnTouchJump = document.getElementById('btn-touch-jump');
btnTouchJump.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); jumpPointerId = e.pointerId; keys['Space'] = true; try { btnTouchJump.setPointerCapture(e.pointerId); } catch (_) {} });
const endJump = (e) => { if (e.pointerId === jumpPointerId) { jumpPointerId = null; keys['Space'] = false; } };
btnTouchJump.addEventListener('pointerup', endJump); btnTouchJump.addEventListener('pointercancel', endJump);

btnTouchMine.addEventListener('pointerdown', (e) => e.stopPropagation());
btnTouchMine.addEventListener('click', (e) => { e.stopPropagation(); touchMineMode = !touchMineMode; btnTouchMine.classList.toggle('mine-active', touchMineMode); document.getElementById('touch-mine-label').textContent = touchMineMode ? 'Dig: ON' : 'Dig: OFF'; updateHUD(); });

const mobileMenu = document.getElementById('mobile-menu');
function closeMobileMenu() { mobileMenu.classList.add('hidden'); }
document.getElementById('btn-more').addEventListener('click', (e) => { e.stopPropagation(); online.menu(); mobileMenu.classList.toggle('hidden'); });
document.getElementById('m-btn-cam').addEventListener('click', () => { toggleCamera(); closeMobileMenu(); });
for (const [id, go] of [['m-btn-shop', () => life.screens.shop('seeds')], ['m-btn-sleep', () => sleepNextDay()], ['m-btn-town', () => life.screens.town()], ['m-btn-set', () => settings.open()], ['m-btn-news', () => news.open()], ['m-btn-emote', () => emoteRow.classList.toggle('hidden')]]) document.getElementById(id).addEventListener('click', () => { closeMobileMenu(); go(); });
document.getElementById('m-btn-help').addEventListener('click', () => { closeMobileMenu(); life.screens.help(); });
syncTouchVisibility(); window.addEventListener('resize', syncTouchVisibility);

document.getElementById('btn-sleep').addEventListener('click', sleepNextDay);
document.getElementById('tracker').addEventListener('click', () => life.screens.journal('story'));
document.getElementById('m-btn-look').addEventListener('click', () => { closeMobileMenu(); wardrobe(); });
document.getElementById('festival-banner').addEventListener('click', openFestivalModal);
document.getElementById('indoor-exit-btn').addEventListener('click', exitFarmhouse);
document.getElementById('decorate-btn').addEventListener('click', () => life.screens.house());
for (const id of ['btn-map']) document.getElementById(id).addEventListener('click', () => { closeMobileMenu(); map.open(); });
const emoteRow = document.getElementById('emote-row'); emoteRow.innerHTML = EMOTES.map(([n, ic, nm]) => `<button data-e="${n}" class="w-12 h-12 rounded-xl active:bg-white/30 text-xl cursor-pointer" aria-label="${nm}">${ic}</button>`).join('');
emoteRow.addEventListener('click', (e) => { const b = e.target.closest('[data-e]'); if (b) doEmote(+b.dataset.e); }); document.getElementById('btn-emote').addEventListener('click', () => emoteRow.classList.toggle('hidden'));
document.getElementById('home-pill').addEventListener('click', goHome);
document.getElementById('btn-pack').addEventListener('click', () => { closeMobileMenu(); life.screens.pack(); });
document.getElementById('btn-shop').addEventListener('click', () => { closeMobileMenu(); life.screens.shop('seeds'); });
document.getElementById('btn-town').addEventListener('click', () => { closeMobileMenu(); life.screens.journal(); });
document.getElementById('btn-cam').addEventListener('click', toggleCamera);
document.getElementById('btn-mute').addEventListener('click', toggleMute);
document.getElementById('btn-help').addEventListener('click', () => life.screens.help());

// =========================================================================
// 14. PHYSICS & SIMULATION (Outdoor + Cozy Farmhouse Interior Bounds!)
// =========================================================================
function isSolidAt(x, y, z) { return !NON_SOLID_BLOCKS.has(getBlock(Math.floor(x), Math.floor(y), Math.floor(z))); }
const BODY = 0.28, TALL = 1.7;
function collidesPlayer(x, y, z) {
  for (let by = Math.floor(y + 0.01); by <= Math.floor(y + TALL); by++)
    for (let bx = Math.floor(x - BODY); bx <= Math.floor(x + BODY); bx++) for (let bz = Math.floor(z - BODY); bz <= Math.floor(z + BODY); bz++)
      if (!NON_SOLID_BLOCKS.has(getBlock(bx, by, bz))) return true;
  return false;
}
// If something was built where you stand, or a save put you inside a wall, pop up to the nearest space
function freePlayer() { for (let n = 0; n < 60 && collidesPlayer(player.x, player.y, player.z); n++) player.y = Math.floor(player.y) + 1.001; }

// Height a villager would stand at, near where they already are. Null means no safe footing.
function footingAt(x, z, y) {
  const bx = Math.floor(x), bz = Math.floor(z);
  for (let by = Math.floor(y + 1.2); by > y - 4; by--) {
    if (NON_SOLID_BLOCKS.has(getBlock(bx, by - 1, bz))) continue;
    if (!NON_SOLID_BLOCKS.has(getBlock(bx, by, bz)) || getBlock(bx, by, bz) === B.WATER || !NON_SOLID_BLOCKS.has(getBlock(bx, by + 1, bz))) return null;
    return by;
  }
  return null;
}
function walkTo(who, dt, allowed) {
  const nx = who.x + who.vx * dt, nz = who.z + who.vz * dt, g = allowed(nx, nz) ? footingAt(nx, nz, who.y) : null;
  if (g !== null && Math.abs(g - who.y) < 1.1) { who.x = nx; who.z = nz; } else { who.vx = 0; who.vz = 0; }
  const here = footingAt(who.x, who.z, who.y); if (here !== null) who.y += (here + 0.01 - who.y) * Math.min(1, dt * 12);
}

// Where creature `who` heads during turn `n`: chosen by the numbers, so every phone picks the same place
const SLIMES = [{ x: 26.5, z: 4.2, color: [0.36, 0.92, 0.56] }, { x: 30.2, z: 3.8, color: [0.42, 0.78, 1.00] }];
function roam(who, n, hx, hz, rx, rz) {
  n = n % 1000000; if (hash3(n, who, 1, 5) < 0.4) n--;                      // sometimes just stay put
  const a = hash3(n, who, 2, 5) * Math.PI * 2, r = 0.35 + 0.65 * hash3(n, who, 3, 5); return [hx + Math.cos(a) * rx * r, hz + Math.sin(a) * rz * r];
}
function wander(who, id, t, turn, hx, hz, rx, rz, speed, hy = 9) {
  const [gx, gz] = roam(id, Math.floor(t / turn + id * 0.37), hx, hz, rx, rz), dx = gx - who.x, dz = gz - who.z, d = Math.hypot(dx, dz);
  if (d > 9 || (hy !== 9 && Math.abs(who.y - hy) > 3)) { const y = footingAt(gx, gz, hy); if (y !== null) { who.x = gx; who.z = gz; who.y = y; } }
  if (d < 0.08) { who.vx = 0; who.vz = 0; return; }
  const v = Math.min(speed, d * 4); who.vx = dx / d * v; who.vz = dz / d * v; who.yaw = Math.atan2(-who.vx, -who.vz);
}

// Where your feet are drawn: on the rolling ground while walking, moving with your jumps while in the air
function seenHeight(dt) {
  const y = player.y; if (!(Math.abs(player.seen - y) <= 1.6)) player.seen = player.lastY = y;
  if (player.onGround) player.seen += (groundAt(world, player.x, y, player.z) - player.seen) * Math.min(1, dt * 18);
  else player.seen += y - player.lastY + (y - player.seen) * Math.min(1, dt * 2.5);
  player.lastY = y;
}

function updateSimulation(dt) {
  if (!Number.isFinite(player.camY)) player.camY = player.y; if (!Number.isFinite(player.seen) || !Number.isFinite(player.lastY)) player.seen = player.lastY = player.y;
  if (paused) { for (const cl of clouds) cl.x += cl.speed * dt; return; }
  if (link) state.timeMinutes = (clock.m + (Date.now() - clock.at) / 1000 * MINUTES_PER_SECOND) % 1440;   // friends share one clock, menus or not
  else { if (state.modalOpen) { player.pace = 0; return; } state.timeMinutes = (state.timeMinutes + dt * MINUTES_PER_SECOND) % 1440; }
  const still = state.modalOpen || !!(link && link.asleep);
  if (still) for (const k in keys) keys[k] = false;
  if (keys['KeyQ']) player.yaw += dt * 1.9;
  if (keys['KeyE']) player.yaw -= dt * 1.9;

  let moving = false; player.pace = 0; if (still || fishing.active) trip = journey = null; if (journey && !trip) nextLeg();
  if (!fishing.active) {
    const fwdX = -Math.sin(player.yaw), fwdZ = -Math.cos(player.yaw), rightX = Math.cos(player.yaw), rightZ = -Math.sin(player.yaw);
    let inputFwd = still ? 0 : joyVec.y, inputRight = still ? 0 : joyVec.x;
    if (keys['KeyW']||keys['ArrowUp']) inputFwd += 1; if (keys['KeyS']||keys['ArrowDown']) inputFwd -= 1;
    if (keys['KeyD']||keys['ArrowRight']) inputRight += 1; if (keys['KeyA']||keys['ArrowLeft']) inputRight -= 1;
    if ((trip || journey) && (inputFwd || inputRight)) trip = journey = null;                       // taking the stick (or the keys) always wins
    const toward = trip && followTrip(dt); if (toward) { inputFwd = toward.x * fwdX + toward.z * fwdZ; inputRight = toward.x * rightX + toward.z * rightZ; }
    if (player.seat) { if (inputFwd || inputRight || keys['Space'] || getBlock(player.seat.x, player.seat.y, player.seat.z) !== player.seat.b) { standUp(); keys['Space'] = false; } } if (player.emote && (inputFwd || inputRight || keys['Space'] || (player.emoteLeft -= dt) <= 0)) player.emote = 0; if (player.seat || player.emote === 5) state.energy = Math.min(life.maxFocus(), state.energy + dt * 0.5);
    const ilen = Math.hypot(inputFwd, inputRight), speed = (state.indoor ? 4.0 : 5.4) * (currentSlot().id === 'net' && !state.indoor && !journey ? 0.58 : 1) * (life.perk('swift') ? 1.2 : 1) * (state.place === 'valley' && valley.has('lamps') ? 1.08 : 1) * (player.gliding ? 1.6 : 1); moving = ilen > 0.01;
    let mx = 0, mz = 0;
    if (ilen > 0.01) {
      const thr = toward ? Math.min(1, toward.left / (speed * dt)) : Math.min(1, ilen);      // stop right on the spot
      mx = (fwdX*(inputFwd/ilen)+rightX*(inputRight/ilen))*speed*thr;
      mz = (fwdZ*(inputFwd/ilen)+rightZ*(inputRight/ilen))*speed*thr;
      player.walkPhase += dt * (3 + 11 * thr); player.pace = Math.max(0.15, thr); player.faceTo = Math.atan2(-mx, -mz);
    }
    turnBody(dt); if (player.push) { mx += player.push[0]; mz += player.push[1]; const q = Math.exp(-dt * 8); player.push = Math.hypot(...player.push) < 0.4 ? null : player.push.map(a => a * q); }

    if (!player.seat) {
      const wet = getBlock(Math.floor(player.x), Math.floor(player.y + 0.45), Math.floor(player.z)) === B.WATER;
      if (wet) { mx *= 0.62; mz *= 0.62; }
      const canStep = player.onGround || wet;
      const move = (nx, nz) => {
        if (!collidesPlayer(nx, player.y, nz)) { player.x = nx; player.z = nz; return; }
        const up = Math.floor(player.y + 0.01) + 1.001;       // walk straight up single blocks
        if (canStep && !collidesPlayer(player.x, up, player.z) && !collidesPlayer(nx, up, nz)) { player.x = nx; player.z = nz; player.y = up; }
      };
      if (mx) move(player.x + mx * dt, player.z);          // the edge of the world is solid, so nobody walks off it
      if (mz) move(player.x, player.z + mz * dt);
      if (state.indoor && mz > 0) { const [, d] = houseSize(valley.home.lv); if (player.z > HOUSE_Z + d - 0.36 && player.x > HOUSE_X + 3 && player.x < HOUSE_X + 5) { exitFarmhouse(); return; } }      // out through the door

      if ((keys['Space'] || trip) && wet) player.vy = 3.6;
      else if (keys['Space'] && player.onGround) { player.vy = 7.6; player.onGround = false; }
      player.vy = Math.max(wet ? -2.2 : -17, player.vy - (wet ? 9 : 21) * dt);
      const glide = state.life.glider && keys['Space'] && !player.onGround && !wet && player.vy < -0.4;
      if (glide) { player.vy = Math.max(player.vy, life.perk('floaty') ? -0.9 : -1.6); player.glided = (player.glided || 0) + Math.hypot(mx, mz) * dt; if (player.glided >= 1) { const n = Math.floor(player.glided); player.glided -= n; life.event('glide', null, n); } } player.gliding = glide;
      const nextY = player.y + player.vy * dt;
      if (player.vy <= 0 && collidesPlayer(player.x, player.y - 0.03, player.z)) { player.vy = 0; player.onGround = true; }      // standing still, however fast the screen refreshes
      else if (!collidesPlayer(player.x, nextY, player.z)) { player.y = nextY; player.onGround = false; }
      else { if (player.vy < 0) { player.y = Math.floor(nextY + 0.01) + 1.001; player.onGround = true; } player.vy = 0; }
      if (collidesPlayer(player.x, player.y, player.z)) freePlayer();

      const far = Math.round(Math.hypot(player.x - 18, player.z - 18)), deep = Math.floor(9 - player.y);
      if (state.place === 'valley' && far > state.stats.farthest) state.stats.farthest = far;
      if (state.place === 'valley' && deep > state.stats.deepest) state.stats.deepest = deep;
    }
    // The camera glides over steps instead of jumping
    seenHeight(dt); if (trip) tripDone();
    if (!(Math.abs(player.camY - player.seen) <= 2.5)) player.camY = player.seen;
    player.camY += (player.seen - player.camY) * Math.min(1, dt * 16);
  }
  updateDigging(dt);

  if (player.swingTimer > 0) player.swingTimer = Math.max(0, player.swingTimer - dt);
  for (const cl of clouds) cl.x += cl.speed * dt;
  for (const sm of smokeParticles) { sm.age += dt; sm.y += dt*0.65; sm.x += Math.sin(sm.age*1.5)*dt*0.16; if (sm.y > 19.6) { sm.x = 7.2; sm.y = 15.8; sm.z = 15.3; sm.age = 0; } }
  for (const ff of fireflies) { ff.phase += dt*1.8; ff.x += Math.cos(ff.phase)*dt*0.3; ff.z += Math.sin(ff.phase*0.8)*dt*0.3; }

  // Villagers and animals wander to the same spots at the same moments on everyone's screen
  const t = (Date.now() + clock.shift) / 1000;
  state.npcs.forEach((npc, i) => { const p = whereIs(npc, i, state.timeMinutes, t, state.festivalActive, townBuilt(), state.day); npc.alive = !!p; if (p) { npc.dance = false; Object.assign(npc, p); npc.y = placeOf(p.x, p.z) !== state.place ? 9 : state.place === 'cove' ? world.topAt(Math.floor(p.x), Math.floor(p.z)) + 1 : footingAt(p.x, p.z, 9) ?? 9; if (npc.heyLeft > 0) { npc.heyLeft -= dt; npc.yaw = Math.atan2(-(player.x - npc.x), -(player.z - npc.z)); } } });
  updateWild(dt, t, moving); updateReel(dt);
  const pk = state.life.perk; if (pk) { pk.left -= dt; if (pk.left <= 0) { state.life.perk = null; updateHUD(); } }
  music.set({ band: bandOn() && state.place === 'valley' ? Math.max(0, 1 - Math.hypot(player.x - 33.5, player.z - 15.6) / 26) : 0, on: !muted, night: state.timeMinutes > 1170 || state.timeMinutes < 330, rain: !muted && raining() });
  for (const ani of state.animals) {
    const n = Number(ani.id.slice(1)) % 1000 || 7;
    const k = ANIMALS[ani.kind] || ANIMALS.sheep, shed = ani.home && valley.sheds.find(q => q.id === ani.home), [hx, hz, rx, rz] = shed ? [...yardOf(shed), 1.9, 1.9] : k.roams, hy = shed ? shed.y : 9; if (ani.x == null) { const at = roam(100 + n, Math.floor(t / 3.4), hx, hz, rx, rz); Object.assign(ani, { x: at[0], y: hy, z: at[1], vx: 0, vz: 0, yaw: n, look: n % k.looks, walk: 0, go: 0 }); }
    wander(ani, 100 + n, t, 3.4, hx, hz, rx, rz, k.speed, hy); const paddle = (x, z) => getBlock(Math.floor(x), 8, Math.floor(z)) === B.WATER && getBlock(Math.floor(x), 9, Math.floor(z)) === B.AIR; ani.swim = !!k.swims && paddle(ani.x, ani.z);
    if (k.swims && paddle(ani.x + ani.vx * dt, ani.z + ani.vz * dt)) { ani.x += ani.vx * dt; ani.z += ani.vz * dt; ani.y += (8.92 - ani.y) * Math.min(1, dt * 8); } else walkTo(ani, dt, (x, z) => Math.abs(x - hx) < rx + 0.8 && Math.abs(z - hz) < rz + 0.8);
    const v = Math.hypot(ani.vx, ani.vz); ani.go += ((v > 0.05 ? 1 : 0) - ani.go) * Math.min(1, dt * 8); ani.walk += dt * v * 9;
  }
  updateFoes(dt, t); updatePets(dt, t); fair.update(dt, t);
  state.slimes.forEach((sl, i) => {
    const h = SLIMES[i % 2]; sl.color = h.color; sl.phase = (t * 3.4 + i * 2.1) % 6283.2;
    sl.x = h.x + Math.sin(sl.phase * 0.45) * 1.1; sl.z = h.z + Math.cos(sl.phase * 0.35) * 0.8; sl.y = 3.0 + Math.abs(Math.sin(sl.phase)) * 0.45;
  });
  lookAround -= dt; if (lookAround <= 0) { lookAround = 0.7; map.explore(player.x, player.z); }
  if (link) link.tick([player.x, player.seen ?? player.y, player.z, player.face ?? player.yaw, (player.swingTimer > 0 ? 2 : 0) | (player.gliding ? 4 : 0), emoteNow()], dt);
  for (let i = burstParticles.length - 1; i >= 0; i--) { const p = burstParticles[i]; p.life -= dt; if (p.life <= 0) { burstParticles.splice(i, 1); continue; } p.vy -= 9.8*dt; p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt; }
  const fallSpeed = viewSeasonIdx() === 3 ? 1.45 : 0.65;
  for (const p of ambientParticles) {
    p.y -= fallSpeed*dt; p.x += Math.sin(p.phase + state.timeMinutes*0.1)*0.35*dt;
    if (p.y < player.y - 4 || Math.abs(p.x - player.x) > 19 || Math.abs(p.z - player.z) > 19) { p.y = player.y + 2 + Math.random()*9; p.x = player.x + (Math.random()-0.5)*36; p.z = player.z + (Math.random()-0.5)*36; }
  }
}

// =========================================================================
// 15. CHARACTERS, ANIMALS, WATERWHEEL & RENDER LOOP
// =========================================================================
const people = createPeople(WU, WV);
const bodies = new Map(); let builtNow = 0;                // everybody's shapes, already on the graphics chip
function bodyOf(who, level) {
  let l = bodies.get(who); if (!l) bodies.set(who, l = {}); if (!l[level] && (level === 1 || !builtNow)) { builtNow++; const m = people.build(who, level); m.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW); m.data = null; l[level] = m; }
  bodies.delete(who); bodies.set(who, l);                  // the ones seen longest ago are let go first
  if (bodies.size > 26) { const [old, m] = bodies.entries().next().value; for (const k in m) gl.deleteBuffer(m[k].buf); bodies.delete(old); }
  return l[level] || Object.values(l)[0];                  // only one new shape a frame, so meeting a crowd never makes a hitch
}
// Draws somebody right away, with their shadow. `how` says what they're doing (see person.js); light is [how bright, lantern glow]
const drawn = new Map();                 // tests only: how everybody was last drawn
const LEVELS = [[7, 0.8], [16, 0.55], [1e9, 0.4]];
function drawPerson(alphaArr, x, y, z, yaw, who, how, light = [1, 0], close = false) {
  const far = Math.hypot(x - lastEye[0], z - lastEye[2]), m = bodyOf(who, close ? 1 : LEVELS.find(l => far < l[0])[1]); if (!m) return; const k = m.size;
  gl.uniform2f(locWorld.uTint, light[0], light[1]); setupWorldBuffer(m.buf);
  const now = people.pose(m, how); if (__TEST__) drawn.set(who, now);
  for (const [piece, tip, joint, lift, back] of now) { placeAt(x + back * Math.sin(yaw) * k, y + lift * k, z + back * Math.cos(yaw) * k, k); gl.uniform4f(locWorld.uTurn, Math.cos(yaw), Math.sin(yaw), Math.cos(tip), Math.sin(tip)); gl.uniform1f(locWorld.uJoint, joint); gl.drawArrays(gl.TRIANGLES, ...m.at[piece]); }
  doneWorldBuffer(); placeAt(0, 0, 0, 1); pushShadowDisc(alphaArr, x, y, z, 0.50 * k);
}

// Friends who are in the same place as you (outside, or in the farmhouse)
const friendsHere = () => link ? [...link.people.values()].filter(q => q.at && placeOf(q.at[0], q.at[2]) === state.place) : [];
function drawFriends(dyn, dynAlpha, tSec) {
  for (const q of friendsHere()) {
    const [x, y, z, yaw, flags] = q.at; if (Math.hypot(x - player.x, z - player.z) > 90) continue;
    const from = dyn.length; q.go = (q.go || 0) + ((q.moving ? 1 : 0) - (q.go || 0)) * 0.18; drawPerson(dynAlpha, x, y, z, yaw + (q.at[5] === 2 ? Math.sin(tSec * 3 + q.uid) * 0.6 : 0), personFor(q.look), { walk: q.walk || 0, go: q.go, run: q.go, swing: !!(flags & 2), up: !!(flags & 4), bob: Math.sin(tSec*2.8 + q.uid)*0.008, t: tSec + q.uid * 3, act: q.at[5] || 0 }, lightShade(x, y + 1, z)); if (flags & 4) pushGlider(dyn, x, y, z, yaw, tSec); shadeFrom(dyn, from, x, y + 1, z);
  }
}
function friendLabels() {
  let html = '';
  for (const q of friendsHere()) {
    const d = Math.hypot(q.at[0] - player.x, q.at[2] - player.z); if (d > 70) continue;
    const pt = projectToScreen(lastVP, q.at[0], q.at[1] + 1.98, q.at[2], canvas.clientWidth, canvas.clientHeight); if (!pt || pt.x < -40 || pt.x > canvas.clientWidth + 40 || pt.y < 0 || pt.y > canvas.clientHeight) continue;
    const said = q.said && Date.now() - q.saidAt < 7000 ? `<div class="bg-white text-slate-900 rounded-xl px-2 py-1 mb-1 text-[11px] font-medium max-w-[180px] whitespace-normal text-center" style="text-shadow:none">${esc(q.said)}</div>` : '';
    html += `<div class="floating-label flex flex-col items-center" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${said}<div class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-900/75 text-white border border-sky-200/40">${esc(q.name)}${q.asleep ? ' 💤' : ''}</div>${q.at[5] === 7 ? '<div class="text-[11px] font-bold px-2.5 py-1 mt-1 rounded-full bg-amber-400 text-slate-950">🎣 Big one! Tap me to help pull</div>' : ''}</div>`;
  }
  return html;
}

// Makes everything drawn since `from` smaller, standing on the same spot
function pushGlider(arr, x, y, z, yaw, t) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw), p = (lx, ly, lz) => [x + lx * cs + lz * sn, y + ly + Math.sin(t * 2.4) * 0.03, z - lx * sn + lz * cs], nose = p(0, 2.12, -0.9), tail = p(0, 2.02, 0.75);
  for (const s of [-1, 1]) { const tip = p(s * 1.7, 1.94, 0.35), mid = p(s * 0.85, 2.0, 0.62), c1 = [0.95, 0.62, 0.30], c2 = [0.98, 0.90, 0.72]; for (const [a, b, c, col] of [[nose, tip, mid, c1], [nose, mid, tail, c2]]) { pushTri(arr, a, b, c, T.WHITE, ...col, 0.1); pushTri(arr, a, c, b, T.WHITE, ...col, 0.1); } const h = p(s * 0.25, 1.2, 0), top = p(s * 0.25, 2.0, -0.1); pushSpokeBox(arr, h[0] - 0.02, h[0] + 0.02, h[1], h[2], Math.atan2(top[1] - h[1], top[2] - h[2]), 0, 0.82, 0.02, 0.5, 0.36, 0.24); }
}
const SHAPES = { ball: (arr, ...a) => pushSphere(arr, ...a), cyl: (arr, x, y, z, r0, r1, h, r, g, b, seg, glow, flags) => pushCylinder(arr, x, y, z, r0, r1, h, r, g, b, seg, glow, flags), quad: (arr, a, b, c, d, col, glow) => pushQuad(arr, a, b, c, d, T.WHITE, col[0], col[1], col[2], glow, 0, [0, 1, 0]) };

// Box spanning x0..x1, turned about the x axis: from radius r0 to r1 at angle ang, hw thick either side
function pushSpokeBox(arr, x0, x1, cy, cz, ang, r0, r1, hw, r, g, b) {
  const sn = Math.sin(ang), cs = Math.cos(ang);
  const c = [[r0, hw], [r0, -hw], [r1, -hw], [r1, hw]].map(([rad, t]) => [cy + sn*rad - cs*t, cz + cs*rad + sn*t]);
  const p = (x, i) => [x, c[i][0], c[i][1]], q = (a, b2, c2, d) => pushQuad(arr, a, b2, c2, d, T.WHITE, r, g, b);
  q(p(x1,0), p(x1,1), p(x1,2), p(x1,3)); q(p(x0,1), p(x0,0), p(x0,3), p(x0,2));
  q(p(x0,3), p(x1,3), p(x1,2), p(x0,2)); q(p(x0,1), p(x1,1), p(x1,0), p(x0,0));
  q(p(x0,0), p(x1,0), p(x1,3), p(x0,3)); q(p(x1,1), p(x0,1), p(x0,2), p(x1,2));
}

function pushRotatingWaterwheel(arr, cx, cy, cz, tSec) {
  const L = cx - 0.32, R = cx + 0.32, spin = tSec*0.8;
  for (const px of [L - 0.20, R + 0.08]) { // posts holding the axle
    pushBox(arr, px, cy-1.55, cz-0.09, px+0.12, cy+0.16, cz+0.09, T.WHITE, 0.46, 0.31, 0.20);
  }
  pushSpokeBox(arr, L-0.26, R+0.26, cy, cz, spin, -0.08, 0.08, 0.08, 0.40, 0.27, 0.18);
  for (let i = 0; i < 12; i++) {
    const ang = spin + (i/12)*Math.PI*2;
    pushSpokeBox(arr, L+0.05, R-0.05, cy, cz, ang, 0.76, 1.16, 0.03, 0.72, 0.51, 0.32); // paddle
    for (const x0 of [L, R-0.07]) {
      pushSpokeBox(arr, x0, x0+0.07, cy, cz, ang + Math.PI/12, 0.90, 1.00, 0.262, 0.60, 0.41, 0.26); // rim
      if (i % 2 === 0) pushSpokeBox(arr, x0, x0+0.07, cy, cz, ang, 0.05, 0.92, 0.04, 0.54, 0.37, 0.23); // spoke
    }
  }
}

function setupWorldBuffer(buf) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); const stride = 13*4;
  gl.enableVertexAttribArray(locWorld.aPos);    gl.vertexAttribPointer(locWorld.aPos,    3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(locWorld.aNormal); gl.vertexAttribPointer(locWorld.aNormal, 3, gl.FLOAT, false, stride, 3*4);
  gl.enableVertexAttribArray(locWorld.aUv);     gl.vertexAttribPointer(locWorld.aUv,     2, gl.FLOAT, false, stride, 6*4);
  gl.enableVertexAttribArray(locWorld.aColor);  gl.vertexAttribPointer(locWorld.aColor,  3, gl.FLOAT, false, stride, 8*4);
  gl.enableVertexAttribArray(locWorld.aGlow);   gl.vertexAttribPointer(locWorld.aGlow,   1, gl.FLOAT, false, stride, 11*4);
  gl.enableVertexAttribArray(locWorld.aFlags);  gl.vertexAttribPointer(locWorld.aFlags,  1, gl.FLOAT, false, stride, 12*4);
}
function drawWorldBuffer(buf, vertCount) { if (vertCount <= 0) return; setupWorldBuffer(buf); gl.drawArrays(gl.TRIANGLES, 0, vertCount); doneWorldBuffer(); }
function doneWorldBuffer() {
  gl.disableVertexAttribArray(locWorld.aPos); gl.disableVertexAttribArray(locWorld.aNormal); gl.disableVertexAttribArray(locWorld.aUv);
  gl.disableVertexAttribArray(locWorld.aColor); gl.disableVertexAttribArray(locWorld.aGlow); gl.disableVertexAttribArray(locWorld.aFlags);
}

const BOX_EDGES = [0,0,0,1,0,0, 1,0,0,1,0,1, 1,0,1,0,0,1, 0,0,1,0,0,0, 0,1,0,1,1,0, 1,1,0,1,1,1, 1,1,1,0,1,1, 0,1,1,0,1,0, 0,0,0,0,1,0, 1,0,0,1,1,0, 1,0,1,1,1,1, 0,0,1,0,1,1];
function drawBlockOutline(x, y, z, color) {
  const g = 0.012, at = [x, y, z], verts = new Float32Array(BOX_EDGES.map((v, i) => at[i % 3] + (v ? 1 + g : -g)));
  for (let i = 0; i < verts.length; i += 3) verts[i + 1] += cornerLift(world, x + BOX_EDGES[i], y + BOX_EDGES[i + 1], z + BOX_EDGES[i + 2]);      // follows the drawn ground
  gl.useProgram(progLine); gl.uniformMatrix4fv(locLine.uVP, false, lastVP); gl.uniform4fv(locLine.uColor, color);
  gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(locLine.aPos); gl.vertexAttribPointer(locLine.aPos, 3, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.LINES, 0, 24); gl.disableVertexAttribArray(locLine.aPos);
}
const placeAt = (x, y, z, size) => gl.uniform4f(locWorld.uPlace, x, y, z, size);

// Rain falls around you, but not under a roof
const rainVerts = new Float32Array(260 * 6);
function drawRain(t) {
  let n = 0; for (let i = 0; i < 260; i++) {
    const wrap = (v) => ((v % 22) + 22) % 22 - 11, x = player.x + wrap(sRand(i * 3 + 1) * 97 - player.x), z = player.z + wrap(sRand(i * 5 + 2) * 89 - player.z), y = player.y + 9 - ((t * 15 + sRand(i * 7 + 3) * 14) % 14); if (y < world.topAt(Math.floor(x), Math.floor(z)) + 1) continue;
    rainVerts.set([x, y, z, x + 0.05, y - 0.55, z + 0.02], n * 6); n++;
  }
  gl.enable(gl.BLEND); gl.useProgram(progLine); gl.uniformMatrix4fv(locLine.uVP, false, lastVP); gl.uniform4fv(locLine.uColor, [0.80, 0.88, 0.96, 0.42]); gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferData(gl.ARRAY_BUFFER, rainVerts.subarray(0, n * 6), gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(locLine.aPos); gl.vertexAttribPointer(locLine.aPos, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.LINES, 0, n * 2); gl.disableVertexAttribArray(locLine.aPos);
}

// Shows the way back once you've wandered off
let homeTick = 0;
function updateHomePill(dt) {
  homeTick -= dt; if (homeTick > 0) return; homeTick = 0.2;
  const dx = 12 - player.x, dz = 16 - player.z, far = Math.hypot(dx, dz, 9 - player.y), show = !state.indoor && (far > 45 || player.y < 1 || state.place !== 'valley');
  document.getElementById('home-pill').classList.toggle('hidden', !show); if (!show) return;
  const facing = Math.atan2(-Math.sin(player.yaw), -Math.cos(player.yaw)), way = Math.atan2(dx, dz);
  document.getElementById('home-arrow').style.transform = `rotate(${(facing - way) * 180 / Math.PI}deg)`;
  document.getElementById('home-text').textContent = far > 1000 ? 'Home' : `Home ${Math.round(far)}m`; document.getElementById('home-arrow').style.display = far > 1000 ? 'none' : '';
}

let lastTime = performance.now(), clockTickAccum = 0, skyView = 1;
function computeAtmosphere() {
  const s = SEASONS[viewSeasonIdx()], hr = state.timeMinutes / 60;
  const lerp3 = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  const sunAngle = ((hr - 6) / 14) * Math.PI, sunDir = [Math.cos(sunAngle)*0.72, Math.max(0.28, Math.sin(sunAngle)*0.88), -0.52];
  if (state.indoor && !paused) { const k = hr >= 7 && hr < 17 ? 1 : hr >= 17 && hr < 20 ? 1 - (hr - 17) / 3 * 0.5 : hr >= 6 && hr < 7 ? 0.5 + (hr - 6) * 0.5 : 0.5; return { zenith: [0, 0, 0], horizon: [0, 0, 0], daylight: k, sunDir: [0.36, 0.78, 0.52] }; }      // the light in a room
  if (raining()) { const k = hr >= 6 && hr < 20 ? 1 : 0.34, g = [0.50 * k, 0.56 * k, 0.64 * k]; return { zenith: g, horizon: g.map(v => v * 1.18), daylight: hr >= 7 && hr < 18.5 ? 0.74 : 0.34, sunDir }; }
  if (hr >= 6 && hr < 8) { const t = (hr-6)/2; return { zenith: lerp3(s.sunsetZenith,s.skyZenith,t), horizon: lerp3(s.sunsetHorizon,s.skyHorizon,t), daylight: 0.74+t*0.26, sunDir }; }
  if (hr >= 8 && hr < 17) return { zenith: s.skyZenith, horizon: s.skyHorizon, daylight: 1.0, sunDir };
  if (hr >= 17 && hr < 20) { const t = (hr-17)/3; return { zenith: lerp3(s.skyZenith,s.sunsetZenith,Math.min(1,t*1.3)), horizon: lerp3(s.skyHorizon,s.sunsetHorizon,Math.min(1,t*1.3)), daylight: 1.0-t*0.52, sunDir }; }
  if (hr >= 20 && hr < 21.5) { const t = (hr-20)/1.5; return { zenith: lerp3(s.sunsetZenith,s.nightZenith,t), horizon: lerp3(s.sunsetHorizon,s.nightHorizon,t), daylight: 0.48-t*0.20, sunDir }; }
  return { zenith: s.nightZenith, horizon: s.nightHorizon, daylight: 0.28, sunDir };
}
function resize() { const dpr = Math.min(window.devicePixelRatio||1, sharp), w = Math.floor(canvas.clientWidth*dpr), h = Math.floor(canvas.clientHeight*dpr); if (canvas.width!==w||canvas.height!==h) { canvas.width=w; canvas.height=h; } }

const DYN = new Verts(40000), DYN_ALPHA = new Verts(3000);
// Wild finds stay put, so their shapes are stored and only redone when something changes
const findsBuf = gl.createBuffer(); let findsCount = 0, findsKey = '';
function drawFinds() {
  const near = wildNow.filter(w => w.type === 'forage' && Math.hypot(w.x - player.x, w.z - player.z) < 42), key = near.map(w => w.key).join();
  if (key !== findsKey) { findsKey = key; const v = new Verts(6000); for (const w of near) { const from = v.length; drawWild(SHAPES, v, w, 0); shadeFrom(v, from, Math.floor(w.x), Math.floor(w.y + 0.5), Math.floor(w.z)); } gl.bindBuffer(gl.ARRAY_BUFFER, findsBuf); gl.bufferData(gl.ARRAY_BUFFER, v.data, gl.DYNAMIC_DRAW); findsCount = v.length / 13; }
  drawWorldBuffer(findsBuf, findsCount);
}
// Hides what you don't need this minute: sleep until evening, waving until somebody's about, and the tool's name after a few seconds
let hudWait = 0;
function quietHud(dt) {
  bannerLeft -= dt; if ((hudWait -= dt) > 0) return; hudWait = 0.4; document.getElementById('selected-item-banner').classList.toggle('faded', bannerLeft <= 0 && !touchMineMode);
  const late = state.timeMinutes >= 1080 || state.timeMinutes < 330 || (link && [...link.people.values()].some(q => q.asleep)), near = emoteNow() || friendsHere().some(q => Math.hypot(q.at[0] - player.x, q.at[2] - player.z) < 14) || state.npcs.some(n => n.alive && Math.hypot(n.x - player.x, n.z - player.z) < 7);
  document.getElementById('btn-sleep').parentElement.classList.toggle('hidden', !late); document.getElementById('btn-emote').classList.toggle('hidden', !near && emoteRow.classList.contains('hidden'));
  if (state.timeMinutes > 1200 && !state.modalOpen && !fishing.active) guide.hint('night', 'It\'s getting late. Tap 🌙 Sleep when you\'re done and tomorrow starts. Your crops grow while you sleep.', '#btn-sleep');
}
function renderFrame(now) {
  if (settings.v.saver && !paused && now - lastTime < 30) { requestAnimationFrame(renderFrame); return; }
  if (!paused && !creator.on && !document.hidden && (!__TEST__ || window.__tune)) settings.feed(settings.v.saver ? (now - lastTime) / 2000 : (now - lastTime) / 1000);
  const dt = Math.min(0.05, (now - lastTime) / 1000); lastTime = now;
  const tSec = (now * 0.001) % 628.3185;
  builtNow = 0; updateSimulation(dt); resize(); updateHomePill(dt);
  if (paused) terrain.update(18, 18, 7); else terrain.update(player.x, player.z, 7);
  if (creator.on) { drawCreator(dt, tSec); requestAnimationFrame(renderFrame); return; }      // the land keeps loading meanwhile
  clockTickAccum += dt; if (!paused) { guide.update(dt); quietHud(dt); }
  if (clockTickAccum > 0.5) { clockTickAccum = 0; document.getElementById('clock-label').textContent = formatClock(state.timeMinutes); const q = Math.floor(state.timeMinutes / 10); if (q !== towerAt) { towerAt = q; if (valley.has('tower')) terrain.decorChanged(31, 26); } if (state.place === 'valley' && valley.has('bath') && siteAt(valley.town, Math.floor(player.x), Math.floor(player.z)) === 'bath' && getBlock(Math.floor(player.x), 8, Math.floor(player.z)) === B.WATER && player.y < 9) life.soak(); }

  const atm = computeAtmosphere(), s = SEASONS[viewSeasonIdx()], outside = state.place === 'valley' || paused;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.14, 0.11, 0.10, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const lookDir = [-Math.sin(player.yaw)*Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw)*Math.cos(player.pitch)];
  let eye, target, camGap = 9; eyeGap = 0;
  if (state.thirdPerson) {
    const camDist = zoom, head = [player.x, player.camY + 1.50, player.z];
    eye = [head[0]-lookDir[0]*camDist, head[1]-lookDir[1]*camDist + 0.65, head[2]-lookDir[2]*camDist];
    if (state.indoor || state.place === 'burrow') {
      eye[1] = Math.max(HOUSE_Y + (state.indoor ? 0.6 : 2.6), eye[1]); camGap = eyeGap = camDist;            // the near walls aren't drawn, so the camera can stand outside the room
    } else {
      // When a wall or hillside is in the way, look from higher up if that helps, and only then move in. It goes in at once but eases back out
      const flat = Math.hypot(eye[0]-head[0], eye[2]-head[2]) || 0.001, len = Math.hypot(flat, eye[1]-head[1]), tilt = Math.atan2(eye[1]-head[1], flat), ux = (eye[0]-head[0]) / flat, uz = (eye[2]-head[2]) / flat;
      const way = (up) => [ux * Math.cos(up), Math.sin(up), uz * Math.cos(up)], roomAlong = (d) => { for (let t = 0.2; t <= len + 0.2; t += 0.1) { const b = getBlock(Math.floor(head[0]+d[0]*t), Math.floor(head[1]+d[1]*t), Math.floor(head[2]+d[2]*t)); if (inRoof(head[0]+d[0]*t, head[1]+d[1]*t, head[2]+d[2]*t)) return Math.max(0.3, t - 0.3); if (b !== B.LEAVES && b !== B.WOOD && !NON_SOLID_BLOCKS.has(b)) return Math.max(0.3, t - (b === B.HOUSE_PART ? 1.1 : 0.3)); } return len; };
      let up = tilt, room = roomAlong(way(tilt)); for (let more = 0.2; room < len * 0.8 && tilt + more < 1.3; more += 0.2) { const r = roomAlong(way(tilt + more)); if (r > room + 0.6) { room = r; up = tilt + more; } }
      const cam = player.cam || (player.cam = { lift: up - tilt, room }), k = 1 - Math.exp(-dt * 7); cam.lift += (up - tilt - cam.lift) * k;
      const d = way(tilt + cam.lift), can = roomAlong(d); cam.room = can < cam.room ? can : cam.room + (can - cam.room) * k; eye = head.map((v, i) => v + d[i] * cam.room); camGap = eyeGap = cam.room;
    }
    target = [head[0]+lookDir[0]*3, head[1]+lookDir[1]*3, head[2]+lookDir[2]*3];
  } else {
    eye = [player.x, player.camY+1.50, player.z]; target = [eye[0]+lookDir[0], eye[1]+lookDir[1], eye[2]+lookDir[2]];
  }
  if (paused) { const a = now * 0.00004; eye = [18 + Math.sin(a) * 27, 23, 18 + Math.cos(a) * 27]; target = [18, 11.5, 18]; }     // a slow look around the farm behind the front door
  lastEye = eye;
  const proj = mat4Perspective(58*Math.PI/180, canvas.width/Math.max(1, canvas.height), 0.1, terrain.radius * 16 + 60);
  const view = mat4LookAt(eye, target, [0, 1, 0]);
  lastVP = mat4Mul(proj, view); lastInvVP = mat4Invert(lastVP);

  const dyn = DYN, dynAlpha = DYN_ALPHA, pData = []; dyn.length = dynAlpha.length = 0;
  const labelsLayer = document.getElementById('labels-layer');
  let lblHtml = '';

  {
    // --- RENDER OUTDOOR VALLEY ---
    // Down in a cave the distance fades to dark instead of to sky
    const seen = (state.indoor || state.place === 'burrow') && !paused ? 0 : world.lightAt(eye[0], eye[1], eye[2])[0]; if (state.indoor && !paused) skyView = 0; else skyView += (Math.min(1, seen * 1.6) - skyView) * Math.min(1, dt * 3);
    const reach = terrain.radius * 16, under = state.place === 'burrow' && !paused, dark = state.indoor ? [0.15, 0.12, 0.13] : under ? themeOf(floorOf(player.z)).light.map(v => v * 0.10) : [0.05, 0.05, 0.07], inCave = (v, i) => dark[i] + (v - dark[i]) * skyView;
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.useProgram(progSky);
    if (lastInvVP) gl.uniformMatrix4fv(locSky.uInvVP, false, lastInvVP);
    gl.uniform3fv(locSky.uZenith, atm.zenith.map(inCave)); gl.uniform3fv(locSky.uHorizon, atm.horizon.map(inCave));
    gl.uniform3fv(locSky.uSunDir, atm.sunDir); gl.uniform1f(locSky.uDaylight, 0.52 + (atm.daylight - 0.52) * skyView);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.enableVertexAttribArray(locSky.aQuad); gl.vertexAttribPointer(locSky.aQuad, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disableVertexAttribArray(locSky.aQuad);

    const room = state.indoor && !paused, warm = room ? [1.03, 0.97, 0.88] : s.sunWarmth, tint = room ? [1.0, 0.93, 0.86] : s.shadowTint, frame = {
      vp: lastVP, time: tSec, eye, cut: under && state.thirdPerson, sunDir: atm.sunDir, sunWarmth: warm, shadowTint: tint, daylight: atm.daylight,
      fogColor: atm.horizon.map(inCave), grass: s.grassTop, grassDeep: s.grassHill, sand: s.bankCol, hand: [player.x, player.y + 1.1, player.z], fog: state.indoor && !paused ? [60, 120] : [12 + (reach * 0.45 - 12) * skyView, 52 + (reach * 0.94 - 52) * skyView]
    };
    terrain.cull(lastVP, eye);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    terrain.drawSolid(frame);

    gl.useProgram(progWorld);
    gl.uniformMatrix4fv(locWorld.uVP, false, lastVP); gl.uniform1f(locWorld.uTime, tSec); gl.uniform1i(locWorld.uAtlas, 0);
    gl.uniform3fv(locWorld.uFogColor, frame.fogColor); gl.uniform2fv(locWorld.uFog, frame.fog); gl.uniform3fv(locWorld.uSunDir, atm.sunDir);
    gl.uniform3fv(locWorld.uSunWarmth, warm); gl.uniform3fv(locWorld.uShadowTint, tint);
    gl.uniform3fv(locWorld.uEyePos, eye); gl.uniform1f(locWorld.uDaylight, atm.daylight);
    placeAt(0, 0, 0, 1);
    const nearHome = outside && Math.hypot(player.x - 18, player.z - 18) < reach + 20;
    const atSea = state.place === 'cove' && !paused; if (atSea) { if (!coveCount) buildCoveMesh(); drawWorldBuffer(coveBuf, coveCount); }
    if (state.indoor && !paused) { buildHouse(); drawWorldBuffer(houseBuf, houseCount); }
    if (nearHome) drawWorldBuffer(homeBuf, homeVertCount);
    const nearby = terrain.visible.filter(m => m.far < 62), activeSprinklers = [], activeBeehives = [], fires = [];
    for (const m of nearby) { drawWorldBuffer(m.decor, m.decorCount); activeSprinklers.push(...m.extras.sprinklers); activeBeehives.push(...m.extras.hives); fires.push(...m.extras.fires); }
    for (const m of terrain.visible) for (const t of m.extras.trees) {
      if (state.thirdPerson && Math.hypot(t.x + 0.5 - eye[0], t.z + 0.5 - eye[2]) < 2.1 * t.size && eye[1] > t.y + 1.2) continue;     // the camera is inside this one
      const distant = Math.hypot(t.x - eye[0], t.z - eye[2]) > 30, shape = treeShapes[t.kind === 6 ? (distant ? 16 : 6) : t.kind + (distant ? 8 : 0)];
      t.fade = (t.fade || 0) + ((state.thirdPerson && inTheWay(t, eye) ? 0.84 : 0) - (t.fade || 0)) * (1 - Math.exp(-dt * 10)); const faded = t.fade > 0.02;
      if (faded) gl.uniform1f(locWorld.uFade, t.fade); placeAt(t.x + 0.5, t.y, t.z + 0.5, t.size); drawWorldBuffer(shape.buf, shape.count); if (faded) gl.uniform1f(locWorld.uFade, 0);
    }
    const wrap = (v, w) => ((v % w) + w) % w;
    if (skyView > 0.05) for (const cl of clouds) { placeAt(player.x - 60 + wrap(cl.x * 2.2 - player.x, 120), 44 + (cl.y - 19) * 2, player.z - 60 + wrap(cl.z * 4 - player.z, 120), cl.scale * 2.2); drawWorldBuffer(treeShapes[14].buf, treeShapes[14].count); }
    placeAt(0, 0, 0, 1);

    const inView = (e) => (e.x - eye[0]) * lookDir[0] + (e.z - eye[2]) * lookDir[2] > -2;      // not behind the camera
    const close = (e, d) => Math.hypot(e.x - player.x, e.z - player.z) < d;
    if (nearHome || atSea) for (const npc of state.npcs) { if (!npc.alive || !close(npc, 48) || !inView(npc)) continue; drawPerson(dynAlpha, npc.x, groundAt(world, npc.x, npc.y, npc.z), npc.z, npc.yaw, npc.person, { walk: now * 0.008, go: Math.min(1, Math.hypot(npc.vx, npc.vz) / 1.1), bob: Math.sin(tSec*2.5 + npc.hue)*0.008, t: tSec + npc.hue, act: npc.heyLeft > 0 ? npc.hey : npc.dance ? 2 : 0 }, lightShade(npc.x, npc.y + 1, npc.z)); }
    drawFinds();
    for (const w of wildNow) if (w.at && Math.hypot(w.x - player.x, w.z - player.z) < 34 && inView(w.at)) { const from = dyn.length; drawWild(SHAPES, dyn, w, tSec); shadeFrom(dyn, from, Math.floor(w.x), Math.floor(w.y + 0.5), Math.floor(w.z)); }
    drawFriends(dyn, dynAlpha, tSec);
    drawTrip(dyn, tSec);
    if (state.thirdPerson && camGap > 1.1) {
      const from = dyn.length;
      drawPerson(dynAlpha, player.x, player.seen, player.z, (player.face ?? player.yaw) + (player.emote === 2 ? Math.sin(tSec * 3) * 0.6 : 0), personFor(state.look), myPose(tSec), lightShade(player.x, player.y + 1, player.z));
      if (player.gliding) pushGlider(dyn, player.x, player.seen, player.z, player.face ?? player.yaw, tSec);
      shadeFrom(dyn, from, player.x, player.y + 1, player.z);
    }
    if (outside) for (const ani of state.animals) if (close(ani, 50) && inView(ani)) drawCritter(dynAlpha, ANIMALS[ani.kind] ? ani.kind : 'sheep', ani.look || 0, ani.x, ani.swim ? ani.y : groundAt(world, ani.x, ani.y, ani.z), ani.z, ani.yaw, { walk: ani.walk, go: ani.go, t: tSec + (ani.look || 0) * 3 + ani.id.charCodeAt(1) * 1.7, swim: ani.swim }, 1, lightShade(ani.x, ani.y + 1, ani.z), ani.swim ? 0 : ({ cow: .75, sheep: .56, goat: .5 })[ani.kind] || .3);
    for (const [k, q] of pets) if (!paused && close(q, 40) && inView(q)) drawCritter(dynAlpha, q.look.kind, q.look.col, q.x, q.y, q.z, q.yaw, { walk: q.walk, go: q.go, t: tSec + k, sit: q.wet ? 0 : q.sit, happy: q.happy > 0 }, 1.12, lightShade(q.x, q.y + 1, q.z), .34);
    if (outside) fair.draw(DRAW, dyn, dynAlpha, tSec, (kind, x, y, z, yaw, walk) => drawCritter(dynAlpha, kind, 0, x, y, z, yaw, { walk, go: 1, t: tSec }, 1.15, [1, 0], .4));
    for (const f of foesNow) if (f.alive && close(f, 26) && inView(f)) { const [a, b] = lightShade(f.x, f.y + 0.5, f.z), lit = f.flash > 0 ? 1.7 : 1; drawCritter(dynAlpha, f.kind, f.kind === 'slime' ? floorOf(f.z) % 4 : 0, f.x, f.y, f.z, f.yaw, { walk: f.walk, go: f.go, t: tSec + f.i }, 1.15, [Math.max(0.85, a) * lit, b + 0.12], .42); }
    if (nearHome) for (const sl of state.slimes) { if (!sl.alive || !close(sl, 26)) continue; pushShadowDisc(dynAlpha, sl.x, 3.0, sl.z, 0.48); const sq = 1+Math.sin(sl.phase*2)*0.08; pushSphere(dyn, sl.x, sl.y+0.32, sl.z, 0.40*sq, 0.32/sq, 0.40*sq, sl.color[0], sl.color[1], sl.color[2], 6, 9, 0.45); }
    if (outside && close({ x: 18.6, z: 25.4 }, 60)) pushBoat(dyn, 18.9, 8.62, 25.6, tSec, 0.72); if (atSea) { pushBoat(dyn, COVE_X + 51.6, 8.55, 80.5, tSec, 1.25); if (state.life.done.includes('t4')) { const lx = COVE_X + LIGHT[0] + 0.5, lz = LIGHT[1] + 0.5, y = coveAt(...LIGHT).top + 10.95; const a = tSec * 0.9; pushSphere(dyn, lx, y, lz, 0.42, 0.5, 0.42, 1, 0.92, 0.62, 8, 12, 1.6); for (const q of [0, 3.1416]) pushSphere(dyn, lx + Math.cos(a + q) * 0.5, y, lz + Math.sin(a + q) * 0.5, 0.22, 0.30, 0.22, 1, 0.98, 0.84, 6, 9, 2); } }
    if (outside && close({ x: 16, z: 16 }, 60)) pushRotatingWaterwheel(dyn, 15.8, 9.45, 16.5, tSec);
    if (placing) drawPlacing(dyn);
    for (const sp of activeSprinklers) { const a = tSec*4.5+sp.x; pushSphere(dyn, sp.x+0.5+Math.cos(a)*0.22, sp.y+0.56, sp.z+0.5+Math.sin(a)*0.22, 0.07, 0.06, 0.07, 0.96, 0.80, 0.34, 4, 6); pushSphere(dyn, sp.x+0.5-Math.cos(a)*0.22, sp.y+0.56, sp.z+0.5-Math.sin(a)*0.22, 0.07, 0.06, 0.07, 0.96, 0.80, 0.34, 4, 6); }
    if (fishing.active && fishing.bobber) { const by = fishing.bobber.y + (fishing.biting ? Math.sin(tSec*24)*0.12-0.06 : Math.sin(tSec*3)*0.03); pushSphere(dyn, fishing.bobber.x, by, fishing.bobber.z, 0.13, 0.13, 0.13, 0.96, 0.24, 0.22, 5, 7, 0.3); pushSphere(dyn, fishing.bobber.x, by+0.08, fishing.bobber.z, 0.10, 0.08, 0.10, 1, 1, 1, 4, 6, 0.3); }

    const dynF32 = dyn.data; gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dynF32, gl.DYNAMIC_DRAW); drawWorldBuffer(dynBuf, dynF32.length/13);

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    if (nearHome) drawWorldBuffer(homeShadowBuf, homeShadowVertCount); if (atSea) { drawWorldBuffer(coveShadowBuf, coveShadowCount); drawWorldBuffer(seaBuf, seaCount); }
    for (const m of nearby) drawWorldBuffer(m.shadow, m.shadowCount);
    if (dynAlpha.length > 0) { const daF32 = dynAlpha.data; gl.bindBuffer(gl.ARRAY_BUFFER, dynAlphaBuf); gl.bufferData(gl.ARRAY_BUFFER, daF32, gl.DYNAMIC_DRAW); drawWorldBuffer(dynAlphaBuf, daF32.length/13); }
    terrain.drawClear(frame);
    gl.depthMask(true); gl.enable(gl.CULL_FACE);

    // Outdoor particles (seasonal petals/snow, chimney smoke, sprinkler spray, buzzing bees, festival confetti!)
    if (skyView > 0.6) for (const p of ambientParticles) if (p.y > world.topAt(Math.floor(p.x), Math.floor(p.z)) + 1) pData.push(p.x, p.y, p.z, s.particleCol[0], s.particleCol[1], s.particleCol[2], viewSeasonIdx() === 3 ? 6.0 : 5.0);
    if (nearHome) for (const sm of smokeParticles) pData.push(sm.x, sm.y, sm.z, 0.95, 0.95, 0.97, 9.0 + (sm.y-15.5)*1.6);
    for (const sp of activeSprinklers) for (let k = 0; k < 4; k++) { const ang = tSec*4.5+k*1.57, r = ((tSec*1.6+k*0.25)%1.0)*(0.25+sp.r); pData.push(sp.x+0.5+Math.cos(ang)*r, sp.y+0.58+Math.sin(r*2.4)*0.35, sp.z+0.5+Math.sin(ang)*r, 0.65, 0.90, 1.0, 5.0); }
    // Bees go out to the flowers and back
    for (const bh of activeBeehives) for (let k = 0; k < 5; k++) { const u = (tSec * 0.11 + k * 0.2 + sRand(bh.x + bh.z)) % 1, out = Math.sin(u * Math.PI) * (2.2 + k * 0.9), way = k * 1.26 + Math.floor(tSec * 0.11 + k * 0.2) * 2.1, wob = tSec * 4 + k * 2; pData.push(bh.x + 0.5 + Math.cos(way) * out + Math.cos(wob) * 0.22, bh.y + 0.75 + Math.sin(u * Math.PI) * 0.5 + Math.sin(wob * 1.3) * 0.16, bh.z + 0.5 + Math.sin(way) * out + Math.sin(wob) * 0.22, 1.0, 0.82, 0.16, 6.5); }
    if (atm.daylight < 0.72 || state.festivalActive) if (nearHome && skyView > 0.6) for (const ff of fireflies) pData.push(ff.x, ff.y+Math.sin(ff.phase)*0.3, ff.z, 1.0, 0.92, 0.48, 6.5);
    for (const f of fires) for (let k = 0; k < 5; k++) { const u = (tSec * 0.7 + k * 0.2) % 1; pData.push(f.x + 0.5 + Math.sin(tSec * 3 + k * 2) * 0.12 * u, f.y + 0.4 + u * 1.3, f.z + 0.5 + Math.cos(tSec * 2.6 + k) * 0.12 * u, 1.0, 0.75 - u * 0.4, 0.3, 6 * (1 - u) + 1.5); }
    // Something to pick sparkles now and then
    for (const w of wildNow) if (w.type === 'forage') for (let k = 0; k < 2; k++) { const u = (tSec * 0.55 + k * 0.5 + w.turn) % 1; if (Math.hypot(w.x - player.x, w.z - player.z) < 30) pData.push(w.x + Math.cos(w.turn * 3 + k * 3) * 0.25, (w.gy ?? w.y) + 0.15 + u * 0.9, w.z + Math.sin(w.turn * 3 + k * 3) * 0.25, 1.0, 0.96, 0.70, 5.5 * Math.sin(u * 3.14)); }
    const blessed = bundlesDone(valley.shrine); if (nearHome) for (let k = 0; k < blessed * 4; k++) { const u = (tSec * 0.25 + k * 0.37) % 1, a = k * 2.4 + tSec * 0.4; pData.push(10.5 + Math.cos(a) * 1.3, 9 + u * 4, 7.5 + Math.sin(a) * 1.3, 0.86, 1.0, 0.62, 7 * Math.sin(u * 3.14)); }
    for (const p of burstParticles) pData.push(p.x, p.y, p.z, p.color[0], p.color[1], p.color[2], 7.5);

    // Outdoor floating labels
    for (const npc of state.npcs) {
      if (!npc.alive || Math.hypot(npc.x-player.x, npc.z-player.z) > 24) continue; const wants = life.readyFor(npc.id) ? '✅' : life.favorFor(npc.id) || !state.life.folk[npc.id].met ? '❗' : '';
      const pt = projectToScreen(lastVP, npc.x, npc.y+0.2+1.78*(npc.small||1), npc.z, canvas.clientWidth, canvas.clientHeight);
      if (pt && pt.x>-40 && pt.x<canvas.clientWidth+40 && pt.y>0 && pt.y<canvas.clientHeight)
        lblHtml += `<div class="floating-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-900/65 text-amber-50 border border-amber-100/20" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${wants} ${npc.name}</div>`;
    }
    for (const ani of state.animals) {
      if (Math.hypot(ani.x-player.x, ani.z-player.z) > 14) continue;
      const pt = projectToScreen(lastVP, ani.x, ani.y+1.05, ani.z, canvas.clientWidth, canvas.clientHeight);
      if (pt && pt.x>-40 && pt.x<canvas.clientWidth+40 && pt.y>0 && pt.y<canvas.clientHeight)
        lblHtml += `<div class="floating-label text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900/55 text-amber-100 border border-white/15" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${ANIMALS[ani.kind].icon} ${ani.name}${ani.readyDrop ? ` ${ITEMS[ANIMALS[ani.kind].gives].icon}!` : ''}</div>`;
    }
    for (const [k, tr] of valley.traps) { if (!tr.item) continue; const [x, y, z] = k.split(',').map(Number); if (Math.hypot(x - player.x, z - player.z) > 15) continue; const pt = projectToScreen(lastVP, x+0.5, y+0.75, z+0.5, canvas.clientWidth, canvas.clientHeight); if (pt) lblHtml += `<div class="floating-label text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-300 text-slate-950 shadow" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${item(tr.item).icon}${tr.n > 1 ? ` ×${tr.n}` : ''}</div>`; }
    for (const s of valley.sheds) { const n = state.animals.filter(a => a.home === s.id && a.readyDrop).length, at = shedBlocks(s).find(c => c[3] === B.NESTBOX); if (!n || Math.hypot(at[0] - player.x, at[2] - player.z) > 15) continue; const pt = projectToScreen(lastVP, at[0]+0.5, at[1]+1.25, at[2]+0.5, canvas.clientWidth, canvas.clientHeight); if (pt) lblHtml += `<div class="floating-label text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">🧺 ${n}</div>`; }
    for (const [kKey, keg] of kegs.entries()) {
      if (!keg.ready) continue; const [kx,ky,kz] = kKey.split(',').map(Number);
      if (Math.hypot(kx-player.x, kz-player.z) > 15) continue;
      const pt = projectToScreen(lastVP, kx+0.5, ky+1.25, kz+0.5, canvas.clientWidth, canvas.clientHeight);
      if (pt) lblHtml += `<div class="floating-label text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">🍾 Ready!</div>`;
    }
    for (const [bKey, bh] of beehives.entries()) {
      if (!bh.ready) continue; const [bx,by,bz] = bKey.split(',').map(Number);
      if (Math.hypot(bx-player.x, bz-player.z) > 15) continue;
      const pt = projectToScreen(lastVP, bx+0.5, by+1.3, bz+0.5, canvas.clientWidth, canvas.clientHeight);
      if (pt) lblHtml += `<div class="floating-label text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 shadow" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">🍯 Honey!</div>`;
    }
    if (state.festivalActive) {
      const pt = projectToScreen(lastVP, 24.5, 10.75, 20.5, canvas.clientWidth, canvas.clientHeight);
      if (pt && pt.x>-40 && pt.x<canvas.clientWidth+40 && pt.y>0 && pt.y<canvas.clientHeight)
        lblHtml += `<div class="floating-label text-xs font-bold px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 shadow-lg" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${s.festivalIcon} Festival Booth</div>`;
    }
  }

  // Hover readout
  hoveredHit = state.modalOpen ? null : pickTarget(mouseX, mouseY); if (hoveredHit && currentSlot().id === 'walk' && !touchMineMode && !useful(hoveredHit)) hoveredHit = null;
  const hoverPill = document.getElementById('hover-pill'), hoverText = document.getElementById('hover-text');
  if (hoveredHit) {
    hoverPill.classList.remove('hidden');
    if (hoveredHit.type === 'npc') hoverText.textContent = `${hoveredHit.entity.emoji} ${hoveredHit.entity.name}: tap to talk`;
    else if (hoveredHit.type === 'forage' || hoveredHit.type === 'bug') { const w = hoveredHit.type === 'bug' ? hoveredHit.entity.w : hoveredHit.entity, k = wild.kindOf(w); hoverText.textContent = `${k.icon} ${state.life.found[w.id] ? k.name : 'Something new!'}`; }
    else if (hoveredHit.type === 'animal') hoverText.textContent = `${ANIMALS[hoveredHit.entity.kind].icon} ${hoveredHit.entity.name}: tap to pet${hoveredHit.entity.readyDrop ? ' and collect' : ''}`;
    else if (hoveredHit.type === 'pet') hoverText.textContent = `${PET_KINDS[state.life.pet.kind][0]} ${state.life.pet.name}: tap for a pat`;
    else if (hoveredHit.type === 'foe') hoverText.textContent = `${FOES[hoveredHit.entity.kind].name}: tap to bonk`;
    else if (hoveredHit.type === 'slime') hoverText.textContent = `🟢 Cave Slime (HP ${hoveredHit.entity.hp}) — Tap to Bonk!`;
    else {
      const { x, y, z, block } = hoveredHit;
      const cropHere = crops.get(`${x},${y},${z}`) || crops.get(`${x},${y+1},${z}`);
      drawBlockOutline(x, y, z, [1.0, 0.95, 0.62, 0.9]);
      if (cropHere) {
        const def = CROPS[cropHere.id], ripe = cropHere.stage >= def.days;
        const gh = valley.underGlass(x, hoveredHit.type==='crop'?y:y+1, z);
        const sc = valley.hasNear(x, hoveredHit.type==='crop'?y:y+1, z, B.SCARECROW, 3);
        if (def.tree) hoverText.textContent = `${def.icon} ${def.name} tree${ripe ? ` • ${cropHere.stage - def.days + 1} to pick` : ''}`; else hoverText.textContent = `${def.icon} ${def.name} (${ripe?'RIPE! Tap to Harvest':`Stage ${cropHere.stage}/${def.days}`})${gh?' • 🪟':''}${sc?' • 🌾2×':''}`;
      } else if (block === B.KEG) {
        const k = kegs.get(`${x},${y},${z}`);
        hoverText.textContent = k&&k.ready ? '🍾 Artisan Keg — READY! Tap to Collect (175g)' : (k&&k.item ? `🛢️ Brewing ${item(k.item).name}...` : '🛢️ Artisan Keg — Tap to Brew!');
      } else if (block === B.BEEHIVE) {
        const bh = beehives.get(`${x},${y},${z}`);
        hoverText.textContent = bh&&bh.ready ? '🍯 Wooden Beehive — Honey READY! Tap to Collect' : '🐝 Wooden Beehive — Making Honey overnight';
      } else hoverText.textContent = BLOCK_NAMES[block] || 'Valley';
    }
  } else hoverPill.classList.add('hidden');

  if (raining() && !paused && skyView > 0.3) drawRain(tSec);

  // Render Particles
  if (pData.length > 0) {
    gl.useProgram(progPart); gl.uniformMatrix4fv(locPart.uVP, false, lastVP);
    const pf = new Float32Array(pData);
    gl.bindBuffer(gl.ARRAY_BUFFER, partBuf); gl.bufferData(gl.ARRAY_BUFFER, pf, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(locPart.aPos);   gl.vertexAttribPointer(locPart.aPos,   3, gl.FLOAT, false, 7*4, 0);
    gl.enableVertexAttribArray(locPart.aColor); gl.vertexAttribPointer(locPart.aColor, 3, gl.FLOAT, false, 7*4, 3*4);
    gl.enableVertexAttribArray(locPart.aSize);  gl.vertexAttribPointer(locPart.aSize,  1, gl.FLOAT, false, 7*4, 6*4);
    gl.drawArrays(gl.POINTS, 0, pf.length / 7);
    gl.disableVertexAttribArray(locPart.aPos); gl.disableVertexAttribArray(locPart.aColor); gl.disableVertexAttribArray(locPart.aSize);
  }

  if (state.indoor && !paused) { const [, d] = houseSize(valley.home.lv), pt = projectToScreen(lastVP, HOUSE_X + 4, HOUSE_Y + 0.4, HOUSE_Z + d - 0.5, canvas.clientWidth, canvas.clientHeight); if (pt && pt.x > 0 && pt.x < canvas.clientWidth && pt.y > 0 && pt.y < canvas.clientHeight) lblHtml += `<div class="floating-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-900/70 text-amber-100 border border-amber-200/25" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">🚪 Way out</div>`; }
  labelsLayer.innerHTML = lblHtml + friendLabels();
  requestAnimationFrame(renderFrame);
}

// =========================================================================
// 16. BOOTSTRAP
// =========================================================================
// Shows a different piece of land (another valley, or a fresh one)
function landChanged() {
  life.hall.begin(); terrain.clear(); player.seat = null; if (state.place === 'burrow' && collidesPlayer(player.x, player.y, player.z)) Object.assign(player, { x: 30.2, y: 3.001, z: 4.4, camY: null, seen: null }); freePlayer(); rebuildWorldMesh(); terrain.update(player.x, player.z, 400); updateHUD();
}

// ---- the character creator
// How you're moving right now. pace is set in updateSimulation: 0 standing still, 1 full speed
const myPose = (t) => { const p = player, k = 1 - Math.exp(-Math.min(0.1, Math.max(0, t - (p.posed ?? t))) * 14), near = (v, to) => (v || 0) + (to - (v || 0)) * k; p.posed = t; p.go = near(p.go, p.pace ? 1 : 0); p.run = near(p.run, p.pace || 0); p.air = near(p.air, p.onGround || Math.abs(p.vy) < 1.5 ? 0 : 1); return { walk: p.walkPhase, go: p.go, run: p.run, air: p.air, swing: p.swingTimer > 0, up: p.gliding, act: emoteNow(), bob: Math.sin(t * 2.8) * 0.008, t }; };
function setLook(l) { if (!l) return; state.look = l; if (link) link.saveStuff(true); saveNow(); online.saveLook(l); }
const wardrobe = () => creator.open({ look: state.look, done: setLook });
const creator = createCreator({ sfx: playSfx, opened() { closeModal(); stopFishing(); resetJoystick(); state.modalOpen = true; }, closed() { state.modalOpen = false; } });
const map = createMap({
  get state() { return state; }, world, player, toast: showToast, save: saveGame, trip: () => journey, walk: (s) => walkFar({ ...s, y: s.who && s.who.y }), places: () => [['The dock', 47.5, 83], ['The lighthouse', 66.5, 22], ['June\'s shop', 56.5, 55.5], ['Otto\'s', 38.5, 59.5], ['The old stone', 30.5, 36]].map(([name, x, z]) => ({ name, x: x + COVE_X, z })),
  folk: () => state.npcs.filter(n => n.alive && state.life.folk[n.id].met).map(n => ({ x: n.x, z: n.z, emoji: n.emoji, name: n.name, find: () => n.alive ? n : null })),
  friends: () => link ? [...link.people.values()].filter(q => q.at && ['valley', 'cove'].includes(placeOf(q.at[0], q.at[2]))).map(q => ({ x: q.at[0], z: q.at[2], name: q.name, find: () => q.at ? { x: q.at[0], z: q.at[2] } : null })) : [],
  opened() { closeModal(); stopFishing(); resetJoystick(); state.modalOpen = true; }, closed() { state.modalOpen = false; }
});
const stageBuf = gl.createBuffer(); let stageCount = 0;
function buildStage() {
  const a = []; pushCylinder(a, 0, -0.16, 0, 0.92, 1.02, 0.14, 0.52, 0.37, 0.25, 40); pushCylinder(a, 0, -0.05, 0, 1.03, 1.0, 0.05, 0.50, 0.74, 0.38, 40);
  for (let i = 0; i < 26; i++) { const t = i * 2.4, r = 0.62 + (i % 5) * 0.075, x = Math.cos(t) * r, z = Math.sin(t) * r; if (i % 4) pushCylinder(a, x, -0.01, z, 0.016, 0.003, 0.05 + (i % 3) * 0.022, 0.40, 0.66, 0.30, 5); else { pushCylinder(a, x, -0.01, z, 0.006, 0.005, 0.07, 0.36, 0.60, 0.28, 5); pushSphere(a, x, 0.07, z, 0.026, 0.016, 0.026, ...[[0.98, 0.72, 0.80], [1, 0.90, 0.50], [0.97, 0.97, 0.95]][i % 3], 4, 7); } }
  stageCount = a.length / 13; gl.bindBuffer(gl.ARRAY_BUFFER, stageBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
}
function drawCreator(dt, tSec) {
  if (!stageCount) buildStage(); const v = creator.view(dt), q = canvas.height / Math.max(1, canvas.clientHeight), w = Math.max(1, v.rect.width), h = Math.max(1, v.rect.height), soft = DYN_ALPHA; soft.length = 0;
  gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clearColor(0.62, 0.80, 0.86, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.viewport(Math.round(v.rect.left * q), Math.round((canvas.clientHeight - v.rect.bottom) * q), Math.round(w * q), Math.round(h * q));
  const fov = 0.46, fit = Math.max(v.fit, v.fit * 0.72 * h / w), far = fit / 2 / Math.tan(fov / 2), eye = [0, v.high + far * 0.10, -far], sun = [-0.42, 0.72, -0.62];
  const vp = mat4Mul(mat4Perspective(fov, w / h, 0.1, 40), mat4LookAt(eye, [0, v.high, 0], [0, 1, 0]));
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.useProgram(progWorld);
  gl.uniformMatrix4fv(locWorld.uVP, false, vp); gl.uniform1f(locWorld.uTime, tSec); gl.uniform1i(locWorld.uAtlas, 0); gl.uniform3fv(locWorld.uFogColor, [0.62, 0.80, 0.86]); gl.uniform2f(locWorld.uFog, 60, 90); placeAt(0, 0, 0, 1);
  gl.uniform3fv(locWorld.uSunDir, sun); gl.uniform3fv(locWorld.uSunWarmth, [1.04, 0.99, 0.92]); gl.uniform3fv(locWorld.uShadowTint, [1.06, 0.93, 0.92]); gl.uniform3fv(locWorld.uEyePos, eye); gl.uniform1f(locWorld.uDaylight, 1);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex); drawWorldBuffer(stageBuf, stageCount);
  drawPerson(soft, 0, 0, 0, v.turn, personFor(creator.look), { go: 0, bob: Math.sin(tSec * 2.8) * 0.008, t: tSec }, undefined, true);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, dynAlphaBuf); gl.bufferData(gl.ARRAY_BUFFER, soft.data, gl.DYNAMIC_DRAW); drawWorldBuffer(dynAlphaBuf, soft.length / 13); gl.depthMask(true);
}

// What online.js may do to the game
const online = createOnline({
  toast: showToast, modal: openModal, closeModal, closeMenu: closeMobileMenu, save: saveNow, keep, refresh() { updateHUD(); redrawChest(); life.redraw(); }, stuff: ownThings, wardrobe,
  pause(on) { paused = on; document.body.classList.toggle('at-door', on); if (on) { stopFishing(); resetJoystick(); closeModal(); } },

  startSolo() {
    const hello = () => showToast(state.seenDay || state.day > 1 ? `Welcome back to Turnip Bottom (Day ${state.day})!` : 'Welcome to Turnip Bottom! You have a letter: tap 📖, then Mail.', 'good');
    link = null; if (!soloLoaded) { valley.fresh(newSeed()); freshPlayer(); loadGame(); landChanged(); soloLoaded = true; }
    life.start(); updateHUD(); const ready = () => { const fresh = state.day === 1 && !state.seenDay && !life.started0(); if (!fresh) hello(); settledIn(); }; if (isMade(state.look)) return ready(); const known = online && online.look; if (known) { setLook(known); return ready(); } creator.open({ first: true, look: state.look || NEW_LOOK, done(l) { setLook(l); ready(); } });
  },
  enterShared(me, m) {
    stopFishing(); soloLoaded = false; const place = { ...player }, day = state.seenDay;
    valley.fromSave({ seed: m.seed, ...m.valley }, m.edits); if (m.slimes) valley.slimes = m.slimes.map(q => ({ ...q }));
    link = me; setClock(m.valley.minutes, m.offset);
    if (m.again) Object.assign(player, place); else { freshPlayer(); if (m.stuff) loadThings(m.stuff); else state.seenDay = state.day; }
    if (m.look) state.look = m.look;
    if (m.visit && !m.again) { Object.assign(player, { x: 13.5, y: 9.001, z: 20.6, yaw: 0.5, pitch: -0.24, camY: null, seen: null }); state.seenDay = state.day; life.travel(); }
    life.start(); if ((m.again ? day : state.seenDay) !== state.day) newDayForMe();
    landChanged();
    if (!m.again && m.look) settledIn();
    if (!m.again && !m.look) creator.open({ first: true, look: state.look, done(l) { setLook(l); settledIn(); } });      // someone from before there was a character creator
  },
  creator, leftShared() { link = null; stopPlacing(); life.back(); creator.close(); closeModal(); for (const id of ['btn-friends', 'chat-box', 'bed-banner', 'net-banner']) document.getElementById(id).classList.add('hidden'); },

  // Does an action here before the server has answered
  gift: gotGift, helped: helpedBy, giveTo: (uid, name) => life.screens.hand(uid, name), guestBook: () => life.screens.book(),
  guess(a, trusted, name) { const r = valley.apply(a, { trusted, guess: true, name }); if (r.ok) settle(valley.takeDelta()); return r; },
  // Loads what really happened
  changed(d) {
    if (!d) return; const blessedBefore = new Set(Object.keys(BUNDLES).filter(id => valley.blessed(id))); const fair = state.festivalActive, day = state.day; valley.load(d); if (d.v) setClock(d.v.minutes);
    settle(d); if (!fair && state.festivalActive && day === state.day) festivalBegins();
    if (d.b && !player.seat && collidesPlayer(player.x, player.y, player.z)) freePlayer();
    if (d.o) { life.check(); if (d.o.some(([id]) => valley.blessed(id))) for (const [id] of d.o) if (valley.blessed(id) && !blessedBefore.has(id)) { blessedBefore.add(id); playSfx('festival'); banner(BUNDLES[id].icon, BUNDLES[id].gift, BUNDLES[id].text); } life.redraw(); }
    if (d.x || d.m) redrawChest(); if (d.m) life.redraw(); if (d.v || d.a) updateHUD();
  },
  morning
});
// Which buildings the town has, in a list that only changes when one is finished
let builtList = [], builtFor = null; function townBuilt() { if (builtFor !== valley.town) { builtFor = valley.town; builtList = Object.keys(PROJECTS).filter(id => valley.has(id)); } return builtList; }
const bandOn = () => { const h = state.timeMinutes / 60; return !state.festivalActive && h >= BAND[0] && h < BAND[1] && bandNight(townBuilt(), state.day); };
function setClock(m, shift) { clock.m = m; clock.at = Date.now(); if (shift != null) clock.shift = shift; valley.minutes = m; }

const settings = createSettings({
  modal: openModal, close: closeModal, scroll(v) { if (v != null) modalCard.scrollTop = v; return modalCard.scrollTop; },
  quality(l) { sharp = [1, 1.35, 1.75, 2][l]; terrain.setRadius((smallScreen ? [4, 4, 5, 5] : [4, 5, 6, 7])[l]); }, volume(m, s) { loud = s; music.volume(m); if (audioCtx) sfxOut(); },
  touchShown: () => !document.getElementById('touch-controls').classList.contains('hidden'), toggleTouch() { touchOverride = document.getElementById('touch-controls').classList.contains('hidden'); syncTouchVisibility(); }
});
settings.apply();
const news = createNews({ modal: openModal, life: () => state.life });
// What the first-day guide points at: grass near you to dig, an empty bed, a dry bed, or a person
function guideSpot(what) {
  if (what === 'maren') { const n = state.npcs.find(q => q.id === 'maren'); return n && n.alive ? { x: n.x, y: n.y + 2.1, z: n.z } : { x: 24, y: 10, z: 21 }; } let best = null, far = 99;
  for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) { const x = Math.floor(player.x) + a, z = Math.floor(player.z) + b, id = getBlock(x, 8, z), bed = id === B.TILLED || id === B.WET_TILLED, has = crops.has(`${x},9,${z}`); if (getBlock(x, 9, z) !== B.AIR || x < 1 || x > 14 || z < 19 || z > 33) continue; if (what === 'grass' ? id !== B.GRASS : what === 'bed' ? !bed || has : id !== B.TILLED) continue; const d = Math.abs(Math.hypot(a, b) - 2.4); if (d < far) { far = d; best = { x: x + 0.5, y: 9.2, z: z + 0.5 }; } }
  return best;
}
const guide = createGuide({ get state() { return state; }, player, slots: getHotbarSlots, spot: guideSpot, screen: (x, y, z) => projectToScreen(lastVP, x, y, z, canvas.clientWidth, canvas.clientHeight), width: () => canvas.clientWidth, height: () => canvas.clientHeight, busy: () => state.modalOpen || creator.on || map.on || fishing.active, visiting: () => !!link && !link.role, sfx: playSfx, save: saveGame });
// Once you're in: show a new player around, or tell a returning one what changed
let towerAt = -1;
function settledIn() { const fresh = guide.start(); if (!state.modalOpen) news.greet(fresh); }
loadGame();
landChanged();
requestAnimationFrame(renderFrame);
online.start();

// Keep the time of day and position current, including when the tab or app is closed
setInterval(() => { if (!document.hidden) saveGame(); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.addEventListener('pagehide', saveNow);

// Test builds only: lets the browser tests see inside the game
if (__TEST__) window.__game = { TOWN: PROJECTS, rebuild: rebuildWorldMesh, closeModal, settings, guide, news, ferry, fair, doEmote, sitOn, heave, emoteNow, goFloor, hurtTest(n) { while (n-- && state.place === "burrow") hurt(player); }, get foes() { return foesNow; }, pets, get hearts() { return hearts; }, map, walkFar, get journey() { return journey; }, enterFarmhouse, exitFarmhouse, legsOf: (look) => { const d = drawn.get(personFor(look)); return d ? d.filter(q => /^(leg|shin)/.test(q[0])).map(q => q[1]) : null; }, tapAt, zoomTo, get trip() { return trip; }, get zoom() { return zoom; }, get eyeGap() { return eyeGap; }, creator, bodies, LOOKP: { readLook, writeLook, randomLook }, groundAt, life, wild, get wildNow() { return wildNow; }, fishing, hook, pickForage, swingNet, startFishing, whereIs, CROPS, ITEMS, item, get state() { return state; }, get link() { return link; }, valley, act, player, world, terrain, crops, kegs, beehives, B, pickTarget, interactTarget, digBlock, collidesPlayer, sleepNextDay, goHome, saveNow, selectSlot, getHotbarSlots, projectToScreen, get vp() { return lastVP; }, pack: ITEMS };
