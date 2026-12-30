// The screens for things the whole valley does together: team goals, town buildings and the guest book.
// `K` is what life.js shares (helpers and button styles); G is the game.
import { PROJECTS, GOALS, GOAL_GOLD, CUP_GOLD, STICKERS, built, partDone, doneSoFar } from './town.js';
import { SEASON_DAYS, item, inGroup } from './content.js';
import { esc } from './online.js';

export function createTownhall(G, K) {
  const { S, L, show, head, note, bar, have, word, look, pack, isSupply, GO, SOFT, OFF, GOOD, ROW } = K, v = () => G.valley;
  let tab = 'goals';
  const prize = () => GOAL_GOLD * (v().has('tower') ? 2 : 1), key = (n, k) => `${G.world.seed}:${n}:${k}`, took = (n, k) => (L().cheers || []).includes(key(n, k));
  const mine = (w, k) => (w.got[k] || []).some(([n]) => n === G.me());
  // Prizes waiting for you: this week's and last week's goals that you had a hand in
  function waiting() {
    const out = []; for (const w of [v().last, v().week]) if (w) { for (const k of w.done) if (mine(w, k) && !took(w.n, k)) out.push([w.n, k, prize(), `${GOALS[k][0]} ${GOALS[k][1]}`]); if (w.done.length === 3 && Object.keys(w.got).some(k => mine(w, k)) && !took(w.n, 'cup')) out.push([w.n, 'cup', CUP_GOLD * (v().has('tower') ? 2 : 1), '🏆 All three!']); }
    return out;
  }
  const names = (list) => [...list].sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n === G.me() ? 'You' : esc(n)} ${c}`).join(' · ');
  const stars = () => `<span class="text-amber-300 font-bold text-sm whitespace-nowrap">⭐ ${v().stars}</span>`;
  function goals() {
    const w = v().week, left = SEASON_DAYS - ((S().day - 1) % SEASON_DAYS), got = waiting();
    return `${note(`Three goals for the whole valley, new every season week. ${left === 1 ? '<b>Last day!</b>' : `${left} days left.`} Each one earns the valley a ⭐ star, and everyone who helped gets ${prize()} gold.`)}
      ${got.length ? `<button data-do="prizes" class="${GOOD} w-full py-3 text-sm mb-3">🎁 Take your prize: ${got.reduce((a, q) => a + q[2], 0)} gold</button>` : ''}
      ${v().goals().map(g => { const n = doneSoFar(w, g.k), ok = n >= g.n, who = w.got[g.k] || []; return `<div class="bg-white/6 border ${ok ? 'border-emerald-300/60' : 'border-white/10'} rounded-2xl p-3 mb-2"><div class="flex justify-between items-baseline text-sm mb-1.5"><b class="text-white">${g.icon} ${g.text}</b><span class="font-mono text-xs ${ok ? 'text-emerald-300' : 'text-white/85'}">${ok ? '✓ ⭐' : `${n}/${g.n}`}</span></div>${bar(n / g.n, ok ? 'bg-emerald-400' : 'bg-amber-300')}<div class="text-[11px] text-white/70 mt-1.5">${who.length ? names(who) : 'Nobody yet. You could be first.'}</div></div>`; }).join('')}
      <div class="${ROW} text-xs"><span><b class="text-white">🏆 All three</b><br><span class="text-[11px] text-white/70">An extra star and ${CUP_GOLD * (v().has('tower') ? 2 : 1)} gold each</span></span><b class="${w.done.length === 3 ? 'text-emerald-300' : 'text-white/85'}">${w.done.length}/3</b></div>`;
  }
  function build() {
    return `${note('Stars unlock buildings. Everyone chips in, and they go up a bit at a time where you can watch. When one\'s finished, the whole valley gets something from it.')}
      ${Object.entries(PROJECTS).map(([id, p]) => {
        const d = v().has(id), locked = v().stars < p.stars, got = v().town[id] || {}, part = partDone(v().town, id), at = `<button data-do="townwalk|${id}" class="${SOFT}">👣 ${d ? 'Go there' : 'See the spot'}</button>`;
        if (locked) return `<div class="${ROW} mb-2 text-xs opacity-80"><span>🔒 <b class="text-white">${p.name}</b><br><span class="text-[11px] text-white/70">${p.gift}</span></span><span class="text-[11px] text-right shrink-0">⭐ ${v().stars}/${p.stars}</span></div>`;
        return `<div class="bg-white/6 border ${d ? 'border-emerald-300/60' : 'border-white/10'} rounded-2xl p-3 mb-2 text-xs"><div class="flex justify-between items-start gap-2"><div><b class="text-sm text-white">${p.icon} ${p.name}</b><div class="${d ? 'text-emerald-300' : 'text-amber-200'} font-bold text-[11px]">${d ? '✓ ' : ''}${p.gift}</div></div>${at}</div><div class="text-[11px] text-white/75 my-1.5 leading-relaxed">${p.text}</div>${d ? '' : `${bar(part)}<div class="space-y-1 mt-2">${Object.entries(p.needs).map(([k, need]) => { const n = got[k] || 0, full = n >= need, own = k === '$' ? S().gold : have(k), give = Math.min(own, need - n); return `<div class="flex items-center justify-between gap-2 min-h-9"><span class="${full ? 'text-emerald-300' : 'text-white'}">${full ? '✓ ' : ''}${k === '$' ? '🪙 Gold' : word(k)} <span class="font-mono">${n}/${need}</span></span>${full ? '' : `<button data-do="chip|${id}|${k}" class="${give > 0 ? GO : OFF}">${give > 0 ? `Give ${give}` : 'None yet'}</button>`}</div>`; }).join('')}</div>`}</div>`;
      }).join('')}`;
  }
  const screens = {
    town(t, keep) { if (t === 'goals' || t === 'build') tab = t; const n = waiting().length; show('town|' + tab, `${head('🏘️ Our town', stars())}<div class="grid grid-cols-2 gap-1 mb-3">${[['goals', '🎯 Team goals'], ['build', '🏗️ Buildings']].map(([id, nm]) => `<button data-do="town|${id}" class="relative py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === id ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/85'}">${nm}${id === 'goals' && n ? `<span class="absolute -top-1 -right-0.5 bg-rose-500 text-white rounded-full text-[10px] px-1.5">${n}</span>` : ''}</button>`).join('')}</div>${tab === 'goals' ? goals() : build()}`, keep === true); },
    book(keep) {
      const list = v().book, did = list.some(q => q.n === G.me() && q.d === S().day);
      show('book', `${head('📒 Guest book')}${note(did ? 'You\'ve signed today. Tap a different one to change your mind.' : 'Leave a sticker to say you were here.')}<div class="grid grid-cols-4 gap-1.5 mb-3">${STICKERS.map((s, i) => `<button data-do="signbook|${i}" class="text-3xl py-2 rounded-2xl cursor-pointer ${did && list.find(q => q.n === G.me() && q.d === S().day).s === i ? 'bg-amber-400/80' : 'bg-white/10 hover:bg-white/20'}" aria-label="Sticker ${i + 1}">${s}</button>`).join('')}</div>
        <div class="space-y-1 text-xs">${list.map(q => `<div class="${ROW} py-1.5"><span class="text-xl">${STICKERS[q.s] || ''}</span><b class="text-white flex-1">${q.n === 'You' ? 'You' : esc(q.n)}</b><span class="text-white/60">Day ${q.d}</span></div>`).join('') || note('Nobody has signed yet.')}</div>`, keep === true);
    }
  };
  const DO = {
    prizes() { let gold = 0; for (const [n, k, g] of waiting()) { gold += g; (L().cheers || (L().cheers = [])).push(key(n, k)); } while ((L().cheers || []).length > 40) L().cheers.shift(); if (!gold) return; S().gold += gold; G.sfx('festival'); G.toast(`+${gold} gold. Well done, team!`, 'gold'); K.done('town|goals'); },
    chip(b, need) {
      const p = PROJECTS[b], left = p.needs[need] - ((v().town[b] || {})[need] || 0), i = need === '$' || isSupply(need) ? need : Object.keys(pack()).filter(q => pack()[q] > 0 && inGroup(q, need)).sort((x, y) => item(x).sell - item(y).sell)[0]; if (!i) return;
      const own = need === '$' ? S().gold : isSupply(need) ? S().inv[need] || 0 : pack()[i], n = Math.min(left, own); if (n < 1) return;
      const r = G.act({ t: 'chip', b, i, n }, { pay(s) { if (need === '$') S().gold -= s * n; else if (isSupply(need)) S().inv[need] = (S().inv[need] || 0) - s * n; else { pack()[i] = (pack()[i] || 0) - s * n; if (pack()[i] <= 0) delete pack()[i]; } }, now() { G.sfx('place'); }, done() { K.event('chip', b, 1); K.redraw(); } });
      if (r.ok) K.done('town|build'); else if (r.why === 'intheway') { G.close(); G.walkTo({ at: [p.at[0], 9, p.at[1]], name: `the spot for the ${p.name}` }); }
    },
    townwalk(id) { G.close(); const p = PROJECTS[id]; G.walkTo({ at: [p.at[0], 9, p.at[1]], name: v().has(id) ? `the ${p.name}` : `the spot for the ${p.name}` }); },
    signbook(s) { G.act({ t: 'sign', s: +s }, { now() { G.sfx('found'); }, done() { K.redraw(); } }); screens.book(true); }
  };
  // Tells everyone when a goal is met or a building is finished
  let known = null; const now = () => ({ seed: G.world.seed, n: v().week.n, done: v().week.done.length, town: Object.keys(PROJECTS).filter(id => built(v().town, id)) });
  function news() {
    const was = known, is = known = now(); if (!was || was.seed !== is.seed) return;
    const fresh = is.town.find(id => !was.town.includes(id)); if (fresh) { const p = PROJECTS[fresh]; G.sfx('festival'); G.banner(p.icon, `The ${p.name} is finished!`, p.text); G.save(); }
    else if (was.n === is.n && is.done > was.done) { const k = v().week.done[v().week.done.length - 1]; G.sfx('level'); G.banner(GOALS[k][0], is.done === 3 ? 'All three team goals!' : 'Team goal done!', `${is.done === 3 ? 'Two stars' : 'A star'} for the valley${mine(v().week, k) ? '. Your prize is in the Town menu' : ''}`); }
    G.badge(waiting().length); K.redraw();
  }
  return { screens, DO, news, waiting, begin() { known = now(); G.badge(waiting().length); } };
}
