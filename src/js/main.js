// Turnip Bottom: the game itself (screens, tools, villagers, controls, drawing).
import { B, NATURAL, NON_SOLID, WORLD_LIMIT, Y_MIN, hash3 } from './world.js';
import { Valley, BUILDS, PACK_KEYS, FIXTURES, MINUTES_PER_SECOND } from './valley.js';
import { createTerrain } from './terrain.js';
import { groundAt, cornerLift, underGround } from './mesher.js';
import { createOnline, lookColor, whyText, esc } from './online.js';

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
  [B.PLANKS]: 'Cedar Planks',
  [B.LEAVES]: 'Tree Canopy',
  [B.WATER]: 'Water (Fish or Refill)',
  [B.SAND]: 'Sand',
  [B.GLASS]: 'Conservatory Glass (Winter Shield)',
  [B.ROOF]: 'Terracotta Roof',
  [B.COPPER_ORE]: 'Copper Crystal Cluster',
  [B.IRON_ORE]: 'Silver-Iron Cluster',
  [B.GOLD_ORE]: 'Radiant Gold Cluster',
  [B.SHIPPING_BIN]: 'Shipping Chest (Tap to Sell All)',
  [B.TORCH]: 'Cozy Garden Lantern',
  [B.FURNACE]: 'Blacksmith Hearth (Forge & Upgrades)',
  [B.AWNING]: 'Market Canopy',
  [B.DOOR]: 'Farmhouse Door (Tap to Enter Interior!)',
  [B.HOUSE_PART]: 'Storybook Cottage',
  [B.SPRINKLER]: 'Copper Sprinkler (Auto-Waters 3×3!)',
  [B.KEG]: 'Artisan Keg (Brew 2.2× Goods!)',
  [B.BEEHIVE]: 'Wooden Beehive (Produces Honey Daily!)',
  [B.SCARECROW]: 'Cozy Scarecrow (2× Crop Yield nearby!)',
  [B.COOP]: 'Pasture Barn Coop (+1 Bonus Egg & Wool!)',
  [B.FESTIVAL_BOOTH]: '🎉 Seasonal Festival Booth (Tap to Celebrate!)',
  [B.CHEST]: 'Wooden Chest (Tap to Open)'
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

const CROPS_DB = {
  turnip:    { name: 'Spring Turnip',   icon: '🥬', sell: 45,  growDays: 2, body: [0.96, 0.90, 0.96], accent: [0.78, 0.44, 0.84], leaf: [0.34, 0.76, 0.38] },
  sunmelon:  { name: 'Sunmelon',        icon: '🍈', sell: 85,  growDays: 3, body: [0.99, 0.76, 0.24], accent: [0.94, 0.54, 0.16], leaf: [0.28, 0.68, 0.32] },
  pumpkin:   { name: 'Harvest Pumpkin', icon: '🎃', sell: 120, growDays: 3, body: [0.94, 0.46, 0.14], accent: [0.76, 0.32, 0.08], leaf: [0.36, 0.56, 0.24] },
  frostroot: { name: 'Frostroot',       icon: '❄️', sell: 75,  growDays: 2, body: [0.46, 0.86, 0.99], accent: [0.80, 0.96, 1.00], leaf: [0.72, 0.92, 0.98] }
};

const PACK_ITEMS = {
  turnip:    { name: 'Spring Turnip',    icon: '🥬', sell: 45,  cat: 'crop',    artisan: 'Turnip Pickles' },
  sunmelon:  { name: 'Sunmelon',         icon: '🍈', sell: 85,  cat: 'crop',    artisan: 'Sunmelon Wine' },
  pumpkin:   { name: 'Harvest Pumpkin',  icon: '🎃', sell: 120, cat: 'crop',    artisan: 'Spiced Pumpkin Jam' },
  frostroot: { name: 'Frostroot',        icon: '❄️', sell: 75,  cat: 'crop',    artisan: 'Frost Tonic' },
  egg:       { name: 'Farm Egg',         icon: '🥚', sell: 55,  cat: 'farm',    artisan: 'Golden Mayo' },
  wool:      { name: 'Fluffy Wool',      icon: '🧶', sell: 110, cat: 'farm',    artisan: 'Cozy Woven Scarf' },
  honey:     { name: 'Wildflower Honey', icon: '🍯', sell: 90,  cat: 'farm',    artisan: 'Golden Honey Mead' },
  trout:     { name: 'Brook Trout',      icon: '🐟', sell: 60,  cat: 'fish',    artisan: 'Smoked Trout' },
  koi:       { name: 'Golden Koi',       icon: '🐠', sell: 135, cat: 'fish',    artisan: 'Royal Koi Roe' },
  copper:    { name: 'Copper Ore',       icon: '🟠', sell: 25,  cat: 'ore' },
  iron:      { name: 'Iron Ore',         icon: '⚪', sell: 50,  cat: 'ore' },
  gold:      { name: 'Gold Ore',         icon: '🟡', sell: 95,  cat: 'ore' },
  jelly:     { name: 'Cave Slime Jelly', icon: '🟢', sell: 45,  cat: 'ore' },
  artisan:   { name: 'Artisan Reserve',  icon: '🍾', sell: 175, cat: 'artisan' },
  meal_veg:  { name: 'Veggie Medley',    icon: '🥗', sell: 95,  cat: 'meal', energy: 60 },
  meal_egg:  { name: 'Sunny Omelette',   icon: '🍳', sell: 110, cat: 'meal', energy: 75 },
  meal_fish: { name: 'Grilled Trout',    icon: '🍱', sell: 135, cat: 'meal', energy: 90 },
  meal_feast:{ name: 'Honey Glazed Feast',icon:'🍲', sell: 215, cat: 'meal', energy: 100 }
};

// =========================================================================
// 2. SOUND SYNTHESIZER
// =========================================================================
let audioCtx = null, muted = false;
function playSfx(type) {
  if (muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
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
    selectedSlot: 0, selectedId: 'hoe', modalOpen: false,
    indoor: false,
    festivalEnteredToday: false,
    festivalTreatToday: false,
    lastPrizeSeason: -1,
    look: 0, seenDay: 0,
    tools: { canLevel: 1, pickLevel: 1 },
    inv: {
      seeds: 6, planks: 16, cobble: 16, glass: 8,
      dirt: 0, sand: 0, sprinklers: 1, beehives: 1, scarecrows: 1, kegs: 0, coops: 0, torches: 6, chests: 1,
      pack: {
        turnip: 1, sunmelon: 0, pumpkin: 0, frostroot: 0,
        egg: 1, wool: 0, honey: 0, trout: 0, koi: 0,
        copper: 0, iron: 0, gold: 0, jelly: 0, artisan: 0,
        meal_veg: 0, meal_egg: 0, meal_fish: 0, meal_feast: 0
      }
    },
    stats: {
      harvested: 0, minedOres: 0, placedBlocks: 0, greenhouseCrops: 0,
      fished: 0, petted: 0, brewed: 0, slimesBonked: 0, cooked: 0, festivalsWon: 0, farthest: 0, deepest: 0
    },
    npcs: [
      {
        id: 'maren', name: 'Maren', role: 'Carpenter & Mayor', emoji: '🪵',
        x: 22.4, y: 9.0, z: 18.6, homeX: 22.4, homeZ: 18.6, vx: 0, vz: 0, yaw: 0.5, walkTimer: 1.8,
        hearts: 1, giftedToday: false, fav: 'planks',
        shirt: [0.22, 0.56, 0.58], apron: [0.68, 0.48, 0.30], pants: [0.26, 0.28, 0.36],
        hair: [0.46, 0.25, 0.14], skin: [0.96, 0.82, 0.70], hat: 'bandana', hatCol: [0.86, 0.38, 0.32],
        lines: [
          "Welcome to Turnip Bottom! Yes, that's the real name. The founders had one good turnip and no imagination.",
          "Every 4th day there's a festival in Turnip Square. The prize money is real. The judges are mostly asleep.",
          "Dig anywhere you like! Just not under my house. I've seen how you swing that pickaxe."
        ]
      },
      {
        id: 'pip', name: 'Pip', role: 'Botanist & Rancher', emoji: '🌱',
        x: 24.8, y: 9.0, z: 24.0, homeX: 24.8, homeZ: 24.0, vx: 0, vz: 0, yaw: 1.5, walkTimer: 2.2,
        hearts: 1, giftedToday: false, fav: 'crop',
        shirt: [0.34, 0.68, 0.40], apron: [0.94, 0.90, 0.78], pants: [0.42, 0.32, 0.22],
        hair: [0.88, 0.68, 0.28], skin: [0.98, 0.85, 0.75], hat: 'sunhat', hatCol: [0.95, 0.84, 0.52],
        lines: [
          "Build a Barn Coop and Clover and Mallow will drop extra Eggs and Wool. They won't thank you, but I will.",
          'Beehives make Honey overnight. Honey makes a Glazed Feast. A Glazed Feast makes me your best friend.',
          'The fish bite at the pier, the brook and out on the river. I say hello to them. They never say it back. Rude.'
        ]
      },
      {
        id: 'bram', name: 'Bram', role: 'Blacksmith & Miner', emoji: '⚒️',
        x: 26.2, y: 9.0, z: 12.8, homeX: 26.2, homeZ: 12.8, vx: 0, vz: 0, yaw: -1.6, walkTimer: 2.6,
        hearts: 1, giftedToday: false, fav: 'ore',
        shirt: [0.64, 0.28, 0.24], apron: [0.32, 0.24, 0.20], pants: [0.22, 0.22, 0.26],
        hair: [0.24, 0.19, 0.17], skin: [0.88, 0.70, 0.58], hat: 'beard', hatCol: [0.24, 0.19, 0.17],
        lines: [
          "Copper's near the top, iron's under that, and gold's way down deep. So is my good hammer. Don't ask.",
          "Take lanterns if you go digging! It's darker down there than my cooking.",
          'The Copper Watering Can waters three beds at once. Three! I cried when I made it. Tell nobody.'
        ]
      }
    ]
  };
  for (const [k, from] of Object.entries(FROM_VALLEY)) Object.defineProperty(st, k, { get: () => valley[from], set: (v) => { valley[from] = v; } });
  Object.defineProperty(st, 'thirdPerson', { get: () => thirdView, set: (v) => { thirdView = !!v; cameraLabels(); } });
  return st;
}

let state = createDefaultState();
const clock = { m: 500, at: 0, shift: 0 };  // shared time: minutes at a moment, and how far this phone's clock is off the server's
let paused = false, soloLoaded = true;      // paused = a front-door screen is showing
let previewSeason = null; // looks only: never saved, never affects crops, prices or festivals
function viewSeasonIdx() { return previewSeason === null ? state.seasonIdx : previewSeason; }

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
    look: state.look, seenDay: state.seenDay, indoor: state.indoor,
    player: { x: player.x, y: player.y, z: player.z, yaw: player.yaw, pitch: player.pitch },
    npcs: state.npcs.map(n => ({ id: n.id, hearts: n.hearts, giftedToday: n.giftedToday }))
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
  for (const sn of st.npcs || []) { const t = state.npcs.find(n => n.id === sn.id); if (t) { t.hearts = sn.hearts; t.giftedToday = sn.giftedToday; } }
  const sp = st.player;
  if (sp && [sp.x, sp.y, sp.z, sp.yaw, sp.pitch].every(Number.isFinite)) { Object.assign(player, { x: sp.x, y: sp.y, z: sp.z, yaw: sp.yaw, pitch: sp.pitch }); state.indoor = !!st.indoor; }
}
function freshPlayer() {
  state = createDefaultState(); previewSeason = null;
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
    const v = valley.toSave();
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      gen: v.gen, seed: v.seed, edits: world.saveEdits(), crops: v.crops, kegs: v.kegs, beehives: v.hives, chests: v.chests,
      state: { ...ownThings(), day: v.day, seasonIdx: v.season, timeMinutes: v.minutes, festivalActive: v.festival, animals: v.animals }
    }));
  } catch (_) {}
}

function loadGame() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!p || !p.state || !p.seed) return false;
    const st = p.state, brewing = (name) => Object.keys(PACK_ITEMS).find(k => PACK_ITEMS[k].artisan === name) || null;   // older saves kept the brew's name
    valley.fromSave({
      seed: p.seed, day: st.day, season: st.seasonIdx, minutes: st.timeMinutes, festival: st.festivalActive, animals: st.animals, crops: p.crops, hives: p.beehives, chests: p.chests,
      kegs: (p.kegs || []).map(([k, v]) => [k, { item: v.item || (v.itemName ? brewing(v.itemName) : null), ready: !!v.ready }])
    }, p.edits);
    freshPlayer(); loadThings(st); return true;
  } catch (_) { return false; }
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
  const paintFace = (tile, beard) => {
    drawTile(tile, (c, S) => {
      c.clearRect(0, 0, S, S);
      [20, 44].forEach(ex => {
        c.fillStyle = '#241c1a'; c.beginPath(); c.ellipse(ex, 26, 4.5, 5.6, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex - 1.5, 24, 1.9, 0, Math.PI * 2); c.fill();
      });
      c.fillStyle = 'rgba(244, 118, 122, 0.50)';
      c.beginPath(); c.ellipse(12, 36, 5.8, 3.2, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(52, 36, 5.8, 3.2, 0, 0, Math.PI * 2); c.fill();
      if (beard) {
        c.fillStyle = '#3c2c26'; c.beginPath(); c.roundRect(11, 41, 42, 18, 9); c.fill();
        c.strokeStyle = '#f8e4d8'; c.lineWidth = 2.8; c.lineCap = 'round';
        c.beginPath(); c.arc(32, 46, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      } else {
        c.strokeStyle = '#6c4238'; c.lineWidth = 3.0; c.lineCap = 'round';
        c.beginPath(); c.arc(32, 36, 7.2, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
      }
    });
  };
  paintFace(T.FACE_SMILE, false);
  paintFace(T.FACE_BEARD, true);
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
  varying vec3 vNormal; varying vec2 vUv; varying vec3 vColor; varying float vGlow; varying float vFlags; varying float vDist; varying vec3 vWorldPos;
  void main() {
    vec3 pos = aPos * uPlace.w + uPlace.xyz;
    if (aFlags > 1.5 && aFlags < 2.5) {
      pos.x += sin(uTime * 2.0 + pos.x * 0.7 + pos.z * 0.55) * 0.055;
      pos.z += cos(uTime * 1.7 + pos.z * 0.65) * 0.03;
    } else if (aFlags > 0.5 && aFlags < 1.5) {
      pos.y += sin(uTime * 2.4 + pos.x * 1.3 + pos.z * 1.1) * 0.02;
    }
    gl_Position = uVP * vec4(pos, 1.0);
    vNormal = aNormal; vUv = aUv; vColor = aColor; vGlow = aGlow; vFlags = aFlags; vDist = gl_Position.w; vWorldPos = pos;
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
  void main() {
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
    vec3 lightCol = mix(mix(uShadowTint * 0.58, uShadowTint * 0.92, N.y * 0.5 + 0.5), uSunWarmth * 1.04, smoothstep(-0.35, 0.85, ndl));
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
const locWorld = { aPos: gl.getAttribLocation(progWorld,'aPos'), aNormal: gl.getAttribLocation(progWorld,'aNormal'), aUv: gl.getAttribLocation(progWorld,'aUv'), aColor: gl.getAttribLocation(progWorld,'aColor'), aGlow: gl.getAttribLocation(progWorld,'aGlow'), aFlags: gl.getAttribLocation(progWorld,'aFlags'), uVP: gl.getUniformLocation(progWorld,'uVP'), uTime: gl.getUniformLocation(progWorld,'uTime'), uAtlas: gl.getUniformLocation(progWorld,'uAtlas'), uFogColor: gl.getUniformLocation(progWorld,'uFogColor'), uFog: gl.getUniformLocation(progWorld,'uFog'), uPlace: gl.getUniformLocation(progWorld,'uPlace'), uSunDir: gl.getUniformLocation(progWorld,'uSunDir'), uSunWarmth: gl.getUniformLocation(progWorld,'uSunWarmth'), uShadowTint: gl.getUniformLocation(progWorld,'uShadowTint'), uEyePos: gl.getUniformLocation(progWorld,'uEyePos'), uDaylight: gl.getUniformLocation(progWorld,'uDaylight') };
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
const indoorBuf = gl.createBuffer();
const dynBuf = gl.createBuffer(), dynAlphaBuf = gl.createBuffer(), lineBuf = gl.createBuffer(), partBuf = gl.createBuffer();
let homeVertCount = 0, homeShadowVertCount = 0, indoorVertCount = 0;

// =========================================================================
// 7. SMOOTH 3D PRIMITIVES + COZY FARMHOUSE INTERIOR MESH!
// =========================================================================
function tileUV(tileIdx) {
  const u0 = (tileIdx % ATLAS_GRID + 0.25) / ATLAS_GRID, v0 = (Math.floor(tileIdx / ATLAS_GRID) + 0.25) / ATLAS_GRID, e = 0.004 / ATLAS_GRID, d = 0.5 / ATLAS_GRID;
  return [u0 + e, v0 + e, u0 + d - e, v0 + d - e];
}
function pushVert(arr, x, y, z, nx, ny, nz, u, v, r, g, b, glow = 0, flags = 0) { arr.push(x, y, z, nx, ny, nz, u, v, r, g, b, glow, flags); }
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
function pushSphere(arr, cx, cy, cz, rx, ry, rz, r, g, bCol, rings = 6, segs = 10, glow = 0, flags = 0) {
  const [u0, v0, u1, v1] = tileUV(T.WHITE), um = (u0+u1)*0.5, vm = (v0+v1)*0.5;
  for (let i = 0; i < rings; i++) {
    const t0 = (i/rings)*Math.PI, t1 = ((i+1)/rings)*Math.PI;
    for (let j = 0; j < segs; j++) {
      const p0 = (j/segs)*Math.PI*2, p1 = ((j+1)/segs)*Math.PI*2;
      const pt = (th, ph) => { const nx = Math.sin(th)*Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th)*Math.sin(ph); return [cx+nx*rx, cy+ny*ry, cz+nz*rz, nx, ny, nz]; };
      const a = pt(t0, p0), b = pt(t1, p0), c = pt(t1, p1), d = pt(t0, p1);
      if (i > 0) { pushVert(arr, a[0],a[1],a[2], a[3],a[4],a[5], um,vm, r,g,bCol, glow, flags); pushVert(arr, d[0],d[1],d[2], d[3],d[4],d[5], um,vm, r,g,bCol, glow, flags); pushVert(arr, b[0],b[1],b[2], b[3],b[4],b[5], um,vm, r,g,bCol, glow, flags); }
      if (i < rings - 1) { pushVert(arr, d[0],d[1],d[2], d[3],d[4],d[5], um,vm, r,g,bCol, glow, flags); pushVert(arr, c[0],c[1],c[2], c[3],c[4],c[5], um,vm, r,g,bCol, glow, flags); pushVert(arr, b[0],b[1],b[2], b[3],b[4],b[5], um,vm, r,g,bCol, glow, flags); }
    }
  }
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
  const at = (px, pz) => [px, (state.indoor ? y : y + Math.max(-0.7, Math.min(0.7, groundAt(world, px, y, pz) - groundAt(world, x, y, z)))) + 0.035, pz];      // lies along the slope
  pushQuad(shArr, at(x-rad, z+rad), at(x+rad, z+rad), at(x+rad, z-rad), at(x-rad, z-rad), T.SHADOW, 1, 1, 1, 0, 3, [0,1,0]);
}

// Build Enterable 3D Farmhouse Interior Room (8x8 cozy cottage with Bed, Cooking Stove, Fireplace, Rug & Exit Door!)
function buildIndoorMesh() {
  const arr = [];
  // Honey-cedar floor tiles
  for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) {
    pushQuad(arr, [x, 0, z+1], [x+1, 0, z+1], [x+1, 0, z], [x, 0, z], T.PLANKS, 0.96, 0.92, 0.88, 0.45, 0, [0,1,0]);
  }
  // Woven crimson-and-gold center rug!
  pushQuad(arr, [2.4, 0.02, 5.4], [5.6, 0.02, 5.4], [5.6, 0.02, 2.6], [2.4, 0.02, 2.6], T.RUG, 1, 1, 1, 0.45, 0, [0,1,0]);
  // Cream plaster interior walls (facing inward!) + warm wood rafters
  pushQuad(arr, [0,0,0], [8,0,0], [8,4.6,0], [0,4.6,0], T.PLASTER, 1, 0.98, 0.95, 0.45, 0, [0,0,1]); // North wall
  pushQuad(arr, [0,0,8], [0,0,0], [0,4.6,0], [0,4.6,8], T.PLASTER, 0.96, 0.94, 0.90, 0.40, 0, [1,0,0]); // West wall
  pushQuad(arr, [8,0,0], [8,0,8], [8,4.6,8], [8,4.6,0], T.PLASTER, 0.96, 0.94, 0.90, 0.40, 0, [-1,0,0]); // East wall
  pushQuad(arr, [8,0,8], [0,0,8], [0,4.6,8], [8,4.6,8], T.PLASTER, 0.94, 0.92, 0.88, 0.35, 0, [0,0,-1]); // South wall
  // Exposed timber ceiling beams
  [2, 4, 6].forEach(z => pushBox(arr, 0, 4.3, z-0.14, 8, 4.6, z+0.14, T.PLANKS, 0.72, 0.56, 0.40, 0.3));

  // Glowing Stone Fireplace (North Center x:3..5, z:0..0.9)
  pushBox(arr, 2.9, 0, 0.02, 5.1, 2.6, 0.85, T.COBBLE, 0.96, 0.94, 0.90, 0.65);
  pushBox(arr, 3.3, 2.6, 0.02, 4.7, 4.6, 0.72, T.COBBLE, 0.92, 0.90, 0.86, 0.45);
  pushBox(arr, 2.75, 2.5, 0.02, 5.25, 2.72, 1.05, T.PLANKS, 0.80, 0.62, 0.44, 0.6); // Mantel
  pushQuad(arr, [3.35, 0.05, 0.88], [4.65, 0.05, 0.88], [4.65, 1.45, 0.88], [3.35, 1.45, 0.88], T.HEARTH, 1, 1, 1, 1.35, 0, [0,0,1]);

  // Sunlit North-West Window
  pushBox(arr, 0.8, 1.4, 0.01, 2.2, 2.8, 0.14, T.LANTERN, 0.95, 0.98, 1.0, 0.85);

  // 🍳 COZY COOKING STOVE (North-East x:5.5..7.2, z:0.15..1.35)
  pushBox(arr, 5.5, 0, 0.15, 7.2, 0.95, 1.30, T.WHITE, 0.28, 0.30, 0.34, 0.45); // cast-iron stove body
  pushBox(arr, 5.45, 0.95, 0.10, 7.25, 1.06, 1.35, T.WHITE, 0.22, 0.23, 0.26, 0.45); // stove top
  pushCylinder(arr, 6.0, 1.06, 0.72, 0.26, 0.28, 0.34, 0.78, 0.42, 0.22, 10, 0.6); // copper stew pot!
  pushSphere(arr, 6.0, 1.38, 0.72, 0.24, 0.08, 0.24, 0.96, 0.76, 0.28, 5, 8, 0.75); // golden soup simmering
  pushCylinder(arr, 6.75, 1.06, 0.72, 0.22, 0.22, 0.08, 0.20, 0.20, 0.22, 10, 0.4); // skillet
  pushQuad(arr, [5.85, 0.18, 1.32], [6.85, 0.18, 1.32], [6.85, 0.78, 1.32], [5.85, 0.78, 1.32], T.HEARTH, 1, 1, 1, 0.9, 0, [0,0,1]);

  // 🛏️ COZY QUILTED FARMHOUSE BED (West wall x:0.2..2.2, z:2.6..4.8)
  pushBox(arr, 0.2, 0, 2.6, 2.2, 0.45, 4.8, T.PLANKS, 0.86, 0.68, 0.48, 0.4); // timber frame
  pushBox(arr, 0.15, 0, 2.55, 0.35, 1.45, 4.85, T.PLANKS, 0.78, 0.58, 0.38, 0.4); // headboard
  pushBox(arr, 0.35, 0.45, 2.68, 2.15, 0.72, 4.72, T.WHITE, 0.98, 0.96, 0.92, 0.45); // mattress
  pushBox(arr, 0.95, 0.46, 2.64, 2.18, 0.78, 4.76, T.ROOF, 0.96, 0.84, 0.82, 0.48); // quilted blanket!
  pushSphere(arr, 0.65, 0.80, 3.25, 0.24, 0.14, 0.40, 1.0, 0.98, 0.95, 5, 8, 0.45); // fluffy pillow 1
  pushSphere(arr, 0.65, 0.80, 4.15, 0.24, 0.14, 0.40, 1.0, 0.98, 0.95, 5, 8, 0.45); // fluffy pillow 2

  // Cozy Wooden Table & Glowing Table Lantern (East wall x:6.5..7.6, z:3.4..5.2)
  pushBox(arr, 6.5, 0.75, 3.4, 7.6, 0.88, 5.2, T.PLANKS, 0.92, 0.78, 0.62, 0.45);
  [[6.65,3.55],[7.45,3.55],[6.65,5.05],[7.45,5.05]].forEach(([lx,lz]) => pushCylinder(arr, lx, 0, lz, 0.06, 0.06, 0.75, 0.58, 0.38, 0.22, 6, 0.4));
  pushBox(arr, 6.9, 0.88, 4.1, 7.22, 1.24, 4.42, T.LANTERN, 1, 0.98, 0.90, 1.3);

  // 🚪 EXIT DOOR (South Wall x:3.2..4.8, z:7.92)
  pushQuad(arr, [4.75, 0.02, 7.95], [3.25, 0.02, 7.95], [3.25, 2.35, 7.95], [4.75, 2.35, 7.95], T.DOOR, 1, 1, 1, 0.5, 0, [0,0,-1]);

  const f32 = new Float32Array(arr);
  gl.bindBuffer(gl.ARRAY_BUFFER, indoorBuf);
  gl.bufferData(gl.ARRAY_BUFFER, f32, gl.STATIC_DRAW);
  indoorVertCount = f32.length / 13;
}

function pushStorybookCottage(arr, shArr, x0, y0, z0, w, d, wallH, roofH, doorSide, hasChimney, tl) {
  const x1 = x0+w, z1 = z0+d, yTop = y0+wallH, ov = 0.55, cx = (x0+x1)*0.5, cz = (z0+z1)*0.5;
  pushShadowDisc(shArr, cx, y0, cz, w*0.72);
  pushBox(arr, x0-0.08, y0-0.1, z0-0.08, x1+0.08, y0+0.45, z1+0.08, T.COBBLE, 0.96, 0.95, 0.92, tl);
  pushBox(arr, x0, y0+0.45, z0, x1, yTop, z1, T.PLASTER, 1, 1, 1, tl);
  [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([px,pz]) => pushCylinder(arr, px, y0, pz, 0.16, 0.16, wallH+0.05, 0.52, 0.34, 0.21, 8, tl));
  pushBox(arr, x0-0.12, yTop-0.18, z0-0.12, x1+0.12, yTop+0.06, z1+0.12, T.PLANKS, 0.84, 0.72, 0.58, tl);
  const peakY = yTop+roofH, eaveY = yTop-0.22, rx0 = x0-ov, rx1 = x1+ov, rz0 = z0-ov, rz1 = z1+ov, thick = 0.22;
  pushTri(arr, [x0,yTop,z1], [x1,yTop,z1], [cx,peakY,z1], T.PLASTER, 0.98, 0.96, 0.92, tl, 0, [0,0,1]);
  pushTri(arr, [x1,yTop,z0], [x0,yTop,z0], [cx,peakY,z0], T.PLASTER, 0.98, 0.96, 0.92, tl, 0, [0,0,-1]);
  pushQuad(arr, [rx0,eaveY,rz1], [cx,peakY+thick,rz1], [cx,peakY+thick,rz0], [rx0,eaveY,rz0], T.ROOF, 1, 1, 1, tl);
  pushQuad(arr, [rx0,eaveY-thick,rz0], [cx,peakY,rz0], [cx,peakY,rz1], [rx0,eaveY-thick,rz1], T.PLANKS, 0.65, 0.52, 0.40, tl);
  pushQuad(arr, [cx,peakY+thick,rz1], [rx1,eaveY,rz1], [rx1,eaveY,rz0], [cx,peakY+thick,rz0], T.ROOF, 1, 1, 1, tl);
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
function lightShade(x, y, z) { const [sky, lamp] = world.lightAt(x, y, z); return [Math.min(1, Math.max(0.5, sky * sky) + lamp * 0.7), lamp * 0.32 * (1 - sky * 0.6)]; }
function shadeFrom(arr, start, x, y, z) {
  const [f, glow] = lightShade(x, y, z); if (f > 0.99 && glow < 0.01) return;
  for (let i = start; i < arr.length; i += 13) { if (arr[i + 11] < 0.5) { arr[i + 8] *= f; arr[i + 9] *= f; arr[i + 10] *= f; arr[i + 11] += glow; } }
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
  if (b === B.CHEST) {
    pushShadowDisc(sh, x+0.5, y, z+0.5, 0.6);
    pushBox(op, x+0.10, y, z+0.18, x+0.90, y+0.46, z+0.82, T.PLANKS, 0.86, 0.62, 0.40, tl);
    pushBox(op, x+0.07, y+0.46, z+0.15, x+0.93, y+0.70, z+0.85, T.PLANKS, 0.98, 0.76, 0.50, tl);
    for (const px of [0.20, 0.70]) pushBox(op, x+px, y, z+0.13, x+px+0.10, y+0.72, z+0.87, T.WHITE, 0.40, 0.36, 0.36, tl);
    for (const fz of [0.10, 0.84]) pushBox(op, x+0.44, y+0.36, z+fz, x+0.56, y+0.54, z+fz+0.06, T.WHITE, 0.96, 0.78, 0.30, 0.2); return;
  }
  if (b === B.SPRINKLER) {
    out.sprinklers.push({ x, y, z });
    pushCylinder(op, x+0.5, y, z+0.5, 0.22, 0.14, 0.28, 0.82, 0.46, 0.24, 8, tl);
    pushCylinder(op, x+0.5, y+0.28, z+0.5, 0.07, 0.07, 0.26, 0.92, 0.76, 0.34, 8, tl); return;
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
  if (b === B.WOOD) pushCylinder(op, x+0.5, y, z+0.5, 0.34, 0.32, 1.0, 0.56, 0.38, 0.24, 10, tl);
}
const FARM_OBJECTS = new Set([B.TORCH, B.SHIPPING_BIN, B.KEG, B.SPRINKLER, B.BEEHIVE, B.SCARECROW, B.COOP, B.FESTIVAL_BOOTH, B.WOOD, B.CHEST]);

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
  const def = CROPS_DB[c.id], ratio = Math.min(1, c.stage / def.growDays), tl = 0;
  if (c.stage === 0) {
    pushSphere(op, cx+0.36, cy+0.06, cz+0.38, 0.08, 0.05, 0.08, 0.88, 0.76, 0.46, 4, 6, tl);
    pushSphere(op, cx+0.62, cy+0.06, cz+0.60, 0.08, 0.05, 0.08, 0.88, 0.76, 0.46, 4, 6, tl);
  } else if (ratio < 1) {
    const h = 0.26 + ratio*0.24;
    pushCylinder(op, cx+0.5, cy, cz+0.5, 0.06, 0.04, h, def.leaf[0], def.leaf[1], def.leaf[2], 6, tl, 2);
    pushSphere(op, cx+0.36, cy+h, cz+0.5, 0.18, 0.08, 0.12, def.leaf[0]*1.08, def.leaf[1]*1.08, def.leaf[2], 4, 6, tl, 2);
    pushSphere(op, cx+0.64, cy+h, cz+0.5, 0.18, 0.08, 0.12, def.leaf[0]*1.04, def.leaf[1]*1.06, def.leaf[2], 4, 6, tl, 2);
  } else {
    pushSphere(op, cx+0.5, cy+0.26, cz+0.5, 0.30, 0.25, 0.30, def.body[0], def.body[1], def.body[2], 6, 9, tl);
    pushSphere(op, cx+0.5, cy+0.42, cz+0.5, 0.19, 0.11, 0.19, def.accent[0], def.accent[1], def.accent[2], 5, 8, tl);
    [0, 1.57, 3.14, 4.71].forEach(ang => pushSphere(op, cx+0.5+Math.cos(ang)*0.18, cy+0.58, cz+0.5+Math.sin(ang)*0.18, 0.16, 0.09, 0.12, def.leaf[0], def.leaf[1], def.leaf[2], 4, 6, tl, 2));
  }
}

// Everything in one chunk that isn't a plain block
function buildDecor(cx, cz) {
  const out = { op: [], sh: [], sprinklers: [], hives: [], trees: [] }, { op, sh } = out, s = SEASONS[viewSeasonIdx()], c = world.chunk(cx, cz), x0 = cx * 16, z0 = cz * 16;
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
  for (let k = 4; k < 6; k++) {
    const snow = viewSeasonIdx() === 3 ? 0.45 : 0, c = [0.20 + snow * 0.6, 0.46 + snow * 0.42, 0.34 + snow * 0.62], h = k === 4 ? 1 : 1.25;
    for (const [slot, segs] of [[k, 9], [k + 8, 5]]) {
      const a = []; pushCylinder(a, 0, -0.2, 0, 0.26, 0.18, 1.3, 0.44, 0.30, 0.20, segs - 1, 0, 0, false);
      [[0.85, 1.45, 1.5], [1.75, 1.15, 1.4], [2.6, 0.8, 1.35]].forEach(([y, r, t], i) => { const m = 0.9 + i * 0.1; pushCylinder(a, 0, y * h, 0, r, 0.02, t * h, c[0] * m, c[1] * m, c[2] * m, segs, 0, 2, false); pushCylinder(a, 0, y * h - 0.02, 0, 0.1, r, 0.03, c[0] * 0.6, c[1] * 0.6, c[2] * 0.6, segs, 0, 2, false); });
      save(slot, a);
    }
  }
}

// The cottages, forge, market stall, bridge rails and festival decorations
function buildHomeMesh() {
  const op = [], sh = [], s = SEASONS[viewSeasonIdx()];
  pushStorybookCottage(op, sh, 6.0, 9.0, 14.0, 5.0, 5.0, 3.0, 2.2, '+X', true, 0.62);
  pushStorybookCottage(op, sh, 27.0, 9.0, 18.0, 5.0, 5.0, 3.0, 2.0, '-X', false, 0.62);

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
world.onChange = terrain.changed;
const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 560;
terrain.setRadius(smallScreen ? 5 : 7);

// Call after crops, the season or the festival change. Blocks redraw themselves.
let seasonShown = -1, festivalShown = null, cropChunks = new Set();
function rebuildWorldMesh() {
  if (seasonShown !== viewSeasonIdx()) { seasonShown = viewSeasonIdx(); festivalShown = null; uploadAtlas(); buildTreeShapes(); terrain.allDecorChanged(); }
  if (festivalShown !== state.festivalActive) { festivalShown = state.festivalActive; buildHomeMesh(); }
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

function pickIndoorTarget(sx, sy) {
  const ray = screenToRay(sx, sy);
  const props = [
    { id: 'stove', label: '🍳 Cooking Stove — Tap to Cook Meals', cx: 6.3, cy: 0.75, cz: 0.75, rad: 1.05 },
    { id: 'bed',   label: '🛏️ Cozy Bed — Tap to Sleep & Advance Day', cx: 1.2, cy: 0.65, cz: 3.7, rad: 1.25 },
    { id: 'exit',  label: '🚪 Front Door — Tap to Step Outside', cx: 4.0, cy: 1.2, cz: 7.85, rad: 1.05 }
  ];
  let best = null, bestT = 12;
  for (const p of props) {
    const ocx = p.cx - ray.origin[0], ocy = p.cy - ray.origin[1], ocz = p.cz - ray.origin[2];
    const t = ocx*ray.dir[0] + ocy*ray.dir[1] + ocz*ray.dir[2];
    if (t < 0.2 || t > bestT) continue;
    const px = ray.origin[0]+ray.dir[0]*t - p.cx, py = ray.origin[1]+ray.dir[1]*t - p.cy, pz = ray.origin[2]+ray.dir[2]*t - p.cz;
    if (px*px + py*py + pz*pz < p.rad*p.rad) { bestT = t; best = { type: 'indoor', prop: p }; }
  }
  return best;
}

const REACH = 6.8;
function toolWantsWater() { const id = currentSlot().id; return id === 'water' || id === 'rod'; }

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

function pickTarget(sx, sy) {
  if (state.indoor) return pickIndoorTarget(sx, sy);
  const ray = screenToRay(sx, sy), maxDist = state.thirdPerson ? 15.5 : 8.5;
  let bestEntity = null, bestDist = maxDist;
  const checkSphereEntity = (list, type, yOff, rad) => {
    for (const ent of list) {
      if (ent.alive === false) continue;
      const cx = ent.x, cy = ent.y + yOff, cz = ent.z;
      const ocx = cx-ray.origin[0], ocy = cy-ray.origin[1], ocz = cz-ray.origin[2];
      const t = ocx*ray.dir[0] + ocy*ray.dir[1] + ocz*ray.dir[2];
      if (t < 0.2 || t > bestDist) continue;
      const px = ray.origin[0]+ray.dir[0]*t-cx, py = ray.origin[1]+ray.dir[1]*t-cy, pz = ray.origin[2]+ray.dir[2]*t-cz;
      if (px*px+py*py+pz*pz < rad*rad && Math.hypot(ent.x-player.x, ent.z-player.z) < 8.5) { bestDist = t; bestEntity = { type, entity: ent }; }
    }
  };
  checkSphereEntity(state.npcs, 'npc', 0.9, 0.72);
  checkSphereEntity(state.animals, 'animal', 0.45, 0.62);
  checkSphereEntity(state.slimes, 'slime', 0.42, 0.68);

  const hit = groundHit(ray.origin, ray.dir, bestDist, castRay(ray.origin, ray.dir, bestDist, toolWantsWater()));
  if (hit) {
    const { x, y, z } = hit;
    if (Math.hypot(x + 0.5 - player.x, y + 0.5 - (player.y + 0.9), z + 0.5 - player.z) > REACH) return null;
    return { type: hit.crop ? 'crop' : 'block', x, y, z, nx: hit.nx, ny: hit.ny, nz: hit.nz, block: hit.block };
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
  if (w.energy && !canSpend(w.energy)) return { ok: false, why: 'tired' };
  const pay = (k) => { if (w.energy) state.energy = Math.max(0, Math.min(state.maxEnergy, state.energy - k * w.energy)); if (w.pay) w.pay(k); };
  const job = { quiet: w.quiet, done: w.done, undo: () => pay(-1), now: (r) => { pay(1); if (w.now) w.now(r); } };
  if (link) { const r = link.act(a, job); updateHUD(); return r; }
  const r = valley.apply(a);
  if (!r.ok) { if (r.why !== 'gone') showToast(whyText(r.why), 'warn'); return r; }
  job.now(r); settle(valley.takeDelta()); keep(r.got); if (w.done) w.done(r);
  updateHUD(); saveGame(); return r;
}
// Puts what you got into your bag
function keep(got) {
  if (!got) return;
  for (const [k, n] of Object.entries(got.inv || {})) state.inv[k] = (state.inv[k] || 0) + n;
  for (const [k, n] of Object.entries(got.pack || {})) state.inv.pack[k] = (state.inv.pack[k] || 0) + n;
}
// Blocks redraw themselves, but crops, seasons and festivals need asking
function settle(d) { if (d && (d.c || d.v)) rebuildWorldMesh(); }

function enterFarmhouse() {
  stopFishing();
  player.savedOut = { x: player.x, y: player.y, z: player.z, yaw: player.yaw };
  state.indoor = true;
  player.x = 4.0; player.y = 0.001; player.z = 5.9; player.yaw = 0.0; player.pitch = -0.14;
  playSfx('place');
  showToast('🏠 Welcome inside your Farmhouse! Tap the Stove to cook or Bed to sleep.', 'good');
  updateHUD();
}

function goHome() {
  stopFishing(); state.indoor = false;
  Object.assign(player, { x: 12.2, y: 9.001, z: 16.5, vx: 0, vy: 0, vz: 0, yaw: 1.55, pitch: -0.2, camY: null, seen: null });
  freePlayer(); terrain.update(player.x, player.z, 250); playSfx('sleep'); showToast('🏠 Home sweet home!', 'good'); updateHUD(); saveGame();
}

function exitFarmhouse() {
  state.indoor = false;
  player.x = 12.2; player.y = 9.001; player.z = 16.5; player.yaw = -1.55; player.pitch = -0.22;
  playSfx('place');
  showToast('🌿 Fresh air! Mind the turnips.', 'info');
  updateHUD();
}

// Seasons last 4 days; the Grand Prize can be won once per season, however many festivals are hosted
function seasonNumber(day) { return Math.floor((day - 1) / 4); }
function festivalPrizeTaken() { return state.lastPrizeSeason === seasonNumber(state.day); }

function startFestivalNow() {
  if (state.festivalActive) { openFestivalModal(); return; }
  act({ t: 'festival' }, { done: festivalBegins });
}
function festivalBegins() {
  state.festivalEnteredToday = false; state.festivalTreatToday = false; playSfx('festival');
  const s = SEASONS[state.seasonIdx]; showToast(`${s.festivalIcon} ${s.festivalName} has begun in Turnip Square!`, 'gold'); updateHUD();
}

function getPackCount() { return Object.values(state.inv.pack).reduce((a, b) => a + b, 0); }

function getHotbarSlots() {
  const s = SEASONS[state.seasonIdx];
  const canTier = ['', 'Iron', 'Copper', 'Gold'][state.tools.canLevel];
  const pickTier = ['', 'Iron', 'Copper', 'Gold'][state.tools.pickLevel];
  const base = [
    { id: 'hoe',       icon: '⛏️', name: 'Iron Hoe',                 badge: '',                                   hint: 'Tap Meadow to till a raised garden bed' },
    { id: 'water',     icon: '💧', name: `${canTier} Watering Can`,  badge: `${state.waterLevel}/${state.maxWater}`, hint: state.tools.canLevel >= 2 ? 'Waters multiple garden beds at once! Tap Water to refill' : 'Tap Garden Bed to water • Tap Water to refill' },
    { id: 'pick',      icon: '🪓', name: `${pickTier} Pickaxe`,      badge: '',                                   hint: 'Tap or hold to dig. Also chops trees & bonks slimes!' },
    { id: 'rod',       icon: '🎣', name: 'Bamboo Fishing Rod',       badge: '',                                   hint: 'Tap any water to cast & reel in fish!' },
    { id: 'seeds',     icon: '🌱', name: `${s.cropName} Seeds`,      badge: String(state.inv.seeds),              hint: `Tap Garden Bed to plant ${s.cropName}` }
  ];
  // Buildable things show up once you have some
  const place = [
    { id: 'planks',    icon: '🪵', name: 'Cedar Planks',        n: state.inv.planks,     hint: 'Tap to build walls, floors & bridges' },
    { id: 'cobble',    icon: '🪨', name: 'Stone Pavers',        n: state.inv.cobble,     hint: 'Tap to build walls & paths. Dig stone to get more' },
    { id: 'dirt',      icon: '🟫', name: 'Dirt',                n: state.inv.dirt,       hint: 'Tap to fill holes or build hills. Grass grows back on it' },
    { id: 'sand',      icon: '🏖️', name: 'Sand',                n: state.inv.sand,       hint: 'Tap to place sand' },
    { id: 'glass',     icon: '🪟', name: 'Conservatory Glass',  n: state.inv.glass,      hint: 'Place above crops to keep them growing in Winter!' },
    { id: 'torch',     icon: '🏮', name: 'Garden Lantern',      n: state.inv.torches,    hint: 'Lights up caves & pathways' },
    { id: 'sprinkler', icon: '💦', name: 'Copper Sprinkler',    n: state.inv.sprinklers, hint: 'Place in garden — auto-waters all 8 surrounding tiles daily!' },
    { id: 'beehive',   icon: '🐝', name: 'Wooden Beehive',      n: state.inv.beehives,   hint: 'Place on meadow — produces 🍯 Wildflower Honey every morning!' },
    { id: 'scarecrow', icon: '🌾', name: 'Cozy Scarecrow',      n: state.inv.scarecrows, hint: 'Place near garden — doubles (2×) crop harvests within 3 tiles!' },
    { id: 'keg',       icon: '🛢️', name: 'Artisan Keg',         n: state.inv.kegs,       hint: 'Place anywhere to brew 175g Artisan Reserve overnight!' },
    { id: 'coop',      icon: '🏠', name: 'Pasture Barn Coop',   n: state.inv.coops,      hint: 'Place in pasture — grants +1 bonus Egg & Wool every morning!' },
    { id: 'chest',     icon: '🧰', name: 'Wooden Chest',        n: state.inv.chests,     hint: 'Place anywhere to store things. Friends who can build may use it too' }
  ];
  for (const p of place) if (p.n > 0) base.push({ ...p, badge: String(p.n) });
  return base;
}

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

function canSpend(amount) {
  if (state.energy < amount) { showToast('Low stamina! Eat a cooked meal in Pack or rest in your Bed.', 'warn'); return false; }
  return true;
}
function useEnergy(amount) { if (!canSpend(amount)) return false; state.energy -= amount; return true; }

// Fishing Mini-Game
const fishOverlay = document.getElementById('fish-overlay'), btnReel = document.getElementById('btn-reel');
function startFishing(bx, bz) {
  if (fishing.active || !useEnergy(3)) return;
  fishing.active = true; fishing.biting = false; fishing.bobber = { x: bx+0.5, y: 8.8, z: bz+0.5 };
  playSfx('splash'); spawnBurst(bx+0.5, 8.85, bz+0.5, [0.7,0.94,1.0], 8);
  btnReel.textContent = '🎣 Bobber floating... wait for a splash!';
  btnReel.classList.remove('bite-pulse', 'bg-sky-500/80');
  fishOverlay.classList.remove('hidden'); updateHUD();
  fishing.timer = setTimeout(() => {
    if (!fishing.active) return;
    fishing.biting = true; playSfx('water'); spawnBurst(fishing.bobber.x, 8.92, fishing.bobber.z, [0.95,0.99,1], 14);
    btnReel.textContent = '💦 BITE!! TAP NOW TO REEL IN!'; btnReel.classList.add('bite-pulse', 'bg-sky-500/80');
    fishing.biteTimer = setTimeout(() => { if (fishing.active && fishing.biting) { stopFishing(); showToast('The fish slipped away! Tap faster on the splash.', 'warn'); } }, 1650);
  }, 1150 + Math.random()*1350);
}
function stopFishing() { clearTimeout(fishing.timer); clearTimeout(fishing.biteTimer); fishing.active = false; fishing.biting = false; fishing.bobber = null; fishOverlay.classList.add('hidden'); }
btnReel.addEventListener('click', (e) => {
  e.stopPropagation(); if (!fishing.active) return;
  if (!fishing.biting) { stopFishing(); showToast('Reeled too early! Wait for the splash.', 'info'); return; }
  const bob = fishing.bobber; stopFishing(); state.stats.fished++; playSfx('harvest'); spawnBurst(bob.x, 9.1, bob.z, [1,0.88,0.36], 16);
  const roll = Math.random();
  if (roll < 0.28) { state.inv.pack.koi++; showToast('Caught a rare 🐠 Golden Koi! (135g)', 'gold'); }
  else if (roll < 0.88) { state.inv.pack.trout++; showToast('Caught a fresh 🐟 Brook Trout! (Cook at stove or sell for 60g)', 'good'); }
  else { state.inv.pack.gold++; showToast('Fished up a sunken 🟡 Gold Ore nugget!', 'gold'); }
  updateHUD(); saveGame();
});

function interactKeg(x, y, z) {
  const keg = kegs.get(`${x},${y},${z}`) || { item: null, ready: false };
  if (keg.ready) {
    act({ t: 'keg', x, y, z }, { now() { playSfx('harvest'); spawnBurst(x+0.5, y+0.9, z+0.5, [1,0.84,0.3], 14); }, done() { state.stats.brewed++; showToast('Collected 🍾 Artisan Reserve! (Worth 175g!)', 'gold'); } });
    return;
  }
  if (keg.item) { showToast(`Artisan Keg is brewing ${PACK_ITEMS[keg.item].artisan}. Sleep to finish!`, 'info'); return; }
  const i = Object.keys(PACK_ITEMS).find(k => PACK_ITEMS[k].artisan && (state.inv.pack[k] || 0) > 0);
  if (!i) { showToast('Bring any Crop, Honey, Egg, Wool, or Fish to brew Artisan Reserve!', 'info'); return; }
  act({ t: 'keg', x, y, z, i }, {
    pay: (k) => { state.inv.pack[i] -= k; }, now() { playSfx('place'); spawnBurst(x+0.5, y+0.9, z+0.5, [0.95,0.72,0.32], 10); },
    done() { showToast(`Brewing ${PACK_ITEMS[i].artisan} in Artisan Keg! Ready tomorrow morning.`, 'good'); }
  });
}

function interactBeehive(x, y, z) {
  const bh = beehives.get(`${x},${y},${z}`);
  if (!bh || !bh.ready) { showToast('🐝 Bees are busy gathering nectar. Wildflower Honey ready tomorrow morning!', 'info'); return; }
  act({ t: 'hive', x, y, z }, { now() { playSfx('harvest'); spawnBurst(x+0.5, y+0.8, z+0.5, [1.0, 0.84, 0.24], 14); }, done() { showToast('Collected 🍯 Wildflower Honey! (90g, or cook Honey Glazed Feast!)', 'gold'); } });
}

function interactAnimal(ani) {
  playSfx('pet');
  if (ani.pettedToday && !ani.readyDrop) { showToast(`${ani.name} is cozy and content today!`, 'info'); return; }
  act({ t: 'pet', id: ani.id }, {
    now(r) { spawnBurst(ani.x, ani.y+0.9, ani.z, r.n ? [1,0.92,0.52] : [1,0.42,0.60], 14); },
    done(r) {
      if (r.n) showToast(`Collected +${r.n} ${PACK_ITEMS[r.item].icon} ${PACK_ITEMS[r.item].name} from ${ani.name}!`, 'gold');
      if (r.first) { state.stats.petted++; showToast(`${ani.name} loved being petted! (${'❤️'.repeat(ani.hearts)})`, 'good'); }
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
  const def = CROPS_DB[c.id];
  if (c.stage < def.growDays) { showToast(`${def.name} is still growing (${c.stage}/${def.growDays} days). Water daily!`, 'info'); return true; }
  act({ t: 'harvest', x, y, z }, {
    now() { playSfx('harvest'); spawnBurst(x+0.5, y+0.4, z+0.5, def.body, 14); },
    done(r) { state.stats.harvested += r.n; showToast(`Harvested +${r.n} ${def.icon} ${def.name}${r.n > 1 ? ' (🌾 Scarecrow 2× Bonus!)' : ''}!`, 'good'); }
  });
  return true;
}

function interactTarget(hit, secondaryBreak = false) {
  if (fishing.active || !hit) return;
  player.swingTimer = 0.25;

  // Indoor Farmhouse Interactions
  if (hit.type === 'indoor') {
    if (hit.prop.id === 'bed') { sleepNextDay(); return; }
    if (hit.prop.id === 'stove') { openKitchenModal(); return; }
    if (hit.prop.id === 'exit') { exitFarmhouse(); return; }
    return;
  }

  if (hit.type === 'npc') { playSfx('npc'); openNpcModal(hit.entity); return; }
  if (hit.type === 'animal') { interactAnimal(hit.entity); return; }
  if (hit.type === 'slime') { interactSlime(hit.entity); return; }

  let { x, y, z, nx, ny, nz, block } = hit;
  const slot = currentSlot();

  // The plant sits in front of its soil, so a watering tap on a growing crop goes to the bed below it
  const tappedCrop = hit.type === 'crop' ? crops.get(`${x},${y},${z}`) : null;
  const wateringCrop = !!tappedCrop && !secondaryBreak && slot.id === 'water' && tappedCrop.stage < CROPS_DB[tappedCrop.id].growDays;
  if (wateringCrop) { y -= 1; block = getBlock(x, y, z); }

  if (hit.type === 'crop' && !wateringCrop && harvestCropAt(x, y, z)) return;
  if (crops.has(`${x},${y+1},${z}`)) {
    const cAbove = crops.get(`${x},${y+1},${z}`);
    if (cAbove.stage >= CROPS_DB[cAbove.id].growDays) { harvestCropAt(x, y+1, z); return; }
  }

  if (!secondaryBreak && slot.id !== 'pick') {
    if (block === B.SHIPPING_BIN) { sellAllGoods(); return; }
    if (block === B.DOOR) { enterFarmhouse(); return; }
    if (block === B.FURNACE) { openShopModal('forge'); return; }
    if (block === B.KEG) { interactKeg(x, y, z); return; }
    if (block === B.BEEHIVE) { interactBeehive(x, y, z); return; }
    if (block === B.FESTIVAL_BOOTH) { openFestivalModal(); return; }
    if (block === B.CHEST) { openChestModal(x, y, z); return; }
  }

  if (slot.id === 'rod' && !secondaryBreak) {
    if (block === B.WATER) { startFishing(x, z); return; }
    showToast('Aim at Brook or Pond water to cast your Fishing Rod!', 'info'); return;
  }

  if (secondaryBreak || slot.id === 'pick') { digBlock(x, y, z, block); return; }

  if (slot.id === 'hoe') {
    if (block === B.GRASS || block === B.DIRT) {
      if (getBlock(x, y+1, z) !== B.AIR) { showToast('Clear the space above before tilling!', 'warn'); return; }
      act({ t: 'till', x, y, z }, { energy: 2, now() { playSfx('till'); spawnBurst(x+0.5, y+1.0, z+0.5, [0.54,0.36,0.22], 8); } });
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
        now() { playSfx('water'); for (const [ox, oz] of offsets) if (getBlock(x+ox, y, z+oz) === B.WET_TILLED) spawnBurst(x+ox+0.5, y+1.05, z+oz+0.5, [0.38,0.78,0.98], 6); }
      });
    } else showToast('Use Watering Can on Garden Beds, or tap Water to refill.', 'info');
    return;
  }

  if (slot.id === 'seeds') {
    if (block === B.TILLED || block === B.WET_TILLED) {
      const cy = y+1, name = SEASONS[state.seasonIdx].cropName;
      if (crops.has(`${x},${cy},${z}`) || getBlock(x, cy, z) !== B.AIR) { showToast('Something is already planted here!', 'info'); return; }
      if (state.inv.seeds <= 0) { showToast('Out of seeds! Open Shop & Forge to buy more.', 'warn'); return; }
      act({ t: 'plant', x, y, z }, {
        pay: (k) => { state.inv.seeds -= k; }, now() { playSfx('till'); spawnBurst(x+0.5, cy+0.2, z+0.5, [0.45,0.85,0.35], 8); },
        done(r) { if (r.covers) state.stats.greenhouseCrops++; showToast(`Planted ${name}!`, 'good'); }
      });
    } else showToast('Till Meadow Grass with the Hoe first, then plant seeds!', 'info');
    return;
  }

  const pm = PLACES[slot.id];
  if (pm) {
    const id = BUILDS[pm.key];
    if (state.inv[pm.key] <= 0) { showToast(`Out of ${slot.name}! Craft or buy more in Shop & Forge.`, 'warn'); return; }
    const px = x+nx, py = y+ny, pz = z+nz;
    if (!world.canEdit(px, py, pz) || (getBlock(px, py, pz) !== B.AIR && getBlock(px, py, pz) !== B.WATER) || crops.has(`${px},${py},${pz}`)) return;
    const inWay = (p) => !NON_SOLID_BLOCKS.has(id) && Math.abs((px+0.5)-p.x) < 0.8 && Math.abs((pz+0.5)-p.z) < 0.8 && py + 1 > p.y + 0.05 && py < p.y + 1.7;
    if (inWay(player)) { showToast('Step back slightly to place that!', 'info'); return; }
    if (link) for (const q of link.people.values()) if (q.at && !(q.at[4] & 1) && inWay({ x: q.at[0], y: q.at[1], z: q.at[2] })) { showToast(`${q.name} is standing there!`, 'info'); return; }
    act({ t: 'place', x: px, y: py, z: pz, i: pm.key }, {
      pay: (k) => { state.inv[pm.key] -= k; }, now() { playSfx('place'); spawnBurst(px+0.5, py+0.5, pz+0.5, pm.col, 8); },
      done(r) {
        state.stats.placedBlocks++;
        if (id === B.SPRINKLER) showToast(`💦 Placed Copper Sprinkler! Auto-watered ${r.n} bed${r.n===1?'':'s'}!`, 'good');
        else if (r.covers) { state.stats.greenhouseCrops++; showToast('Conservatory Glass placed above crop! Winter-proofed.', 'good'); }
        else if (pm.say) showToast(pm.say, 'good');
      }
    });
  }
}
const PLACES = {
  planks:    { key: 'planks',     col: [0.82, 0.62, 0.38] },
  dirt:      { key: 'dirt',       col: [0.60, 0.43, 0.29] },
  sand:      { key: 'sand',       col: [0.88, 0.80, 0.60] },
  cobble:    { key: 'cobble',     col: [0.76, 0.72, 0.66] },
  glass:     { key: 'glass',      col: [0.76, 0.93, 0.98] },
  sprinkler: { key: 'sprinklers', col: [0.92, 0.64, 0.30] },
  beehive:   { key: 'beehives',   col: [1.0,  0.84, 0.32], say: '🐝 Placed Wooden Beehive! Produces 🍯 Wildflower Honey every morning!' },
  scarecrow: { key: 'scarecrows', col: [0.92, 0.78, 0.42], say: '🌾 Placed Cozy Scarecrow! Nearby crops now yield 2× harvests!' },
  keg:       { key: 'kegs',       col: [0.72, 0.48, 0.24], say: '🛢️ Placed Artisan Keg! Tap it to brew 175g Artisan Reserve.' },
  coop:      { key: 'coops',      col: [0.92, 0.44, 0.36], say: '🏠 Placed Pasture Barn Coop! Animals now drop +1 bonus Egg & Wool daily!' },
  torch:     { key: 'torches',    col: [1.0,  0.86, 0.36] },
  chest:     { key: 'chests',     col: [0.86, 0.62, 0.40], say: '🧰 Placed a Wooden Chest! Tap it to put things in.' }
};

// Ore still needed for the remaining tool upgrades (matches the costs in openShopModal)
function oreReserve() {
  const { canLevel, pickLevel } = state.tools;
  return { copper: (canLevel < 2 ? 2 : 0) + (pickLevel < 2 ? 2 : 0), iron: pickLevel < 3 ? 2 : 0, gold: canLevel < 3 ? 2 : 0 };
}
function shippableCount(k) { return Math.max(0, (state.inv.pack[k] || 0) - (oreReserve()[k] || 0)); }

const TIRING = new Set([B.STONE, B.DEEPSTONE, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE, B.WOOD]);

// Takes one block out of the world and into your pockets. Returns false if nothing was dug.
const ORE_SAYS = { [B.COPPER_ORE]: ['copper', '🟠 Copper Ore'], [B.IRON_ORE]: ['iron', '⚪ Iron Ore'], [B.GOLD_ORE]: ['gold', '🟡 Gold Ore'] };
function digBlock(x, y, z, block) {
  if (block === B.WATER || block === B.AIR) return false;
  if (FIXTURES.has(block)) { showToast(whyText('fixture'), 'info'); return false; }
  const tree = block === B.WOOD ? world.treeAt(x, y, z) : null;
  return act({ t: 'dig', x, y, z, lv: state.tools.pickLevel }, {
    energy: TIRING.has(block) ? 1 : 0, quiet: true,
    now() { playSfx('mine'); spawnBurst(x + 0.5, y + 0.5, z + 0.5, DUST[block] || [0.78, 0.72, 0.64], 8); if (tree) spawnBurst(x + 0.5, y + 2.6, z + 0.5, SEASONS[viewSeasonIdx()].leafB, 22); },
    done(r) {
      const ore = ORE_SAYS[r.block];
      if (ore) { state.stats.minedOres++; showToast(`Mined +${r.got.pack[ore[0]]} ${ore[1]}!`, 'gold'); }
      else if (r.note === 'tree') showToast('Timber! +4 Cedar Planks', 'good');
      else if (r.note === 'honey') showToast('Packed up the Beehive and saved its 🍯 Wildflower Honey!', 'good');
      else if (r.note === 'brew') { state.stats.brewed++; showToast('Packed up the Keg and saved its 🍾 Artisan Reserve!', 'good'); }
      else if (r.note === 'unbrew') { const [k] = Object.keys(r.got.pack); showToast(`Packed up the Keg and got your ${PACK_ITEMS[k].icon} ${PACK_ITEMS[k].name} back!`, 'info'); }
    }
  }).ok;
}
const DUST = { [B.GRASS]: [0.52, 0.66, 0.36], [B.DIRT]: [0.60, 0.43, 0.29], [B.SAND]: [0.88, 0.80, 0.60], [B.SNOW]: [0.95, 0.97, 1.0], [B.PLANKS]: [0.80, 0.61, 0.39], [B.WOOD]: [0.62, 0.43, 0.27], [B.DEEPSTONE]: [0.42, 0.44, 0.50], [B.COPPER_ORE]: [0.95, 0.56, 0.28], [B.GOLD_ORE]: [1.0, 0.84, 0.25] };

function sellAllGoods() {
  let earned = 0, sold = 0;
  for (const k of Object.keys(state.inv.pack)) {
    const count = PACK_ITEMS[k] ? shippableCount(k) : 0;
    if (count > 0) { earned += count * PACK_ITEMS[k].sell; sold += count; state.inv.pack[k] -= count; }
  }
  const kept = getPackCount();
  if (sold === 0) { showToast(kept ? 'Only upgrade ore left! Sell it one at a time from your Pack.' : 'Pack is empty!', 'info'); return; }
  state.gold += earned; playSfx('coin'); if (!state.indoor) spawnBurst(player.x, player.y + 1.6, player.z, [1,0.85,0.25], 16);
  showToast(`Shipped ${sold} item${sold>1?'s':''} for +${earned}g!${kept ? ` Kept ${kept} ore for upgrades.` : ''}`, 'gold'); updateHUD(); saveGame();
}

window._sellOne = (k) => {
  if (!PACK_ITEMS[k] || (state.inv.pack[k] || 0) <= 0) return;
  state.inv.pack[k]--; state.gold += PACK_ITEMS[k].sell; playSfx('coin');
  showToast(`Sold 1 ${PACK_ITEMS[k].icon} ${PACK_ITEMS[k].name} for +${PACK_ITEMS[k].sell}g!`, 'gold');
  updateHUD(); saveGame(); openPackModal();
};

// Alone, going to bed brings the morning. With friends it comes when everybody who can build is in bed.
function sleepNextDay() {
  if (link) { link.bed(!link.asleep); return; }
  const report = valley.newDay(); valley.takeDelta(); morning(report);
}
function newDayForMe() {
  state.festivalEnteredToday = false; state.festivalTreatToday = false; state.energy = state.maxEnergy; state.seenDay = state.day;
  for (const npc of state.npcs) npc.giftedToday = false;
}
function morning({ grown, watered, kegs: brews, honey, frosted }) {
  stopFishing(); previewSeason = null; newDayForMe();
  rebuildWorldMesh(); playSfx(state.festivalActive ? 'festival' : 'sleep');
  const s = SEASONS[state.seasonIdx];
  let msg = `Morning! ${s.icon} ${s.name} Day ${state.day}.`;
  if (state.festivalActive) msg = `${s.festivalIcon} ${s.festivalName} Today in Turnip Square!`;
  else {
    if (grown > 0) msg += ` ${grown} crop${grown>1?'s':''} grew.`;
    if (watered > 0) msg += ` 💦 ${watered} auto-watered!`;
    if (brews > 0) msg += ` 🍾 Keg ready!`;
    if (honey > 0) msg += ` 🍯 Honey ready!`;
    if (frosted > 0) msg += ` (${frosted} frosted, add Glass!)`;
  }
  showToast(msg, state.festivalActive ? 'gold' : 'good');
  updateHUD(); saveGame();
}

function cycleSeason() {
  const next = (viewSeasonIdx() + 1) % 4;
  previewSeason = next === state.seasonIdx ? null : next;
  rebuildWorldMesh();
  const s = SEASONS[next];
  showToast(previewSeason === null ? `Preview over. It's ${s.icon} ${s.name}.` : `Previewing ${s.icon} ${s.name}! Looks only, your season hasn't changed.`, 'info');
  updateHUD();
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
function closeModal() { state.modalOpen = false; chestOpen = null; modalBackdrop.classList.add('hidden'); }
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

// Chests: what's in it on top, what you're carrying below
let chestOpen = null;
const CARRY = { seeds: ['🌱', 'Seeds'], planks: ['🪵', 'Cedar Planks'], cobble: ['🪨', 'Stone Pavers'], dirt: ['🟫', 'Dirt'], sand: ['🏖️', 'Sand'], glass: ['🪟', 'Conservatory Glass'], torches: ['🏮', 'Garden Lantern'], sprinklers: ['💦', 'Copper Sprinkler'], beehives: ['🐝', 'Wooden Beehive'], scarecrows: ['🌾', 'Cozy Scarecrow'], kegs: ['🛢️', 'Artisan Keg'], coops: ['🏠', 'Barn Coop'] };
const itemLook = (k) => PACK_ITEMS[k] ? [PACK_ITEMS[k].icon, PACK_ITEMS[k].name] : CARRY[k];
const carried = (k) => (PACK_ITEMS[k] ? state.inv.pack[k] : state.inv[k]) || 0;
function openChestModal(x, y, z) {
  const key = `${x},${y},${z}`, chest = valley.chests.get(key); if (!chest) { closeModal(); return; }
  const row = (k, n, act, word) => `<div class="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center justify-between gap-2"><span>${itemLook(k)[0]} <b>${itemLook(k)[1]}</b> <span class="text-white/60">×${n}</span></span><span class="flex gap-1 shrink-0"><button onclick="window._chest('${act}','${k}',1)" class="bg-white/12 hover:bg-white/22 text-white font-bold px-2.5 py-1.5 rounded-lg cursor-pointer">${word} 1</button>${n > 1 ? `<button onclick="window._chest('${act}','${k}',${n})" class="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-2.5 py-1.5 rounded-lg cursor-pointer">All</button>` : ''}</span></div>`;
  const inside = Object.entries(chest.items).filter(([k]) => itemLook(k)), mine = [...PACK_KEYS, ...Object.keys(CARRY)].filter(k => carried(k) > 0), at = chestOpen && chestOpen.key === key ? modalCard.scrollTop : 0;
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
  if (!chestOpen) return; const { x, y, z } = chestOpen, bag = PACK_ITEMS[i] ? state.inv.pack : state.inv;
  if (t === 'put') act({ t, x, y, z, i, n: Math.min(n, bag[i] || 0) }, { pay: (k) => { bag[i] -= k * n; }, now() { playSfx('place'); }, done: redrawChest });
  else act({ t, x, y, z, i, n }, { now() { playSfx('place'); }, done: redrawChest });
  redrawChest();
};

function getValleyGoals() {
  return [
    { title: 'First Harvest',        desc: 'Harvest 2 ripe crops',                        done: state.stats.harvested >= 2,        prog: `${Math.min(2, state.stats.harvested)}/2` },
    { title: 'Happy Pasture',        desc: 'Pet your farm animals twice',                 done: state.stats.petted >= 2,           prog: `${Math.min(2, state.stats.petted)}/2` },
    { title: 'Home Chef',            desc: 'Cook a meal at your Farmhouse Stove',         done: state.stats.cooked >= 1,           prog: `${Math.min(1, state.stats.cooked)}/1` },
    { title: 'Festival Champion',    desc: 'Join a Seasonal Festival in Turnip Square', done: state.stats.festivalsWon >= 1,     prog: `${Math.min(1, state.stats.festivalsWon)}/1` },
    { title: 'Brook Angler',         desc: 'Catch a fish with the Fishing Rod',           done: state.stats.fished >= 1,           prog: `${Math.min(1, state.stats.fished)}/1` },
    { title: 'Artisan Brewer',       desc: 'Collect an Artisan Reserve from a Keg',       done: state.stats.brewed >= 1,           prog: `${Math.min(1, state.stats.brewed)}/1` },
    { title: 'Cavern Prospector',    desc: 'Mine 3 crystal ore clusters',                 done: state.stats.minedOres >= 3,        prog: `${Math.min(3, state.stats.minedOres)}/3` },
    { title: 'Slime Bouncer',        desc: 'Pop a bouncy Cave Slime in the cavern',       done: state.stats.slimesBonked >= 1,     prog: `${Math.min(1, state.stats.slimesBonked)}/1` },
    { title: 'Conservatory Pioneer', desc: 'Cover a crop with Conservatory Glass',        done: state.stats.greenhouseCrops >= 1,  prog: `${Math.min(1, state.stats.greenhouseCrops)}/1` },
    { title: 'Deep Digger',          desc: 'Dig down 25 blocks below town',               done: state.stats.deepest >= 25,        prog: `${Math.min(25, state.stats.deepest)}/25` },
    { title: 'Over the Hills',       desc: 'Wander 150 blocks from home',                 done: state.stats.farthest >= 150,      prog: `${Math.min(150, state.stats.farthest)}/150` },
    { title: 'Valley Friend',        desc: 'Reach 2 Hearts with any villager',            done: state.npcs.some(n => n.hearts>=2), prog: `${Math.max(...state.npcs.map(n => n.hearts))}/2` }
  ];
}

function openKitchenModal() {
  const p = state.inv.pack;
  const anyCropKey = ['turnip','sunmelon','pumpkin','frostroot'].find(k => p[k] > 0);
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-lg font-bold text-white">🍳 Farmhouse Kitchen</h2>
      <button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer">✕</button>
    </div>
    <p class="text-xs text-white/75 mb-3">Cook hearty meals to eat from your Pack for Energy, or sell for top gold!</p>
    <div class="space-y-2 text-xs">
      ${craftRow('🥗', 'Veggie Medley (+60⚡ / 95g)', 'Needs: 1 Harvested Crop', !!anyCropKey, 'cookVeg')}
      ${craftRow('🍳', 'Sunny Omelette (+75⚡ / 110g)', 'Needs: 1 Farm Egg', p.egg > 0, 'cookEgg')}
      ${craftRow('🍱', 'Grilled Brook Trout (+90⚡ / 135g)', 'Needs: 1 Brook Trout', p.trout > 0, 'cookFish')}
      ${craftRow('🍲', 'Honey Glazed Feast (Full ⚡ / 215g)', 'Needs: 1 Wildflower Honey + 1 Crop', p.honey > 0 && !!anyCropKey, 'cookFeast')}
    </div>
  `);
}

function openFestivalModal() {
  const s = SEASONS[state.seasonIdx];
  const entryKey = ['artisan','meal_feast','koi','pumpkin','wool','honey','sunmelon','frostroot','trout','egg','turnip'].find(k => state.inv.pack[k] > 0);
  const prizeTaken = festivalPrizeTaken(), nextContestDay = (seasonNumber(state.day) + 1) * 4 + 1;
  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-lg font-bold text-amber-200">${s.festivalIcon} ${s.festivalName}</h2>
      <button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer">✕</button>
    </div>
    <p class="text-xs text-white/85 leading-relaxed mb-4">${s.festivalDesc}</p>
    <div class="space-y-2.5 text-xs">
      <div class="bg-white/5 border border-amber-300/30 rounded-xl p-3 flex items-center justify-between gap-2">
        <div>
          <div class="font-bold text-amber-200">🏆 Seasonal Grange Contest</div>
          <div class="text-[11px] text-white/65">${prizeTaken ? `You won this season's Grand Prize! The next contest opens on Day ${nextContestDay}.` : entryKey ? `Enter ${PACK_ITEMS[entryKey].icon} ${PACK_ITEMS[entryKey].name} → Win +250g & +1 ❤️ with ALL Villagers!` : 'Bring any Crop, Egg, Wool, Honey, Fish, or Meal to enter!'}</div>
        </div>
        <button onclick="window._festivalContest()" ${(!prizeTaken && entryKey) ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl font-bold shrink-0 ${(!prizeTaken && entryKey) ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">${prizeTaken ? 'Won ✓' : 'Enter!'}</button>
      </div>
      <div class="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2">
        <div>
          <div class="font-bold text-emerald-200">🍵 Free Festival Treat</div>
          <div class="text-[11px] text-white/65">Enjoy seasonal treats with Maren, Pip &amp; Bram (+50 ⚡ Energy)</div>
        </div>
        <button onclick="window._festivalTreat()" ${!state.festivalTreatToday ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl font-bold shrink-0 ${!state.festivalTreatToday ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">${state.festivalTreatToday ? 'Enjoyed ✓' : 'Taste!'}</button>
      </div>
    </div>
  `);
}

window._festivalContest = () => {
  if (festivalPrizeTaken()) return;
  const entryKey = ['artisan','meal_feast','koi','pumpkin','wool','honey','sunmelon','frostroot','trout','egg','turnip'].find(k => state.inv.pack[k] > 0);
  if (!entryKey) return;
  state.inv.pack[entryKey]--;
  state.festivalEnteredToday = true;
  state.lastPrizeSeason = seasonNumber(state.day);
  state.gold += 250;
  state.stats.festivalsWon++;
  for (const npc of state.npcs) npc.hearts = Math.min(5, npc.hearts + 1);
  playSfx('festival');
  spawnBurst(24.5, 10.6, 20.5, [1.0, 0.88, 0.30], 24);
  showToast('🏆 GRAND PRIZE WINNER! +250g & +1 ❤️ with Maren, Pip & Bram!', 'gold');
  updateHUD(); saveGame(); openFestivalModal();
};

window._festivalTreat = () => {
  if (state.festivalTreatToday) return;
  state.festivalTreatToday = true;
  state.energy = Math.min(state.maxEnergy, state.energy + 50);
  playSfx('harvest');
  showToast('🍵 Delicious festival treat! Restored +50 ⚡ Energy!', 'good');
  updateHUD(); saveGame(); openFestivalModal();
};

function openPackModal() {
  const items = Object.entries(state.inv.pack).filter(([,v]) => v > 0);
  const shipVal = items.reduce((sum, [k]) => sum + shippableCount(k) * PACK_ITEMS[k].sell, 0);
  const keptOre = items.reduce((sum, [k, v]) => sum + v - shippableCount(k), 0);
  openModal(`
    <div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">🎒 Homestead Pack</h2><button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer">✕</button></div>
    ${items.length ? `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-4">
        ${items.map(([k, v]) => `
          <div class="bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center justify-between ${PACK_ITEMS[k].energy ? 'flex-wrap' : ''} gap-2">
            <span>${PACK_ITEMS[k].icon} <b>${PACK_ITEMS[k].name}</b> <span class="text-white/60">×${v}</span></span>
            <span class="flex items-center gap-1 shrink-0">
              ${PACK_ITEMS[k].energy ? `<button onclick="window._eatMeal('${k}')" class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-2 py-1 rounded-lg cursor-pointer whitespace-nowrap">Eat +${PACK_ITEMS[k].energy}⚡</button>` : ''}
              <button onclick="window._sellOne('${k}')" class="bg-white/12 hover:bg-white/22 text-amber-300 font-bold px-2 py-1 rounded-lg cursor-pointer whitespace-nowrap">Sell 1 · ${PACK_ITEMS[k].sell}g</button>
            </span>
          </div>
        `).join('')}
      </div>
      <div class="flex items-center justify-between bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-3 text-xs">
        <span>Total to ship: <b class="text-amber-300">${shipVal}g</b>${keptOre ? `<br><span class="text-[11px] text-white/60">Keeps ${keptOre} ore for tool upgrades</span>` : ''}</span>
        <button onclick="window._sellAndClose()" class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl cursor-pointer">Ship All Now</button>
      </div>
    ` : `<div class="text-xs text-white/60 py-6 text-center">Your pack is empty! Harvest crops, fish, collect Honey/Eggs/Wool, or mine crystal veins.</div>`}
    <div class="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-[11px] text-white/55">
      ${link ? '<span>This valley saves itself.</span>' : `<span>Saves on this device.${online.server ? ' <button onclick="window._toDoor()" class="text-amber-300 underline cursor-pointer py-1">Play with friends</button>' : ''}</span>
      <button onclick="window._resetSave()" class="text-rose-300 hover:text-rose-200 underline cursor-pointer py-1">Reset Valley</button>`}
    </div>
  `);
}

window._eatMeal = (k) => {
  if ((state.inv.pack[k] || 0) <= 0) return;
  state.inv.pack[k]--;
  state.energy = Math.min(state.maxEnergy, state.energy + PACK_ITEMS[k].energy);
  playSfx('harvest');
  showToast(`Ate ${PACK_ITEMS[k].icon} ${PACK_ITEMS[k].name}! Restored +${PACK_ITEMS[k].energy} ⚡ Energy.`, 'good');
  updateHUD(); saveGame(); openPackModal();
};

function openNpcModal(npc) {
  const line = npc.lines[(state.day + npc.hearts) % npc.lines.length];
  const heartsStr = '❤️'.repeat(npc.hearts) + '🤍'.repeat(Math.max(0, 5 - npc.hearts));
  const hasCrop = ['turnip','sunmelon','pumpkin','frostroot','egg','wool','honey','trout','koi','artisan','meal_veg','meal_egg','meal_fish','meal_feast'].some(k => state.inv.pack[k] > 0);
  const hasOre = ['copper','iron','gold','jelly'].some(k => state.inv.pack[k] > 0);
  openModal(`
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3"><div class="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl">${npc.emoji}</div><div><h2 class="text-lg font-bold text-white">${npc.name}</h2><div class="text-xs text-amber-200">${npc.role}</div><div class="text-xs mt-0.5">${heartsStr}</div></div></div>
      <button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-2 cursor-pointer">✕</button>
    </div>
    <div class="mt-4 bg-white/10 rounded-xl p-3.5 text-sm text-white/95 leading-relaxed border border-white/10">"${line}"</div>
    <div class="mt-4 flex flex-wrap gap-2">
      ${npc.giftedToday ? `<span class="text-xs text-emerald-300 py-1.5">✓ Already gifted ${npc.name} today!</span>` : `
        <button onclick="window._giftNpc('${npc.id}','crop')" ${hasCrop ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl text-xs font-medium ${hasCrop ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">🎁 Gift Farm Good</button>
        <button onclick="window._giftNpc('${npc.id}','ore')" ${hasOre ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl text-xs font-medium ${hasOre ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">🎁 Gift Ore</button>
        <button onclick="window._giftNpc('${npc.id}','planks')" ${state.inv.planks > 0 ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl text-xs font-medium ${state.inv.planks > 0 ? 'bg-sky-400 hover:bg-sky-300 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">🎁 Gift Planks</button>`}
      <button onclick="window._openShop('${npc.id === 'bram' ? 'forge' : 'shop'}')" class="ml-auto px-3 py-1.5 rounded-xl text-xs font-medium bg-white/15 hover:bg-white/25 text-white cursor-pointer">${npc.id === 'bram' ? '⚒️ Forge & Buildings' : '🏪 Market & Animals'}</button>
    </div>
  `);
}

window._giftNpc = (npcId, kind) => {
  const npc = state.npcs.find(n => n.id === npcId); if (!npc || npc.giftedToday) return;
  if (kind === 'crop') { const k = ['meal_feast','artisan','koi','pumpkin','wool','honey','sunmelon','frostroot','trout','egg','turnip'].find(x => state.inv.pack[x] > 0); if (!k) return; state.inv.pack[k]--; }
  else if (kind === 'ore') { const k = ['gold','iron','jelly','copper'].find(x => state.inv.pack[x] > 0); if (!k) return; state.inv.pack[k]--; }
  else if (kind === 'planks') { if (state.inv.planks <= 0) return; state.inv.planks--; }
  npc.giftedToday = true; const loved = (npc.fav === kind); npc.hearts = Math.min(5, npc.hearts + (loved ? 2 : 1));
  playSfx('coin'); spawnBurst(npc.x, npc.y+1.6, npc.z, [1,0.42,0.58], 14);
  showToast(loved ? `${npc.name} LOVED your gift! (+2 Hearts)` : `${npc.name} appreciated the gift! (+1 Heart)`, 'good');
  updateHUD(); saveGame(); openNpcModal(npc);
};

function openShopModal(tab = 'shop') {
  const s = SEASONS[state.seasonIdx];
  const nextCanCost = state.tools.canLevel === 1 ? { g: 180, ore: 'copper', qty: 2, name: 'Copper Watering Can (3-tile row!)' } : (state.tools.canLevel === 2 ? { g: 320, ore: 'gold', qty: 2, name: 'Gold Watering Can (3×3 burst!)' } : null);
  const nextPickCost = state.tools.pickLevel === 1 ? { g: 180, ore: 'copper', qty: 2, name: 'Copper Pickaxe (2× Ore & 1-hit Slimes!)' } : (state.tools.pickLevel === 2 ? { g: 340, ore: 'iron', qty: 2, name: 'Gold Pickaxe (Master Miner)' } : null);

  openModal(`
    <div class="flex items-center justify-between mb-3">
      <h2 class="text-lg font-bold text-white">🏪 Market, Ranch &amp; Forge</h2>
      <div class="flex items-center gap-3"><span class="text-amber-300 font-bold text-sm">🪙 ${state.gold}g</span><button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer">✕</button></div>
    </div>
    <div class="flex flex-wrap gap-1.5 mb-4">
      <button onclick="window._openShop('shop')" class="px-2.5 py-1 rounded-xl text-xs font-semibold cursor-pointer ${tab==='shop' ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/80'}">🌱 Seeds &amp; Build</button>
      <button onclick="window._openShop('ranch')" class="px-2.5 py-1 rounded-xl text-xs font-semibold cursor-pointer ${tab==='ranch' ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/80'}">🐑 Animals (${state.animals.length})</button>
      <button onclick="window._openShop('forge')" class="px-2.5 py-1 rounded-xl text-xs font-semibold cursor-pointer ${tab==='forge' ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/80'}">⚒️ Buildings &amp; Forge</button>
    </div>
    ${tab === 'shop' ? `<div class="space-y-2 text-xs">
      ${shopRow('🌱', `${s.cropName} Seeds (×3)`, `Grows in ${s.daysToGrow} watered days • Sells for ${s.sellVal}g`, s.seedCost * 3, 'buySeeds')}
      ${shopRow('🪟', 'Conservatory Glass (×6)', 'Place above crops to keep them growing in Winter', 45, 'buyGlass')}
      ${shopRow('🪵', 'Cedar Planks (×12)', 'Warm carpentry for porches, cabins & bridges', 30, 'buyPlanks')}
      ${shopRow('🪨', 'Stone Pavers (×12)', 'Warm storybook stonework for plazas & paths', 30, 'buyCobble')}
      ${shopRow('🏮', 'Garden Lanterns (×6)', 'Soft glowing lanterns for caves & pathways', 25, 'buyTorches')}
    </div>` : tab === 'ranch' ? `<div class="space-y-2.5 text-xs">
      <p class="text-white/75">Animals roam your homestead pasture! Pet daily for Eggs &amp; Wool (place a Pasture Barn Coop for +1 bonus each morning!).</p>
      ${shopRow('🐔', 'Adopt Baby Chicken', 'Lays fresh Farm Eggs (55g / 110g Omelette) every morning', 120, 'buyChicken')}
      ${shopRow('🐑', 'Adopt Fluffy Sheep', 'Grows Soft Fluffy Wool (110g / 175g Artisan) every morning', 220, 'buySheep')}
      <div class="pt-2 font-semibold text-amber-200">Your Pasture (${state.animals.length}):</div>
      <div class="grid grid-cols-2 gap-1.5">${state.animals.map(a => `<div class="bg-white/5 border border-white/10 rounded-xl p-2 flex items-center justify-between"><span>${a.kind==='chicken'?'🐔':'🐑'} ${a.name}</span><span>${'❤️'.repeat(a.hearts)}</span></div>`).join('')}</div>
    </div>` : `<div class="space-y-2 text-xs">
      <div class="font-semibold text-amber-200 mb-1">🏗️ Craftable Farm Buildings</div>
      ${shopRow('🐝', 'Wooden Beehive', 'Produces 🍯 Wildflower Honey (90g) every morning!', 130, 'buyBeehive')}
      ${shopRow('🌾', 'Cozy Scarecrow', 'Doubles (2×) crop harvests within 3 tiles!', 110, 'buyScarecrow')}
      ${shopRow('🛢️', 'Artisan Oak Keg', 'Brew Crops/Honey/Eggs/Fish into 175g Artisan Reserve!', 150, 'buyKeg')}
      ${shopRow('💦', 'Copper Sprinkler', 'Auto-waters all 8 surrounding garden beds every morning!', 160, 'buySprinkler')}
      ${shopRow('🧰', 'Wooden Chest', 'Store things, or share them with friends', 40, 'buyChest')}
      ${shopRow('🏠', 'Pasture Barn Coop', 'Boosts all pasture animals to drop +1 bonus Egg & Wool!', 240, 'buyCoop')}
      <div class="font-semibold text-emerald-300 pt-2">⚒️ Blacksmith Tool Upgrades</div>
      ${nextCanCost ? craftRow('💧', nextCanCost.name, `Costs: ${nextCanCost.g}g + ${nextCanCost.qty} ${PACK_ITEMS[nextCanCost.ore].name}`, state.gold >= nextCanCost.g && state.inv.pack[nextCanCost.ore] >= nextCanCost.qty, 'upgradeCan') : `<div class="text-emerald-300 p-2 bg-white/5 rounded-xl">✓ Watering Can fully upgraded to Gold!</div>`}
      ${nextPickCost ? craftRow('🪓', nextPickCost.name, `Costs: ${nextPickCost.g}g + ${nextPickCost.qty} ${PACK_ITEMS[nextPickCost.ore].name}`, state.gold >= nextPickCost.g && state.inv.pack[nextPickCost.ore] >= nextPickCost.qty, 'upgradePick') : `<div class="text-emerald-300 p-2 bg-white/5 rounded-xl">✓ Pickaxe fully upgraded to Gold!</div>`}
    </div>`}
  `);
}

function shopRow(icon, title, desc, price, act) {
  const ok = state.gold >= price;
  return `<div class="flex items-center justify-between gap-2 bg-white/5 border border-white/10 rounded-xl p-2.5"><div class="flex items-center gap-2.5"><span class="text-xl">${icon}</span><div><div class="font-semibold text-white">${title}</div><div class="text-[11px] text-white/60">${desc}</div></div></div><button onclick="window._shopAction('${act}', ${price})" ${ok ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl font-bold shrink-0 ${ok ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">${price}g</button></div>`;
}
function craftRow(icon, title, desc, ok, act) {
  return `<div class="flex items-center justify-between gap-2 bg-white/5 border border-white/10 rounded-xl p-2.5"><div class="flex items-center gap-2.5"><span class="text-xl">${icon}</span><div><div class="font-semibold text-white">${title}</div><div class="text-[11px] text-white/60">${desc}</div></div></div><button onclick="window._shopAction('${act}', 0)" ${ok ? '' : 'disabled'} class="px-3 py-1.5 rounded-xl font-bold shrink-0 ${ok ? 'bg-sky-400 hover:bg-sky-300 text-slate-950 cursor-pointer' : 'bg-white/10 text-white/40 cursor-not-allowed'}">Craft</button></div>`;
}

window._shopAction = (what, price) => {
  if (price > 0 && state.gold < price) return;
  let tab = 'shop';
  const p = state.inv.pack;
  const anyCrop = ['turnip','sunmelon','pumpkin','frostroot'].find(k => p[k] > 0);
  if (what === 'cookVeg' && anyCrop) { p[anyCrop]--; p.meal_veg++; state.stats.cooked++; playSfx('harvest'); showToast('Cooked 🥗 Veggie Medley!', 'good'); updateHUD(); saveGame(); openKitchenModal(); return; }
  if (what === 'cookEgg' && p.egg > 0) { p.egg--; p.meal_egg++; state.stats.cooked++; playSfx('harvest'); showToast('Cooked 🍳 Sunny Omelette!', 'good'); updateHUD(); saveGame(); openKitchenModal(); return; }
  if (what === 'cookFish' && p.trout > 0) { p.trout--; p.meal_fish++; state.stats.cooked++; playSfx('harvest'); showToast('Cooked 🍱 Grilled Brook Trout!', 'good'); updateHUD(); saveGame(); openKitchenModal(); return; }
  if (what === 'cookFeast' && p.honey > 0 && anyCrop) { p.honey--; p[anyCrop]--; p.meal_feast++; state.stats.cooked++; playSfx('festival'); showToast('Cooked 🍲 Honey Glazed Feast! (Full ⚡ / 215g)', 'gold'); updateHUD(); saveGame(); openKitchenModal(); return; }

  if (what === 'buySeeds') { state.gold -= price; state.inv.seeds += 3; }
  else if (what === 'buyGlass') { state.gold -= price; state.inv.glass += 6; }
  else if (what === 'buyPlanks') { state.gold -= price; state.inv.planks += 12; }
  else if (what === 'buyCobble') { state.gold -= price; state.inv.cobble += 12; }
  else if (what === 'buyTorches') { state.gold -= price; state.inv.torches += 6; }
  else if (what === 'buySprinkler') { tab = 'forge'; state.gold -= price; state.inv.sprinklers++; }
  else if (what === 'buyBeehive') { tab = 'forge'; state.gold -= price; state.inv.beehives++; }
  else if (what === 'buyScarecrow') { tab = 'forge'; state.gold -= price; state.inv.scarecrows++; }
  else if (what === 'buyKeg') { tab = 'forge'; state.gold -= price; state.inv.kegs++; }
  else if (what === 'buyCoop') { tab = 'forge'; state.gold -= price; state.inv.coops++; }
  else if (what === 'buyChest') { tab = 'forge'; state.gold -= price; state.inv.chests++; }
  else if (what === 'buyChicken' || what === 'buySheep') {
    act({ t: 'animal', kind: what === 'buyChicken' ? 'chicken' : 'sheep' }, { pay: (k) => { state.gold -= k * price; }, now() { playSfx('coin'); }, done(r) { showToast(`Welcome ${r.name} to your pasture!`, 'good'); } });
    openShopModal('ranch'); return;
  } else if (what === 'upgradeCan') {
    tab = 'forge';
    if (state.tools.canLevel === 1 && state.gold >= 180 && p.copper >= 2) { state.gold -= 180; p.copper -= 2; state.tools.canLevel = 2; state.maxWater = 24; state.waterLevel = 24; showToast('Upgraded to Copper Watering Can!', 'gold'); }
    else if (state.tools.canLevel === 2 && state.gold >= 320 && p.gold >= 2) { state.gold -= 320; p.gold -= 2; state.tools.canLevel = 3; state.maxWater = 40; state.waterLevel = 40; showToast('Upgraded to Gold Watering Can!', 'gold'); }
    else return;
  } else if (what === 'upgradePick') {
    tab = 'forge';
    if (state.tools.pickLevel === 1 && state.gold >= 180 && p.copper >= 2) { state.gold -= 180; p.copper -= 2; state.tools.pickLevel = 2; showToast('Upgraded to Copper Pickaxe (2× Ore)!', 'gold'); }
    else if (state.tools.pickLevel === 2 && state.gold >= 340 && p.iron >= 2) { state.gold -= 340; p.iron -= 2; state.tools.pickLevel = 3; showToast('Upgraded to Gold Pickaxe!', 'gold'); }
    else return;
  } else return;
  playSfx('coin'); updateHUD(); saveGame(); openShopModal(tab);
};
window._sellAndClose = () => { sellAllGoods(); closeModal(); };
window._resetSave = () => {
  if (link) return; stopFishing(); try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  valley.fresh(newSeed()); freshPlayer(); landChanged(); closeModal(); showToast('Started a fresh valley!', 'info');
};
window._toDoor = () => { closeModal(); saveNow(); online.start(); };
window._openShop = openShopModal; window._closeModal = closeModal;
window._hostFestival = () => { closeModal(); startFestivalNow(); };

function openTownModal() {
  const goals = getValleyGoals(), s = SEASONS[state.seasonIdx];
  openModal(`
    <div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">🏘️ Turnip Bottom &amp; Festivals</h2><button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer">✕</button></div>
    <div class="mb-4 bg-amber-500/15 border border-amber-400/35 rounded-xl p-3 flex items-center justify-between gap-2 text-xs">
      <div>
        <div class="font-bold text-amber-200">${s.festivalIcon} ${s.festivalName}</div>
        <div class="text-[11px] text-white/75">${state.festivalActive ? 'Happening NOW in Turnip Square!' : 'Every 4th day, or host it now! One Grand Prize per season.'}</div>
      </div>
      <button onclick="window._hostFestival()" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shrink-0 cursor-pointer">${state.festivalActive ? 'Open Booth' : '🎉 Start Now'}</button>
    </div>
    <div class="mb-4"><div class="text-xs font-semibold text-amber-200 uppercase tracking-wider mb-2">Town Villagers</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${state.npcs.map(n => `<div class="bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs"><div class="flex items-center gap-1.5 font-bold text-white"><span>${n.emoji}</span>${n.name}</div><div class="text-[11px] text-white/60">${n.role}</div><div class="mt-1">${'❤️'.repeat(n.hearts)}${'🤍'.repeat(5 - n.hearts)}</div></div>`).join('')}</div>
    </div>
    <div><div class="text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-2">Valley Milestones (${goals.filter(g=>g.done).length}/${goals.length})</div>
      <div class="space-y-1.5">${goals.map(g => `<div class="flex items-center justify-between bg-white/5 border ${g.done ? 'border-emerald-400/40' : 'border-white/10'} rounded-xl px-3 py-2 text-xs"><div><div class="font-semibold ${g.done ? 'text-emerald-300 line-through' : 'text-white'}">${g.done ? '✓ ' : ''}${g.title}</div><div class="text-[11px] text-white/60">${g.desc}</div></div><span class="font-mono text-xs ${g.done ? 'text-emerald-300' : 'text-amber-200'}">${g.prog}</span></div>`).join('')}</div>
    </div>
  `);
}

function openHelpModal() {
  openModal(`
    <div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">🥬 Turnip Bottom Guide</h2><button onclick="window._closeModal()" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer">✕</button></div>
    <div class="space-y-2.5 text-xs text-white/85 leading-relaxed">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div class="bg-white/5 p-2.5 rounded-xl border border-white/10"><b class="text-amber-200">Move &amp; Jump:</b> Left Thumbstick + JUMP (or WASD + Space)</div>
        <div class="bg-white/5 p-2.5 rounded-xl border border-white/10"><b class="text-amber-200">Look Around:</b> Drag anywhere (multi-touch!) or Q / E</div>
        <div class="bg-white/5 p-2.5 rounded-xl border border-white/10"><b class="text-amber-200">Farmhouse Interior:</b> Tap your Farmhouse Door to enter, cook at the Stove, or sleep in Bed!</div>
        <div class="bg-white/5 p-2.5 rounded-xl border border-white/10"><b class="text-amber-200">Seasonal Festivals:</b> Every 4th day (or tap 🎉 Start Now in Town) — visit Turnip Square!</div>
      </div>
      <ul class="list-disc pl-4 space-y-1 text-white/80">
        <li><b>Digging:</b> Hold the <b>🪓 Pickaxe</b> on any block to keep digging. Everything you dig can be placed again. Dirt is easy, but stone and trees use 1 ⚡.</li>
        <li><b>Exploring:</b> There are lakes, forests, dunes and snowy peaks out there. Copper is near the top, iron lower, gold deepest. Caves are dark, so bring <b>🏮 Lanterns</b>. Tap the <b>Home</b> arrow (or H) to go home.</li>
        <li><b>Farm Buildings:</b> Place <b>💦 Copper Sprinklers</b> (auto-water 3×3), <b>🐝 Beehives</b> (daily Honey), <b>🌾 Scarecrows</b> (2× crop yield!), <b>🛢️ Artisan Kegs</b> (175g brews), and <b>🏠 Barn Coops</b> (+1 Egg/Wool)!</li>
        <li><b>Pasture &amp; Fishing:</b> Pet <b>Clover 🐔 &amp; Mallow 🐑</b> daily, and cast <b>🎣 Slot 4</b> from the pond dock!</li>
      </ul>
      <button onclick="window._closeModal()" class="w-full py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl cursor-pointer">Back to Valley</button>
    </div>
  `);
}

// =========================================================================
// 13. HUD & MULTI-TOUCH INPUTS
// =========================================================================
function formatClock(mins) {
  const m = Math.floor(mins) % (24 * 60); let h = Math.floor(m / 60);
  return `${String(h % 12 || 12).padStart(2, '0')}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

let touchMineMode = false;
function updateHUD() {
  const s = SEASONS[state.seasonIdx];
  document.getElementById('season-icon').textContent = s.icon;
  document.getElementById('season-label').textContent = s.name;
  document.getElementById('btn-season').classList.toggle('mine-active', previewSeason !== null);
  document.getElementById('day-label').textContent = `Day ${state.day}`;
  document.getElementById('clock-label').textContent = formatClock(state.timeMinutes);
  document.getElementById('gold-label').textContent = `${state.gold}g`;
  document.getElementById('energy-bar').style.width = `${(state.energy / state.maxEnergy) * 100}%`;
  document.getElementById('energy-text').textContent = String(state.energy);
  document.getElementById('pack-badge').textContent = String(getPackCount());
  const goals = getValleyGoals();
  document.getElementById('quest-badge').textContent = `${goals.filter(g => g.done).length}/${goals.length}`;

  const festBtn = document.getElementById('festival-banner');
  if (state.festivalActive && !state.indoor) {
    festBtn.textContent = `${s.festivalIcon} ${s.festivalName} in Turnip Square!`;
    festBtn.classList.remove('hidden');
  } else festBtn.classList.add('hidden');

  document.getElementById('indoor-exit-btn').classList.toggle('hidden', !state.indoor);
  document.getElementById('hotbar-wrap').classList.toggle('hidden', state.indoor);

  const cur = currentSlot(), slots = getHotbarSlots();
  const hb = document.getElementById('hotbar');
  hb.innerHTML = slots.map((sl, i) => `
    <button data-slot="${i}" class="hotbar-slot ${i === state.selectedSlot ? 'active' : ''} relative w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-white/10 border border-white/15 flex flex-col items-center justify-center shrink-0 cursor-pointer">
      <span class="hidden sm:inline absolute top-0.5 left-1 text-[9px] font-mono text-white/50">${i < 9 ? i + 1 : (i === 9 ? 0 : '')}</span>
      <span class="text-xl sm:text-2xl leading-none">${sl.icon}</span>
      ${sl.badge ? `<span class="absolute bottom-0.5 right-0.5 text-[9px] font-bold bg-black/70 px-1 rounded text-amber-200">${sl.badge}</span>` : ''}
    </button>
  `).join('');
  hb.querySelectorAll('button').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); selectSlot(Number(btn.dataset.slot)); }));
  document.getElementById('selected-item-banner').textContent = touchMineMode ? `🪓 Mine Mode ON — Tap any block to break (${cur.name})` : `${cur.name} — ${cur.hint}`;
}

const keys = {}, joyVec = { x: 0, y: 0 };

// Holding down (or holding the right mouse button) keeps digging whatever is under your finger
const dig = { on: false, right: false, held: 0, wait: 0 };
const digPace = () => [0, 0.30, 0.22, 0.15][state.tools.pickLevel];
function updateDigging(dt) {
  if (state.modalOpen || state.indoor || fishing.active) { dig.on = dig.right = false; return; }
  if (lookPointerId !== null && !dig.on) {
    dig.held += dt;
    if (dig.held > 0.26 && lookDragDist < 12 && (touchMineMode || currentSlot().id === 'pick')) { dig.on = true; dig.wait = 0; }
  }
  if (!dig.on && !dig.right) return;
  dig.wait -= dt; if (dig.wait > 0) return;
  dig.wait = digPace();
  const hit = pickTarget(mouseX, mouseY); if (!hit) return;
  if (hit.type === 'slime') { player.swingTimer = 0.25; interactSlime(hit.entity); return; }
  if (hit.type !== 'block') return;
  player.swingTimer = 0.25;
  if (!digBlock(hit.x, hit.y, hit.z, hit.block)) dig.on = dig.right = false;
}
let joyPointerId = null, jumpPointerId = null, lookPointerId = null, lookDragDist = 0, lastPtrX = 0, lastPtrY = 0, touchOverride = null;

const typing = (e) => /^(INPUT|TEXTAREA)$/.test(e.target && e.target.tagName);
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
window.addEventListener('focusin', (e) => { if (typing(e)) for (const k in keys) keys[k] = false; });
window.addEventListener('keydown', (e) => {
  if (paused || typing(e)) return;
  if (state.modalOpen) { if (e.code === 'Escape') closeModal(); return; }
  keys[e.code] = true;
  if (e.code >= 'Digit1' && e.code <= 'Digit9') selectSlot(Number(e.code.replace('Digit', '')) - 1);
  else if (e.code === 'Digit0') selectSlot(9);
  else if (e.code === 'KeyN') sleepNextDay();
  else if (e.code === 'Enter' && link) { e.preventDefault(); online.openChat(); }
  else if (e.code === 'KeyV') toggleCamera();
  else if (e.code === 'KeyH' && !state.indoor) goHome();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

// The view is a choice for this device, so it stays the same from valley to valley. The button names the view you'd switch to.
let thirdView = true; try { thirdView = localStorage.getItem('tb_view') !== '1'; } catch (_) {}
function toggleCamera() { thirdView = !thirdView; try { localStorage.setItem('tb_view', thirdView ? '3' : '1'); } catch (_) {} cameraLabels(); }
function cameraLabels() { const to = thirdView ? '1st person' : '3rd person'; document.getElementById('cam-label').textContent = `To ${to}`; document.getElementById('m-cam-label').textContent = `Switch to ${to}`; }
cameraLabels();
function toggleMute() { muted = !muted; document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊'; const mi = document.getElementById('m-mute-icon'), ml = document.getElementById('m-mute-label'); if (mi) mi.textContent = muted ? '🔇' : '🔊'; if (ml) ml.textContent = muted ? 'Sound: OFF' : 'Sound: ON'; }
function syncTouchVisibility() {
  const autoTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth < 768;
  const show = touchOverride !== null ? touchOverride : autoTouch;
  document.getElementById('touch-controls').classList.toggle('hidden', !show);
  document.getElementById('touch-actions').classList.toggle('hidden', !show);
  const mt = document.getElementById('m-touch-label'); if (mt) mt.textContent = show ? 'Touch Pad: ON' : 'Touch Pad: OFF';
}

canvas.addEventListener('pointerdown', (e) => {
  closeMobileMenu(); if (state.modalOpen) return;
  if (e.button === 2) { mouseX = e.clientX; mouseY = e.clientY; dig.right = true; dig.wait = digPace(); interactTarget(pickTarget(e.clientX, e.clientY), true); return; }
  if (lookPointerId !== null || e.pointerId === joyPointerId || e.pointerId === jumpPointerId) return;
  lookPointerId = e.pointerId; lookDragDist = 0; dig.held = 0; dig.on = false; lastPtrX = e.clientX; lastPtrY = e.clientY; mouseX = e.clientX; mouseY = e.clientY;
});
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mouseX = e.clientX; mouseY = e.clientY; }
  if (e.pointerId === lookPointerId && !state.modalOpen) {
    const dx = e.clientX - lastPtrX, dy = e.clientY - lastPtrY; lookDragDist += Math.hypot(dx, dy);
    const sens = e.pointerType === 'touch' ? 0.0068 : 0.0055;
    player.yaw -= dx * sens; player.pitch = Math.max(-1.25, Math.min(0.85, player.pitch - dy*(sens*0.86)));
    lastPtrX = e.clientX; lastPtrY = e.clientY; mouseX = e.clientX; mouseY = e.clientY;
  }
});
function finishLookPointer(e, cancelled) {
  if (e.pointerId !== lookPointerId) return; lookPointerId = null; const wasDigging = dig.on; dig.on = false; if (cancelled || state.modalOpen || wasDigging) return;
  if (lookDragDist < (e.pointerType === 'touch' ? 14 : 7) && (e.button === 0 || e.pointerType === 'touch')) interactTarget(pickTarget(e.clientX, e.clientY), touchMineMode);
}
window.addEventListener('pointerup', (e) => { if (e.button === 2) dig.right = false; finishLookPointer(e, false); });
window.addEventListener('pointercancel', (e) => finishLookPointer(e, true));
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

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

const btnTouchMine = document.getElementById('btn-touch-mine');
btnTouchMine.addEventListener('pointerdown', (e) => e.stopPropagation());
btnTouchMine.addEventListener('click', (e) => { e.stopPropagation(); touchMineMode = !touchMineMode; btnTouchMine.classList.toggle('mine-active', touchMineMode); document.getElementById('touch-mine-label').textContent = touchMineMode ? 'Mine: ON' : 'Mine: OFF'; updateHUD(); });

const mobileMenu = document.getElementById('mobile-menu');
function closeMobileMenu() { mobileMenu.classList.add('hidden'); }
document.getElementById('btn-more').addEventListener('click', (e) => { e.stopPropagation(); online.menu(); mobileMenu.classList.toggle('hidden'); });
document.getElementById('m-btn-cam').addEventListener('click', () => { toggleCamera(); closeMobileMenu(); });
document.getElementById('m-btn-touch').addEventListener('click', () => { touchOverride = document.getElementById('touch-controls').classList.contains('hidden'); syncTouchVisibility(); closeMobileMenu(); });
document.getElementById('m-btn-mute').addEventListener('click', () => { toggleMute(); closeMobileMenu(); });
document.getElementById('m-btn-help').addEventListener('click', () => { closeMobileMenu(); openHelpModal(); });
syncTouchVisibility(); window.addEventListener('resize', syncTouchVisibility);

document.getElementById('btn-sleep').addEventListener('click', sleepNextDay);
document.getElementById('btn-season').addEventListener('click', cycleSeason);
document.getElementById('festival-banner').addEventListener('click', openFestivalModal);
document.getElementById('indoor-exit-btn').addEventListener('click', exitFarmhouse);
document.getElementById('home-pill').addEventListener('click', goHome);
document.getElementById('btn-pack').addEventListener('click', () => { closeMobileMenu(); openPackModal(); });
document.getElementById('btn-shop').addEventListener('click', () => { closeMobileMenu(); openShopModal('shop'); });
document.getElementById('btn-town').addEventListener('click', () => { closeMobileMenu(); openTownModal(); });
document.getElementById('btn-cam').addEventListener('click', toggleCamera);
document.getElementById('btn-mute').addEventListener('click', toggleMute);
document.getElementById('btn-help').addEventListener('click', openHelpModal);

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
function wander(who, id, t, turn, hx, hz, rx, rz, speed) {
  const [gx, gz] = roam(id, Math.floor(t / turn + id * 0.37), hx, hz, rx, rz), dx = gx - who.x, dz = gz - who.z, d = Math.hypot(dx, dz);
  if (d > 9) { const y = footingAt(gx, gz, 9); if (y !== null) { who.x = gx; who.z = gz; who.y = y; } }
  if (d < 0.08) { who.vx = 0; who.vz = 0; return; }
  const v = Math.min(speed, d * 4); who.vx = dx / d * v; who.vz = dz / d * v; who.yaw = Math.atan2(-who.vx, -who.vz);
}

// Where your feet are drawn: on the rolling ground while walking, moving with your jumps while in the air
function seenHeight(dt) {
  const y = player.y; if (state.indoor || !(Math.abs(player.seen - y) <= 1.6)) player.seen = player.lastY = y;
  if (state.indoor) return;
  if (player.onGround) player.seen += (groundAt(world, player.x, y, player.z) - player.seen) * Math.min(1, dt * 18);
  else player.seen += y - player.lastY + (y - player.seen) * Math.min(1, dt * 2.5);
  player.lastY = y;
}

function updateSimulation(dt) {
  if (!Number.isFinite(player.camY)) player.camY = player.y; if (!Number.isFinite(player.seen) || !Number.isFinite(player.lastY)) player.seen = player.lastY = player.y;
  if (paused) { for (const cl of clouds) cl.x += cl.speed * dt; return; }
  if (link) state.timeMinutes = (clock.m + (Date.now() - clock.at) / 1000 * MINUTES_PER_SECOND) % 1440;   // friends share one clock, menus or not
  else { if (state.modalOpen) return; state.timeMinutes = (state.timeMinutes + dt * MINUTES_PER_SECOND) % 1440; }
  const still = state.modalOpen || !!(link && link.asleep);
  if (still) for (const k in keys) keys[k] = false;
  if (keys['KeyQ']) player.yaw += dt * 1.9;
  if (keys['KeyE']) player.yaw -= dt * 1.9;

  if (!fishing.active) {
    const fwdX = -Math.sin(player.yaw), fwdZ = -Math.cos(player.yaw), rightX = Math.cos(player.yaw), rightZ = -Math.sin(player.yaw);
    let inputFwd = still ? 0 : joyVec.y, inputRight = still ? 0 : joyVec.x;
    if (keys['KeyW']||keys['ArrowUp']) inputFwd += 1; if (keys['KeyS']||keys['ArrowDown']) inputFwd -= 1;
    if (keys['KeyD']||keys['ArrowRight']) inputRight += 1; if (keys['KeyA']||keys['ArrowLeft']) inputRight -= 1;
    const ilen = Math.hypot(inputFwd, inputRight), speed = state.indoor ? 4.0 : 5.4;
    let mx = 0, mz = 0;
    if (ilen > 0.01) {
      const thr = Math.min(1, ilen);
      mx = (fwdX*(inputFwd/ilen)+rightX*(inputRight/ilen))*speed*thr;
      mz = (fwdZ*(inputFwd/ilen)+rightZ*(inputRight/ilen))*speed*thr;
      player.walkPhase += dt * (11 * thr);
    }

    if (state.indoor) {
      player.x = Math.max(1.2, Math.min(6.4, player.x + mx * dt));
      player.z = Math.max(1.6, Math.min(7.1, player.z + mz * dt));
      player.y = 0.001; player.vy = 0; player.onGround = true;
    } else {
      const wet = getBlock(Math.floor(player.x), Math.floor(player.y + 0.45), Math.floor(player.z)) === B.WATER;
      if (wet) { mx *= 0.62; mz *= 0.62; }
      const canStep = player.onGround || wet;
      const move = (nx, nz) => {
        if (!collidesPlayer(nx, player.y, nz)) { player.x = nx; player.z = nz; return; }
        const up = Math.floor(player.y + 0.01) + 1.001;       // walk straight up single blocks
        if (canStep && !collidesPlayer(player.x, up, player.z) && !collidesPlayer(nx, up, nz)) { player.x = nx; player.z = nz; player.y = up; }
      };
      const edgeAt = WORLD_LIMIT - 1.5;
      if (mx) move(Math.max(-edgeAt, Math.min(edgeAt, player.x + mx * dt)), player.z);
      if (mz) move(player.x, Math.max(-edgeAt, Math.min(edgeAt, player.z + mz * dt)));

      if (keys['Space'] && wet) player.vy = 3.6;
      else if (keys['Space'] && player.onGround) { player.vy = 7.6; player.onGround = false; }
      player.vy = Math.max(wet ? -2.2 : -17, player.vy - (wet ? 9 : 21) * dt);
      const nextY = player.y + player.vy * dt;
      if (player.vy <= 0 && collidesPlayer(player.x, player.y - 0.03, player.z)) { player.vy = 0; player.onGround = true; }      // standing still, however fast the screen refreshes
      else if (!collidesPlayer(player.x, nextY, player.z)) { player.y = nextY; player.onGround = false; }
      else { if (player.vy < 0) { player.y = Math.floor(nextY + 0.01) + 1.001; player.onGround = true; } player.vy = 0; }
      if (collidesPlayer(player.x, player.y, player.z)) freePlayer();

      const far = Math.round(Math.hypot(player.x - 18, player.z - 18)), deep = Math.floor(9 - player.y);
      if (far > state.stats.farthest) state.stats.farthest = far;
      if (deep > state.stats.deepest) state.stats.deepest = deep;
    }
    // The camera glides over steps instead of jumping
    seenHeight(dt);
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
  state.npcs.forEach((npc, i) => {
    const fair = state.festivalActive; wander(npc, 10 + i, t, 4.2, fair ? 23.5 : npc.homeX, fair ? 21.0 : npc.homeZ, 2.3, 2.3, 1.15); walkTo(npc, dt, () => true);
  });
  for (const ani of state.animals) {
    const n = Number(ani.id.slice(1)) % 1000 || 7;
    if (ani.x == null) { const at = roam(100 + n, Math.floor(t / 3.4), 5.4, 23.1, 1.5, 1.8); Object.assign(ani, { x: at[0], y: 9, z: at[1], vx: 0, vz: 0, yaw: n }); }
    wander(ani, 100 + n, t, 3.4, 5.4, 23.1, 1.5, 1.8, 0.85); walkTo(ani, dt, (x, z) => x > 3.2 && x < 7.2 && z > 20.5 && z < 25.5);
  }
  state.slimes.forEach((sl, i) => {
    const h = SLIMES[i % 2]; sl.color = h.color; sl.phase = (t * 3.4 + i * 2.1) % 6283.2;
    sl.x = h.x + Math.sin(sl.phase * 0.45) * 1.1; sl.z = h.z + Math.cos(sl.phase * 0.35) * 0.8; sl.y = 3.0 + Math.abs(Math.sin(sl.phase)) * 0.45;
  });
  if (link) link.tick([player.x, state.indoor ? player.y : player.seen ?? player.y, player.z, player.yaw, (state.indoor ? 1 : 0) | (player.swingTimer > 0 ? 2 : 0)], dt);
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
function pushChibiCharacter(arr, alphaArr, x, y, z, yaw, walkPhase, cfg, swinging = false, idleBob = 0) {
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  const tx = (lx, lz) => x + lx*cos + lz*sin, tz = (lx, lz) => z - lx*sin + lz*cos;
  pushShadowDisc(alphaArr, x, y, z, 0.56);
  const swing = Math.sin(walkPhase)*0.12, bob = Math.abs(Math.sin(walkPhase))*0.035 + idleBob;
  pushSphere(arr, tx(-0.11, swing), y+0.08, tz(-0.11, swing), 0.09, 0.08, 0.11, 0.34, 0.22, 0.15, 4, 7);
  pushSphere(arr, tx( 0.11,-swing), y+0.08, tz( 0.11,-swing), 0.09, 0.08, 0.11, 0.34, 0.22, 0.15, 4, 7);
  pushCylinder(arr, tx(-0.10, swing*0.7), y+0.12, tz(-0.10, swing*0.7), 0.075, 0.085, 0.36, cfg.pants[0], cfg.pants[1], cfg.pants[2], 7);
  pushCylinder(arr, tx( 0.10,-swing*0.7), y+0.12, tz( 0.10,-swing*0.7), 0.075, 0.085, 0.36, cfg.pants[0], cfg.pants[1], cfg.pants[2], 7);
  pushCylinder(arr, x, y+0.44+bob, z, 0.25, 0.18, 0.56, cfg.shirt[0], cfg.shirt[1], cfg.shirt[2], 10);
  pushSphere(arr, x, y+0.98+bob, z, 0.19, 0.10, 0.16, cfg.shirt[0], cfg.shirt[1], cfg.shirt[2], 4, 8);
  if (cfg.backpack) pushSphere(arr, tx(0, 0.22), y+0.74+bob, tz(0, 0.22), 0.18, 0.22, 0.11, cfg.backpack[0], cfg.backpack[1], cfg.backpack[2], 5, 8);
  const armZ = swinging ? -0.22 : -swing*0.9;
  pushCylinder(arr, tx(-0.24, -swing*0.6), y+0.60+bob, tz(-0.24, -swing*0.6), 0.065, 0.07, 0.32, cfg.shirt[0], cfg.shirt[1], cfg.shirt[2], 7);
  pushSphere(arr, tx(-0.25, -swing*0.8), y+0.58+bob, tz(-0.25, -swing*0.8), 0.07, 0.07, 0.07, cfg.skin[0], cfg.skin[1], cfg.skin[2], 4, 6);
  pushCylinder(arr, tx( 0.24, armZ*0.6), y+0.60+bob, tz( 0.24, armZ*0.6), 0.065, 0.07, 0.32, cfg.shirt[0], cfg.shirt[1], cfg.shirt[2], 7);
  pushSphere(arr, tx( 0.25, armZ*0.8), y+0.58+bob, tz( 0.25, armZ*0.8), 0.07, 0.07, 0.07, cfg.skin[0], cfg.skin[1], cfg.skin[2], 4, 6);
  const headY = y + 1.28 + bob;
  pushSphere(arr, x, headY, z, 0.29, 0.27, 0.27, cfg.skin[0], cfg.skin[1], cfg.skin[2], 6, 10);
  const faceTile = cfg.hat === 'beard' ? T.FACE_BEARD : T.FACE_SMILE, fz = -0.276;
  pushQuad(alphaArr, [tx(0.18,fz),headY-0.17,tz(0.18,fz)], [tx(-0.18,fz),headY-0.17,tz(-0.18,fz)], [tx(-0.18,fz),headY+0.17,tz(-0.18,fz)], [tx(0.18,fz),headY+0.17,tz(0.18,fz)], faceTile, 1, 1, 1, 0, 3, [-sin, 0, -cos]);
  pushSphere(arr, tx(0, 0.05), headY+0.07, tz(0, 0.05), 0.30, 0.24, 0.26, cfg.hair[0], cfg.hair[1], cfg.hair[2], 5, 9);
  if (cfg.hat === 'sunhat') {
    pushCylinder(arr, x, headY+0.17, z, 0.46, 0.44, 0.045, cfg.hatCol[0], cfg.hatCol[1], cfg.hatCol[2], 12);
    pushCylinder(arr, x, headY+0.21, z, 0.28, 0.22, 0.16, cfg.hatCol[0], cfg.hatCol[1], cfg.hatCol[2], 12);
    pushCylinder(arr, x, headY+0.21, z, 0.29, 0.27, 0.055, 0.86, 0.34, 0.30, 12);
  } else if (cfg.hat === 'bandana') pushCylinder(arr, x, headY+0.13, z, 0.30, 0.29, 0.08, cfg.hatCol[0], cfg.hatCol[1], cfg.hatCol[2], 12);
}

const farmer = (look) => ({ shirt: lookColor(look), pants: [0.24,0.28,0.38], hair: [0.36,0.22,0.14], skin: [0.97,0.83,0.72], hat: 'sunhat', hatCol: [0.96,0.84,0.50], backpack: [0.68,0.44,0.26] });
// Friends who are in the same place as you (outside, or in the farmhouse)
const friendsHere = () => link ? [...link.people.values()].filter(q => q.at && !!(q.at[4] & 1) === state.indoor) : [];
function drawFriends(dyn, dynAlpha, tSec) {
  for (const q of friendsHere()) {
    const [x, y, z, yaw, flags] = q.at; if (Math.hypot(x - player.x, z - player.z) > 90) continue;
    const from = dyn.length; pushChibiCharacter(dyn, dynAlpha, x, y, z, yaw, q.moving ? q.walk : 0, farmer(q.look), !!(flags & 2), Math.sin(tSec*2.8 + q.uid)*0.012); if (!state.indoor) shadeFrom(dyn, from, x, y + 1, z);
  }
}
function friendLabels() {
  let html = '';
  for (const q of friendsHere()) {
    const d = Math.hypot(q.at[0] - player.x, q.at[2] - player.z); if (d > 70) continue;
    const pt = projectToScreen(lastVP, q.at[0], q.at[1] + 1.98, q.at[2], canvas.clientWidth, canvas.clientHeight); if (!pt || pt.x < -40 || pt.x > canvas.clientWidth + 40 || pt.y < 0 || pt.y > canvas.clientHeight) continue;
    const said = q.said && Date.now() - q.saidAt < 7000 ? `<div class="bg-white text-slate-900 rounded-xl px-2 py-1 mb-1 text-[11px] font-medium max-w-[180px] whitespace-normal text-center" style="text-shadow:none">${esc(q.said)}</div>` : '';
    html += `<div class="floating-label flex flex-col items-center" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${said}<div class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-900/75 text-white border border-sky-200/40">${esc(q.name)}${q.asleep ? ' 💤' : ''}</div></div>`;
  }
  return html;
}

function pushFarmAnimal(arr, alphaArr, ani, tSec) {
  const { x, y, z, yaw, kind } = ani, cos = Math.cos(yaw), sin = Math.sin(yaw);
  const tx = (lx, lz) => x + lx*cos + lz*sin, tz = (lx, lz) => z - lx*sin + lz*cos;
  const hop = Math.hypot(ani.vx, ani.vz) > 0.05 ? Math.abs(Math.sin(tSec*9+x))*0.06 : Math.sin(tSec*2.5+x)*0.015;
  if (kind === 'chicken') {
    pushShadowDisc(alphaArr, x, y, z, 0.36);
    pushSphere(arr, x, y+0.28+hop, z, 0.24, 0.20, 0.28, 0.99, 0.97, 0.90, 5, 8);
    pushSphere(arr, tx(0,-0.22), y+0.44+hop, tz(0,-0.22), 0.15, 0.15, 0.15, 0.99, 0.97, 0.92, 5, 8);
    pushSphere(arr, tx(0,-0.22), y+0.59+hop, tz(0,-0.22), 0.05, 0.07, 0.09, 0.92, 0.24, 0.22, 4, 6);
    pushSphere(arr, tx(0,-0.37), y+0.42+hop, tz(0,-0.37), 0.05, 0.04, 0.07, 0.98, 0.64, 0.16, 4, 6);
    pushCylinder(arr, tx(-0.08,0), y, tz(-0.08,0), 0.025, 0.025, 0.14, 0.94, 0.62, 0.18, 5);
    pushCylinder(arr, tx( 0.08,0), y, tz( 0.08,0), 0.025, 0.025, 0.14, 0.94, 0.62, 0.18, 5);
  } else {
    pushShadowDisc(alphaArr, x, y, z, 0.56);
    pushSphere(arr, x, y+0.46+hop, z, 0.38, 0.32, 0.46, 0.98, 0.96, 0.92, 6, 9);
    pushSphere(arr, tx(-0.18,0.10), y+0.52+hop, tz(-0.18,0.10), 0.24, 0.22, 0.24, 0.96, 0.94, 0.89, 5, 7);
    pushSphere(arr, tx( 0.18,-0.08), y+0.54+hop, tz( 0.18,-0.08), 0.24, 0.22, 0.24, 0.99, 0.98, 0.95, 5, 7);
    pushSphere(arr, tx(0,-0.44), y+0.54+hop, tz(0,-0.44), 0.18, 0.17, 0.20, 0.36, 0.31, 0.29, 5, 8);
    pushSphere(arr, tx(-0.19,-0.40), y+0.56+hop, tz(-0.19,-0.40), 0.09, 0.05, 0.06, 0.32, 0.27, 0.25, 4, 6);
    pushSphere(arr, tx( 0.19,-0.40), y+0.56+hop, tz( 0.19,-0.40), 0.09, 0.05, 0.06, 0.32, 0.27, 0.25, 4, 6);
    [[-0.18,-0.20],[0.18,-0.20],[-0.18,0.20],[0.18,0.20]].forEach(([lx,lz]) => pushCylinder(arr, tx(lx,lz), y, tz(lx,lz), 0.055, 0.06, 0.28, 0.34, 0.30, 0.28, 6));
  }
}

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

function drawWorldBuffer(buf, vertCount) {
  if (vertCount <= 0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); const stride = 13*4;
  gl.enableVertexAttribArray(locWorld.aPos);    gl.vertexAttribPointer(locWorld.aPos,    3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(locWorld.aNormal); gl.vertexAttribPointer(locWorld.aNormal, 3, gl.FLOAT, false, stride, 3*4);
  gl.enableVertexAttribArray(locWorld.aUv);     gl.vertexAttribPointer(locWorld.aUv,     2, gl.FLOAT, false, stride, 6*4);
  gl.enableVertexAttribArray(locWorld.aColor);  gl.vertexAttribPointer(locWorld.aColor,  3, gl.FLOAT, false, stride, 8*4);
  gl.enableVertexAttribArray(locWorld.aGlow);   gl.vertexAttribPointer(locWorld.aGlow,   1, gl.FLOAT, false, stride, 11*4);
  gl.enableVertexAttribArray(locWorld.aFlags);  gl.vertexAttribPointer(locWorld.aFlags,  1, gl.FLOAT, false, stride, 12*4);
  gl.drawArrays(gl.TRIANGLES, 0, vertCount);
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

// Shows the way back once you've wandered off
let homeTick = 0;
function updateHomePill(dt) {
  homeTick -= dt; if (homeTick > 0) return; homeTick = 0.2;
  const dx = 12 - player.x, dz = 16 - player.z, far = Math.hypot(dx, dz, 9 - player.y), show = !state.indoor && (far > 45 || player.y < 1);
  document.getElementById('home-pill').classList.toggle('hidden', !show); if (!show) return;
  const facing = Math.atan2(-Math.sin(player.yaw), -Math.cos(player.yaw)), way = Math.atan2(dx, dz);
  document.getElementById('home-arrow').style.transform = `rotate(${(facing - way) * 180 / Math.PI}deg)`;
  document.getElementById('home-text').textContent = `Home ${Math.round(far)}m`;
}

let lastTime = performance.now(), clockTickAccum = 0, skyView = 1;
function computeAtmosphere() {
  const s = SEASONS[viewSeasonIdx()], hr = state.timeMinutes / 60;
  const lerp3 = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  const sunAngle = ((hr - 6) / 14) * Math.PI, sunDir = [Math.cos(sunAngle)*0.72, Math.max(0.28, Math.sin(sunAngle)*0.88), -0.52];
  if (hr >= 6 && hr < 8) { const t = (hr-6)/2; return { zenith: lerp3(s.sunsetZenith,s.skyZenith,t), horizon: lerp3(s.sunsetHorizon,s.skyHorizon,t), daylight: 0.74+t*0.26, sunDir }; }
  if (hr >= 8 && hr < 17) return { zenith: s.skyZenith, horizon: s.skyHorizon, daylight: 1.0, sunDir };
  if (hr >= 17 && hr < 20) { const t = (hr-17)/3; return { zenith: lerp3(s.skyZenith,s.sunsetZenith,Math.min(1,t*1.3)), horizon: lerp3(s.skyHorizon,s.sunsetHorizon,Math.min(1,t*1.3)), daylight: 1.0-t*0.52, sunDir }; }
  if (hr >= 20 && hr < 21.5) { const t = (hr-20)/1.5; return { zenith: lerp3(s.sunsetZenith,s.nightZenith,t), horizon: lerp3(s.sunsetHorizon,s.nightHorizon,t), daylight: 0.48-t*0.20, sunDir }; }
  return { zenith: s.nightZenith, horizon: s.nightHorizon, daylight: 0.28, sunDir };
}
function resize() { const dpr = Math.min(window.devicePixelRatio||1, 2), w = Math.floor(canvas.clientWidth*dpr), h = Math.floor(canvas.clientHeight*dpr); if (canvas.width!==w||canvas.height!==h) { canvas.width=w; canvas.height=h; } }

function renderFrame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000); lastTime = now;
  const tSec = (now * 0.001) % 628.3185;
  updateSimulation(dt); resize(); updateHomePill(dt);
  if (paused && !state.indoor) terrain.update(18, 18, 7); else if (!state.indoor) terrain.update(player.x, player.z, 7);
  clockTickAccum += dt;
  if (clockTickAccum > 0.5) { clockTickAccum = 0; document.getElementById('clock-label').textContent = formatClock(state.timeMinutes); }

  const atm = computeAtmosphere(), s = SEASONS[viewSeasonIdx()];
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.14, 0.11, 0.10, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const lookDir = [-Math.sin(player.yaw)*Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw)*Math.cos(player.pitch)];
  let eye, target, camGap = 9;
  if (state.thirdPerson) {
    const camDist = state.indoor ? 3.2 : 5.4, head = [player.x, (state.indoor ? player.y : player.camY) + 1.50, player.z];
    eye = [head[0]-lookDir[0]*camDist, head[1]-lookDir[1]*camDist + (state.indoor ? 0.45 : 0.65), head[2]-lookDir[2]*camDist];
    if (state.indoor) {
      eye[0] = Math.max(0.45, Math.min(7.55, eye[0]));
      eye[1] = Math.max(0.8, Math.min(3.9, eye[1]));
      eye[2] = Math.max(0.45, Math.min(7.55, eye[2]));
    } else {
      // Pull the camera in when a wall or hillside is in the way
      const back = [eye[0]-head[0], eye[1]-head[1], eye[2]-head[2]], len = Math.hypot(...back);
      let clear = 1;
      for (let t = 0.2; t <= len + 0.2; t += 0.1) { const k = t / len; if (isSolidAt(head[0]+back[0]*k, head[1]+back[1]*k, head[2]+back[2]*k)) { clear = Math.max(0.06, (t - (getBlock(Math.floor(head[0]+back[0]*k), Math.floor(head[1]+back[1]*k), Math.floor(head[2]+back[2]*k)) === B.HOUSE_PART ? 1.1 : 0.3)) / len); break; } }
      eye = [head[0]+back[0]*clear, head[1]+back[1]*clear, head[2]+back[2]*clear]; camGap = len * clear;
    }
    target = [head[0]+lookDir[0]*3, head[1]+lookDir[1]*3, head[2]+lookDir[2]*3];
  } else {
    eye = [player.x, (state.indoor ? player.y : player.camY)+1.50, player.z]; target = [eye[0]+lookDir[0], eye[1]+lookDir[1], eye[2]+lookDir[2]];
  }
  if (paused && !state.indoor) { const a = now * 0.00004; eye = [18 + Math.sin(a) * 27, 23, 18 + Math.cos(a) * 27]; target = [18, 11.5, 18]; }     // a slow look around the farm behind the front door
  lastEye = eye;
  const proj = mat4Perspective(58*Math.PI/180, canvas.width/Math.max(1, canvas.height), 0.1, terrain.radius * 16 + 60);
  const view = mat4LookAt(eye, target, [0, 1, 0]);
  lastVP = mat4Mul(proj, view); lastInvVP = mat4Invert(lastVP);

  const dyn = [], dynAlpha = [], pData = [];
  const labelsLayer = document.getElementById('labels-layer');
  let lblHtml = '';

  if (state.indoor) {
    // --- RENDER COZY FARMHOUSE INTERIOR ---
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    gl.useProgram(progWorld);
    gl.uniformMatrix4fv(locWorld.uVP, false, lastVP); gl.uniform1f(locWorld.uTime, tSec); gl.uniform1i(locWorld.uAtlas, 0);
    gl.uniform3fv(locWorld.uFogColor, [0.16, 0.12, 0.10]); gl.uniform2f(locWorld.uFog, 40, 80); placeAt(0, 0, 0, 1); gl.uniform3fv(locWorld.uSunDir, [0.3, 0.85, 0.4]);
    gl.uniform3fv(locWorld.uSunWarmth, [1.08, 0.96, 0.82]); gl.uniform3fv(locWorld.uShadowTint, [0.85, 0.76, 0.68]);
    gl.uniform3fv(locWorld.uEyePos, eye); gl.uniform1f(locWorld.uDaylight, 0.92);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.disable(gl.BLEND);
    drawWorldBuffer(indoorBuf, indoorVertCount);

    drawFriends(dyn, dynAlpha, tSec);
    if (state.thirdPerson) pushChibiCharacter(dyn, dynAlpha, player.x, player.y, player.z, player.yaw, player.walkPhase, farmer(state.look), player.swingTimer > 0, Math.sin(tSec*2.8)*0.012);
    if (dyn.length) { const dynF32 = new Float32Array(dyn); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dynF32, gl.DYNAMIC_DRAW); drawWorldBuffer(dynBuf, dynF32.length/13); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    if (dynAlpha.length > 0) { const daF32 = new Float32Array(dynAlpha); gl.bindBuffer(gl.ARRAY_BUFFER, dynAlphaBuf); gl.bufferData(gl.ARRAY_BUFFER, daF32, gl.DYNAMIC_DRAW); drawWorldBuffer(dynAlphaBuf, daF32.length/13); }
    gl.depthMask(true); gl.enable(gl.CULL_FACE);

    // Rising stove steam & fireplace embers!
    for (let i = 0; i < 4; i++) {
      const sy = 1.45 + ((tSec*0.5 + i*0.25) % 1.0) * 0.9;
      pData.push(6.0 + Math.sin(tSec*2+i)*0.1, sy, 0.72, 0.96, 0.96, 0.98, 7.0);
    }

    // Helpful indoor floating labels
    [['🍳 Cooking Stove', 6.2, 1.75, 0.75], ['🛏️ Cozy Bed', 1.2, 1.55, 3.7], ['🚪 Step Outside', 4.0, 2.5, 7.7]].forEach(([txt, lx, ly, lz]) => {
      const pt = projectToScreen(lastVP, lx, ly, lz, canvas.clientWidth, canvas.clientHeight);
      if (pt && pt.x > 0 && pt.x < canvas.clientWidth && pt.y > 0 && pt.y < canvas.clientHeight) {
        lblHtml += `<div class="floating-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-900/70 text-amber-100 border border-amber-200/25" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${txt}</div>`;
      }
    });
  } else {
    // --- RENDER OUTDOOR VALLEY ---
    // Down in a cave the distance fades to dark instead of to sky
    const seen = world.lightAt(eye[0], eye[1], eye[2])[0]; skyView += (Math.min(1, seen * 1.6) - skyView) * Math.min(1, dt * 3);
    const reach = terrain.radius * 16, dark = [0.05, 0.05, 0.07], inCave = (v, i) => dark[i] + (v - dark[i]) * skyView;
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.useProgram(progSky);
    if (lastInvVP) gl.uniformMatrix4fv(locSky.uInvVP, false, lastInvVP);
    gl.uniform3fv(locSky.uZenith, atm.zenith.map(inCave)); gl.uniform3fv(locSky.uHorizon, atm.horizon.map(inCave));
    gl.uniform3fv(locSky.uSunDir, atm.sunDir); gl.uniform1f(locSky.uDaylight, 0.52 + (atm.daylight - 0.52) * skyView);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.enableVertexAttribArray(locSky.aQuad); gl.vertexAttribPointer(locSky.aQuad, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disableVertexAttribArray(locSky.aQuad);

    const frame = {
      vp: lastVP, time: tSec, eye, sunDir: atm.sunDir, sunWarmth: s.sunWarmth, shadowTint: s.shadowTint, daylight: atm.daylight,
      fogColor: atm.horizon.map(inCave), grass: s.grassTop, grassDeep: s.grassHill, sand: s.bankCol, hand: [player.x, player.y + 1.1, player.z], fog: [12 + (reach * 0.45 - 12) * skyView, 52 + (reach * 0.94 - 52) * skyView]
    };
    terrain.cull(lastVP, eye);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    terrain.drawSolid(frame);

    gl.useProgram(progWorld);
    gl.uniformMatrix4fv(locWorld.uVP, false, lastVP); gl.uniform1f(locWorld.uTime, tSec); gl.uniform1i(locWorld.uAtlas, 0);
    gl.uniform3fv(locWorld.uFogColor, frame.fogColor); gl.uniform2fv(locWorld.uFog, frame.fog); gl.uniform3fv(locWorld.uSunDir, atm.sunDir);
    gl.uniform3fv(locWorld.uSunWarmth, s.sunWarmth); gl.uniform3fv(locWorld.uShadowTint, s.shadowTint);
    gl.uniform3fv(locWorld.uEyePos, eye); gl.uniform1f(locWorld.uDaylight, atm.daylight);
    placeAt(0, 0, 0, 1);
    const nearHome = Math.hypot(player.x - 18, player.z - 18) < reach + 20;
    if (nearHome) drawWorldBuffer(homeBuf, homeVertCount);
    const nearby = terrain.visible.filter(m => m.far < 62), activeSprinklers = [], activeBeehives = [];
    for (const m of nearby) { drawWorldBuffer(m.decor, m.decorCount); activeSprinklers.push(...m.extras.sprinklers); activeBeehives.push(...m.extras.hives); }
    for (const m of terrain.visible) for (const t of m.extras.trees) {
      if (state.thirdPerson && Math.hypot(t.x + 0.5 - eye[0], t.z + 0.5 - eye[2]) < 2.1 * t.size && eye[1] > t.y + 1.2) continue;     // the camera is inside this one
      const shape = treeShapes[t.kind + (Math.hypot(t.x - eye[0], t.z - eye[2]) > 30 ? 8 : 0)];
      placeAt(t.x + 0.5, t.y, t.z + 0.5, t.size); drawWorldBuffer(shape.buf, shape.count);
    }
    const wrap = (v, w) => ((v % w) + w) % w;
    if (skyView > 0.05) for (const cl of clouds) { placeAt(player.x - 60 + wrap(cl.x * 2.2 - player.x, 120), 44 + (cl.y - 19) * 2, player.z - 60 + wrap(cl.z * 4 - player.z, 120), cl.scale * 2.2); drawWorldBuffer(treeShapes[14].buf, treeShapes[14].count); }
    placeAt(0, 0, 0, 1);

    const close = (e, d) => Math.hypot(e.x - player.x, e.z - player.z) < d;
    if (nearHome) for (const npc of state.npcs) { if (!close(npc, 55)) continue; const from = dyn.length; pushChibiCharacter(dyn, dynAlpha, npc.x, groundAt(world, npc.x, npc.y, npc.z), npc.z, npc.yaw, Math.hypot(npc.vx,npc.vz)>0.05 ? now*0.008 : 0, npc, false, Math.sin(tSec*2.5+npc.x)*0.015); shadeFrom(dyn, from, npc.x, npc.y + 1, npc.z); }
    drawFriends(dyn, dynAlpha, tSec);
    if (state.thirdPerson && camGap > 1.1) {
      const from = dyn.length;
      pushChibiCharacter(dyn, dynAlpha, player.x, player.seen, player.z, player.yaw, player.walkPhase, farmer(state.look), player.swingTimer > 0, Math.sin(tSec*2.8)*0.012);
      shadeFrom(dyn, from, player.x, player.y + 1, player.z);
    }
    if (nearHome) for (const ani of state.animals) if (close(ani, 50)) pushFarmAnimal(dyn, dynAlpha, { ...ani, y: groundAt(world, ani.x, ani.y, ani.z) }, tSec);
    if (nearHome) for (const sl of state.slimes) { if (!sl.alive || !close(sl, 26)) continue; pushShadowDisc(dynAlpha, sl.x, 3.0, sl.z, 0.48); const sq = 1+Math.sin(sl.phase*2)*0.08; pushSphere(dyn, sl.x, sl.y+0.32, sl.z, 0.40*sq, 0.32/sq, 0.40*sq, sl.color[0], sl.color[1], sl.color[2], 6, 9, 0.45); }
    if (close({ x: 16, z: 16 }, 60)) pushRotatingWaterwheel(dyn, 15.8, 9.45, 16.5, tSec);
    for (const sp of activeSprinklers) { const a = tSec*4.5+sp.x; pushSphere(dyn, sp.x+0.5+Math.cos(a)*0.22, sp.y+0.56, sp.z+0.5+Math.sin(a)*0.22, 0.07, 0.06, 0.07, 0.96, 0.80, 0.34, 4, 6); pushSphere(dyn, sp.x+0.5-Math.cos(a)*0.22, sp.y+0.56, sp.z+0.5-Math.sin(a)*0.22, 0.07, 0.06, 0.07, 0.96, 0.80, 0.34, 4, 6); }
    if (fishing.active && fishing.bobber) { const by = fishing.bobber.y + (fishing.biting ? Math.sin(tSec*24)*0.12-0.06 : Math.sin(tSec*3)*0.03); pushSphere(dyn, fishing.bobber.x, by, fishing.bobber.z, 0.13, 0.13, 0.13, 0.96, 0.24, 0.22, 5, 7, 0.3); pushSphere(dyn, fishing.bobber.x, by+0.08, fishing.bobber.z, 0.10, 0.08, 0.10, 1, 1, 1, 4, 6, 0.3); }

    const dynF32 = new Float32Array(dyn); gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, dynF32, gl.DYNAMIC_DRAW); drawWorldBuffer(dynBuf, dynF32.length/13);

    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    if (nearHome) drawWorldBuffer(homeShadowBuf, homeShadowVertCount);
    for (const m of nearby) drawWorldBuffer(m.shadow, m.shadowCount);
    if (dynAlpha.length > 0) { const daF32 = new Float32Array(dynAlpha); gl.bindBuffer(gl.ARRAY_BUFFER, dynAlphaBuf); gl.bufferData(gl.ARRAY_BUFFER, daF32, gl.DYNAMIC_DRAW); drawWorldBuffer(dynAlphaBuf, daF32.length/13); }
    terrain.drawClear(frame);
    gl.depthMask(true); gl.enable(gl.CULL_FACE);

    // Outdoor particles (seasonal petals/snow, chimney smoke, sprinkler spray, buzzing bees, festival confetti!)
    if (skyView > 0.6) for (const p of ambientParticles) if (p.y > world.topAt(Math.floor(p.x), Math.floor(p.z)) + 1) pData.push(p.x, p.y, p.z, s.particleCol[0], s.particleCol[1], s.particleCol[2], viewSeasonIdx() === 3 ? 6.0 : 5.0);
    if (nearHome) for (const sm of smokeParticles) pData.push(sm.x, sm.y, sm.z, 0.95, 0.95, 0.97, 9.0 + (sm.y-15.5)*1.6);
    for (const sp of activeSprinklers) for (let k = 0; k < 4; k++) { const ang = tSec*4.5+k*1.57, r = ((tSec*1.6+k*0.25)%1.0)*1.25; pData.push(sp.x+0.5+Math.cos(ang)*r, sp.y+0.58+Math.sin(r*2.4)*0.35, sp.z+0.5+Math.sin(ang)*r, 0.65, 0.90, 1.0, 5.0); }
    for (const bh of activeBeehives) for (let k = 0; k < 3; k++) { const a = tSec*3.4+k*2.1; pData.push(bh.x+0.5+Math.cos(a)*0.55, bh.y+0.9+Math.sin(tSec*5+k)*0.2, bh.z+0.5+Math.sin(a)*0.55, 1.0, 0.85, 0.15, 5.5); }
    if (atm.daylight < 0.72 || state.festivalActive) if (nearHome && skyView > 0.6) for (const ff of fireflies) pData.push(ff.x, ff.y+Math.sin(ff.phase)*0.3, ff.z, 1.0, 0.92, 0.48, 6.5);
    for (const p of burstParticles) pData.push(p.x, p.y, p.z, p.color[0], p.color[1], p.color[2], 7.5);

    // Outdoor floating labels
    for (const npc of state.npcs) {
      if (Math.hypot(npc.x-player.x, npc.z-player.z) > 20) continue;
      const pt = projectToScreen(lastVP, npc.x, npc.y+1.98, npc.z, canvas.clientWidth, canvas.clientHeight);
      if (pt && pt.x>-40 && pt.x<canvas.clientWidth+40 && pt.y>0 && pt.y<canvas.clientHeight)
        lblHtml += `<div class="floating-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-900/65 text-amber-50 border border-amber-100/20" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${npc.emoji} ${npc.name} <span class="text-rose-300">♥${npc.hearts}</span></div>`;
    }
    for (const ani of state.animals) {
      if (Math.hypot(ani.x-player.x, ani.z-player.z) > 14) continue;
      const pt = projectToScreen(lastVP, ani.x, ani.y+1.05, ani.z, canvas.clientWidth, canvas.clientHeight);
      if (pt && pt.x>-40 && pt.x<canvas.clientWidth+40 && pt.y>0 && pt.y<canvas.clientHeight)
        lblHtml += `<div class="floating-label text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900/55 text-amber-100 border border-white/15" style="left:${pt.x.toFixed(1)}px;top:${pt.y.toFixed(1)}px">${ani.kind==='chicken'?'🐔':'🐑'} ${ani.name}${ani.readyDrop?(ani.kind==='chicken'?' 🥚!':' 🧶!'):''}</div>`;
    }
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
  hoveredHit = state.modalOpen ? null : pickTarget(mouseX, mouseY);
  const hoverPill = document.getElementById('hover-pill'), hoverText = document.getElementById('hover-text');
  if (hoveredHit) {
    hoverPill.classList.remove('hidden');
    if (hoveredHit.type === 'indoor') hoverText.textContent = hoveredHit.prop.label;
    else if (hoveredHit.type === 'npc') hoverText.textContent = `${hoveredHit.entity.emoji} ${hoveredHit.entity.name} — Tap to Talk`;
    else if (hoveredHit.type === 'animal') hoverText.textContent = `${hoveredHit.entity.kind==='chicken'?'🐔':'🐑'} ${hoveredHit.entity.name} — Tap to Pet${hoveredHit.entity.readyDrop?' & Collect!':''}`;
    else if (hoveredHit.type === 'slime') hoverText.textContent = `🟢 Cave Slime (HP ${hoveredHit.entity.hp}) — Tap to Bonk!`;
    else {
      const { x, y, z, block } = hoveredHit;
      const cropHere = crops.get(`${x},${y},${z}`) || crops.get(`${x},${y+1},${z}`);
      drawBlockOutline(x, y, z, [1.0, 0.95, 0.62, 0.9]);
      if (cropHere) {
        const def = CROPS_DB[cropHere.id], ripe = cropHere.stage >= def.growDays;
        const gh = valley.underGlass(x, hoveredHit.type==='crop'?y:y+1, z);
        const sc = valley.hasNear(x, hoveredHit.type==='crop'?y:y+1, z, B.SCARECROW, 3);
        hoverText.textContent = `${def.icon} ${def.name} (${ripe?'RIPE! Tap to Harvest':`Stage ${cropHere.stage}/${def.growDays}`})${gh?' • 🪟':''}${sc?' • 🌾2×':''}`;
      } else if (block === B.KEG) {
        const k = kegs.get(`${x},${y},${z}`);
        hoverText.textContent = k&&k.ready ? '🍾 Artisan Keg — READY! Tap to Collect (175g)' : (k&&k.item ? `🛢️ Brewing ${PACK_ITEMS[k.item].artisan}...` : '🛢️ Artisan Keg — Tap to Brew!');
      } else if (block === B.BEEHIVE) {
        const bh = beehives.get(`${x},${y},${z}`);
        hoverText.textContent = bh&&bh.ready ? '🍯 Wooden Beehive — Honey READY! Tap to Collect' : '🐝 Wooden Beehive — Making Honey overnight';
      } else hoverText.textContent = BLOCK_NAMES[block] || 'Valley';
    }
  } else hoverPill.classList.add('hidden');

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

  labelsLayer.innerHTML = lblHtml + friendLabels();
  requestAnimationFrame(renderFrame);
}

// =========================================================================
// 16. BOOTSTRAP
// =========================================================================
// Shows a different piece of land (another valley, or a fresh one)
function landChanged() {
  terrain.clear(); if (!state.indoor) freePlayer(); rebuildWorldMesh(); terrain.update(player.x, player.z, 400); updateHUD();
}

// What online.js may do to the game
const online = createOnline({
  toast: showToast, modal: openModal, closeModal, closeMenu: closeMobileMenu, save: saveNow, keep, refresh() { updateHUD(); redrawChest(); }, stuff: ownThings,
  look(i) { if (i != null) state.look = i; return state.look; },
  pause(on) { paused = on; document.body.classList.toggle('at-door', on); if (on) { stopFishing(); resetJoystick(); closeModal(); } },

  startSolo() {
    link = null; if (!soloLoaded) { valley.fresh(newSeed()); freshPlayer(); loadGame(); landChanged(); soloLoaded = true; }
    updateHUD(); showToast(state.seenDay || state.day > 1 ? `Welcome back to Turnip Bottom (Day ${state.day})!` : 'Welcome to Turnip Bottom! Tap your Farmhouse Door to go in, or hold the Pickaxe on the ground to dig.', 'good');
  },
  enterShared(me, m) {
    stopFishing(); soloLoaded = false; const place = { ...player }, day = state.seenDay;
    valley.fromSave({ seed: m.seed, ...m.valley }, m.edits); if (m.slimes) valley.slimes = m.slimes.map(q => ({ ...q }));
    link = me; setClock(m.valley.minutes, m.offset);
    if (m.again) Object.assign(player, place); else { freshPlayer(); if (m.stuff) loadThings(m.stuff); else state.seenDay = state.day; }
    if ((m.again ? day : state.seenDay) !== state.day) newDayForMe();
    landChanged();
  },
  leftShared() { link = null; closeModal(); for (const id of ['btn-friends', 'chat-box', 'bed-banner', 'net-banner']) document.getElementById(id).classList.add('hidden'); },

  // Does an action here before the server has answered
  guess(a, trusted) { const r = valley.apply(a, { trusted }); if (r.ok) settle(valley.takeDelta()); return r; },
  // Loads what really happened
  changed(d) {
    if (!d) return; const fair = state.festivalActive, day = state.day; valley.load(d); if (d.v) setClock(d.v.minutes);
    settle(d); if (!fair && state.festivalActive && day === state.day) festivalBegins();
    if (d.b && !state.indoor && collidesPlayer(player.x, player.y, player.z)) freePlayer();
    if (d.x) redrawChest(); if (d.v || d.a) updateHUD();
  },
  morning
});
function setClock(m, shift) { clock.m = m; clock.at = Date.now(); if (shift != null) clock.shift = shift; valley.minutes = m; }

loadGame();
buildIndoorMesh();
landChanged();
requestAnimationFrame(renderFrame);
online.start();

// Keep the time of day and position current, including when the tab or app is closed
setInterval(() => { if (!document.hidden) saveGame(); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
window.addEventListener('pagehide', saveNow);

// Test builds only: lets the browser tests see inside the game
if (__TEST__) window.__game = { groundAt, get state() { return state; }, get link() { return link; }, valley, act, player, world, terrain, crops, kegs, beehives, B, pickTarget, interactTarget, digBlock, collidesPlayer, sleepNextDay, goHome, saveNow, selectSlot, getHotbarSlots, projectToScreen, get vp() { return lastVP; }, pack: PACK_ITEMS };
