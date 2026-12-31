// Your life in the valley: skills, Focus, quests, friendships, mail, cooking, crafting, shopping and the journal.
// `G` is what main.js lets this file use. Buttons in the screens here carry data-do="name|arg|arg" and are handled in one place.
import { PET_KINDS } from './critters.js';
import { themeOf } from './burrow.js';
import { WALLS, FLOORS, GROW } from './places.js';
import { B } from './world.js';
import { ANIMALS, animalPrice, CROPS, ITEMS, CATS, GROUPS, SUPPLIES, STOCK, SPARE, CRAFTS, DISHES, PERKS, SKILLS, MAX_LEVEL, BUNDLES, CAN_STAR, SEASON_NAMES, SEASON_DAYS, xpFor, item, plain, inGroup, bundleDone, bundlesDone, seedKey } from './content.js';
import { createTownhall } from './townhall.js';
import { CHEERS } from './town.js';
import { SHEDS, SHED_ROOM, MAX_SHEDS } from './sheds.js';
import { FOLK, TOWN, COVE_FOLK, folkById } from './folk.js';
import { NOTICES } from './notices.js';
import { STORY, STORY2, FAVORS, questById, requestsFor, COLLECT, countKinds } from './quests.js';
import { esc } from './online.js';

export const HEART = 100, MAX_HEARTS = 10;
export const freshLife = () => ({
  xp: {}, lv: {}, found: {}, quests: { s1: [] }, done: [], mail: [], taken: { day: 0, keys: [] }, asked: { day: 0, done: [] }, claimed: [], perk: null, glider: false, seed: 'turnip', title: '', dug: 0, gifts: {}, started: false,
  folk: Object.fromEntries(FOLK.map(f => [f.id, { pts: 0, met: false, talked: 0, gifted: 0 }]))
});
const X = '<button data-do="close" class="text-white/70 hover:text-white text-xl w-10 h-10 -mr-2 -mt-1 shrink-0 cursor-pointer" aria-label="Close">✕</button>';
const BTN = 'px-3 py-2 rounded-xl font-bold text-xs cursor-pointer shrink-0 ', GO = BTN + 'bg-amber-400 hover:bg-amber-300 text-slate-950', SOFT = BTN + 'bg-white/12 hover:bg-white/22 text-white', OFF = BTN + 'bg-white/8 text-white/45 pointer-events-none', GOOD = BTN + 'bg-emerald-400 hover:bg-emerald-300 text-slate-950';
const ROW = 'flex items-center justify-between gap-2 bg-white/6 border border-white/10 rounded-2xl p-2.5';
const head = (t, extra = '') => `<div class="flex items-start justify-between gap-2 mb-3"><h2 class="text-lg font-bold text-white leading-tight pt-1">${t}</h2><div class="flex items-center gap-2">${extra}${X}</div></div>`;
const bar = (p, col = 'bg-amber-300') => `<div class="h-2 rounded-full bg-white/15 overflow-hidden"><div class="h-full ${col}" style="width:${Math.max(0, Math.min(100, p * 100)).toFixed(1)}%"></div></div>`;
const note = (t) => `<p class="text-xs text-white/75 leading-relaxed mb-3">${t}</p>`;

export function createLife(G) {
  const S = () => G.state, L = () => G.state.life, F = (id) => L().folk[id];
  const level = (s) => L().lv[s] || 1, hearts = (id) => Math.min(MAX_HEARTS, Math.floor(F(id).pts / HEART));
  let tab = 'story', open = null;                               // which screen is showing, so it can be redrawn

  // ---------------------------------------------------------------- things
  const pack = () => S().inv.pack, isSupply = (k) => k in SUPPLIES || k.startsWith('s_') || k === 'seeds';
  const look = (k) => { if (k.startsWith('s_')) { const c = CROPS[k.slice(2)]; return [c.icon, c.name + (c.tree ? ' Sapling' : ' Seeds')]; } if (SUPPLIES[k]) return SUPPLIES[k]; const i = item(k); return i ? [i.icon, i.name + (i.star ? ' ⭐' : '')] : ['❔', k]; };
  const word = (k) => GROUPS[k] ? ({ CROP: '🌾', FISH: '🐟', BERRY: '🍒', SHROOM: '🍄' })[k] + ' ' + GROUPS[k] : look(k).join(' ');
  function have(k) { if (isSupply(k)) return S().inv[k] || 0; let n = 0; for (const [q, v] of Object.entries(pack())) if (v > 0 && inGroup(q, k)) n += v; return n; }
  // Works out exactly what to use for a list of needs, cheapest first, or null if something's missing
  function plan(needs, or = {}) {
    const use = {}, left = { ...pack() };
    const order = Object.entries(needs).sort((a, b) => (GROUPS[a[0]] ? 1 : 0) - (GROUPS[b[0]] ? 1 : 0));
    for (const [k, n] of order) {
      if (isSupply(k)) { if ((S().inv[k] || 0) < n) return null; use[k] = n; continue; }
      let want = n; const any = [k, ...(or[k] || [])], fits = Object.keys(left).filter(q => left[q] > 0 && any.some(a => inGroup(q, a))).sort((a, b) => item(a).sell - item(b).sell);
      for (const q of fits) { const t = Math.min(want, left[q]); use[q] = (use[q] || 0) + t; left[q] -= t; want -= t; if (!want) break; } if (want) return null;
    }
    return use;
  }
  function spend(use) { for (const [k, n] of Object.entries(use)) { const bag = isSupply(k) ? S().inv : pack(); bag[k] -= n; if (bag === pack() && bag[k] <= 0) delete bag[k]; } }
  function supply(k, n) { S().inv[k] = (S().inv[k] || 0) + n; }
  const lucky = () => (L().perk && L().perk.id === 'lucky') ? 0.15 : 0;
  // Puts something in the bag, maybe with a star on it. Returns how it reads.
  function give(k, n = 1, skill = null) {
    let stars = 0; const it = item(k); if (!it) return '';
    if (skill && CAN_STAR.has(it.cat)) { const odds = 0.05 + level(skill) * 0.03 + lucky(); for (let i = 0; i < n; i++) if (Math.random() < odds) stars++; }
    if (stars) pack()[k + '*'] = (pack()[k + '*'] || 0) + stars; if (n > stars) pack()[k] = (pack()[k] || 0) + n - stars;
    const p = plain(k), first = !L().found[p]; L().found[p] = (L().found[p] || 0) + n; if (stars) { L().found[p + '*'] = 1; event('star', it.cat, stars); }
    if (first) { G.sfx('found'); G.toast(`New in your journal: ${it.icon} ${it.name}!`, 'gold'); collected(it.cat); check(); }
    return `+${n} ${it.icon} ${it.name}${stars ? ' ⭐' : ''}`;
  }
  const kinds = (cat) => Object.keys(L().found).filter(k => ITEMS[k] && ITEMS[k].cat === cat).length;
  function collected(cat) { if (COLLECT[cat] && kinds(cat) >= countKinds(cat) && !L().claimed.includes(cat)) { L().claimed.push(cat); S().gold += COLLECT[cat]; G.banner('📖', `Every one! ${CATS[cat][1]} complete`, `+${COLLECT[cat]} gold`); } }

  // ---------------------------------------------------------------- skills and Focus
  // Focus never stops you doing anything. While you have some, you learn half as fast again.
  function tire(n) { S().energy = Math.max(0, S().energy - n); }
  function learn(skill, xp) {
    if (level(skill) >= MAX_LEVEL) return; const friends = G.friendsNear(), k = (S().energy > 0 ? 1.5 : 1) * (G.valley.has('stage') ? 1.1 : 1) * (friends ? 1.2 : 1), add = Math.max(1, Math.round(xp * k));
    let have = (L().xp[skill] || 0) + add, up = false; while (level(skill) < MAX_LEVEL && have >= xpFor(level(skill))) { have -= xpFor(level(skill)); L().lv[skill] = level(skill) + 1; up = true; }
    L().xp[skill] = have; G.xpChip(SKILLS[skill].icon, SKILLS[skill].name, level(skill), have / xpFor(level(skill)), add, friends);
    if (up) {
      const lv = level(skill), news = skill === 'cook' ? Object.values(DISHES).filter(d => d.level === lv).map(d => `${d.icon} ${d.name}`) : skill === 'craft' ? Object.entries(CRAFTS).filter(([, c]) => c.level === lv).map(([k2]) => SUPPLIES[k2].join(' ')) : [];
      S().energy = Math.min(maxFocus(), S().energy + 40); G.sfx('level'); G.banner(SKILLS[skill].icon, `${SKILLS[skill].name} level ${lv}!`, news.length ? 'You can now make ' + news.join(', ') : SKILLS[skill].perk);
    }
  }
  const maxFocus = () => 100 + Object.values(L().lv).reduce((a, b) => a + (b - 1) * 2, 0);

  // ---------------------------------------------------------------- quests
  const prog = (q, i) => { const [ev, id, n] = q.goals[i], at = (L().quests[q.id] || [])[i] || 0; return Math.min(n, ev === 'bring' ? have(id) : ev === 'bundles' ? (away ? 0 : bundlesDone(G.valley.shrine)) : ev === 'kinds' ? kinds(id) : ev === 'meet' ? (id === 'cove' ? COVE_FOLK : TOWN).filter(f => F(f.id).met).length : ev === 'deep' ? L().deep || 0 : at); };
  const ready = (q) => q.goals.every((g, i) => prog(q, i) >= g[2]);
  const active = () => Object.keys(L().quests).map(id => questById[id]).filter(Boolean);
  const readyFor = (id) => active().find(q => q.from === id && ready(q));
  const favorFor = (id) => FAVORS.find(q => q.from === id && !L().done.includes(q.id) && !L().quests[q.id] && hearts(id) >= q.hearts);
  let wasReady = new Set();
  function event(ev, id = null, n = 1) {
    if (CHEERS.has(ev) && !G.valley.week.done.includes(ev) && G.valley.goals().some(g => g.k === ev)) G.act({ t: 'cheer', k: ev, n: Math.min(3, n) }, { quiet: true });
    for (const q of active()) q.goals.forEach((g, i) => { if (g[0] === ev && (!g[1] || g[1] === id)) { const at = L().quests[q.id]; at[i] = Math.min(g[2], (at[i] || 0) + n); } });
    check();
  }
  function check() { for (const q of active()) if (ready(q)) { if (!wasReady.has(q.id)) { wasReady.add(q.id); G.sfx('found'); G.toast(`"${q.name}" is done! Go and see ${folkById[q.from].name}.`, 'gold'); } } else wasReady.delete(q.id); G.tracker(); }
  function begin(q) { L().quests[q.id] = L().quests[q.id] || q.goals.map(() => 0); wasReady.delete(q.id); G.tracker(); }
  function finish(q) {
    for (const [ev, id, n] of q.goals) if (ev === 'bring') { const use = plan({ [id]: n }); if (!use) return; spend(use); }
    delete L().quests[q.id]; L().done.push(q.id); S().gold += q.gold || 0;
    for (const [k, n] of Object.entries(q.items || {})) give(k, n); for (const [k, n] of Object.entries(q.supplies || {})) supply(k, n);
    if (q.glider) L().glider = true; if (q.title) L().title = q.title; friend(q.from, 60);
    for (const book of [STORY, STORY2]) { const s = book.indexOf(q); if (s >= 0 && book[s + 1]) begin(book[s + 1]); } chapterTwo();
    for (const [k, n] of Object.entries(q.xp || {})) learn(k, n); G.sfx('festival'); G.hud(); G.save(); return true;
  }
  // The second story opens up partway through the first
  function chapterTwo() { if (L().done.includes('s7') && !L().done.includes('t1') && !L().quests.t1) { begin(questById.t1); post('otto', questById.t1.text, null); } }
  const prizes = (q) => [q.gold ? `🪙 ${q.gold}` : '', q.glider ? '🪂 Glider' : '', ...Object.entries(q.items || {}).map(([k, n]) => `${look(k)[0]} ${n}`), ...Object.entries(q.supplies || {}).map(([k, n]) => `${look(k).join(' ')} ×${n}`), q.title ? `👑 "${q.title}"` : ''].filter(Boolean).join(' · ');
  // The one line shown on screen: something finished first, then the story
  function tracked() { const all = active(); if (!all.length) return null; const q = all.find(ready) || all.find(a => a.id[0] === 's' && a.id !== 's11') || all.find(a => a.id[0] === 't') || all[0]; if (ready(q)) return { icon: '❗', text: `See ${folkById[q.from].name}`, name: q.name, ready: true }; const i = q.goals.findIndex((g, k) => prog(q, k) < g[2]), g = q.goals[i]; return { icon: '📖', name: q.name, text: `${g[3]}${g[2] > 1 ? ` (${prog(q, i)}/${g[2]})` : ''}` }; }

  // ---------------------------------------------------------------- friends and mail
  const NOTES = {
    3: { maren: ['Made one too many. Honest.', { chairs: 2 }], pip: ['Extra seeds! Mallow sat on them, but they\'re fine.', { s_potato: 4 }], bram: ['Found these. Don\'t make it weird.', { iron: 4 }], dottie: ['You looked peaky. Eat.', { meal_feast: 1 }], otto: ['Ship\'s biscuit. Don\'t eat it. It\'s for luck. The gold\'s real, though.', { relic: 1, sardine: 3 }], june: ['Second-best mug. Well, second-best pot. It came out big.', { pots: 2 }], marlow: ['For your path home. I worry.', { torches: 6 }], gil: ['Caught too many. That\'s never true. Here.', { trout: 3 }], hazel: ['Pressed these for you, then thought you\'d rather eat them.', { cap: 4 }], wren: ['ITS A PRESENT. its not alive. i checked', { pots: 2 }] },
    6: { maren: ['For your place. Every home needs a bad idea with good cushions.', { benches: 1, lamps: 1 }], pip: ['A hive! The bees picked you. I just did the carrying.', { beehives: 1 }], bram: ['Forge was hot anyway.', { gold: 4 }], otto: ['Found this on the bottom. Thought: that\'s a chair for somebody strange. Then I thought of you.', { anchors: 1 }], june: ['It leans, but it glows.', { shelllamps: 1 }], marlow: ['I don\'t need so many now.', { lamps: 2 }], dottie: ['Mother\'s recipe. I made it for you, so don\'t ask what\'s in it.', { chowder: 2 }], gil: ['For the wall. Or for soup.', { salmon: 1, eel: 1 }], hazel: ['I finished the book. You\'re in chapter four.', { shelves: 1 }], wren: ['this is my SECOND best rock', { amethyst: 1 }] },
    9: { maren: ['A bed, so you\'ll stay. That\'s the whole trick to being mayor.', { beds: 1 }], pip: ['A keg! We\'ll call it farm business.', { kegs: 1 }], bram: ['Told you to check your mail.', { starquartz: 1 }], otto: ['Captain\'s share. That\'s you. You\'re the share.', { ollie: 1, blanketray: 1 }], june: ['Family piece. It\'s been waiting for a mantelpiece like yours.', { clocks: 1 }], marlow: ['One of them wanted to come and live with you. It asked. Sort of.', { wisplight: 2 }], dottie: ['The good one. For company, or for a bad Tuesday.', { grandroast: 1 }], gil: ['Never showed anyone this.', { lanternfish: 1, pike: 1 }], hazel: ['From my own garden wall. It hums a little.', { gnomes: 1 }], wren: ['this is my FIRST best rock. dont lose it', { sunstone: 1 }] }
  };
  function friend(id, pts) { const f = F(id), was = hearts(id); f.pts = Math.min(MAX_HEARTS * HEART, f.pts + pts); const now = hearts(id); if (now > was) { G.sfx('level'); G.toast(`${folkById[id].name} is closer to you now ${'❤️'.repeat(Math.min(5, now))}${now > 5 ? '💛'.repeat(now - 5) : ''}`, 'gold'); for (let h = was + 1; h <= now; h++) if (NOTES[h]) post(id, ...NOTES[h][id]); } }
  function post(from, text, gift = null) { L().mail.unshift({ from, text, gift, day: S().day, read: false }); if (L().mail.length > 30) L().mail.pop(); G.toast('📬 You have mail!', 'info'); G.tracker(); }
  function taste(id, k) { const f = folkById[id], p = plain(k), c = ITEMS[p].cat; return f.loves.includes(p) ? 'love' : f.hates.includes(p) ? 'hate' : f.likes.includes(c) ? 'like' : 'fine'; }
  const FACES = { love: '😍', like: '🙂', fine: '😐', hate: '😬' };

  // A new morning: letters, the first one included
  function morning() { if (away) return dayOff(); L().taken = { day: S().day, keys: [] }; if (S().day % SEASON_DAYS === 1 && S().day > 1) post('pip', `It's ${SEASON_NAMES[S().seasonIdx]}! New seeds are in at the stall. Last season's crops will wait for next year, or grow on under glass.`, null); }
  function start() { if (L().started) { chapterTwo(); return; } L().started = true; L().mail.unshift({ from: 'maren', text: 'Welcome to Turnip Bottom! The farmhouse is yours. The stove works if you\'re polite to it. There\'s a chicken called Clover and a sheep called Mallow, and they\'re in charge. Come and see me across the bridge when you\'ve got a bit of dirt on you. Maren', gift: { egg: 2, torches: 2 }, day: S().day, read: false }); check(); }

  // ---------------------------------------------------------------- screens
  function show(name, html, keep) { const at = keep ? G.scroll() : 0; open = name; G.modal(html); G.scroll(at); }
  const redraw = () => { if (open && S().modalOpen && screens[open.split('|')[0]]) screens[open.split('|')[0]](...open.split('|').slice(1), true); };
  const TABS = [['story', '📖', 'Story'], ['skills', '⭐', 'Skills'], ['found', '🦋', 'Finds'], ['folk', '❤️', 'Friends'], ['mail', '📬', 'Mail']];
  const unread = () => L().mail.filter(m => !m.read || m.gift).length;

  const pages = {
    story() {
      const quest = (q) => `<div class="bg-white/6 border ${ready(q) ? 'border-amber-300/70' : 'border-white/10'} rounded-2xl p-3"><div class="flex justify-between gap-2 items-baseline"><b class="text-sm text-white">${q.name}</b><span class="text-[11px] text-white/65">${folkById[q.from].emoji} ${folkById[q.from].name}</span></div><p class="text-xs text-white/75 leading-relaxed my-1.5">${q.text}</p>${q.goals.map((g, i) => { const p = prog(q, i), d = p >= g[2]; return `<div class="text-xs flex justify-between gap-2 py-0.5 ${d ? 'text-emerald-300' : 'text-white'}"><span>${d ? '✓' : '○'} ${g[3]}</span>${g[2] > 1 ? `<span class="font-mono">${p}/${g[2]}</span>` : ''}</div>`; }).join('')}<div class="text-[11px] text-amber-200/90 mt-1.5">${ready(q) ? `<b>Done! Go and see ${folkById[q.from].name}.</b>` : prizes(q)}</div></div>`;
      const s = STORY.filter(q => L().done.includes(q.id)).length, fair = S().festivalActive, left = SEASON_DAYS - ((S().day - 1) % SEASON_DAYS) - 1;
      return `${active().map(quest).join('<div class="h-2"></div>') || note('Nothing on your list right now. Talk to people. They always want something.')}
        <div class="text-[11px] text-white/65 mt-3 mb-1">Story ${s} of ${STORY.length}${L().title ? ` · 👑 ${L().title}` : ''}</div>${bar(s / STORY.length)}${L().done.includes('s7') ? `<div class="text-[11px] text-white/65 mt-3 mb-1">Across the Water ${STORY2.filter(q => L().done.includes(q.id)).length} of ${STORY2.length}</div>${bar(STORY2.filter(q => L().done.includes(q.id)).length / STORY2.length)}` : ''}
        <div class="${ROW} mt-3 text-xs"><span><b class="text-amber-200">${G.season().festivalIcon} ${G.season().festivalName}</b><br><span class="text-white/70">${fair ? 'Today, in Turnip Square!' : left === 0 ? 'Today!' : `In ${left} day${left === 1 ? '' : 's'}, or have it now`}</span></span><button data-do="festival" class="${GO}">${fair ? 'Go' : 'Start it'}</button></div>`;
    },
    skills() {
      return `<div class="mb-3">${note(`✨ <b>Focus</b> is the bar at the top. While you have some, you learn faster. Food and sleep fill it. Running out never stops you.`)}</div>` + Object.entries(SKILLS).map(([k, s]) => { const lv = level(k), x = L().xp[k] || 0, max = lv >= MAX_LEVEL; return `<div class="bg-white/6 border border-white/10 rounded-2xl p-3 mb-2"><div class="flex justify-between items-baseline text-sm"><b class="text-white">${s.icon} ${s.name}</b><span class="text-amber-200 font-bold">Level ${lv}</span></div><div class="my-1.5">${bar(max ? 1 : x / xpFor(lv))}</div><div class="text-[11px] text-white/70 flex justify-between gap-2"><span>${s.perk}</span><span class="shrink-0">${max ? 'Mastered!' : `${x}/${xpFor(lv)}`}</span></div></div>`; }).join('');
    },
    found() {
      return Object.entries(CATS).filter(([c]) => COLLECT[c]).map(([c, [icon, name]]) => { const all = Object.entries(ITEMS).filter(([, i]) => i.cat === c); return `<div class="flex justify-between text-xs font-bold text-amber-200 mt-3 mb-1.5"><span>${icon} ${name}</span><span>${kinds(c)}/${all.length}${L().claimed.includes(c) ? ' 🏆' : ''}</span></div><div class="grid grid-cols-5 sm:grid-cols-7 gap-1.5">${all.map(([k, i]) => { const n = L().found[k]; return `<button data-do="about|${k}" class="aspect-square rounded-xl border flex flex-col items-center justify-center cursor-pointer ${n ? 'bg-white/10 border-white/20' : 'bg-black/25 border-white/5'}" aria-label="${n ? i.name : 'Not found yet'}"><span class="text-2xl leading-none ${n ? '' : 'brightness-0 invert opacity-25'}">${i.icon}</span>${L().found[k + '*'] ? '<span class="text-[9px] leading-none mt-0.5">⭐</span>' : ''}</button>`; }).join('')}</div>`; }).join('');
    },
    folk() {
      return FOLK.map(f => { const h = hearts(f.id), me = F(f.id), known = Object.entries(L().gifts[f.id] || {}).filter(([, t]) => t === 'love').map(([k]) => ITEMS[k] ? ITEMS[k].icon : '').join(' '); return `<div class="bg-white/6 border border-white/10 rounded-2xl p-3 mb-2"><div class="flex justify-between gap-2 items-baseline"><b class="text-sm text-white">${me.met ? `${f.emoji} ${f.name}` : '❔ Someone new'}</b><span class="text-[11px] text-white/65 text-right">${me.met ? f.role : 'Not met yet'}</span></div>${me.met ? `<div class="text-xs mt-1">${heartRow(h)}</div><div class="mt-1.5">${bar(h >= MAX_HEARTS ? 1 : (me.pts % HEART) / HEART, 'bg-rose-400')}</div><div class="text-[11px] text-white/70 mt-1.5">Teaches ${SKILLS[f.teaches].icon} ${SKILLS[f.teaches].name}${known ? ` · Loves ${known}` : ''}${me.gifted === S().day ? ' · 🎁 given today' : ''}</div>` : ''}</div>`; }).join('');
    },
    mail() {
      const m = L().mail; if (!m.length) return note('No letters. Make some friends!');
      const html = m.map((l, i) => `<div class="bg-amber-50/95 text-slate-900 rounded-2xl p-3 mb-2"><div class="text-[11px] font-bold text-slate-600 mb-1">${folkById[l.from] ? folkById[l.from].emoji + ' ' + folkById[l.from].name : ''} · Day ${l.day}${l.read ? '' : ' · new'}</div><p class="text-sm leading-relaxed">${l.text}</p>${l.gift ? `<button data-do="gift|${i}" class="${GO} mt-2 w-full">Take ${Object.entries(l.gift).map(([k, n]) => `${look(k).join(' ')} ×${n}`).join(', ')}</button>` : ''}</div>`).join('');
      m.forEach(l => { l.read = true; }); G.tracker(); return html;
    }
  };
  const heartRow = (h) => '❤️'.repeat(Math.min(h, 10)) + '<span class="opacity-30">' + '🤍'.repeat(10 - h) + '</span>';

  // What's still to come: just the next level's worth, and how many after that
  const locked = (levels, lv, name) => { const more = levels.filter(l => l > lv); if (!more.length) return ''; const nx = Math.min(...more), n = more.filter(l => l === nx).length; return `<div class="${ROW} opacity-75"><span>🔒 ${n} more at ${name} level ${nx}</span><span class="text-[11px]">${more.length - n ? `${more.length - n} later` : ''}</span></div>`; };
  const screens = {
    journal(t, keep) { if (t && pages[t]) tab = t; const n = unread(); show('journal|' + tab, `${head('Journal')}<div class="grid grid-cols-5 gap-1 mb-3">${TABS.map(([id, ic, nm]) => `<button data-do="journal|${id}" class="relative py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${tab === id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/85'}"><div class="text-base leading-tight">${ic}</div>${nm}${id === 'mail' && n ? `<span class="absolute -top-1 -right-0.5 bg-rose-500 text-white rounded-full text-[10px] px-1.5">${n}</span>` : ''}</button>`).join('')}</div>${pages[tab]()}`, keep === true); },
    about(k) { const i = ITEMS[k], n = L().found[k]; const where = i.where ? 'Found: ' + i.where.map(w => ({ meadow: 'meadows', forest: 'the woods', dunes: 'the dunes', highland: 'high hills', cave: 'caves', pond: 'the pond', river: 'the river in town', wild: 'the river out of town', cove: 'Saltbutton Cove', sea: 'the sea' })[w]).join(', ') : ''; const when = i.when && i.when.length < 4 ? i.when.map(s => SEASON_NAMES[s]).join(', ') : i.tree ? `${i.seasons.map(s => SEASON_NAMES[s]).join(' and ')}, from a tree` : i.cat === 'crop' ? SEASON_NAMES[i.season] : ''; const hours = i.hours && i.hours[1] - i.hours[0] !== 24 ? (i.hours[0] > 15 ? 'After dark' : 'Daytime') : ''; show('about|' + k, `${head(n ? `${i.icon} ${i.name}` : '❔ Not found yet')}<p class="text-sm text-white/90 leading-relaxed mb-2">${n ? i.note || '' : 'You\'ll have to go and look.'}</p><div class="text-xs text-white/75 space-y-1 mb-3">${[where, when, hours, i.rain ? 'Only in the rain' : '', i.cat === 'meal' && level('cook') < i.level ? `Learned at Cooking level ${i.level}` : '', n ? `Found ${n} · Sells for ${price(k)}g` : ''].filter(Boolean).map(t2 => `<div>${t2}</div>`).join('')}</div><button data-do="journal|found" class="${SOFT} w-full">Back</button>`); },

    // Talking to somebody
    talk(id, line, keep) {
      const f = folkById[id], me = F(id), h = hearts(id), first = !me.met, day = S().day;
      if (first) { me.met = true; check(); friend(id, 20); } if (me.talked !== day) { me.talked = day; if (!first) friend(id, 14); event('talk', id); }
      const done = readyFor(id), fav = favorFor(id), can = me.gifted !== day; let say = line;
      if (!say || say === true) { const extra = Object.entries(f.hearts).filter(([n]) => h >= +n).map(([, t]) => t), all = G.raining() ? [...f.rain, ...f.lines] : [f.seasons[S().seasonIdx], ...f.lines]; const list = [...all, ...extra, ...noticed(id)], n = (day * 7 + (me.n || 0)) % list.length; me.n = (me.n || 0) + 1; say = first ? f.lines[0] : freshNews(id) || list[n]; }
      show('talk|' + id + '|', `<div class="flex items-start gap-3"><div class="w-14 h-14 rounded-2xl bg-white/12 flex items-center justify-center text-3xl shrink-0">${f.emoji}</div><div class="flex-1 min-w-0"><h2 class="text-lg font-bold text-white leading-tight">${f.name}</h2><div class="text-xs text-amber-200">${f.role}</div><div class="text-[11px] mt-1">${heartRow(h)}</div></div>${X}</div>
        <div class="mt-3 bg-white/10 rounded-2xl p-3.5 text-[15px] text-white leading-relaxed">${say}</div>
        <div class="mt-3 flex flex-col gap-2">
          ${done ? `<button data-do="finish|${done.id}" class="${GOOD} py-3 text-sm">✅ ${done.name}: all done!</button>` : ''}
          ${fav ? `<button data-do="favor|${fav.id}" class="${GO} py-3 text-sm">❗ Can you do something for me?</button>` : ''}
          <div class="grid grid-cols-2 gap-2"><button data-do="talk|${id}" class="${SOFT} py-2.5">💬 Chat</button><button data-do="${can ? 'gifts|' + id : 'none'}" class="${can ? SOFT : OFF} py-2.5">🎁 ${can ? 'Give a gift' : 'Gift given today'}</button><button data-do="${f.shop === 'ferry' ? 'ferry' : 'shop|' + f.shop}" class="${SOFT} py-2.5 col-span-2">${f.shop === 'ferry' ? '⛴️' : '🛒'} ${({ ferry: G.state.place === 'cove' ? 'Sail to Turnip Bottom' : 'Sail to Saltbutton Cove', cove: 'Things from the sea', lights: 'Lamps and lanterns', build: 'Building supplies', seeds: 'Seeds and animals', tools: 'Tools', food: 'Food', fishing: 'Fishing gear', herbs: 'Herbs and flowers', nets: 'Bug nets' })[f.shop]}</button></div>
        </div>`, false);
    },
    gifts(id) { const f = folkById[id], known = L().gifts[id] || {}, list = Object.entries(pack()).filter(([k, n]) => n > 0 && item(k)).sort((a, b) => 'love like fine hate'.indexOf(known[plain(a[0])] || 'fine') - 'love like fine hate'.indexOf(known[plain(b[0])] || 'fine')); show('gifts|' + id, `${head(`A gift for ${f.name}`)}${note('One gift a day. You\'ll remember what they thought of it.')}<div class="grid grid-cols-2 gap-1.5 text-xs">${list.map(([k, n]) => `<button data-do="give|${id}|${k}" class="${ROW} text-left cursor-pointer hover:bg-white/15"><span>${look(k)[0]} ${look(k)[1]} <span class="text-white/60">×${n}</span></span><span>${known[plain(k)] ? FACES[known[plain(k)]] : ''}</span></button>`).join('') || note('Your bag is empty.')}</div>`); },

    kitchen(keep) {
      const lv = level('cook'); show('kitchen', `${head('🍳 Cook something', `<span class="text-xs text-amber-200 font-bold">Level ${lv}</span>`)}<div class="space-y-1.5 text-xs">${Object.entries(DISHES).map(([k, d]) => { const ok = lv >= d.level, use = ok && plan(d.needs); return ok ? `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${d.icon}</span><div class="min-w-0"><b class="text-white">${d.name}</b><div class="text-[11px] ${use ? 'text-white/75' : 'text-white/60'}">${Object.entries(d.needs).map(([q, n]) => `<span class="${have(q) >= n ? 'text-emerald-300' : ''}">${word(q)} ${have(q)}/${n}</span>`).join(' · ')}</div><div class="text-[11px] text-amber-200/90">✨ ${d.focus}${d.perk ? ` · ${PERKS[d.perk].icon} ${PERKS[d.perk].name}` : ''}</div></div></div><button data-do="cook|${k}" class="${use ? GO : OFF}">Cook</button></div>` : ``; }).join('')}${locked(Object.values(DISHES).map(d => d.level), lv, 'Cooking')}</div>`, keep === true);
    },
    workshop(keep) {
      const lv = level('craft'); show('workshop', `${head('🔨 Workbench', `<span class="text-xs text-amber-200 font-bold">Level ${lv}</span>`)}<div class="space-y-1.5 text-xs">${Object.entries(CRAFTS).map(([k, c]) => { const ok = lv >= c.level, use = ok && plan(c.needs, c.or); return ok ? `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${SUPPLIES[k][0]}</span><div class="min-w-0"><b class="text-white">${SUPPLIES[k][1]}${c.n > 1 ? ` ×${c.n}` : ''}</b> <span class="text-white/60">have ${S().inv[k] || 0}</span><div class="text-[11px]">${Object.entries(c.needs).map(([q, n]) => { const got = have(q) + ((c.or && c.or[q]) || []).reduce((a, o) => a + have(o), 0); return `<span class="${got >= n ? 'text-emerald-300' : 'text-white/60'}">${c.or && c.or[q] ? '🌼 any flower' : word(q)} ${got}/${n}</span>`; }).join(' · ')}</div></div></div><button data-do="craft|${k}" class="${use ? GO : OFF}">Make</button></div>` : ``; }).join('')}${locked(Object.values(CRAFTS).map(c => c.level), lv, 'Crafting')}</div>`, keep === true);
    },
    shrine(keep) {
      const v = G.valley, n = bundlesDone(v.shrine);
      show('shrine', `${head('The Old Turnip')}${note(n === 4 ? 'It\'s wide awake, and humming. Everyone in the valley can feel it.' : 'It\'s older than the town. Everyone in the valley can bring it gifts, and everyone shares the blessing.')}${Object.entries(BUNDLES).map(([id, b]) => { const d = bundleDone(v.shrine, id); return `<div class="bg-white/6 border ${d ? 'border-emerald-300/60' : 'border-white/10'} rounded-2xl p-3 mb-2 text-xs"><div class="flex justify-between items-baseline"><b class="text-sm text-white">${b.icon} ${b.name}</b><span class="${d ? 'text-emerald-300' : 'text-amber-200'} font-bold">${d ? '✓ ' : ''}${b.gift}</span></div><div class="text-[11px] text-white/70 mb-2">${b.text}</div>${d ? '' : `<div class="space-y-1">${Object.entries(b.needs).map(([k, need]) => { const got = (v.shrine[id] || {})[k] || 0, mine = have(k), full = got >= need; return `<div class="flex items-center justify-between gap-2 min-h-9"><span class="${full ? 'text-emerald-300' : 'text-white'}">${full ? '✓ ' : ''}${word(k)} <span class="font-mono">${got}/${need}</span></span>${full ? '' : `<button data-do="offer|${id}|${k}" class="${mine ? GO : OFF}">${mine ? `Give ${Math.min(mine, need - got)}` : 'None yet'}</button>`}</div>`; }).join('')}</div>`}</div>`; }).join('')}`, keep === true);
    },
    board(keep) {
      const list = requestsFor(G.world.seed, S().day, S().seasonIdx), did = L().asked.day === S().day ? L().asked.done : [];
      show('board', `${head('📌 Notice Board')}${note('Small jobs for today. New ones every morning.')}${list.map(q => { const f = folkById[q.from], ok = have(q.item) >= q.n, d = did.includes(q.id); return `<div class="bg-amber-50/95 text-slate-900 rounded-2xl p-3 mb-2"><div class="flex justify-between text-xs font-bold text-slate-600"><span>${f.emoji} ${f.name}</span><span>🪙 ${q.gold} · ❤️</span></div><div class="text-sm font-bold my-1">${q.n} ${look(q.item).join(' ')}</div><div class="flex justify-between items-center gap-2"><span class="text-xs italic text-slate-600">"${q.words}"</span><button data-do="request|${q.id}" class="${d || !ok ? BTN + 'bg-slate-300 text-slate-600 pointer-events-none' : GO}">${d ? 'Done ✓' : ok ? 'Hand over' : `Have ${have(q.item)}/${q.n}`}</button></div></div>`; }).join('')}`, keep === true);
    },
    shop(t = 'seeds', keep) {
      const st = S(), s = st.seasonIdx, buy = (icon, name, text, price, act, ok = true) => `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${icon}</span><div class="min-w-0"><b class="text-white">${name}</b><div class="text-[11px] text-white/70">${text}</div></div></div><button data-do="${act}" class="${ok && st.gold >= price ? GO : OFF}">${price}g</button></div>`;
      const tool = (k, icon, names, costs) => { const lv = st.tools[k] || 1; if (lv >= 3) return `<div class="${ROW}"><span>${icon} <b>${names[2][0]}</b></span><span class="text-emerald-300 text-[11px]">Best there is ✓</span></div>`; const [g, ore, n] = costs[lv - 1], ok = have(ore) >= n && st.gold >= g; return `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${icon}</span><div class="min-w-0"><b class="text-white">${names[lv][0]}</b><div class="text-[11px] text-white/70">${names[lv][1]}</div><div class="text-[11px] ${have(ore) >= n ? 'text-emerald-300' : 'text-white/60'}">${look(ore).join(' ')} ${have(ore)}/${n}</div></div></div><button data-do="upgrade|${k}" class="${ok ? GO : OFF}">${g}g</button></div>`; };
      const T = {
        seeds: () => Object.entries(CROPS).filter(([, c]) => c.season === s).map(([k, c]) => `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${c.icon}</span><div class="min-w-0"><b class="text-white">${c.name}</b> <span class="text-white/60">have ${st.inv[seedKey(k)] || 0}</span><div class="text-[11px] text-white/70">${c.days} days${c.again ? `, then every ${c.again}` : ''} · sells for ${c.sell}g</div></div></div><span class="flex gap-1 shrink-0"><button data-do="seeds|${k}|1" class="${st.gold >= c.seed ? SOFT : OFF}">${c.seed}g</button><button data-do="seeds|${k}|5" class="${st.gold >= c.seed * 5 ? GO : OFF}">×5</button></span></div>`).join('') + '<div class="text-xs font-bold text-amber-200 pt-2">🌳 Fruit trees</div>' + Object.entries(CROPS).filter(([, c]) => c.tree).map(([k, c]) => `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${c.icon}</span><div class="min-w-0"><b class="text-white">${c.name} sapling</b> <span class="text-white/60">have ${st.inv[seedKey(k)] || 0}</span><div class="text-[11px] text-white/70">Fruit every day in ${c.seasons.map(q => SEASON_NAMES[q]).join(' and ')} · ${c.sell}g each</div></div></div><button data-do="seeds|${k}|1" class="${st.gold >= c.seed ? GO : OFF}">${c.seed}g</button></div>`).join('') + `<div class="text-xs font-bold text-amber-200 pt-2">🏠 Homes for animals <span class="text-white/60 font-normal">${G.valley.sheds.length} of ${MAX_SHEDS}</span></div>` + Object.entries(SHEDS).map(([k, h]) => { const use = plan(Object.fromEntries(Object.entries(h.needs).filter(([q]) => q !== '$'))), ok = use && st.gold >= h.needs.$ && G.valley.sheds.length < MAX_SHEDS; return `<div class="${ROW}"><div class="flex gap-2.5 items-center min-w-0"><span class="text-2xl">${h.icon}</span><div class="min-w-0"><b class="text-white">${h.name}</b><div class="text-[11px] text-white/70">${h.text}</div><div class="text-[11px]">${Object.entries(h.needs).filter(([q]) => q !== '$').map(([q, n]) => `<span class="${have(q) >= n ? 'text-emerald-300' : 'text-white/60'}">${look(q)[0]} ${have(q)}/${n}</span>`).join(' · ')}</div></div></div><button data-do="${ok ? 'shedgo|' + k : 'none'}" class="${ok ? GO : OFF}">${h.needs.$}g</button></div>`; }).join('') + `<div class="text-xs font-bold text-amber-200 pt-2">🐑 Animals <span class="text-white/60 font-normal">${G.valley.animals.length} of ${G.valley.room()}</span></div>` + Object.entries(ANIMALS).map(([k, a]) => { const g = animalPrice(k, G.valley.animals.length); return buy(a.icon, a.name, `${ITEMS[a.gives].name} every morning`, g, `animal|${k}`); }).join('') + (G.valley.animals.length > 7 ? note('Each new animal costs a little more than the last.') : '') + `<div class="text-xs font-bold text-amber-200 pt-2">🐾 Pets</div>` + (L().pet ? `<div class="${ROW}"><span>${PET_KINDS[L().pet.kind][0]} <b class="text-white">${esc(L().pet.name)}</b></span><button data-do="petshop" class="${SOFT}">Change looks</button></div>` : `<div class="${ROW}"><span class="flex gap-2.5 items-center"><span class="text-2xl">🐶</span><span><b class="text-white">Adopt a dog or cat</b><br><span class="text-[11px] text-white/70">Follows you everywhere</span></span></span><button data-do="petshop" class="${GO}">250g</button></div>`),
        build: () => STOCK.map(([k, n, g]) => buy(SUPPLIES[k][0], `${SUPPLIES[k][1]}${n > 1 ? ` ×${n}` : ''}`, ({ sprinklers2: 'Waters the 24 beds around it', traps: 'Set it on water. Fish by morning', sprinklers: 'Waters the 8 beds around it', scarecrows: 'Doubles crops nearby', beehives: 'Honey every morning', kegs: 'Turns food into 175g brews', coops: 'Pat an animal yourself and it gives two', chests: 'Store and share things' })[k] || `Have ${st.inv[k] || 0}`, g, `stock|${k}|${n}|${g}`)).join(''),
        tools: () => tool('pickLevel', '🪓', [0, ['Copper Pickaxe', 'Twice the ore'], ['Gold Pickaxe', 'Digs fastest'], ].map((x, i) => i ? x : ['Iron Pickaxe']), [[180, 'copper', 2], [340, 'iron', 2]]) + tool('canLevel', '💧', [['Iron Can'], ['Copper Watering Can', 'Three beds in a row'], ['Gold Watering Can', 'Nine beds at once']], [[180, 'copper', 2], [320, 'gold', 2]]) + tool('rodLevel', '🎣', [['Bamboo Rod'], ['Cedar Rod', 'A bigger green bar'], ['Silver Rod', 'Bigger still, and quicker bites']], [[220, 'copper', 3], [420, 'iron', 4]]) + tool('netLevel', '🥅', [['String Net'], ['Silk Net', 'Reach further'], ['Moonsilk Net', 'Bugs hardly notice']], [[200, 'jelly', 2], [400, 'amethyst', 1]]),
        food: () => [['meal_veg', 130], ['meal_egg', 150], ['egg', 80], ['honey', 130]].map(([k, g]) => buy(ITEMS[k].icon, ITEMS[k].name, ITEMS[k].focus ? `✨ ${ITEMS[k].focus} Focus` : 'For cooking', g, `ware|${k}|${g}`)).join('')
      };
      const sea = (list, tab) => list.map(([k, n, g, t]) => buy(look(k)[0], `${look(k)[1]}${n > 1 ? ` ×${n}` : ''}`, t, g, `covebuy|${k}|${n}|${g}|${tab}`)).join('');
      T.cove = () => sea([['shelllamps', 1, 240, 'A warm pink glow'], ['anchors', 1, 180, 'Heavy. Handsome. Yours.'], ['pictures', 1, 60, 'A painting of the sea, or possibly soup'], ['plants', 1, 55, 'Doesn\'t mind salt'], ['tubs', 1, 520, 'Bubbles included'], ['samphire', 2, 95, 'For stew']], 'cove'); T.lights = () => sea([['torches', 6, 25, 'Marlow swears by them'], ['lamps', 1, 260, 'For paths and porches'], ['campfires', 1, 70, 'Light you can cook on'], ['shelllamps', 1, 240, 'June makes these']], 'lights');
      T.fishing = T.nets = T.tools; T.herbs = T.food; const menu = [['seeds', '🌱 Farm'], ['build', '🪵 Build'], ['tools', '⚒️ Tools'], ['food', '🥧 Food']], cur = ({ fishing: 'tools', nets: 'tools', herbs: 'food' })[t] || t;
      show('shop|' + t, `${head('🛒 Shop', `<span class="text-amber-300 font-bold text-sm">🪙 ${st.gold}</span>`)}<div class="grid grid-cols-4 gap-1 mb-3">${menu.map(([id, nm]) => `<button data-do="shop|${id}" class="py-2 rounded-xl text-xs font-bold cursor-pointer ${cur === id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/85'}">${nm}</button>`).join('')}</div><div class="space-y-1.5 text-xs">${T[t]()}</div><button data-do="pack" class="${SOFT} w-full py-2.5 mt-3">🎒 Sell things from your bag</button>`, keep === true);
    },
    pack(keep) {
      const st = S(), groups = Object.entries(CATS).map(([c, [ic, nm]]) => [c, ic, nm, Object.entries(pack()).filter(([k, n]) => n > 0 && item(k) && item(k).cat === c)]).filter(g => g[3].length), worth = (l) => l.reduce((a, [k, n]) => a + price(k) * n, 0), spare = Object.keys(SPARE).filter(k => st.inv[k] > 0);
      show('pack', `${head('🎒 Your bag', `<span class="text-amber-300 font-bold text-sm">🪙 ${st.gold}</span>`)}<div class="grid grid-cols-3 gap-1.5 mb-3"><button data-do="workshop" class="${SOFT} py-2.5">🔨 Craft</button><button data-do="wardrobe" class="${SOFT} py-2.5">👕 Your look</button><button data-do="help" class="${SOFT} py-2.5">❓ How to play</button></div>
        ${groups.map(([c, ic, nm, list]) => `<div class="flex justify-between items-center text-xs font-bold text-amber-200 mt-3 mb-1.5"><span>${ic} ${nm}</span><button data-do="sellall|${c}" class="${SOFT}">Sell all ${nm.toLowerCase()} · ${worth(list)}g</button></div><div class="space-y-1 text-xs">${list.map(([k, n]) => sellRow(k, n)).join('')}</div>`).join('') || note('Nothing to sell yet. Go outside! It\'s nice out.')}
        ${spare.length ? `<div class="text-xs font-bold text-amber-200 mt-4 mb-1.5">🧱 Blocks and furniture</div><div class="space-y-1 text-xs">${spare.map(k => sellRow(k, st.inv[k])).join('')}</div>` : ''}
        <div class="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-[11px] text-white/65">${G.link() ? '<span>This valley saves itself.</span>' : `<span>Saves on this device.${G.canDoor() ? ' <button data-do="door" class="text-amber-300 underline cursor-pointer py-1">Play with friends</button>' : ''}</span><button data-do="reset" class="text-rose-300 underline cursor-pointer py-1">Reset Valley</button>`}</div>${undoBar()}`, keep === true);
    },
    seeds() { const s = S().seasonIdx, list = Object.keys(CROPS).filter(k => (S().inv[seedKey(k)] || 0) > 0); show('seeds', `${head('🌱 Which seeds?')}<div class="space-y-1.5 text-xs">${list.map(k => { const c = CROPS[k], now = c.season === s || c.tree; return `<button data-do="pick|${k}" class="${ROW} w-full text-left cursor-pointer ${L().seed === k ? '!border-amber-300' : ''}"><span class="flex gap-2 items-center"><span class="text-2xl">${c.icon}</span><span><b class="text-white">${c.name}${c.tree ? ' sapling' : ''}</b><br><span class="text-[11px] ${now ? 'text-emerald-300' : 'text-white/60'}">${c.tree ? 'Plant it in open grass, any time' : now ? `Ready in ${c.days} watered days` : `Grows in ${SEASON_NAMES[c.season]}, or under glass now`}</span></span></span><b class="text-white">×${S().inv[seedKey(k)]}</b></button>`; }).join('') || note('No seeds! Pip sells them.')}</div><button data-do="shop|seeds" class="${GO} w-full mt-3 py-2.5">Buy seeds</button>`); },
    // Adopting a pet, or changing how it looks. The first time costs gold
    petshop() {
      const p = petting || (petting = { ...(L().pet || { kind: 'dog', col: 0, name: '' }) }), list = PET_KINDS[p.kind][2], css = (c) => `rgb(${c.map(v => Math.round(v * 255)).join()})`, mine = !!L().pet;
      show('petshop', `${head(mine ? `🐾 ${esc(L().pet.name)}` : '🐾 Adopt a pet')}<div class="grid grid-cols-2 gap-2 mb-3">${Object.entries(PET_KINDS).map(([k, [ic, nm]]) => `<button data-do="petkind|${k}" class="py-3 rounded-2xl font-bold cursor-pointer ${p.kind === k ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white'}"><span class="text-3xl">${ic}</span><br>${nm}</button>`).join('')}</div>
        <div class="grid grid-cols-6 gap-1.5 mb-3">${list.map(([nm, a, c], i) => `<button data-do="petcol|${i}" aria-label="${nm}" class="h-11 rounded-xl border-2 cursor-pointer ${p.col === i ? 'border-amber-300' : 'border-white/10'}" style="background:linear-gradient(135deg, ${css(a)} 55%, ${css(c)} 55%)"></button>`).join('')}</div>
        <input id="pet-name" maxlength="14" value="${esc(p.name)}" placeholder="${list[p.col][0]}" aria-label="Name" class="w-full rounded-xl bg-white/10 border border-white/20 px-3 py-2.5 text-white text-base mb-3"><button data-do="adopt" class="${mine || S().gold >= 250 ? GOOD : OFF} w-full py-3 text-sm">${mine ? 'Save' : 'Adopt for 250g'}</button>`);
    },
    // The stone in the Cove
    radish() { const d = L().done, mended = d.includes('t6'); show('radish', `${head(mended ? 'The Old Radish' : 'A worn old stone')}${note(d.includes('t8') ? 'It hums, and across the water the Old Turnip hums back. They\'re very slightly out of tune. Nobody minds.' : mended ? 'Leaves, blush, pointy bit. It\'s humming, in time with something a long way off.' : 'It\'s nearly smooth. It might have been a vegetable, once. June would like a word about which one.')}`); },
    // The way down, from the mine
    burrow() {
      const deep = L().deep || 0, starts = [1, 6, 11, 16].filter(n => n === 1 || deep >= n);
      show('burrow', `${head('🕳️ The Burrow')}${note('Twenty floors, dug new every night. Find the trapdoor on each floor to go deeper. Tap the things that live there to bonk them. If they bonk you too often, you wake up back at the mine with everything you found.')}${deep ? `<div class="text-xs text-amber-200 font-bold my-2">Deepest so far: floor ${deep}</div>` : '<div class="h-2"></div>'}<div class="space-y-1.5">${starts.map(n => `<button data-do="descend|${n}" class="${GO} w-full py-3 text-sm">Floor ${n}: ${themeOf(n).name}</button>`).join('')}</div>${deep < 16 ? `<div class="text-[11px] text-white/65 mt-2 text-center">Reach floor ${[6, 11, 16].find(n => deep < n)} to start from there next time.</div>` : ''}`);
    },
    // A coop or barn: who lives there, and what they've made
    shed(id, keep) {
      const s = G.valley.sheds.find(q => q.id === id); if (!s) return G.close(); const h = SHEDS[s.k], in_ = S().animals.filter(a => a.home === id), n = in_.filter(a => a.readyDrop).length, small = G.link() && !G.link().role;
      show('shed|' + id, `${head(`${h.icon} ${h.name}`, `<span class="text-xs text-amber-200 font-bold">${in_.length}/${SHED_ROOM}</span>`)}<button data-do="gatherup|${id}" class="${n && !small ? GOOD : OFF} w-full py-3 text-sm mb-3">${n ? `🧺 Collect from everyone (${n})` : '🧺 Nothing new until morning'}</button>${n && G.valley.world.all(B.COOP).length ? note('Quick, but you have a Nest House: pat them yourself and each one gives two.') : ''}<div class="space-y-1 text-xs">${in_.map(a => `<div class="${ROW} py-1.5"><span>${ANIMALS[a.kind].icon} <b class="text-white">${esc(a.name)}</b> <span class="text-white/60">${a.pettedToday ? 'patted today' : 'would like a pat'}</span></span><span>${'❤️'.repeat(a.hearts)}</span></div>`).join('') || note(`Nobody lives here yet. Pip sells ${s.k === 'coop' ? 'chickens and ducks' : 'sheep, goats and cows'}, and they'll move straight in.`)}</div>${small ? '' : `<div class="mt-3 pt-3 border-t border-white/10 text-right"><button data-do="takedown|${id}|0" class="text-xs text-rose-300 underline cursor-pointer py-1">Take it down</button></div>`}`, keep === true);
    },
    // A friend: wave, walk over, or hand something across
    friend(uid) { const q = G.person(+uid); if (!q) return; show('friend|' + uid, `${head(`👋 ${esc(q.name)}`)}<div class="grid grid-cols-2 gap-2"><button data-do="emote|1" class="${GO} py-3">👋 Wave</button><button data-do="emote|2" class="${SOFT} py-3">💃 Dance</button><button data-do="hand|${uid}" class="${SOFT} py-3">🎁 Give something</button><button data-do="walkto|${uid}" class="${SOFT} py-3">👣 Walk over</button></div>`); },
    hand(uid, name) {
      const q = G.person(+uid), who = q ? q.name : typeof name === 'string' ? name : handTo && handTo.uid === +uid ? handTo.name : 'them', list = [...Object.entries(pack()).filter(([k, n]) => n > 0 && item(k)), ...Object.entries(S().inv).filter(([k, n]) => n > 0 && (SUPPLIES[k] || k.startsWith('s_')))]; handTo = { uid: +uid, name: who };
      show(`hand|${uid}`, `${head(`🎁 For ${esc(who)}`)}${note(q ? 'They get it straight away.' : 'They\'ll get it next time they\'re here.')}<div class="space-y-1 text-xs mt-2">${list.map(([k, n]) => `<div class="${ROW} py-1.5"><span>${look(k)[0]} <b class="text-white">${look(k)[1]}</b> <span class="text-white/60">×${n}</span></span><span class="flex gap-1">${[1, 5].filter(c => n >= c).map(c => `<button data-do="handover|${k}|${c}" class="${SOFT}">${c}</button>`).join('')}${n > 1 ? `<button data-do="handover|${k}|${n}" class="${SOFT}">All</button>` : ''}</span></div>`).join('') || note('You\'ve nothing to give right now.')}</div>`, true);
    },
    // Doing up the farmhouse
    house(keep) {
      const h = G.valley.home, css = (c) => `rgb(${c.map(v => Math.round(v * 255)).join()})`, next = GROW[h.lv + 1], use = next && plan({ planks: next.planks, ...(next.iron ? { iron: next.iron } : {}) }), sw = (list, k) => `<div class="grid grid-cols-4 gap-1.5">${list.map((w, i) => `<button data-do="${k}|${i}" class="rounded-xl p-1.5 border-2 cursor-pointer text-[11px] text-white ${h[k] === i ? 'border-amber-300 bg-white/15' : 'border-white/10 bg-white/5'}"><span class="block h-8 rounded-lg mb-1 overflow-hidden" style="background:${w.length > 2 ? `linear-gradient(${css(w[1])} 0 62%, ${css(w[3])} 62%)` : css(w[1])}"></span>${w[0]}</button>`).join('')}</div>`;
      show('house', `${head('🛋️ Decorate')}${note('Pick furniture from the bar at the bottom and tap the floor to set it down. It faces the way you\'re looking. To move something, choose the pickaxe and hold your finger on it.')}
        <div class="${ROW} my-3 text-xs">${next ? `<span><b class="text-white">🏠 ${next.name}</b><br><span class="text-[11px] text-white/75">🪙 ${next.gold} · 🪵 ${have('planks')}/${next.planks}${next.iron ? ` · ⚪ ${have('iron')}/${next.iron} iron` : ''}</span></span><button data-do="grow" class="${use && S().gold >= next.gold ? GO : OFF}">Build it</button>` : '<span>🏠 <b class="text-white">The grand house</b></span><span class="text-emerald-300 text-[11px]">As big as it gets ✓</span>'}</div>
        <div class="grid grid-cols-2 gap-1.5 mb-3"><button data-do="workshop" class="${SOFT} py-2.5">🔨 Make furniture</button><button data-do="close" class="${GOOD} py-2.5">Done</button></div>
        <div class="text-xs font-bold text-amber-200 mb-1.5">Walls</div>${sw(WALLS, 'wall')}<div class="text-xs font-bold text-amber-200 mt-3 mb-1.5">Floor</div>${sw(FLOORS, 'floor')}`, keep === true);
    },
    help() {
      const tip = (ic, t, x) => `<div class="flex gap-2.5 bg-white/6 rounded-2xl p-2.5"><span class="text-xl">${ic}</span><div><b class="text-white">${t}</b><div class="text-white/75">${x}</div></div></div>`;
      show('help', `${head('How to play')}<div class="space-y-1.5 text-xs leading-relaxed">${tip('🕹️', 'Getting around', 'Tap the ground to walk there, or use the left stick. With 👣 picked, every tap walks; with a tool, taps close by use the tool. Drag to look. Pinch, or tap − and +, to zoom. JUMP to jump. With a glider, hold JUMP in the air. The Home button brings you back.')}${tip('🗺️', 'The map', 'Tap 🗺️ to see everywhere you\'ve been and who\'s where. Tap a spot to walk there, or drop a pin.')}${tip('🛋️', 'Your house', 'Tap the farmhouse door to go in. Decorate changes the walls and floor, and makes the house bigger.')}${tip('🐾', 'Animals and pets', 'Pip sells animals. Pat them each day and take what they made. You can adopt a dog or cat too: it follows you and brings presents.')}${tip('🕳️', 'The Burrow', 'The trapdoor in the back of the mine. Twenty floors, new every night. Tap creatures to bonk them, eat to get hearts back, and look for odd bits of wall.')}${tip('🌳', 'Fruit trees', 'Tap 🌱, pick a sapling, then tap open grass. Fruit in five nights, then daily in its two seasons. To move one, tap it with the pickaxe.')}${tip('🏠', 'Coops and barns', 'In the shop under Farm. Walk to an open spot, and build when the outline turns green. Tap the basket each morning.')}${tip('🪤', 'Fish traps', 'Pick the trap and tap the river or the pond. It fills overnight.')}${tip('🏘️', 'Our town', 'Three team goals a week earn your valley stars. Stars unlock buildings that everyone chips in for. It\'s in the ☰ menu, or on the blue board by Turnip Square.')}${tip('🚪', 'Visiting', 'Tap 👥 Friends, then Visit a friend. Your things come with you. To let friends visit you, turn on "Friends can drop by" there.')}${tip('⛴️', 'Saltbutton Cove', 'The ferry post is by Turnip Square. There\'s an island town with its own people, fish and finds, and a second story once Dottie\'s taught you to cook.')}${tip('😊', 'With friends', 'Tap 😊 to wave, dance or sit. Tap a friend to give them something. Some big fish and giant crops need two of you pulling.')}${tip('🎪', 'Festivals', 'Day 7 of each season. There\'s a different game each time, with medals, gold and a trophy.')}${tip('🌱', 'Farming', 'Hoe, plant, water, sleep. Tap your seeds twice to switch kinds.')}${tip('🍄', 'Wild finds', 'Sparkles in the grass. Tap to pick. Everyone gets their own.')}${tip('🦋', 'Bugs', 'Take out your net and walk slowly. If you rush, they fly off.')}${tip('🎣', 'Fishing', 'Cast at water. When it bites, tap. Then hold to raise the green bar and let go to drop it. Keep the fish inside.')}${tip('⛏️', 'Digging and building', 'Hold the pickaxe on anything. Everything you dig can be placed again. Stack planks like stairs for a roof.')}${tip('🍳', 'Cooking', 'At your stove or a campfire. Eating fills your Focus, and you learn faster with Focus.')}${tip('🔨', 'Crafting', 'Open your bag, then Craft.')}${tip('🪙', 'Selling', 'Open your bag and tap Sell. Changed your mind? Tap Undo.')}${tip('❤️', 'Friends', 'Talk every day and bring gifts. Good friends write letters.')}${tip('🥬', 'The Old Turnip', 'The statue north of your house. The whole valley fills it together.')}</div>`);
    }
  };

  // ---------------------------------------------------------------- what the buttons do
  // Selling: from the bag, one or all of a thing. The last few sales can be undone for three minutes
  const sales = [], price = (k) => isSupply(k) ? SPARE[k] || 0 : item(k) ? Math.round(item(k).sell * (G.valley.has('market') ? 1.1 : 1)) : 0, bagOf = (k) => isSupply(k) ? S().inv : pack();
  const lastSale = () => { while (sales.length && (sales[0].valley !== G.world.seed || Date.now() - sales[0].at > 180000)) sales.shift(); return sales[sales.length - 1]; };
  function sellNow(lot) {
    let gold = 0, count = 0; for (const [k, n] of Object.entries(lot)) { gold += price(k) * n; count += n; } if (!count) return; spend(lot); S().gold += gold;
    const kinds = Object.keys(lot); sales.push({ lot, gold, at: Date.now(), valley: G.world.seed, said: `${count} ${kinds.length === 1 ? look(kinds[0]).join(' ') : 'things'}` }); if (sales.length > 20) sales.shift(); G.sfx('coin'); done('pack');
  }
  const sellRow = (k, n) => `<div class="${ROW} py-1.5 ${!isSupply(k) && item(k).focus ? 'flex-wrap' : ''}"><span class="${!isSupply(k) && item(k).focus ? 'flex-1 basis-28' : 'min-w-0'}">${look(k)[0]} <b class="text-white">${look(k)[1]}</b> <span class="text-white/60">×${n}</span></span><span class="flex flex-wrap justify-end gap-1 shrink-0">${!isSupply(k) && item(k).focus ? `<button data-do="eat|${k}" class="${GOOD}">Eat</button>` : ''}<button data-do="sell|${k}" class="${SOFT}">Sell${n > 1 ? ' 1' : ''} · ${price(k)}g</button>${n > 1 ? `<button data-do="sell|${k}|all" class="${SOFT}">All · ${price(k) * n}g</button>` : ''}</span></div>`;
  const undoBar = () => { const l = lastSale(); return l ? `<div id="undo-sale" class="sticky -bottom-4 sm:-bottom-5 -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 mt-3 px-4 py-3 flex items-center justify-between gap-3 text-xs bg-slate-900 border-t border-white/15"><span class="min-w-0 text-white">Sold ${l.said} for <b class="text-amber-300">${l.gold}g</b></span><button data-do="unsell" class="${GO}">Undo</button></div>` : ''; };

  // ---------------------------------------------------------------- what people have noticed
  // The first chat of a visit is something new, if there is anything; after that it's one more thing they might say
  function around() {
    const v = G.valley, n = (k) => S().animals.filter(a => a.kind === k).length, sheds = (k) => v.sheds.some(s => s.k === k); let trees = 0, fruit = 0, giant = false; for (const c of v.crops.values()) { if (CROPS[c.id].tree) { trees++; if (c.stage >= CROPS[c.id].days) fruit++; } if (c.giant) giant = true; }
    return { has: (id) => v.has(id), coop: sheds('coop'), barn: sheds('barn'), trees, fruit, giant, traps: v.traps.size, hives: v.hives.size, kegs: v.kegs.size, animals: S().animals.length, n, house: v.home.lv, stars: v.stars, goals: v.week.done.length, book: v.book.some(q => q.n !== G.me()), beds: v.crops.size - trees, deep: L().deep || 0, pet: !!L().pet, petKind: L().pet && L().pet.kind, dishes: S().stats.cooked, glider: L().glider, title: L().title, away: !!away, golden: v.world.all(B.SPRINKLER3).length > 0, hour: S().timeMinutes / 60, rain: G.raining(), band: G.band(), gnomes: (S().stats.placedBlocks || 0) > 300, visitors: !!(G.link() && G.link().people.size) };
  }
  const fill = (t) => t.replace('{pet}', L().pet ? esc(L().pet.name) : 'your pet');
  function noticed(id) { const q = around(); return NOTICES.filter(([, who, when]) => who === id && when(q)).map(([, , , t]) => fill(t)); }
  function freshNews(id) { const q = around(), said = L().heard || (L().heard = []), fits = NOTICES.filter(([key, who, when, , now]) => who === id && when(q) && !said.includes(id + key + (now ? ':' + S().day : ''))), n = fits.find(m => m[4]) || fits[0]; if (!n) return null; said.push(id + n[0] + (n[4] ? ':' + S().day : '')); if (said.length > 150) said.splice(0, said.length - 150); return fill(n[3]); }

  // ---------------------------------------------------------------- visiting a friend's valley
  // You bring your own things. What only happens once a day at home stays as you left it there, so a trip can't be used to do it twice
  let away = null; const DAILY = ['taken', 'asked', 'troves', 'soaked', 'fair', 'seen', 'pins'];
  function dayOff() { const l = L(), day = S().day; l.taken = { day, keys: [] }; l.troves = { day, keys: [] }; l.soaked = 0; l.fair = undefined; l.asked = { day, done: requestsFor(G.world.seed, day, S().seasonIdx).map(q => q.id) }; for (const f of FOLK) Object.assign(F(f.id), { talked: day, gifted: day }); if (l.pet) l.pet.day = day; }
  function travel() {
    const l = L(), t = (l.trips || {})[G.world.seed]; away = { seed: G.world.seed, kept: Object.fromEntries(DAILY.map(k => [k, l[k]])), pet: l.pet && l.pet.day, folk: Object.fromEntries(FOLK.map(f => [f.id, [F(f.id).talked, F(f.id).gifted]])) };
    dayOff(); l.seen = t ? t.seen : ''; l.pins = []; if (t && t.day === S().day) for (const k of ['taken', 'troves', 'soaked', 'fair']) if (t[k]) l[k] = t[k];
  }
  // Your life as it should be saved at home
  function homeward() {
    const l = L(); if (!away) return l; const trips = { [away.seed]: { day: S().day, taken: l.taken, troves: l.troves, soaked: l.soaked, fair: l.fair, seen: l.seen } }; for (const [k, t] of Object.entries(l.trips || {}).slice(0, 5)) if (!trips[k]) trips[k] = t;
    return { ...l, ...away.kept, trips, pet: l.pet && { ...l.pet, day: away.pet || 0 }, folk: Object.fromEntries(Object.entries(l.folk).map(([id, f]) => [id, away.folk[id] ? { ...f, talked: away.folk[id][0], gifted: away.folk[id][1] } : f])) };
  }
  // The hot water in the Bathhouse, once a day
  function soak() { if (L().soaked === S().day) return false; L().soaked = S().day; S().energy = maxFocus(); L().perk = { id: 'swift', left: 300 }; G.sfx('water'); G.toast('♨️ Ahh. Focus full, and a spring in your step.', 'good'); G.hud(); G.save(); return true; }

  let petting = null, handTo = null;
  const petName = () => { const i = document.getElementById('pet-name'); if (i && petting) petting.name = i.value.trim().slice(0, 14); };
  // The treasure chests in the Burrow: something for each person, once a day
  function trove(n, key) {
    const t = L().troves && L().troves.day === S().day ? L().troves : (L().troves = { day: S().day, keys: [] }); if (t.keys.includes(key)) return G.toast('You\'ve emptied this one. It fills up overnight.', 'info'); t.keys.push(key);
    const th = themeOf(n), gold = 40 + n * 18 + Math.floor(Math.random() * 30), got = [`+${gold} gold`]; S().gold += gold; got.push(give(th.gem, n % 5 === 0 ? 2 : 1)); if (Math.random() < .5) got.push(give('relic')); else { const k = ['torches', 'chairs', 'pots', 'pictures', 'plants', 'rugs', 'lamps', 'clocks'][Math.floor(Math.random() * 8)]; supply(k, 1); got.push(`+1 ${SUPPLIES[k].join(' ')}`); }
    G.sfx('festival'); G.banner('🧰', 'Treasure!', got.join(' · ')); learn('mine', 20 + n * 2); event('trove', null, 1); G.hud(); G.save();
  }
  // A pat for your pet. Once a day it has something for you
  function patPet() {
    const p = L().pet; if (!p) return; G.sfx('pet'); if (p.day === S().day) return G.toast(`${p.name} leans on your leg.`, 'info'); p.day = S().day; p.love = Math.min(10, (p.love || 0) + 1);
    const pool = p.kind === 'dog' ? ['copper', 'relic', 'planks', 'iron', 'cap'] : ['velvet', 'trout', 'dace', 'daffodil', 'jelly'], k = pool[Math.floor(Math.random() * pool.length)], said = isSupply(k) ? (supply(k, 3), `+3 ${look(k).join(' ')}`) : give(k); G.toast(`${p.name} brought you something! ${said}`, 'good'); event('petpat', null, 1); G.hud(); G.save();
  }
  const DO = {
    shedgo(k) { G.placeShed(k); },
    gatherup(id) { G.act({ t: 'gather', id }, { now() { G.sfx('harvest'); }, done(r) { G.toast(Object.entries(r.all).map(([k, n]) => `+${n} ${item(k).icon} ${item(k).name}`).join(', '), 'gold'); learn('farm', 6); redraw(); } }); screens.shed(id, true); },
    takedown(id, sure) { if (sure !== '1') { const b = G.card.querySelector(`[data-do="takedown|${id}|0"]`); if (b) { b.dataset.do = `takedown|${id}|1`; b.textContent = 'Really? You get half the wood and stone back'; } return; } G.close(); G.act({ t: 'unshed', id }, { now() { G.sfx('mine'); }, done() { G.toast('Packed away. The animals are back in the pasture.', 'info'); G.hud(); } }); },
    petkind(k) { petName(); petting.kind = k; screens.petshop(); }, petcol(i) { petName(); petting.col = +i; screens.petshop(); },
    adopt() { petName(); if (!petting) return; const was = L().pet; if (!was && !pay(250)) return; L().pet = { ...(was || { love: 0, day: 0 }), kind: petting.kind, col: petting.col, name: petting.name || PET_KINDS[petting.kind][2][petting.col][0] }; petting = null; G.close(); G.sfx('level'); if (!was) { G.banner(PET_KINDS[L().pet.kind][0], `${L().pet.name} is yours!`, 'Tap for a pat. Once a day there\'s a present in it.'); event('adopt', null, 1); } G.hud(); G.save(); },
    emote(n) { G.close(); G.emote(+n); }, walkto(uid) { const q = G.person(+uid); G.close(); if (q) G.walkTo(q); },
    handover(k, n) { n = +n; const bag = bagOf(k), to = handTo; if (!to || !((bag[k] || 0) >= n)) return; G.act({ t: 'gift', to: to.uid, i: k, n }, { pay(s) { bag[k] = (bag[k] || 0) - s * n; if (bag[k] <= 0 && bag === pack()) delete bag[k]; }, now() { G.sfx('found'); }, done() { G.toast(`${to.name} has your ${look(k).join(' ')}.`, 'good'); event('share', null, 1); } }); done(`hand|${to.uid}`); },
    covebuy(k, n, g, tab) { if (!pay(+g)) return; if (isSupply(k)) supply(k, +n); else give(k, +n); done('shop|' + tab); }, ferry() { G.close(); G.ferry(); },
    descend(n) { G.close(); G.floor(+n); },
    wall(i) { G.act({ t: 'home', wall: +i }, { now() { G.sfx('place'); } }); done('house'); }, floor(i) { G.act({ t: 'home', floor: +i }, { now() { G.sfx('place'); } }); done('house'); },
    grow() {
      const lv = G.valley.home.lv + 1, n = GROW[lv]; if (!n || S().gold < n.gold) return; const use = plan({ planks: n.planks, ...(n.iron ? { iron: n.iron } : {}) }); if (!use) return;
      G.act({ t: 'home', lv }, { pay(k) { S().gold -= k * n.gold; if (k > 0) spend(use); else for (const [q, c] of Object.entries(use)) if (isSupply(q)) supply(q, c); else pack()[q] = (pack()[q] || 0) + c; }, now() { G.sfx('level'); }, done() { G.banner('🏠', n.name + '!', 'More room for you, your friends and your furniture.'); event('house', null, 1); redraw(); } }); done('house');
    },
    none() {}, close() { G.close(); }, festival() { G.close(); G.festival(); }, reset() { G.reset(); }, door() { G.door(); },
    finish(id) { const q = questById[id]; if (finish(q)) screens.talk(q.from, `${q.end}<div class="mt-2 text-sm text-amber-200">${prizes(q)}</div>`); },
    favor(id) { const q = questById[id]; begin(q); check(); G.save(); screens.talk(q.from, `${q.text}<div class="mt-2 text-sm text-amber-200">${q.goals.map(g => g[3]).join(' · ')}</div>`); },
    give(id, k) {
      if (F(id).gifted === S().day || !(pack()[k] > 0)) return; const t = taste(id, k), star = k.endsWith('*'); spend({ [k]: 1 }); F(id).gifted = S().day; (L().gifts[id] || (L().gifts[id] = {}))[plain(k)] = t;
      friend(id, ({ love: 70, like: 35, fine: 16, hate: 2 })[t] * (star ? 1.4 : 1)); event('gift', id); G.sfx(t === 'hate' ? 'place' : 'pet'); G.hud(); G.save();
      screens.talk(id, ({ love: `For me? ${item(k).icon} I LOVE these! How did you know?`, like: `Oh, ${item(k).icon} ${item(k).name}! That\'s really kind of you.`, fine: `A ${item(k).name}. Thank you! I\'ll find a place for it.`, hate: `Oh. A ${item(k).name}. That\'s... certainly one of those. Thank you for thinking of me.` })[t]);
    },
    cook(k) { const d = DISHES[k], use = plan(d.needs); if (!use || level('cook') < d.level) return; spend(use); const t = give(k, 1, 'cook'); S().stats.cooked++; G.sfx('harvest'); G.toast(t, 'good'); event('cook', k); learn('cook', 10 + d.level * 6); done('kitchen'); },
    craft(k) { const c = CRAFTS[k], use = plan(c.needs, c.or); if (!use || level('craft') < c.level) return; spend(use); supply(k, c.n); G.sfx('place'); G.toast(`Made ${SUPPLIES[k].join(' ')}${c.n > 1 ? ` ×${c.n}` : ''}!`, 'good'); event('make', k); learn('craft', c.xp); done('workshop'); },
    offer(b, need) {
      const v = G.valley, left = BUNDLES[b].needs[need] - ((v.shrine[b] || {})[need] || 0), k = Object.keys(pack()).filter(q => pack()[q] > 0 && inGroup(q, need)).sort((x, y) => item(x).sell - item(y).sell)[0]; if (!k) return; const n = Math.min(left, pack()[k]);
      G.act({ t: 'offer', b, i: k, n }, { pay: (s) => { pack()[k] = (pack()[k] || 0) - s * n; if (pack()[k] <= 0) delete pack()[k]; }, now() { G.sfx('found'); }, done(r) { event('offer', b, 1); if (r.finished) G.blessing(r.finished); check(); redraw(); } }); done('shrine');
    },
    request(id) { const q = requestsFor(G.world.seed, S().day, S().seasonIdx).find(r => r.id === id); if (L().asked.day !== S().day) L().asked = { day: S().day, done: [] }; if (!q || L().asked.done.includes(id)) return; const use = plan({ [q.item]: q.n }); if (!use) return; spend(use); L().asked.done.push(id); S().gold += q.gold; friend(q.from, 30); event('request', q.from); G.sfx('coin'); G.toast(`+${q.gold} gold. ${folkById[q.from].name} says thank you!`, 'gold'); done('board'); },
    seeds(k, n) { const c = CROPS[k]; n = +n; if (!pay(c.seed * n)) return; supply(seedKey(k), n); L().seed = k; done('shop|seeds'); },
    stock(k, n, g) { if (!pay(+g)) return; supply(k, +n); done('shop|build'); },
    ware(k, g) { if (!pay(+g)) return; give(k, 1); done('shop|food'); },
    animal(kind) { const g = animalPrice(kind, G.valley.animals.length); if (S().gold < g) return; G.act({ t: 'animal', kind }, { pay: (s) => { S().gold -= s * +g; }, now() { G.sfx('coin'); }, done(r) { G.toast(`Welcome, ${r.name}!`, 'good'); redraw(); } }); done('shop|seeds'); },
    upgrade(k) { const costs = { pickLevel: [[180, 'copper', 2], [340, 'iron', 2]], canLevel: [[180, 'copper', 2], [320, 'gold', 2]], rodLevel: [[220, 'copper', 3], [420, 'iron', 4]], netLevel: [[200, 'jelly', 2], [400, 'amethyst', 1]] }[k], lv = S().tools[k] || 1; if (lv >= 3) return; const [g, ore, n] = costs[lv - 1], use = plan({ [ore]: n }); if (!use || !pay(g)) return; spend(use); S().tools[k] = lv + 1; if (k === 'canLevel') S().maxWater = S().waterLevel = lv === 1 ? 24 : 40; G.sfx('level'); G.toast('Ooh, shiny! Tool upgraded.', 'gold'); done('shop|tools'); },
    sell(k, all) { const n = bagOf(k)[k] || 0; if (n > 0 && price(k)) sellNow({ [k]: all ? n : 1 }); },
    sellall(c) { sellNow(Object.fromEntries(Object.entries(pack()).filter(([k, n]) => n > 0 && item(k) && item(k).cat === c))); },
    unsell() {
      const l = lastSale(); if (!l) return done('pack'); if (S().gold < l.gold) return G.toast(`You've spent some of that gold already. You need ${l.gold}g to undo.`, 'warn');
      sales.pop(); S().gold -= l.gold; for (const [k, n] of Object.entries(l.lot)) { const b = bagOf(k); b[k] = (b[k] || 0) + n; } G.sfx('place'); G.toast(`Got back ${l.said}.`, 'good'); done('pack');
    },
    eat(k) { const d = item(k); if (!(pack()[k] > 0) || !d.focus) return; spend({ [k]: 1 }); S().energy = Math.min(maxFocus(), S().energy + Math.round(d.focus * (d.star ? 1.3 : 1))); if (d.perk) L().perk = { id: d.perk, left: d.star ? 300 : 200 }; event('eat', plain(k)); G.ate(); G.sfx('harvest'); G.toast(`Mmm! ✨ Focus${d.perk ? ` and ${PERKS[d.perk].icon} ${PERKS[d.perk].name}: ${PERKS[d.perk].text.toLowerCase()}` : ''}`, 'good'); done('pack'); },
    pick(k) { L().seed = k; G.close(); G.hud(); }, wardrobe() { G.wardrobe(); },
    gift(i) { const m = L().mail[+i]; if (!m || !m.gift) return; for (const [k, n] of Object.entries(m.gift)) if (isSupply(k)) supply(k, n); else give(k, n); m.gift = null; G.sfx('coin'); done('journal|mail'); }
  };
  const hall = createTownhall(G, { S, L, show, head, note, bar, have, word, look, pack, isSupply, GO, SOFT, OFF, GOOD, ROW, event, redraw, done }); Object.assign(screens, hall.screens); Object.assign(DO, hall.DO);
  function pay(g) { if (S().gold < g) return false; S().gold -= g; G.sfx('coin'); return true; }
  function done(name) { check(); G.hud(); G.save(); const [s, ...a] = name.split('|'); screens[s](...a, true); }
  G.card.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; const [name, ...a] = b.dataset.do.split('|'); if (DO[name] && !(name === 'seeds' && !a.length)) DO[name](...a); else if (screens[name]) screens[name](...a); });

  // Older saves: hearts were 1 to 5, seeds were all one kind
  function upgrade(old) { const st = S(); if (old.npcs) for (const n of old.npcs) if (L().folk[n.id]) L().folk[n.id].pts = Math.max(L().folk[n.id].pts, (n.hearts || 0) * HEART); sortSeeds(st); for (const k of Object.keys(pack())) if (pack()[k] > 0 && ITEMS[k]) L().found[k] = L().found[k] || pack()[k]; }
  function sortSeeds() { const inv = S().inv; if (inv.seeds > 0) { const k = seedKey(['turnip', 'sunmelon', 'pumpkin', 'frostroot'][S().seasonIdx]); inv[k] = (inv[k] || 0) + inv.seeds; } inv.seeds = 0; if (!((inv[seedKey(L().seed)] || 0) > 0)) { const any = Object.keys(CROPS).find(k => inv[seedKey(k)] > 0 && CROPS[k].season === S().seasonIdx) || Object.keys(CROPS).find(k => inv[seedKey(k)] > 0); if (any) L().seed = any; } }

  return { noticed, freshNews, hall, travel, homeward, soak, back() { away = null; }, get away() { return !!away; }, started0: () => !!L().done.length, trove, patPet, supplyKind: isSupply, opened: (key) => !!(L().troves && L().troves.day === S().day && L().troves.keys.includes(key)), level, hearts, have, give, supply, spend, plan, tire, learn, maxFocus, event, check, tracked, friend, post, morning, start, screens, redraw, readyFor, favorFor, unread, look, upgrade, sortSeeds, esc, closed() { open = null; petting = null; }, perk: (id) => !!(L().perk && L().perk.id === id), readyCount: () => active().filter(ready).length };
}
