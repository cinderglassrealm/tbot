// The people of Turnip Bottom: who they are, what they like, what they say, and where they are at any time of day.
import { hash3 } from './world.js';
import { LOOKS } from './looks.js';

// Places people walk between, joined up along the paths and over the bridge
const SPOTS = {
  farm: [12.6, 16.6], westpath: [12.6, 20.5], bridgeW: [14.4, 20.5], bridgeE: [21.4, 20.5], plaza: [22.6, 22.4], square: [25.2, 21.6], north: [23.5, 16.4], forge: [24.6, 13.4], mine: [27.6, 13.4],
  marenhome: [26.4, 20.5], stall: [25.6, 24.4], south: [23.5, 25.2], innpath: [23.5, 31.5], inn: [26.6, 31.4], garden: [13.4, 27.0], pier: [9.6, 27.6], hut: [9.8, 32.4], riverbank: [14.2, 31.6],
  northwest: [12.6, 12.4], shrine: [11.4, 9.2], cottage: [7.8, 5.4], meadow: [14.0, 3.6], pasture: [8.6, 21.4], board: [22.4, 17.2],
  dock: [2095, 80], covesquare: [2095, 65], junes: [2100.6, 63.4], covefork: [2095, 50], lighthouse: [2110, 31], radish: [2081, 42.6], boathouse: [2089.6, 64.4], westbeach: [2082, 66],
  // the new end of town, used once there's something there
  lane: [29.5, 24.5], corner: [36.9, 24.5], marketin: [37.6, 25.7], market: [40.0, 25.7], laneN: [36.9, 16.4], stage: [34.0, 15.6], bath: [38.4, 16.4], laneS: [36.9, 32.6], glass: [37.9, 33.0]
};
const ROADS = [['farm', 'westpath'], ['westpath', 'bridgeW'], ['bridgeW', 'bridgeE'], ['bridgeE', 'plaza'], ['plaza', 'square'], ['plaza', 'south'], ['square', 'marenhome'], ['square', 'north'], ['bridgeE', 'board'], ['board', 'north'], ['north', 'forge'], ['forge', 'mine'],
  ['square', 'stall'], ['south', 'stall'], ['south', 'innpath'], ['innpath', 'inn'], ['westpath', 'garden'], ['garden', 'pier'], ['pier', 'hut'], ['garden', 'riverbank'], ['riverbank', 'hut'], ['farm', 'northwest'], ['northwest', 'shrine'], ['shrine', 'cottage'], ['shrine', 'meadow'], ['westpath', 'pasture'],
  ['stall', 'lane'], ['square', 'lane'], ['lane', 'corner'], ['corner', 'marketin'], ['marketin', 'market'], ['corner', 'laneN'], ['laneN', 'stage'], ['laneN', 'bath'], ['corner', 'laneS'], ['laneS', 'glass'],
  ['dock', 'covesquare'], ['covesquare', 'junes'], ['covesquare', 'covefork'], ['covefork', 'lighthouse'], ['covefork', 'radish'], ['covesquare', 'boathouse'], ['boathouse', 'westbeach']];
const next = {}; for (const [a, b] of ROADS) { (next[a] || (next[a] = [])).push(b); (next[b] || (next[b] = [])).push(a); }
const routes = new Map();
function route(a, b) {
  const key = a + '>' + b; if (routes.has(key)) return routes.get(key);
  const far = { [a]: 0 }, from = {}, open = [a];
  while (open.length) { open.sort((p, q) => far[p] - far[q]); const at = open.shift(); if (at === b) break; for (const n of next[at]) { const d = far[at] + Math.hypot(SPOTS[n][0] - SPOTS[at][0], SPOTS[n][1] - SPOTS[at][1]); if (far[n] === undefined || d < far[n]) { far[n] = d; from[n] = at; if (!open.includes(n)) open.push(n); } } }
  const list = []; for (let at = b; at; at = from[at]) { list.unshift(SPOTS[at]); if (at === a) break; }
  const r = { list, long: far[b] || 0 }; routes.set(key, r); return r;
}

export const FOLK = [
  { id: 'maren', name: 'Maren', role: 'Carpenter & Mayor', emoji: '🪵', teaches: 'craft', shop: 'build',
    shirt: [0.22, 0.56, 0.58], apron: [0.68, 0.48, 0.30], pants: [0.26, 0.28, 0.36], hair: [0.46, 0.25, 0.14], skin: [0.96, 0.82, 0.70], is: ['Female', { build: 'Sturdy', style: 'Ponytail', hat: 'Bandana', outfit: 'Dungarees', shoes: 0, bag: 'None', eyes: 'Round', mouth: 'Grin', extra: 'Freckles', height: 'Tall' }], hatCol: [0.86, 0.38, 0.32],
    day: [[7, 'marenhome'], [9, 'board'], [12, 'square'], [15, 'marenhome'], [18, 'inn'], [21.5, 'marenhome']],
    loves: ['chowder', 'amethyst', 'duskgrape'], likes: ['meal', 'crop'], hates: ['boot', 'jelly'],
    lines: ['Welcome to Turnip Bottom! Yes, that\'s the real name. The founders had one good turnip and no imagination.', 'I\'m the mayor because nobody else came to the meeting.', 'Measure twice, cut once, then blame the wood.', 'Dig anywhere you like! Just not under my house. I\'ve seen how you swing that pickaxe.', 'A town is just a lot of chairs pointed at each other.', 'I built the bridge. Then I built it again, the right way up.'],
    rain: ['Rain is good for wood. Terrible for sawdust.'], hearts: { 3: 'You\'re starting to feel like part of the furniture. That\'s high praise from a carpenter.', 6: 'My gran used to say the Old Turnip hummed. I thought she was teasing. I\'m less sure now.', 9: 'When I\'m too old to be mayor, I know who I\'m tricking into it.' }, seasons: ['Everything\'s waking up. Even the bridge creaks happier.', 'Too hot to hammer. I\'m supervising.', 'Best season for wood. Second best for pie.', 'I\'ve boarded up the drafts. The drafts found new boards.'] },
  { id: 'pip', name: 'Pip', role: 'Farmer & Rancher', emoji: '🌱', teaches: 'farm', shop: 'seeds',
    shirt: [0.34, 0.68, 0.40], apron: [0.94, 0.90, 0.78], pants: [0.42, 0.32, 0.22], hair: [0.88, 0.68, 0.28], skin: [0.98, 0.85, 0.75], is: ['Male', { build: 'Slim', style: 'Messy', hat: 'Sun hat', outfit: 'Dungarees', shoes: 4, bag: 'Basket', eyes: 'Big', mouth: 'Smile', extra: 'Rosy cheeks' }], hatCol: [0.95, 0.84, 0.52],
    day: [[6.5, 'pasture'], [9, 'stall'], [16, 'garden'], [18.5, 'inn'], [22, 'innpath']],
    loves: ['pie', 'sunpetal', 'honey'], likes: ['crop', 'farm', 'forage'], hates: ['relic', 'copper'],
    lines: ['Water the soil, not the leaves. The leaves get smug.', 'Clover and Mallow like you. Mallow likes everyone, but Clover has standards.', 'Every seed is a tiny argument with winter.', 'Star crops happen when you care a lot, or get lucky. I can\'t tell which.', 'I named every turnip once. Harvest day was hard.', 'Berries and tomatoes fruit again. Don\'t pull them up!'],
    rain: ['Rain! That\'s the sky doing your chores.'], hearts: { 3: 'I told the sheep about you. All good things.', 6: 'I came here with one bag of seeds and a chicken. Now look. Two chickens.', 9: 'If I had a second farm, I\'d put it right next to yours.' }, seasons: ['Turnips first. It\'s in the town name. It\'s basically law.', 'Corn grows so fast in summer I say good morning to it twice.', 'Pumpkin time! Try to look casual about it.', 'Winter crops are the bravest crops.'] },
  { id: 'bram', name: 'Bram', role: 'Blacksmith & Miner', emoji: '⚒️', teaches: 'mine', shop: 'tools',
    shirt: [0.64, 0.28, 0.24], apron: [0.32, 0.24, 0.20], pants: [0.22, 0.22, 0.26], hair: [0.24, 0.19, 0.17], skin: [0.88, 0.70, 0.58], is: ['Male', { build: 'Round', height: 'Tall', style: 'Bald', beard: 'Big beard', hat: 'Nothing', outfit: 'Apron', shoes: 1, bag: 'None', eyes: 'Fierce', mouth: 'Calm' }], hatCol: [0.24, 0.19, 0.17],
    day: [[7.5, 'forge'], [13, 'mine'], [16, 'forge'], [19, 'inn'], [22.5, 'forge']],
    loves: ['grandroast', 'starquartz', 'meal_feast'], likes: ['mineral', 'meal'], hates: ['daffodil', 'whitewing'],
    lines: ['Copper\'s near the top, iron\'s under that, and gold\'s way down deep. So is my good hammer. Don\'t ask.', 'Take lanterns if you go digging! It\'s darker down there than my cooking.', 'I\'m not grumpy. This is my resting beard.', 'Every so often plain old stone has a gem in it. Makes you want to apologize to rocks.', 'The Copper Watering Can waters three beds at once. Three! I cried when I made it. Tell nobody.', 'If you find a left boot in the river, I know nothing about it.'],
    rain: ['Rain on a hot forge. Best sound there is.'], hearts: { 3: 'You swing that thing right. Mostly.', 6: 'Those old coins you find? Folks used to leave them for the Turnip. For luck.', 9: 'Made you something. No I didn\'t. Yes I did. Check your mail.' }, seasons: ['Flowers. Everywhere. Suspicious.', 'Forge in summer. I\'m basically soup.', 'Good digging weather. Then again, it always is.', 'Come stand by the forge. That\'s an order.'] },
  { id: 'dottie', name: 'Dottie', role: 'Cook at the Soggy Crust', emoji: '🥧', teaches: 'cook', shop: 'food',
    shirt: [0.90, 0.56, 0.58], apron: [0.98, 0.96, 0.92], pants: [0.50, 0.36, 0.44], hair: [0.80, 0.80, 0.82], skin: [0.82, 0.62, 0.48], is: ['Female', { build: 'Round', height: 'Short', style: 'Bun', hat: 'Nothing', outfit: 'Apron', shoes: 6, bag: 'None', eyes: 'Happy', mouth: 'Smile', extra: 'Round glasses' }], hatCol: [0.80, 0.80, 0.82],
    day: [[6, 'inn'], [10, 'stall'], [12, 'inn']],
    loves: ['rubycap', 'egg', 'potato'], likes: ['crop', 'forage', 'fish', 'farm'], hates: ['boot', 'ladybug'],
    lines: ['Welcome to the Soggy Crust! The name was a review. We kept it.', 'A full belly learns faster. That\'s not a saying, that\'s science.', 'You can cook at your own stove, or over a campfire if you don\'t mind ash in it. I don\'t.', 'Two mushrooms and a pot, love. That\'s dinner.', 'Never trust a cook with clean elbows.', 'Bring me something good and I\'ll tell you a secret. The secret is butter.'],
    rain: ['Soup weather! Every weather is soup weather, but this especially.'], hearts: { 3: 'I\'ve set a plate for you. It was already set. I just moved Bram.', 6: 'My mother cooked for the last Turnip Supper, when the whole valley came. I was under the table the whole time.', 9: 'You\'re family now. That means dishes.' }, seasons: ['Leeks are up. I can smell them from here.', 'It\'s too hot for soup. Here\'s some soup.', 'Pie season. Cancel your plans.', 'Something hot in your hands and something sweet after. That\'s winter handled.'] },
  { id: 'gil', name: 'Gil', role: 'Fisher', emoji: '🎣', teaches: 'fish', shop: 'fishing',
    shirt: [0.94, 0.78, 0.34], apron: [0.30, 0.42, 0.52], pants: [0.28, 0.36, 0.46], hair: [0.62, 0.42, 0.26], skin: [0.74, 0.54, 0.40], is: ['Male', { style: 'Short', beard: 'Short beard', hat: 'Cap', outfit: 'Jumper', shoes: 5, bag: 'Satchel', eyes: 'Sleepy', mouth: 'Smirk' }], hatCol: [0.24, 0.46, 0.62],
    day: [[5, 'pier'], [11, 'riverbank'], [15, 'pier'], [19, 'inn'], [22, 'hut']],
    loves: ['jam', 'cricket', 'lord'], likes: ['fish', 'bug', 'meal'], hates: ['wool', 'gold'],
    lines: ['Shh. ... Okay, you can talk now. ... Shh.', 'Hold to pull, let go to drop. Keep the fish in the green. That\'s all of it. That\'s my whole life.', 'Some only come out in the rain. Some only at night. I respect a schedule.', 'The river changes past the edge of town. Bigger water, bigger opinions.', 'There\'s something in this pond that wears a crown. I\'m not joking.', 'I threw one back once and it looked disappointed.'],
    rain: ['Perfect day. Grab your rod. Why are you still talking to me?'], hearts: { 3: 'You\'re quiet. I like that. This is me being chatty.', 6: 'The river used to run gold on Supper night. Lanterns, floating. Hundreds.', 9: 'I saved you the good spot on the pier. I\'ve never done that for anyone.' }, seasons: ['The pink ones are running.', 'Dace are napping in the warm bits. Sneak up.', 'Carp the color of leaves. Leaves the color of carp.', 'Ice smelt! They bite because they\'re bored.'] },
  { id: 'hazel', name: 'Hazel', role: 'Herbalist & Historian', emoji: '🌿', teaches: 'forage', shop: 'herbs',
    shirt: [0.52, 0.44, 0.70], apron: [0.42, 0.56, 0.40], pants: [0.34, 0.30, 0.42], hair: [0.22, 0.16, 0.20], skin: [0.56, 0.38, 0.28], is: ['Female', { build: 'Slim', height: 'Tall', style: 'Waves', hat: 'Flowers', outfit: 'Dress', shoes: 0, bag: 'Satchel', eyes: 'Lashes', mouth: 'Lips' }], hatCol: [0.96, 0.70, 0.80],
    day: [[7, 'cottage'], [9, 'meadow'], [13, 'shrine'], [17, 'riverbank'], [19.5, 'inn'], [22, 'cottage']],
    loves: ['snowdrop', 'relic', 'glowstew'], likes: ['forage', 'mineral', 'bug'], hates: ['boot', 'planks'],
    lines: ['Everything you pick grows back by morning. The valley\'s generous like that.', 'Different places grow different things. Look in the woods, the dunes, the high hills. Even the caves.', 'The statue by my cottage is older than the town. It\'s a turnip. Of course it\'s a turnip.', 'I write everything down. Then I lose where I wrote it.', 'Walk with your eyes on the ground, but not so much that you meet a tree.', 'Mushrooms after rain. Always check.'],
    rain: ['Listen. The whole forest is drinking.'], hearts: { 3: 'I put you in my notes. A whole page! With a sketch. Don\'t look at the sketch.', 6: 'The Old Turnip kept this valley well, once. People fed it, and it fed them. Then people got busy.', 9: 'I think it knows your footsteps now. The hum changes when you come up the path.' }, seasons: ['Leeks, daffodils, mud. Perfect.', 'The sunpetals follow me around. Or I follow them.', 'Rubycaps! Red, spotty, and completely misunderstood.', 'Snowdrops. If they can do it, so can we.'] },
  { id: 'wren', name: 'Wren', role: 'Bug Expert, Age 9', emoji: '🐞', teaches: 'bug', shop: 'nets', small: 0.76,
    shirt: [0.96, 0.60, 0.26], apron: [0.96, 0.60, 0.26], pants: [0.36, 0.50, 0.34], hair: [0.70, 0.32, 0.18], skin: [0.94, 0.76, 0.62], is: ['Female', { style: 'Pigtails', hat: 'Nothing', outfit: 'Shorts', shoes: 2, bag: 'Backpack', eyes: 'Big', mouth: 'Tongue', extra: 'Plaster' }], hatCol: [0.7, 0.3, 0.2],
    day: [[8, 'garden'], [11, 'meadow'], [14, 'riverbank'], [17, 'square'], [20, 'inn']],
    loves: ['stag', 'icecake', 'cloudhopper'], likes: ['bug', 'meal', 'mineral'], hates: ['wildleek', 'mushsoup'],
    lines: ['Did you know a stag beetle can lift a whole other stag beetle? I made them do it.', 'You have to WALK. If you run they ALL leave. I learned that eleven times.', 'Gran says no bugs at the table. So I eat under the table.', 'I\'m going to find a bug nobody\'s ever seen and name it Dave.', 'Fireflies come out at night. I\'m supposed to be asleep then. I have notes.', 'Dottie\'s my gran. She\'s the best cook in the world. She\'s the only cook in the world. That I know.'],
    rain: ['WORMS! Everywhere! Best day!'], hearts: { 3: 'You\'re my second best friend. First is a beetle. No offense.', 6: 'I put my ear on the big stone turnip and it went mmmmm. Nobody believes me. Do you?', 9: 'When I name the new bug, its middle name is going to be you.' }, seasons: ['Blushwings! They\'re pink! They\'re FAST!', 'Bug season. The best season. All seasons, but this one.', 'There are moths that look like they\'re on fire. They\'re not. I checked.', 'Everyone says there are no bugs in winter. Everyone is WRONG.'] },
  // ---- Saltbutton Cove
  { id: 'otto', name: 'Captain Otto', role: 'Ferry Captain', emoji: '⛴️', teaches: 'fish', shop: 'ferry', home: 'cove',
    shirt: [0.22, 0.32, 0.52], apron: [0.92, 0.80, 0.42], pants: [0.90, 0.88, 0.82], hair: [0.80, 0.42, 0.22], skin: [0.90, 0.68, 0.54], is: ['Female', { build: 'Sturdy', height: 'Short', style: 'Braids', hat: 'Cap', outfit: 'Jacket', shoes: 1, bag: 'None', eyes: 'Wink', mouth: 'Grin', extra: 'Freckles' }], hatCol: [0.95, 0.94, 0.90],
    day: [[6, 'dock'], [13, 'covesquare'], [15, 'dock'], [20, 'boathouse']],
    loves: ['cornbread', 'blanketray', 'seastew'], likes: ['meal', 'fish'], hates: ['boot', 'driftwood'],
    lines: ['Never been lost. I\'ve been early to the wrong island, twice.', 'It\'s short for Ottoline. You may not use the long version.', 'The ferry\'s free. The jokes cost extra. That was one.', 'If you hear a bell, that\'s me. If you hear two bells, that\'s me again.', 'You lot call that a river? Sweet little thing.', 'Port is left. Starboard is the other left.'],
    rain: ['Wet on top, wet underneath. That\'s just balance.'], hearts: { 3: 'I\'d let you steer. Not near anything. But I\'d let you.', 6: 'My great-gran rowed the last Supper boat across. She rowed back alone, and nobody ever told me why.', 9: 'I painted your name on the life ring. You\'re crew. It\'s spelled wrong.' }, seasons: ['Spring tide. Everything smells hopeful and slightly of crab.', 'Calm water, hot deck. Bring sandals.', 'Autumn fog. I steer by the smell of Dottie\'s pies.', 'Ice on the ropes. Hot tea in the wheelhouse.'] },
  { id: 'june', name: 'June', role: 'Shopkeeper & Potter', emoji: '🐚', teaches: 'craft', shop: 'cove', home: 'cove',
    shirt: [0.94, 0.62, 0.46], apron: [0.36, 0.66, 0.64], pants: [0.44, 0.36, 0.34], hair: [0.16, 0.13, 0.15], skin: [0.42, 0.28, 0.20], is: ['Female', { build: 'Round', style: 'Afro', hat: 'Bandana', outfit: 'Apron', shoes: 5, bag: 'Basket', eyes: 'Happy', mouth: 'Smile', extra: 'Round glasses' }], hatCol: [0.98, 0.84, 0.44],
    day: [[7.5, 'junes'], [12, 'radish'], [14, 'junes'], [19, 'covesquare'], [21.5, 'junes']],
    loves: ['sandstar', 'moonpearl', 'custard'], likes: ['forage', 'mineral', 'farm'], hates: ['jelly', 'copper'],
    lines: ['The sea gives everything back eventually. I just sell it a second time.', 'Every pot I make has a wobble. That\'s how you know it isn\'t from a shop. It\'s from MY shop.', 'Take something home. Your mantelpiece looks nervous. I can tell from here.', 'It\'s a radish. I\'ll say it to anyone. I\'ll say it to your mayor.', 'I found a message in a bottle once. It said "wrong bottle."', 'Sea glass is what happens when the ocean decides to be nice about litter.'],
    rain: ['Rain brings up the good shells. Fetch a bucket.'], hearts: { 3: 'I made you a mug. It leans to the left. So do you, I\'ve noticed.', 6: 'My family carved that stone, you know. Or argued with the people who did. The story changes at every birthday.', 9: 'I\'ve decided you\'re from here. It\'s not up for discussion.' }, seasons: ['New tides, new treasure.', 'Barefoot season. Mind the crabs.', 'The storms bring the best bits up.', 'I fire the kiln every day in winter. For the pots. And my feet.'] },
  { id: 'marlow', name: 'Marlow', role: 'Lighthouse Keeper', emoji: '🔦', teaches: 'mine', shop: 'lights', home: 'cove',
    shirt: [0.90, 0.86, 0.72], apron: [0.36, 0.40, 0.48], pants: [0.30, 0.34, 0.42], hair: [0.86, 0.84, 0.80], skin: [0.95, 0.80, 0.70], is: ['Male', { build: 'Slim', height: 'Tall', style: 'Swept', beard: 'Mustache', hat: 'Beanie', outfit: 'Jumper', shoes: 0, bag: 'None', eyes: 'Sleepy', mouth: 'Calm', extra: 'Square glasses' }], hatCol: [0.72, 0.30, 0.28],
    day: [[9, 'lighthouse'], [15, 'covefork'], [17, 'lighthouse']],
    loves: ['wisplight', 'firefly', 'glowstew'], likes: ['bug', 'meal', 'mineral'], hates: ['eel', 'glowcap'],
    lines: ['I\'m the lighthouse keeper, and I\'m afraid of the dark. It was this or a different job entirely.', 'A hundred and four steps. I count them so the dark knows I\'m not alone.', 'Moths write to me. Not letters. But they turn up, and that\'s more than most.', 'If the lamp goes out, hum. I don\'t know why it helps. It helps.', 'Ships? Oh, there\'s one ship. It\'s Otto. She knows the way.', 'I like you. You\'re well lit.'],
    rain: ['Listen to it on the glass. It\'s like applause for staying in.'], hearts: { 3: 'I left the lamp on a bit longer last night. In case you were out.', 6: 'There\'s a humming under the rocks. It matches the one under your valley. They take turns.', 9: 'I turned the big light off for a whole minute yesterday. On purpose. I thought you\'d like to know.' }, seasons: ['Longer days. Bless them.', 'The nights are short and warm, and I almost don\'t mind them.', 'The dark\'s coming back. I\'ve bought candles. So many candles.', 'Snow helps. It keeps the light on the ground.'] }
];
// What person.js needs to draw each of them: the names above turned into choices, with their own colors
for (const f of FOLK) {
  const o = Object.fromEntries(Object.keys(LOOKS).map(p => [p, 0])); o.body = LOOKS.body.list.indexOf(f.is[0]);
  for (const [p, v] of Object.entries(f.is[1])) o[p] = typeof v === 'string' ? LOOKS[p].list.indexOf(v) : [0, 2, 4].map(k => parseInt(LOOKS[p].list[v][1].slice(1 + k, 3 + k), 16) / 255);
  const n = parseInt(LOOKS.eyecol.list[{ maren: 4, pip: 3, bram: 1, dottie: 0, gil: 2, hazel: 0, wren: 3, otto: 2, june: 3, marlow: 6 }[f.id]][1].slice(1), 16);
  f.person = { ...o, shirt: f.shirt, pants: f.pants, trim: f.apron, hair: f.hair, skin: f.skin, hatcol: f.hatCol, eyecol: [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => v / 255), small: f.small };
}
// Where people like to go once the town has it: [building, who, from, until, where]. Outside those hours they keep to their usual day
const OUTINGS = [['market', 'dottie', 10, 12, 'market'], ['market', 'maren', 12, 14.5, 'market'], ['market', 'pip', 13, 15.5, 'market'], ['bath', 'bram', 16.5, 18.2, 'bath'], ['bath', 'gil', 13, 14.6, 'bath'], ['glass', 'hazel', 14.5, 17, 'glass'], ['glass', 'pip', 16, 18.2, 'glass'], ['stage', 'wren', 14.5, 16.5, 'stage']];
export const BAND = [18.5, 21];                              // band night, every other evening, once there's a bandstand
export const bandNight = (built, day) => built.includes('stage') && day % 2 === 0;
const days = new Map();
export function dayOf(f, built = [], day = 1) {
  const band = bandNight(built, day) && !f.home, key = f.id + built.join() + band; if (days.has(key)) return days.get(key); let list = f.day;
  const go = (from, to, where) => { const at = (h) => { let s = null; for (const [q, w] of list) if (h >= q) s = w; return s || list[0][1]; }, back = at(to); list = [...list.filter(([h]) => h < from || h > to), [from, where], [to, back]].sort((a, b) => a[0] - b[0]); };
  for (const [b, who, from, to, where] of OUTINGS) if (who === f.id && built.includes(b)) go(from, to, where); if (band) go(BAND[0], BAND[1], 'stage'); if (days.size > 300) days.clear(); days.set(key, list); return list;
}
export const TOWN = FOLK.filter(f => !f.home), COVE_FOLK = FOLK.filter(f => f.home === 'cove');
export const folkById = Object.fromEntries(FOLK.map(f => [f.id, f]));

// Where somebody is: a place on the map worked out only from the time, so every phone agrees. Null means they're indoors asleep.
const SPEED = 1.45, SECONDS = 1 / 2.5;                     // steps per second, and seconds in a game minute
export function whereIs(f, i, minutes, t, fair, built = [], date = 1) {
  const hour = minutes / 60, plan = dayOf(f, built, date);
  if (!fair && (hour >= 23 || hour < plan[0][0] - 0.5)) return null;
  if (fair && hour > 9 && hour < 21) { const a = i / FOLK.length * 6.283, r = 2.1; return { x: 24 + Math.cos(a) * r * 1.1, z: 22.4 + Math.sin(a) * 1.5, vx: 0, vz: 0, yaw: Math.atan2(Math.cos(a), Math.sin(a)) }; }
  let n = -1; for (let k = 0; k < plan.length; k++) if (hour >= plan[k][0]) n = k; if (n < 0) n = 0;
  const to = plan[n][1], from = n > 0 ? plan[n - 1][1] : to, r = route(from, to), gone = (minutes - plan[n][0] * 60) * SECONDS * SPEED;
  if (gone < r.long) {
    let left = Math.max(0, gone);
    for (let k = 1; k < r.list.length; k++) { const [ax, az] = r.list[k - 1], [bx, bz] = r.list[k], d = Math.hypot(bx - ax, bz - az); if (left <= d) { const u = left / (d || 1), vx = (bx - ax) / d * SPEED, vz = (bz - az) / d * SPEED; return { x: ax + (bx - ax) * u, z: az + (bz - az) * u, vx, vz, yaw: Math.atan2(-vx, -vz) }; } left -= d; }
  }
  // On band night they make a ring around the middle and dance
  if (to === 'stage' && bandNight(built, date) && hour >= BAND[0]) { const a = i / 7 * 6.283 + t * 0.12, x = 34.15 + Math.cos(a) * 1.1, z = 15.6 + Math.sin(a) * 1.15; return { x, z, vx: 0, vz: 0, yaw: Math.atan2(Math.cos(a), Math.sin(a)) + Math.sin(t * 3 + i) * 0.5, dance: true }; }
  // Arrived: potter about
  const [x, z] = SPOTS[to], turn = 5, k = Math.floor(t / turn + i * 0.37), u = (t / turn + i * 0.37) - k, at = (q) => { q %= 1000000; const a = hash3(q, i, 2, 5) * 6.283, d = 0.9 * hash3(q, i, 3, 5); return [x + Math.cos(a) * d, z + Math.sin(a) * d]; };
  const [ax, az] = at(k), [bx, bz] = at(k + 1), d = Math.hypot(bx - ax, bz - az), v = Math.min(1, u * turn / Math.max(0.01, d / 0.8)), going = v < 1;
  return { x: ax + (bx - ax) * v, z: az + (bz - az) * v, vx: going ? 0.5 : 0, vz: 0, yaw: Math.atan2(ax - bx, az - bz) };
}
export const spotOf = (name) => SPOTS[name];
