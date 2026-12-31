// Everything there is to grow, find, catch, cook, make and say. Pure data plus a few small helpers, used by the game and the server.
export const SEASON_DAYS = 7;                                  // the last day of each season is its festival
export const SEASON_NAMES = ['Spring', 'Summer', 'Fall', 'Winter'];

// ---- crops. days = watered days to ripen, again = days until it fruits again (or it's pulled up), shape = how it's drawn
export const CROPS = {
  turnip:    { name: 'Spring Turnip',  icon: '🥬', season: 0, days: 2, sell: 45,  seed: 15, shape: 'root',  body: [0.96, 0.90, 0.96], accent: [0.78, 0.44, 0.84], leaf: [0.34, 0.76, 0.38] },
  blushberry:{ name: 'Blushberry',     icon: '🍓', season: 0, days: 3, again: 2, sell: 38, seed: 40, shape: 'bush', body: [0.94, 0.26, 0.36], accent: [1.0, 0.86, 0.6], leaf: [0.36, 0.70, 0.36] },
  potato:    { name: 'Butter Potato',  icon: '🥔', season: 0, days: 3, sell: 72,  seed: 25, shape: 'root',  body: [0.90, 0.74, 0.44], accent: [0.80, 0.62, 0.34], leaf: [0.42, 0.68, 0.32] },
  sunmelon:  { name: 'Sunmelon',       icon: '🍈', season: 1, days: 3, sell: 85,  seed: 30, shape: 'ball',  body: [0.99, 0.76, 0.24], accent: [0.94, 0.54, 0.16], leaf: [0.28, 0.68, 0.32] },
  tomato:    { name: 'Sun Tomato',     icon: '🍅', season: 1, days: 3, again: 2, sell: 46, seed: 48, shape: 'vine', body: [0.92, 0.30, 0.20], accent: [1.0, 0.8, 0.3], leaf: [0.32, 0.62, 0.28] },
  corn:      { name: 'Honey Corn',     icon: '🌽', season: 1, days: 4, again: 3, sell: 78, seed: 60, shape: 'stalk', body: [0.99, 0.84, 0.34], accent: [0.9, 0.7, 0.3], leaf: [0.44, 0.72, 0.30] },
  pumpkin:   { name: 'Harvest Pumpkin',icon: '🎃', season: 2, days: 3, sell: 120, seed: 40, shape: 'ball',  body: [0.94, 0.46, 0.14], accent: [0.76, 0.32, 0.08], leaf: [0.36, 0.56, 0.24] },
  carrot:    { name: 'Rainbow Carrot', icon: '🥕', season: 2, days: 2, sell: 64,  seed: 22, shape: 'root',  body: [0.96, 0.54, 0.22], accent: [0.70, 0.34, 0.62], leaf: [0.40, 0.70, 0.34] },
  duskgrape: { name: 'Duskgrape',      icon: '🍇', season: 2, days: 3, again: 2, sell: 58, seed: 62, shape: 'vine', body: [0.50, 0.30, 0.70], accent: [0.7, 0.5, 0.9], leaf: [0.44, 0.56, 0.26] },
  frostroot: { name: 'Frostroot',      icon: '❄️', season: 3, days: 2, sell: 75,  seed: 25, shape: 'root',  body: [0.46, 0.86, 0.99], accent: [0.80, 0.96, 1.00], leaf: [0.72, 0.92, 0.98] },
  snowcabbage:{ name: 'Snow Cabbage',  icon: '🥗', season: 3, days: 3, sell: 112, seed: 38, shape: 'ball',  body: [0.80, 0.94, 0.84], accent: [0.56, 0.80, 0.70], leaf: [0.60, 0.84, 0.72] },
  iceberry:  { name: 'Iceberry',       icon: '🫐', season: 3, days: 3, again: 2, sell: 54, seed: 56, shape: 'bush', body: [0.42, 0.56, 0.94], accent: [0.86, 0.94, 1.0], leaf: [0.58, 0.78, 0.80] }
};
// ---- fruit trees. They grow on open grass, need no water, live for good, and fruit in two seasons. seed: what a sapling costs. days: nights until
// the first fruit; after that one more each morning in season, up to MOST_FRUIT
export const MOST_FRUIT = 3;
Object.assign(CROPS, {
  cherry:    { name: 'Button Cherry',  icon: '🍒', tree: true, seasons: [0, 1], days: 5, sell: 62, seed: 280, shape: 'tree', body: [0.86, 0.14, 0.22], accent: [0.98, 0.74, 0.82], leaf: [0.40, 0.70, 0.36] },
  peach:     { name: 'Sun Peach',      icon: '🍑', tree: true, seasons: [1, 2], days: 5, sell: 74, seed: 340, shape: 'tree', body: [1.0, 0.66, 0.42], accent: [1.0, 0.86, 0.70], leaf: [0.46, 0.68, 0.30] },
  apple:     { name: 'Blush Apple',    icon: '🍎', tree: true, seasons: [2, 3], days: 5, sell: 70, seed: 320, shape: 'tree', body: [0.88, 0.22, 0.18], accent: [0.98, 0.94, 0.90], leaf: [0.34, 0.62, 0.32] },
  frostplum: { name: 'Frost Plum',     icon: '🟣', tree: true, seasons: [3, 0], days: 5, sell: 68, seed: 310, shape: 'tree', body: [0.46, 0.36, 0.78], accent: [0.86, 0.90, 1.0], leaf: [0.44, 0.66, 0.60] }
});
export const isTree = (id) => !!(CROPS[id] && CROPS[id].tree);
// What kind of water this is, for fishing and for traps
export function waterAt(x, z) { if (x >= 3000) return 'cave'; if (x >= 2000) return 'cove'; if (x >= 3 && x <= 10 && z >= 24 && z <= 31) return 'pond'; return Math.hypot(x - 18, z - 18) < 48 ? 'river' : 'wild'; }
export const SEASON_CROPS = ['turnip', 'sunmelon', 'pumpkin', 'frostroot'];
export const seedKey = (crop) => 's_' + crop;

// ---- found growing wild. where: biomes, when: seasons, odds: how common
export const FORAGE = {
  wildleek:   { name: 'Wild Leek',       icon: '🌱', sell: 24, where: ['meadow', 'forest'], when: [0], odds: 5, draw: 'sprig', col: [0.62, 0.86, 0.46], note: 'Smells like dinner.' },
  daffodil:   { name: 'Meadow Daffodil', icon: '🌼', sell: 28, where: ['meadow'], when: [0], odds: 4, draw: 'flower', col: [1.0, 0.86, 0.30], note: 'Always the first one up.' },
  cap:        { name: 'Button Mushroom', icon: '🍄', sell: 30, where: ['forest'], when: [0, 1, 2], odds: 6, draw: 'mushroom', col: [0.90, 0.80, 0.66], note: 'The safe kind. Hazel checked.' },
  brambleberry:{ name: 'Brambleberry',   icon: '🍒', sell: 32, where: ['forest', 'meadow'], when: [1, 2], odds: 5, draw: 'berries', col: [0.56, 0.12, 0.30], note: 'Worth the scratches.' },
  sunpetal:   { name: 'Sunpetal',        icon: '🌻', sell: 34, where: ['meadow'], when: [1], odds: 4, draw: 'flower', col: [1.0, 0.68, 0.18], note: 'Turns to look at you.' },
  hazelnut:   { name: 'Hazelnut',        icon: '🌰', sell: 30, where: ['forest'], when: [2], odds: 5, draw: 'pile', col: [0.64, 0.42, 0.22], note: 'No relation to Hazel.' },
  rubycap:    { name: 'Rubycap',         icon: '🍄', sell: 58, where: ['forest', 'highland'], when: [2], odds: 2, draw: 'mushroom', col: [0.88, 0.22, 0.20], note: 'Looks deadly. Tastes like toast.' },
  thyme:      { name: 'Mountain Thyme',  icon: '🌿', sell: 40, where: ['highland'], when: [0, 1, 2, 3], odds: 5, draw: 'sprig', col: [0.50, 0.70, 0.52], note: 'Grows where goats fear to tread.' },
  shell:      { name: 'Sand Shell',      icon: '🐚', sell: 44, where: ['dunes', 'cove'], when: [0, 1, 2, 3], odds: 6, draw: 'shell', col: [0.98, 0.84, 0.78], note: 'Nobody knows how it got here.' },
  prickle:    { name: 'Prickle Bloom',   icon: '🌵', sell: 48, where: ['dunes'], when: [0, 1, 2], odds: 3, draw: 'flower', col: [0.96, 0.44, 0.62], note: 'Hold it by the other end.' },
  snowdrop:   { name: 'Snowdrop',        icon: '🤍', sell: 42, where: ['meadow', 'forest'], when: [3], odds: 6, draw: 'flower', col: [0.94, 0.97, 1.0], note: 'Brave little thing.' },
  seaglass:   { name: 'Sea Glass',       icon: '🔷', sell: 52, where: ['cove'], when: [0, 1, 2, 3], odds: 6, draw: 'shell', col: [0.42, 0.86, 0.80], glow: 0.25, note: 'Used to be a bottle. Retired.' },
  sandstar:   { name: 'Sandstar',        icon: '⭐', sell: 62, where: ['cove'], when: [0, 1, 2, 3], odds: 3, draw: 'flower', col: [0.98, 0.62, 0.36], note: 'Fell off the bottom of the sky.' },
  samphire:   { name: 'Sea Beans',       icon: '🌿', sell: 38, where: ['cove'], when: [0, 1, 2, 3], odds: 5, draw: 'sprig', col: [0.36, 0.76, 0.52], note: 'Not beans. Salty about it.' },
  driftwood:  { name: 'Driftwood',       icon: '🪵', sell: 30, where: ['cove'], when: [0, 1, 2, 3], odds: 4, draw: 'pile', col: [0.78, 0.70, 0.60], note: 'Well traveled.' },
  glowcap:    { name: 'Glowcap',         icon: '🔆', sell: 66, where: ['cave'], when: [0, 1, 2, 3], odds: 6, draw: 'mushroom', col: [0.36, 0.92, 0.86], glow: 1.1, note: 'A night light you can eat.' }
};
// ---- bugs. hours: when they're out, shy: how easily they fly off (0 to 1)
export const BUGS = {
  whitewing:  { name: 'Whitewing',       icon: '🦋', sell: 25, where: ['meadow', 'forest'], when: [0, 1, 2], hours: [7, 18], odds: 6, shy: 0.2, draw: 'fly', col: [0.98, 0.98, 0.92], note: 'Common, but it knows it looks good.' },
  blushwing:  { name: 'Blushwing',       icon: '🦋', sell: 48, where: ['meadow'], when: [0], hours: [7, 17], odds: 3, shy: 0.4, draw: 'fly', col: [1.0, 0.62, 0.76], note: 'Shows up when the trees bloom.' },
  sunmote:    { name: 'Sunmote',         icon: '🦋', sell: 60, where: ['meadow', 'dunes'], when: [1], hours: [9, 17], odds: 3, shy: 0.5, draw: 'fly', col: [1.0, 0.80, 0.24], note: 'Warm to the touch.' },
  embermoth:  { name: 'Ember Moth',      icon: '🦋', sell: 78, where: ['forest', 'meadow'], when: [2], hours: [18, 5], odds: 3, shy: 0.5, draw: 'fly', col: [0.96, 0.44, 0.18], glow: 0.5, note: 'Keep it away from hay.' },
  grumblebee: { name: 'Grumble Bee',     icon: '🐝', sell: 34, where: ['meadow'], when: [0, 1, 2], hours: [8, 18], odds: 4, shy: 0.3, draw: 'bee', col: [0.98, 0.80, 0.24], note: 'Not angry. That\'s just its voice.' },
  ladybug:    { name: 'Lucky Ladybug',   icon: '🐞', sell: 40, where: ['meadow', 'forest'], when: [0, 1], hours: [7, 19], odds: 4, shy: 0.1, draw: 'beetle', col: [0.90, 0.20, 0.16], note: 'Seven spots, zero worries.' },
  stag:       { name: 'Stag Beetle',     icon: '🪲', sell: 82, where: ['forest'], when: [1, 2], hours: [17, 6], odds: 3, shy: 0.3, draw: 'beetle', col: [0.30, 0.22, 0.20], note: 'Wrestles sticks for practice.' },
  cricket:    { name: 'Barn Cricket',    icon: '🦗', sell: 30, where: ['meadow'], when: [1, 2], hours: [18, 6], odds: 5, shy: 0.5, draw: 'beetle', col: [0.44, 0.60, 0.26], note: 'Knows one song.' },
  firefly:    { name: 'Firefly',         icon: '✨', sell: 52, where: ['meadow', 'forest'], when: [0, 1], hours: [19, 4], odds: 6, shy: 0.2, draw: 'glow', col: [0.86, 1.0, 0.44], glow: 1.6, note: 'Runs on wishes.' },
  scarab:     { name: 'Dune Scarab',     icon: '🪲', sell: 90, where: ['dunes'], when: [0, 1, 2, 3], hours: [8, 20], odds: 4, shy: 0.4, draw: 'beetle', col: [0.20, 0.66, 0.62], note: 'Polishes itself every morning.' },
  frostfly:   { name: 'Frostfly',        icon: '🦋', sell: 72, where: ['meadow', 'forest', 'highland'], when: [3], hours: [0, 24], odds: 5, shy: 0.4, draw: 'fly', col: [0.62, 0.86, 1.0], glow: 0.4, note: 'Melts if you stare too long. Kidding.' },
  cloudhopper:{ name: 'Cloudhopper',     icon: '🦗', sell: 110, where: ['highland'], when: [0, 1, 2], hours: [6, 20], odds: 3, shy: 0.7, draw: 'beetle', col: [0.80, 0.86, 0.96], note: 'Jumps first, thinks never.' },
  sandhopper: { name: 'Sandhopper',      icon: '🦗', sell: 46, where: ['cove'], when: [0, 1, 2, 3], hours: [6, 20], odds: 5, shy: 0.4, draw: 'beetle', col: [0.94, 0.84, 0.62], note: 'All legs, no plan.' },
  saltmoth:   { name: 'Salt Moth',       icon: '🦋', sell: 88, where: ['cove'], when: [0, 1, 2, 3], hours: [18, 6], odds: 4, shy: 0.4, draw: 'fly', col: [0.80, 0.92, 1.0], glow: 0.6, note: 'In love with the lighthouse.' },
  glowworm:   { name: 'Cave Glowworm',   icon: '🐛', sell: 95, where: ['cave'], when: [0, 1, 2, 3], hours: [0, 24], odds: 4, shy: 0.1, draw: 'glow', col: [0.40, 0.90, 1.0], glow: 1.4, note: 'Afraid of the dark. Solved it.' }
};
// ---- fish. where: pond, river (in town), wild (river far from town). pull: how hard it fights (0 to 1)
export const FISH = {
  trout:     { name: 'Brook Trout',      icon: '🐟', sell: 60, where: ['river', 'wild'], odds: 9, pull: 0.25, note: 'Dependable. Like a good spoon.' },
  perch:     { name: 'Pond Perch',       icon: '🐟', sell: 42, where: ['pond'], odds: 9, pull: 0.15, note: 'Has never left the pond. Never will.' },
  koi:       { name: 'Golden Koi',       icon: '🐠', sell: 135, where: ['pond'], odds: 3, pull: 0.45, note: 'Older than the pier.' },
  minnow:    { name: 'Rose Minnow',      icon: '🐠', sell: 50, where: ['river', 'pond'], when: [0], odds: 6, pull: 0.2, note: 'Pink with excitement.' },
  dace:      { name: 'Sunny Dace',       icon: '🐟', sell: 66, where: ['river', 'wild'], when: [1], odds: 6, pull: 0.3, note: 'Naps in the warm bits.' },
  carp:      { name: 'Rust Carp',        icon: '🐟', sell: 84, where: ['river', 'wild'], when: [2], odds: 6, pull: 0.4, note: 'The color of a good barn.' },
  smelt:     { name: 'Ice Smelt',        icon: '🐟', sell: 80, where: ['river', 'wild', 'pond'], when: [3], odds: 7, pull: 0.35, note: 'Comes pre-chilled.' },
  whisker:   { name: 'Mudwhisker',       icon: '🐡', sell: 95, where: ['river', 'wild'], rain: true, odds: 9, pull: 0.55, note: 'Only comes out in the rain. Same.' },
  eel:       { name: 'Moon Eel',         icon: '🪱', sell: 120, where: ['river', 'wild'], hours: [19, 5], odds: 5, pull: 0.6, note: 'Ties itself in knots over nothing.' },
  salmon:    { name: 'Silver Salmon',    icon: '🐟', sell: 128, where: ['wild'], when: [0, 2], odds: 5, pull: 0.6, note: 'Going the other way.' },
  pike:      { name: 'Glass Pike',       icon: '🐟', sell: 150, where: ['wild'], odds: 3, pull: 0.75, note: 'You can see what it had for lunch.' },
  lanternfish:{ name: 'Lanternfish',     icon: '🐠', sell: 170, where: ['wild'], hours: [20, 5], odds: 3, pull: 0.65, note: 'Reads after bedtime.' },
  lord:      { name: 'Lord Bubblesworth',icon: '👑', sell: 500, where: ['pond'], rain: true, odds: 1.5, pull: 0.95, level: 5, note: 'The pond has a landlord.' },
  sardine:   { name: 'Penny Sardine',    icon: '🐟', sell: 48, where: ['cove'], odds: 9, pull: 0.2, note: 'Never alone. Terribly chatty.' },
  mackerel:  { name: 'Stripe Mackerel',  icon: '🐟', sell: 92, where: ['cove'], odds: 6, pull: 0.45, note: 'Dressed for a boat party.' },
  puff:      { name: 'Worry Puff',       icon: '🐡', sell: 125, where: ['cove'], odds: 4, pull: 0.4, note: 'Swells up when it overthinks.' },
  horsefish: { name: 'Rocking Horsefish',icon: '🐠', sell: 155, where: ['cove'], hours: [6, 19], odds: 3, pull: 0.55, note: 'Goes back and forth on things.' },
  ollie:     { name: 'Eight-Hand Ollie', icon: '🐙', sell: 230, where: ['cove'], hours: [18, 6], odds: 3, pull: 0.75, note: 'Will shake all of your hands.' },
  blanketray:{ name: 'Blanket Ray',      icon: '🪁', sell: 280, where: ['cove'], odds: 1.6, pull: 0.85, level: 4, note: 'King size.' },
  blinkless: { name: 'Blinkless',        icon: '🐟', sell: 135, where: ['cave'], odds: 7, pull: 0.5, note: 'No eyes. Excellent listener.' },
  ghostcarp: { name: 'Ghost Carp',       icon: '👻', sell: 210, where: ['cave'], odds: 4, pull: 0.7, note: 'Not actually a ghost. It gets asked a lot.' },
  boot:      { name: 'Somebody\'s Boot', icon: '🥾', sell: 5, where: ['pond', 'river', 'wild', 'cave'], odds: 2, pull: 0.05, note: 'Left foot. Bram has been looking for it.' }
};
export const MINERALS = {
  copper:    { name: 'Copper Ore',       icon: '🟠', sell: 25, note: 'Near the top. Bram calls it breakfast.' },
  iron:      { name: 'Iron Ore',         icon: '⚪', sell: 50, note: 'Deeper than copper.' },
  gold:      { name: 'Gold Ore',         icon: '🟡', sell: 95, note: 'Way down deep.' },
  jelly:     { name: 'Cave Slime Jelly', icon: '🟢', sell: 45, note: 'Jiggles when you walk.' },
  amethyst:  { name: 'Amethyst',         icon: '🟣', sell: 140, note: 'Turns up while digging stone.' },
  sunstone:  { name: 'Sunstone',         icon: '🔶', sell: 190, note: 'Still warm from somewhere.' },
  starquartz:{ name: 'Star Quartz',      icon: '💎', sell: 320, note: 'Fell up instead of down.' },
  relic:     { name: 'Old Turnip Coin',  icon: '🪙', sell: 60, note: 'Stamped with a turnip. In deep stone.' },
  mossagate: { name: 'Moss Agate',       icon: '🟩', sell: 90, note: 'The Burrow, floors 1 to 5. A tiny garden in a rock.' },
  moonpearl: { name: 'Moonpearl',        icon: '🤍', sell: 150, note: 'The Burrow, floors 6 to 10. Cold on one side only.' },
  emberglass:{ name: 'Emberglass',       icon: '🔥', sell: 230, note: 'The Burrow, floors 11 to 15. Don\'t put it in your pocket.' },
  rootheart: { name: 'Rootheart',        icon: '💜', sell: 340, note: 'The Burrow, floors 16 to 20. It has a pulse. Slow one.' },
  velvet:    { name: 'Velvet Fluff',     icon: '🪶', sell: 40, note: 'Dropped by a Flitterbat, who has plenty.' },
  wisplight: { name: 'Bottled Wisp',     icon: '🏮', sell: 130, note: 'From a Lost Lantern. It\'s happier being found.' }
};
const FARM = {
  duckegg:   { name: 'Duck Egg',         icon: '🪺', sell: 80, note: 'Bigger, bluer, and prouder.' },
  milk:      { name: 'Fresh Milk',       icon: '🥛', sell: 140, note: 'Still warm. Moo.' },
  goatmilk:  { name: 'Goat Milk',        icon: '🍼', sell: 125, note: 'Tastes a bit like whatever the goat ate.' },
  egg:       { name: 'Farm Egg',         icon: '🥚', sell: 55, note: 'Warm, and slightly judged.' },
  wool:      { name: 'Fluffy Wool',      icon: '🧶', sell: 110, note: 'Mallow has plenty.' },
  honey:     { name: 'Wildflower Honey', icon: '🍯', sell: 90, note: 'From a beehive, overnight.' },
  artisan:   { name: 'Artisan Reserve',  icon: '🍾', sell: 175, note: 'From a keg, overnight.' }
};
// ---- animals. roams: the middle of where they wander and how far (x, z). looks: how many colors there are
export const ANIMALS = {
  chicken: { name: 'Chicken', icon: '🐔', gives: 'egg',      price: 120, roams: [5.4, 23.1, 1.5, 1.8], speed: .85, looks: 2 },
  duck:    { name: 'Duck',    icon: '🦆', gives: 'duckegg',  price: 170, roams: [6.0, 27.6, 2.6, 2.4], speed: .7, looks: 3, swims: true },
  sheep:   { name: 'Sheep',   icon: '🐑', gives: 'wool',     price: 220, roams: [5.4, 23.1, 1.5, 1.8], speed: .8, looks: 1 },
  goat:    { name: 'Goat',    icon: '🐐', gives: 'goatmilk', price: 280, roams: [2.8, 14.4, 2.2, 4.6], speed: 1.1, looks: 1 },
  cow:     { name: 'Cow',     icon: '🐄', gives: 'milk',     price: 340, roams: [2.8, 14.4, 2.0, 4.2], speed: .6, looks: 1 }
};
// Each animal past the first eight costs a bit more than the last, so a full barnyard is something to work up to
export const animalPrice = (kind, have) => Math.round(ANIMALS[kind].price * (1 + 0.08 * Math.max(0, have - 7)) / 10) * 10;
// ---- cooking. needs: item, or a group in capitals (CROP, FISH, BERRY, SHROOM). focus: how much Focus it fills. perk: a short boost
export const PERKS = { swift: { name: 'Quick Feet', icon: '👟', text: 'You move faster' }, lucky: { name: 'Lucky', icon: '🍀', text: 'More starred finds' }, angler: { name: 'Steady Hands', icon: '🎣', text: 'Fish and bugs are easier to catch' }, floaty: { name: 'Floaty', icon: '🪂', text: 'You glide further' } };
export const DISHES = {
  meal_veg:   { name: 'Veggie Medley',     icon: '🥗', sell: 95,  level: 1, needs: { CROP: 1 }, focus: 60 },
  meal_egg:   { name: 'Sunny Omelette',    icon: '🍳', sell: 110, level: 1, needs: { egg: 1 }, focus: 75, perk: 'swift' },
  meal_fish:  { name: 'Grilled Fish',      icon: '🍱', sell: 135, level: 1, needs: { FISH: 1 }, focus: 90 },
  mushsoup:   { name: 'Mushroom Soup',     icon: '🍲', sell: 105, level: 2, needs: { SHROOM: 2 }, focus: 70, perk: 'lucky' },
  jam:        { name: 'Bramble Jam Toast', icon: '🍞', sell: 115, level: 2, needs: { BERRY: 2 }, focus: 60, perk: 'swift' },
  mash:       { name: 'Butter Mash',       icon: '🥔', sell: 150, level: 3, needs: { potato: 2 }, focus: 85 },
  meal_feast: { name: 'Honey Glazed Feast',icon: '🍖', sell: 215, level: 3, needs: { honey: 1, CROP: 1 }, focus: 100, perk: 'lucky' },
  pancakes:   { name: 'Tall Pancakes',     icon: '🥞', sell: 290, level: 3, needs: { egg: 1, milk: 1 }, focus: 100, perk: 'swift' },
  cheesetoast:{ name: 'Goat Cheese Toast', icon: '🧀', sell: 265, level: 4, needs: { goatmilk: 1, CROP: 1 }, focus: 90, perk: 'floaty' },
  custard:    { name: 'Duck Egg Custard',  icon: '🍮', sell: 330, level: 5, needs: { duckegg: 1, milk: 1 }, focus: 100, perk: 'angler' },
  chowder:    { name: 'River Chowder',     icon: '🥣', sell: 230, level: 4, needs: { FISH: 2, potato: 1 }, focus: 100, perk: 'angler' },
  pie:        { name: 'Pumpkin Pie',       icon: '🥧', sell: 290, level: 5, needs: { pumpkin: 1, egg: 1 }, focus: 100, perk: 'floaty' },
  seastew:    { name: 'Two-Shore Stew',    icon: '🥘', sell: 330, level: 4, needs: { FISH: 2, samphire: 1 }, focus: 100, perk: 'angler' },
  thymetrout: { name: 'Thyme Trout',       icon: '🐟', sell: 240, level: 5, needs: { trout: 1, thyme: 1 }, focus: 100, perk: 'angler' },
  crumble:   { name: 'Orchard Crumble',   icon: '🥮', sell: 235, level: 3, needs: { apple: 2 }, focus: 95, perk: 'swift' },
  cobbler:   { name: 'Peach Cobbler',     icon: '🍮', sell: 410, level: 5, needs: { peach: 2, milk: 1 }, focus: 100, perk: 'lucky' },
  cherrytart:{ name: 'Cherry Tart',       icon: '🥧', sell: 270, level: 4, needs: { cherry: 2, egg: 1 }, focus: 100, perk: 'floaty' },
  cornbread:  { name: 'Honey Cornbread',   icon: '🍰', sell: 285, level: 6, needs: { corn: 1, honey: 1 }, focus: 100, perk: 'swift' },
  glowstew:   { name: 'Glowcap Stew',      icon: '🍵', sell: 310, level: 7, needs: { glowcap: 2, CROP: 1 }, focus: 100, perk: 'floaty' },
  icecake:    { name: 'Iceberry Cake',     icon: '🎂', sell: 390, level: 8, needs: { iceberry: 2, egg: 1, honey: 1 }, focus: 100, perk: 'lucky' },
  grandroast: { name: 'The Whole Valley',  icon: '🍽️', sell: 620, level: 10, needs: { FISH: 1, SHROOM: 1, BERRY: 1, CROP: 1, honey: 1 }, focus: 100, perk: 'lucky' }
};
const cat = (list, c) => Object.fromEntries(Object.entries(list).map(([k, v]) => [k, { ...v, cat: c }]));
export const ITEMS = { ...cat(CROPS, 'crop'), ...cat(FORAGE, 'forage'), ...cat(FISH, 'fish'), ...cat(BUGS, 'bug'), ...cat(MINERALS, 'mineral'), ...cat(FARM, 'farm'), ...cat(DISHES, 'meal') };
ITEMS.artisan.cat = 'artisan';
export const CATS = { crop: ['🌾', 'Crops'], forage: ['🍄', 'Wild finds'], fish: ['🐟', 'Fish'], bug: ['🦋', 'Bugs'], mineral: ['💎', 'Stones'], farm: ['🥚', 'Farm goods'], meal: ['🍲', 'Dishes'], artisan: ['🍾', 'Brews'] };
export const GROUPS = { CROP: 'any crop', FISH: 'any fish', BERRY: 'any berry', SHROOM: 'any mushroom' };
const BERRIES = ['blushberry', 'brambleberry', 'iceberry', 'duskgrape'], SHROOMS = ['cap', 'rubycap', 'glowcap'];
export const plain = (k) => k.endsWith('*') ? k.slice(0, -1) : k;                       // starred things are the same thing with a * on the end
export const inGroup = (k, g) => { const p = plain(k), i = ITEMS[p]; return !!i && (g === p || (g === 'CROP' && i.cat === 'crop') || (g === 'FISH' && i.cat === 'fish' && p !== 'boot') || (g === 'BERRY' && BERRIES.includes(p)) || (g === 'SHROOM' && SHROOMS.includes(p))); };
export function item(k) { const b = Object.prototype.hasOwnProperty.call(ITEMS, plain(k)) ? ITEMS[plain(k)] : null; return b && k.endsWith('*') ? { ...b, star: true, sell: Math.round(b.sell * 1.5) } : b; }
export const CAN_STAR = new Set(['crop', 'forage', 'fish', 'bug', 'meal']);
export const brewable = (k) => { const i = item(k); return !!i && ((i.cat === 'crop') || i.cat === 'forage' && !['shell'].includes(plain(k)) || (i.cat === 'fish' && plain(k) !== 'boot') || (i.cat === 'farm')); };

// ---- things you make at the workbench. needs: bag items or building supplies. level: Crafting level
export const SUPPLIES = {
  planks: ['🪵', 'Cedar Planks'], cobble: ['🪨', 'Stone Pavers'], bricks: ['🧱', 'Red Bricks'], plasters: ['⬜', 'White Plaster'], tiles: ['🟦', 'Roof Tiles'], dirt: ['🟫', 'Dirt'], sand: ['🏖️', 'Sand'], glass: ['🪟', 'Window Glass'], torches: ['🏮', 'Garden Lantern'],
  sprinklers: ['💦', 'Copper Sprinkler'], sprinklers2: ['🚿', 'Iron Sprinkler'], sprinklers3: ['⛲', 'Golden Sprinkler'], traps: ['🪤', 'Fish Trap'], beehives: ['🐝', 'Wooden Beehive'], scarecrows: ['🌾', 'Cozy Scarecrow'], kegs: ['🛢️', 'Artisan Keg'], coops: ['🏠', 'Nest House'], chests: ['🧰', 'Wooden Chest'],
  campfires: ['🔥', 'Campfire'], fences: ['🚧', 'Rail Fence'], chairs: ['🪑', 'Cozy Chair'], tables: ['🟤', 'Round Table'], benches: ['🪵', 'Garden Bench'], lamps: ['💡', 'Lamp Post'], shelves: ['📚', 'Bookshelf'],
  pots: ['🪴', 'Flower Pot'], rugs: ['🟥', 'Woven Rug'], beds: ['🛏️', 'Quilted Bed'], hays: ['🟨', 'Hay Bale'], gnomes: ['🗿', 'Stone Turnip'],
  stoves: ['🍳', 'Iron Stove'], fireplaces: ['🕯️', 'Fireplace'], sofas: ['🛋️', 'Squashy Sofa'], pictures: ['🖼️', 'Painting'], plants: ['🌿', 'Leafy Plant'], clocks: ['🕰️', 'Tall Clock'], tubs: ['🛁', 'Bubble Bath'], trophies: ['🏆', 'Festival Trophy'], shelllamps: ['🐚', 'Shell Lamp'], anchors: ['⚓', 'Old Anchor']
};
// What the stall sells for building: [what, how many, price for the lot]
export const STOCK = [['planks', 12, 30], ['cobble', 12, 30], ['glass', 6, 45], ['bricks', 12, 48], ['plasters', 12, 48], ['tiles', 12, 48], ['torches', 6, 25], ['chests', 1, 60], ['sprinklers', 1, 200], ['sprinklers2', 1, 620], ['traps', 1, 150], ['scarecrows', 1, 130], ['beehives', 1, 170], ['kegs', 1, 190], ['coops', 1, 300]];
// What one spare block or piece of furniture sells for. Always less than buying it, and less than buying what it's made of (world.test.mjs checks)
export const SPARE = {
  planks: 1, cobble: 1, bricks: 2, plasters: 2, tiles: 2, dirt: 1, sand: 1, glass: 3, torches: 2, sprinklers: 130, sprinklers2: 220, sprinklers3: 420, traps: 40, beehives: 60, scarecrows: 85, kegs: 125, coops: 180, chests: 22,
  campfires: 20, fences: 1, chairs: 12, tables: 16, benches: 26, lamps: 100, shelves: 34, pots: 18, rugs: 120, beds: 240, hays: 40, gnomes: 170,
  stoves: 60, fireplaces: 20, sofas: 130, pictures: 12, plants: 12, clocks: 90, tubs: 110, trophies: 100, shelllamps: 90, anchors: 70
};
export const CRAFTS = {
  torches:   { n: 4, level: 1, needs: { planks: 2, jelly: 1 }, xp: 8 },
  bricks:    { n: 6, level: 1, needs: { dirt: 4, cobble: 2 }, xp: 8 },
  plasters:  { n: 6, level: 2, needs: { sand: 4, cobble: 2 }, xp: 8 },
  tiles:     { n: 6, level: 2, needs: { dirt: 4, cobble: 2 }, xp: 8 },
  chests:    { n: 1, level: 1, needs: { planks: 10 }, xp: 14 },
  fences:    { n: 6, level: 1, needs: { planks: 4 }, xp: 8 },
  chairs:    { n: 1, level: 1, needs: { planks: 6 }, xp: 14 },
  tables:    { n: 1, level: 1, needs: { planks: 8 }, xp: 16 },
  campfires: { n: 1, level: 2, needs: { planks: 4, cobble: 6 }, xp: 18 },
  glass:     { n: 4, level: 2, needs: { sand: 6 }, xp: 10 },
  pots:      { n: 2, level: 2, needs: { dirt: 4, cobble: 2, daffodil: 1 }, or: { daffodil: ['sunpetal', 'snowdrop', 'prickle'] }, xp: 16 },
  benches:   { n: 1, level: 3, needs: { planks: 12 }, xp: 22 },
  plants:    { n: 1, level: 2, needs: { dirt: 3, cobble: 3 }, xp: 12 },
  pictures:  { n: 1, level: 2, needs: { planks: 4, daffodil: 1 }, or: { daffodil: ['sunpetal', 'snowdrop', 'prickle'] }, xp: 16 },
  hays:      { n: 2, level: 3, needs: { CROP: 2 }, xp: 14 },
  scarecrows:{ n: 1, level: 3, needs: { planks: 8, CROP: 2 }, xp: 26 },
  rugs:      { n: 1, level: 4, needs: { wool: 1 }, xp: 26 },
  lamps:     { n: 1, level: 4, needs: { iron: 2, torches: 1 }, xp: 28 },
  sprinklers:{ n: 1, level: 4, needs: { copper: 4, iron: 1 }, xp: 34 },
  sprinklers2:{ n: 1, level: 6, needs: { sprinklers: 1, iron: 5 }, xp: 44 },
  sprinklers3:{ n: 1, level: 9, needs: { sprinklers2: 1, gold: 5 }, xp: 64 },
  traps:     { n: 1, level: 3, needs: { planks: 8, jelly: 1 }, xp: 22 },
  fireplaces:{ n: 1, level: 4, needs: { cobble: 24, planks: 4 }, xp: 28 },
  sofas:     { n: 1, level: 5, needs: { planks: 10, wool: 1 }, xp: 34 },
  stoves:    { n: 1, level: 5, needs: { iron: 2, cobble: 10 }, xp: 34 },
  tubs:      { n: 1, level: 6, needs: { iron: 3, glass: 2 }, xp: 40 },
  clocks:    { n: 1, level: 6, needs: { planks: 12, copper: 3 }, xp: 38 },
  shelves:   { n: 1, level: 5, needs: { planks: 16 }, xp: 30 },
  beehives:  { n: 1, level: 5, needs: { planks: 12, daffodil: 1 }, or: { daffodil: ['sunpetal', 'snowdrop', 'prickle'] }, xp: 34 },
  kegs:      { n: 1, level: 6, needs: { planks: 14, iron: 2 }, xp: 38 },
  beds:      { n: 1, level: 6, needs: { planks: 14, wool: 2 }, xp: 44 },
  coops:     { n: 1, level: 7, needs: { planks: 30, wool: 1 }, xp: 50 },
  gnomes:    { n: 1, level: 8, needs: { cobble: 20, relic: 2 }, xp: 60 }
};

// ---- skills. who: the villager who teaches it
export const SKILLS = {
  farm:   { name: 'Farming',  icon: '🌾', who: 'pip',    perk: 'More starred crops' },
  forage: { name: 'Foraging', icon: '🍄', who: 'hazel',  perk: 'More starred finds, sometimes two' },
  bug:    { name: 'Bug Catching', icon: '🦋', who: 'wren', perk: 'Bugs let you get closer' },
  fish:   { name: 'Fishing',  icon: '🎣', who: 'gil',    perk: 'A bigger green bar' },
  mine:   { name: 'Mining',   icon: '⛏️', who: 'bram',   perk: 'More gems, less Focus per dig' },
  cook:   { name: 'Cooking',  icon: '🍳', who: 'dottie', perk: 'New recipes and starred dishes' },
  craft:  { name: 'Crafting', icon: '🔨', who: 'maren',  perk: 'New things to make' }
};
export const MAX_LEVEL = 12, xpFor = (level) => Math.round(45 * level ** 1.45);      // to go from this level to the next

// ---- the town project: everyone in the valley fills these together, and everyone gets the blessing
export const BUNDLES = {
  garden: { name: 'From the Garden', icon: '🌾', needs: { turnip: 5, sunmelon: 3, pumpkin: 3, frostroot: 3, honey: 2 }, gift: 'Dew Blessing', text: 'Some beds water themselves every morning.' },
  meadow: { name: 'From the Wild', icon: '🍄', needs: { SHROOM: 5, BERRY: 5, thyme: 2, shell: 2, firefly: 1 }, gift: 'Wild Blessing', text: 'More things grow and flutter in the wild.' },
  river:  { name: 'From the River', icon: '🐟', needs: { trout: 4, koi: 1, whisker: 1, eel: 1, salmon: 1 }, gift: 'River Blessing', text: 'Fish bite twice as fast.' },
  deep:   { name: 'From the Deep', icon: '💎', needs: { copper: 10, iron: 6, gold: 4, amethyst: 1, relic: 3 }, gift: 'Deep Blessing', text: 'Every ore gives one more.' }
};
export const bundleDone = (shrine, id) => Object.entries(BUNDLES[id].needs).every(([k, n]) => ((shrine[id] || {})[k] || 0) >= n);
export const bundlesDone = (shrine) => Object.keys(BUNDLES).filter(id => bundleDone(shrine, id)).length;

// ---- weather: decided by the valley and the day, so everyone gets the same
export const rainOn = (hash, seed, day, season) => day > 2 && day % SEASON_DAYS !== 0 && season !== 3 && hash(day, 77, 3, seed) < 0.24;
