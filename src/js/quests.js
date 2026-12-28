// The story, villagers' favors, and daily requests. Pure data.
// A goal is [what happens, which thing (or null for any), how many, words]. 'bring' goals are handed over at the end.
import { hash3 } from './world.js';
import { CROPS, FORAGE, ITEMS, item } from './content.js';
import { FOLK } from './folk.js';

export const STORY = [
  { id: 's1', from: 'maren', name: 'Settling In', text: 'The farm\'s all yours. It\'s a bit dusty. Till some ground, plant some seeds, and give them a drink, then come find me across the bridge.',
    goals: [['till', null, 3, 'Till 3 beds with your hoe'], ['plant', null, 3, 'Plant 3 seeds'], ['water', null, 3, 'Water 3 beds']], end: 'Look at that! Actual soil, actually wet. You\'re hired. You were already hired. Welcome home.', gold: 80, supplies: { s_turnip: 4 }, xp: { farm: 30 } },
  { id: 's2', from: 'maren', name: 'Say Hello', text: 'There are only seven of us, so it won\'t take long. Go say hello to everybody. Gil will pretend not to hear you. Keep at it.',
    goals: [['meet', null, 7, 'Meet everyone in town']], end: 'That\'s the whole town! You\'ve now met more people than most of us talk to in a year.', gold: 120, supplies: { chests: 1 }, xp: {} },
  { id: 's3', from: 'pip', name: 'Green Thumbs', text: 'Growing things is mostly waiting, with some fussing in the middle. Bring in a few ripe crops and I\'ll show you the good seeds.',
    goals: [['harvest', null, 4, 'Harvest 4 ripe crops']], end: 'You didn\'t even step on any! Here, try these. The berries keep fruiting, so don\'t pull them up.', gold: 100, supplies: { s_blushberry: 3, s_potato: 3 }, xp: { farm: 60 } },
  { id: 's4', from: 'hazel', name: 'What Grows Wild', text: 'The best things here were never planted. Walk out past the fields and see what\'s sparkling in the grass. Bring your eyes, not a list.',
    goals: [['forage', null, 5, 'Pick 5 wild things']], end: 'You see it now, don\'t you? Take this glider. I sewed it to reach high thyme, but my knees have retired. Jump off something tall and hold JUMP.', gold: 80, glider: true, xp: { forage: 60 } },
  { id: 's5', from: 'wren', name: 'Small and Fast', text: 'Can you catch bugs? Everyone SAYS they can. You have to walk really slow. Get three and I\'ll believe you.',
    goals: [['bug', null, 3, 'Catch 3 bugs with your net']], end: 'WHOA. Okay. You\'re real. You can be in the Bug Club. It\'s me and a beetle.', gold: 120, xp: { bug: 70 } },
  { id: 's6', from: 'gil', name: 'Patience', text: 'Cast. Wait. When it bites, hold to lift the green bar, let go to drop it. Keep the fish inside. Bring up three. Quietly.',
    goals: [['fish', null, 3, 'Catch 3 fish']], end: '...Good.', gold: 150, xp: { fish: 70 } },
  { id: 's7', from: 'dottie', name: 'Something Warm', text: 'You\'re all elbows, love. Cook two things at your stove and eat one of them. You learn faster on a full belly. That\'s what your Focus is.',
    goals: [['cook', null, 2, 'Cook 2 dishes'], ['eat', null, 1, 'Eat one']], end: 'Color in your cheeks! Take some eggs. Clover\'s been showing off.', gold: 100, items: { egg: 3 }, xp: { cook: 60 } },
  { id: 's8', from: 'bram', name: 'Down You Go', text: 'Mine\'s behind me. Bring up some ore. And if you dig deep stone you might turn up an old coin with a turnip on it. Hazel goes funny over those.',
    goals: [['ore', null, 6, 'Mine 6 ore'], ['relic', null, 1, 'Find an Old Turnip Coin in stone']], end: 'That\'s one of them, all right. Take it to Hazel. And take these. You\'ll want to see where you\'re falling.', gold: 160, supplies: { torches: 8 }, xp: { mine: 70 } },
  { id: 's9', from: 'hazel', name: 'The Old Turnip', text: 'Everyone fed the Old Turnip, once. A bit from the garden, a bit from the river. And it kept the valley well. I\'d like to see if it remembers. Give it something at the statue by my cottage.',
    goals: [['offer', null, 1, 'Give something to the Old Turnip']], end: 'Did you feel that? In your feet? It\'s been a hundred years, and it said mmm.', gold: 200, xp: { forage: 60 } },
  { id: 's10', from: 'maren', name: 'Pull Up a Chair', text: 'If the Turnip\'s waking up, we\'ll need somewhere to put everybody. Make some furniture at your workbench and set it out. Doesn\'t have to match. Nothing here matches.',
    goals: [['make', null, 3, 'Craft 3 things'], ['decor', null, 3, 'Set out 3 pieces of furniture']], end: 'It\'s lovely. One leg\'s short, but that\'s the floor\'s fault.', gold: 250, supplies: { lamps: 2, benches: 1 }, xp: { craft: 80 } },
  { id: 's11', from: 'hazel', name: 'The Turnip Supper', text: 'Four gifts: garden, wild, river and deep. It\'ll take all year, and everyone in the valley can help. When it\'s done, we eat. All of us. Like they used to.',
    goals: [['bundles', null, 4, 'Finish all 4 gifts to the Old Turnip']], end: 'The whole valley\'s humming. Dottie\'s been cooking since Tuesday. Come and sit down. You\'re the guest of honor, and also you brought all the food.', gold: 2000, supplies: { gnomes: 1 }, title: 'Friend of the Turnip', xp: { farm: 200, forage: 200, fish: 200, mine: 200 } }
];

// Favors villagers ask once they like you well enough
export const FAVORS = [
  { id: 'f_maren', from: 'maren', hearts: 2, name: 'The Wobbly Council', text: 'Town meetings would go better if we weren\'t all sitting on one bucket. Could you make me three chairs?', goals: [['bring', 'chairs', 3, 'Bring 3 Cozy Chairs']], end: 'Three chairs! We can finally have a proper argument.', gold: 260, supplies: { rugs: 1 }, xp: { craft: 60 } },
  { id: 'f_pip', from: 'pip', hearts: 2, name: 'Show-Offs', text: 'Some crops come up with a star on them. I want to know what you\'re doing right. Grow me three.', goals: [['star', 'crop', 3, 'Harvest 3 starred crops']], end: 'They\'re practically winking. I\'m telling everyone I taught you.', gold: 220, supplies: { sprinklers: 1 }, xp: { farm: 80 } },
  { id: 'f_bram', from: 'bram', hearts: 2, name: 'The Left Boot', text: 'If a fella had lost a boot, and somebody happened to fish it out of the water, that fella would be grateful. Hypothetically.', goals: [['bring', 'boot', 1, 'Bring Somebody\'s Boot']], end: 'Never seen it before in my life. ...Thank you.', gold: 200, items: { gold: 3 }, xp: { mine: 60 } },
  { id: 'f_dottie', from: 'dottie', hearts: 2, name: 'Mushroom Business', text: 'I\'ve promised soup and I\'ve no mushrooms. Five would do it, love. Any kind that Hazel wouldn\'t shout about.', goals: [['bring', 'SHROOM', 5, 'Bring 5 mushrooms']], end: 'Soup is saved! Have a bowl. Have two.', gold: 180, items: { mushsoup: 2 }, xp: { cook: 70 } },
  { id: 'f_gil', from: 'gil', hearts: 2, name: 'After Dark', text: 'River\'s different at night. Come and see. Catch two after sundown.', goals: [['nightfish', null, 2, 'Catch 2 fish between 8 PM and 5 AM']], end: 'See? Told you. Different.', gold: 240, xp: { fish: 80 } },
  { id: 'f_hazel', from: 'hazel', hearts: 2, name: 'Pocket Change', text: 'I\'m trying to work out how old the town is by how worn the coins are. Could you find me three more?', goals: [['bring', 'relic', 3, 'Bring 3 Old Turnip Coins']], end: 'This one\'s nearly smooth! That\'s... older than the river. That can\'t be right. That\'s wonderful.', gold: 320, xp: { mine: 40, forage: 60 } },
  { id: 'f_wren', from: 'wren', hearts: 2, name: 'Looking for Dave', text: 'I need to rule out all the bugs that AREN\'T Dave. Can you find six different kinds?', goals: [['kinds', 'bug', 6, 'Find 6 kinds of bug']], end: 'None of these are Dave. This is GREAT progress.', gold: 220, xp: { bug: 90 } },
  { id: 'g_maren', from: 'maren', hearts: 5, name: 'A Town Worth Sitting In', text: 'I walked past your place and nearly sat down out of habit. Put out ten more pieces, would you? Make it somewhere people stay.', goals: [['decor', null, 10, 'Set out 10 pieces of furniture']], end: 'That\'s not a house any more. That\'s a home.', gold: 500, supplies: { beds: 1, shelves: 2 }, xp: { craft: 150 } },
  { id: 'g_pip', from: 'pip', hearts: 5, name: 'Berry Good', text: 'The sheep have started a petition for berries. Can you bring in a dozen? Any kind.', goals: [['harvestberry', null, 12, 'Harvest 12 berries']], end: 'The petition has been withdrawn. Mallow sends her regards.', gold: 450, supplies: { coops: 1 }, xp: { farm: 150 } },
  { id: 'g_bram', from: 'bram', hearts: 5, name: 'Pretty Rocks', text: 'I want to make something nice for once. Not a word to anyone. Find three gems.', goals: [['gem', null, 3, 'Dig up 3 gems']], end: 'It\'s a brooch. It\'s a turnip. It\'s for the statue. Shut up.', gold: 600, xp: { mine: 160 } },
  { id: 'g_dottie', from: 'dottie', hearts: 5, name: 'A Full Table', text: 'You\'ve got good hands. Now show me some range. Learn six different dishes.', goals: [['kinds', 'meal', 6, 'Cook 6 kinds of dish']], end: 'My mother would have loved you. She\'d have told you it needed salt, but she\'d have loved you.', gold: 500, items: { meal_feast: 2 }, xp: { cook: 160 } },
  { id: 'g_gil', from: 'gil', hearts: 5, name: 'All Sorts', text: 'You\'ve caught fish. Have you met them, though? Eight different kinds.', goals: [['kinds', 'fish', 8, 'Catch 8 kinds of fish']], end: 'That\'s most of my friends. Take care of them. By which I mean cook them.', gold: 550, xp: { fish: 160 } },
  { id: 'g_hazel', from: 'hazel', hearts: 5, name: 'From Up There', text: 'I\'ve mapped this valley on foot for thirty years. I\'d love to know what it looks like from above. Fly a while, and tell me.', goals: [['glide', null, 250, 'Glide 250 steps']], end: 'Like a quilt somebody\'s still sewing. Yes. That\'s going in the book, word for word.', gold: 500, xp: { forage: 160 } },
  { id: 'g_wren', from: 'wren', hearts: 5, name: 'Night Watch', text: 'I\'m not allowed out late, so YOU have to be the Bug Club at night. Get four that glow.', goals: [['glowbug', null, 4, 'Catch 4 glowing bugs']], end: 'They\'re like tiny lamps with LEGS. I\'m so jealous. I\'m going to grow up immediately.', gold: 450, xp: { bug: 160 } }
];
export const questById = Object.fromEntries([...STORY, ...FAVORS].map(q => [q.id, q]));

// Three small jobs on the notice board each day, the same for everybody in the valley
const WORDS = { maren: 'For the town. Mostly for me.', pip: 'It\'s for the sheep. Don\'t ask.', bram: 'Need it. Will pay.', dottie: 'Supper\'s short, love!', gil: '...please.', hazel: 'For research. And tea.', wren: 'IT\'S IMPORTANT' };
export function requestsFor(seed, day, season) {
  const pool = [...Object.keys(CROPS).filter(k => CROPS[k].season === season).map(k => [k, 3]), ...Object.keys(FORAGE).filter(k => FORAGE[k].when.includes(season) && FORAGE[k].odds > 3 && !FORAGE[k].where.includes('cave')).map(k => [k, 2]),
    ['trout', 2], ['perch', 2], ['copper', 4], ['iron', 3], ['egg', 2], ['wool', 1], ['jelly', 2], ['honey', 1], ['meal_veg', 1], ['meal_egg', 1], ['meal_fish', 1]];
  const out = [], used = new Set(), folk = new Set();
  for (let n = 0; out.length < 3 && n < 40; n++) {
    const [k, most] = pool[Math.floor(hash3(day, n, 1, seed + 5) * pool.length)], f = FOLK[Math.floor(hash3(day, n, 2, seed + 5) * FOLK.length)];
    if (used.has(k) || folk.has(f.id) || f.hates.includes(k)) continue; used.add(k); folk.add(f.id);
    const many = 1 + Math.floor(hash3(day, n, 3, seed + 5) * most); out.push({ id: `${day}:${n}`, from: f.id, item: k, n: many, gold: Math.round(item(k).sell * many * 1.7 / 5) * 5 + 25, words: WORDS[f.id] });
  }
  return out;
}
export const COLLECT = { crop: 300, forage: 400, bug: 500, fish: 500, mineral: 400, meal: 500 };       // gold for finding every kind
export const countKinds = (cat) => Object.values(ITEMS).filter(i => i.cat === cat).length;
