// Playing together: signing in, choosing a valley, the live connection, other players, chat and the friends panel.
// `game` is the small set of things main.js lets this file do.
import { NEW_LOOK } from './looks.js';

export const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const WHY = {
  hives: 'Sixteen hives is all the flowers here can feed.', kegs: 'Twenty kegs is plenty. Dottie says the valley smells like a pub.',
  sheds: 'Four coops and barns is plenty. Take one down first.', townspot: 'The town has plans for that spot. Try somewhere else.', level: 'Too steep there. Find a gentler bit.', clear: 'Something\'s in the way there.', wet: 'That\'s water!', basket: 'Nothing new yet. Come back in the morning.',
  dry: 'Traps sit on water: the river or the pond.', traps: 'Eight traps is all the river can take.', grass: 'Saplings go in open grass.', crowded: 'Trees need elbow room. Leave a space all round.',
  town: 'That belongs to the town. Everyone would notice.', stars: 'Your valley needs more stars for that one.', intheway: 'Something\'s built where this goes. Clear it away first.',
  guest: 'You\'re visiting. Ask the owner to let you build here.', far: 'That\'s too far away.', gone: 'Somebody beat you to it!', fixture: 'Keep the village standing!',
  bottom: 'That\'s the very bottom of Turnip Bottom!', chestfull: 'Empty the chest before you pick it up.', full: 'There\'s no room for more.', season: 'Wrong season for that one. Put glass over the bed, or try another seed.', offline: 'Lost the connection. Trying again...',
  cove: 'This is the Cove\'s land. Do your digging and building at home.', giant: 'That one\'s enormous! Tap it to heave it out.', nobody: 'They\'re not around to take it.', burrow: 'That won\'t work down here. The Burrow changes every night.', taken: 'Something is already there.', petted: 'Already happy for today!', fast: 'Whoa, slow down!'
};
export const whyText = (why) => WHY[why] || 'That didn\'t work.';

const $ = (id) => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }, set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} } };
const BIG = 'w-full py-3 rounded-2xl font-bold text-sm cursor-pointer ', GO = BIG + 'bg-amber-400 hover:bg-amber-300 text-slate-950', SOFT = BIG + 'bg-white/12 hover:bg-white/22 text-white', LINK = 'text-xs text-white/70 underline cursor-pointer px-2 py-2';
const FIELD = 'w-full px-3 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-base outline-none focus:border-amber-300';

export function createOnline(game) {
  let token = store.get('tb_token'), user = store.get('tb_user'), look = store.get('tb_look'), live = null, server = false, asked = false;
  const screen = $('screen'), card = $('screen-card');

  async function api(path, method = 'GET', data, leaving) {
    let r; try { r = await fetch('/api' + path, { method, keepalive: !!leaving, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(data ? { 'content-type': 'application/json' } : {}) }, body: data ? JSON.stringify(data) : undefined }); } catch (_) { throw new Error('Can\'t reach the server. Check your connection.'); }
    const o = await r.json().catch(() => ({}));
    if (r.status === 401 && token && path !== '/login') { signedOut(); throw new Error('Please sign in again.'); }
    if (!r.ok) throw new Error(o.error || 'Something went wrong. Try again.');
    return o;
  }
  function signedIn(o) { asked = false; token = o.token; user = o.user; store.set('tb_token', token); store.set('tb_user', user); }
  // One look for every valley: the account keeps it, and this device remembers it for playing alone
  const keepLook = (l) => { look = l; store.set('tb_look', l); };
  async function saveLook(l) { keepLook(l); if (server && token) await api('/look', 'POST', { look: l }).catch(e => game.toast(e.message, 'warn')); }
  function signedOut() { token = null; store.set('tb_token', null); }

  // ---------------------------------------------------------------- screens before the game starts
  const show = (html) => { card.innerHTML = html; screen.classList.remove('hidden'); game.pause(true); };
  const hide = () => { screen.classList.add('hidden'); game.pause(false); };
  const error = (e) => { const b = $('screen-error'); if (b) { b.textContent = e.message || e; b.classList.remove('hidden'); } };
  const errorBox = '<div id="screen-error" role="alert" class="hidden mt-3 text-xs text-rose-200 bg-rose-500/20 border border-rose-400/40 rounded-xl px-3 py-2"></div>';
  const title = (t, sub) => `<div class="text-center mb-4"><div class="text-4xl mb-1">🥬</div><h1 class="text-2xl font-bold text-white">${t}</h1>${sub ? `<p class="text-xs text-white/75 mt-1">${sub}</p>` : ''}</div>`;
  const on = (id, fn) => { const b = $(id); if (b) b.addEventListener('click', fn); };
  // Runs a button's job once at a time and shows any problem under it
  const job = (id, fn) => on(id, async (e) => { const b = e.currentTarget; if (b.disabled) return; b.disabled = true; b.classList.add('opacity-60'); try { await fn(); } catch (err) { error(err); } b.disabled = false; b.classList.remove('opacity-60'); });
  const enterRuns = (ids, button) => ids.forEach(i => $(i).addEventListener('keydown', e => { if (e.key === 'Enter') $(button).click(); }));

  function welcome() {
    show(`${title('Turnip Bottom', 'Dig, build, farm, and mind the turnips.')}
      <div class="space-y-2"><button id="s-up" class="${GO}">Play with friends</button><button id="s-solo" class="${SOFT}">Play alone on this device</button></div>
      <div class="text-center mt-2"><button id="s-in" class="${LINK}">I already have an account</button></div>`);
    on('s-up', () => account(true)); on('s-in', () => account(false)); on('s-solo', solo);
  }
  function solo() { hide(); game.startSolo(); }

  function account(fresh) {
    show(`${title(fresh ? 'Make an account' : 'Welcome back', fresh ? 'Just a name and a password. No email needed.' : '')}
      <div class="space-y-2">
        <input id="a-user" class="${FIELD}" placeholder="Player name" aria-label="Player name" maxlength="16" autocapitalize="off" autocomplete="username" spellcheck="false">
        <input id="a-pass" class="${FIELD}" type="password" placeholder="${fresh ? 'Password (8 letters or more)' : 'Password'}" aria-label="Password" autocomplete="${fresh ? 'new-password' : 'current-password'}">
        <button id="a-go" class="${GO}">${fresh ? 'Create account' : 'Sign in'}</button>
      </div>${errorBox}
      <div class="flex justify-between mt-2"><button id="a-back" class="${LINK}">Back</button><button id="a-swap" class="${LINK}">${fresh ? 'I have an account' : 'Make an account'}</button>${fresh ? '' : `<button id="a-lost" class="${LINK}">Forgot password</button>`}</div>`);
    job('a-go', async () => { const o = await api(fresh ? '/register' : '/login', 'POST', { user: $('a-user').value, pass: $('a-pass').value }); signedIn(o); if (o.recovery) recovery(o.recovery, valleys); else await valleys(); });
    enterRuns(['a-user', 'a-pass'], 'a-go'); on('a-back', welcome); on('a-swap', () => account(!fresh)); on('a-lost', forgot);
  }
  function forgot() {
    show(`${title('Forgot your password?', 'Use the recovery code you saved when you made your account.')}
      <div class="space-y-2"><input id="f-user" class="${FIELD}" placeholder="Player name" aria-label="Player name" autocapitalize="off" autocomplete="username"><input id="f-code" class="${FIELD}" placeholder="Recovery code" aria-label="Recovery code" autocapitalize="characters" autocomplete="off"><input id="f-pass" class="${FIELD}" type="password" placeholder="New password" aria-label="New password" autocomplete="new-password"><button id="f-go" class="${GO}">Set new password</button></div>${errorBox}
      <div class="mt-2"><button id="f-back" class="${LINK}">Back</button></div>`);
    job('f-go', async () => { const o = await api('/reset', 'POST', { user: $('f-user').value, code: $('f-code').value, pass: $('f-pass').value }); signedIn(o); recovery(o.recovery, valleys); }); on('f-back', () => account(false));
  }
  function recovery(code, next) {
    show(`${title('Save this code', 'It\'s the only way back in if you forget your password. Take a screenshot or write it down.')}
      <div id="r-code" class="text-center font-mono text-lg font-bold text-amber-200 bg-black/30 rounded-2xl py-4 mb-3 select-text">${esc(code)}</div>
      <div class="space-y-2"><button id="r-copy" class="${SOFT}">Copy it</button><button id="r-go" class="${GO}">I saved it</button></div>`);
    on('r-copy', async () => { try { await navigator.clipboard.writeText(code); $('r-copy').textContent = 'Copied!'; } catch (_) { $('r-copy').textContent = 'Press and hold the code to copy it'; } }); on('r-go', next);
  }

  async function valleys() {
    const { valleys: list, canMake, admin, look: mine } = await api('/valleys');
    if (mine) keepLook(mine); else if (!list.length && !asked) return game.creator.open({ first: true, look: look || NEW_LOOK, async done(l) { asked = true; await saveLook(l); toValleys(); } });      // somebody new
    show(`${title(`Hi, ${esc(user)}!`, admin ? 'You\'re the admin here.' : list.length ? 'Where to today?' : 'Start a valley of your own, or join a friend\'s.')}
      <div class="space-y-2 mb-3">${list.map(v => `<button data-id="${v.id}" class="v-go w-full flex items-center justify-between gap-2 text-left bg-white/10 hover:bg-white/20 border border-white/15 rounded-2xl px-4 py-3 cursor-pointer"><span><b class="text-white text-sm">${esc(v.name)}</b><br><span class="text-[11px] text-white/65">${v.role === 2 ? 'Your valley' : `${esc(v.owner)}'s valley`}${v.people > 1 ? ` · ${v.people} people` : ''}</span></span><span class="text-amber-300 font-bold text-sm">Play</span></button>`).join('')}</div>
      <div class="space-y-2">${canMake ? `<button id="v-new" class="${list.length ? SOFT : GO}">Start a new valley</button>` : ''}<button id="v-join" class="${SOFT}">Join with a code</button>${list.length ? `<button id="v-visit" class="${SOFT}">🚪 Visit a friend's farm</button>` : ''}</div>${errorBox}
      <div class="flex justify-between mt-2"><button id="v-solo" class="${LINK}">Play alone</button>${admin ? `<button id="v-admin" class="${LINK}">Admin</button>` : ''}<button id="v-acct" class="${LINK}">Account</button><button id="v-out" class="${LINK}">Sign out</button></div>`);
    on('v-admin', adminPage); job('v-out', signOut);
    card.querySelectorAll('.v-go').forEach(b => b.addEventListener('click', () => enter(+b.dataset.id, list.find(v => v.id === +b.dataset.id).name)));
    on('v-new', () => ask('Name your valley', `${user}'s Valley`, 24, 'Start it', async (name) => { const v = await api('/valleys', 'POST', { name }); enter(v.id, v.name); }));
    on('v-join', () => ask('Enter the code', '', 8, 'Join', async (code) => { const v = await api('/join', 'POST', { code }); enter(v.id, v.name); }, 'Your friend can find it by tapping Friends in their valley.'));
    on('v-solo', solo); on('v-acct', manage); on('v-visit', () => visits(list[0]).catch(error));
  }
  // Friends' farms that are open. You go as you are in `home`, one of your own valleys, and your things are saved back there
  const ago = (t) => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'played today' : d < 2 ? 'played yesterday' : `played ${d} days ago`; };
  const visitRows = (l) => l.map(v => `<button data-id="${v.id}" class="v-visit w-full flex items-center justify-between gap-2 text-left bg-white/10 hover:bg-white/20 border border-white/15 rounded-2xl px-4 py-3 cursor-pointer"><span><b class="text-white text-sm">${esc(v.name)}</b><br><span class="text-[11px] text-white/65">${esc(v.owner)} · ${ago(v.seen)}</span></span><span class="text-amber-300 font-bold text-sm">Visit</span></button>`).join('');
  const NOBODY = 'None of your friends\' farms are open yet. To open yours: go to your valley, tap 👥 Friends, and turn on "Friends can drop by".';
  async function visits(home) {
    const l = (await api('/visits')).valleys; show(`${title('Visit a friend', l.length ? `You'll bring your things from ${esc(home.name)}.` : '')}<div class="space-y-2 mb-3">${visitRows(l) || `<p class="text-sm text-white/80 text-center leading-relaxed">${NOBODY}</p>`}</div>${errorBox}<button id="w-back" class="${SOFT}">Back</button>`);
    on('w-back', toValleys); card.querySelectorAll('.v-visit').forEach(b => b.addEventListener('click', async () => { if (b.disabled) return; b.disabled = true; try { const { d } = await api(`/valleys/${home.id}/stuff`); setOff(l.find(v => v.id === +b.dataset.id), home, d); } catch (e) { b.disabled = false; error(e); } }));
  }
  function setOff(v, home, stuff) { show(title(esc(v.name), 'Walking over there...')); if (live) live.stop(); live = connect(v.id, v.name, { home: { id: home.id, name: home.name }, owner: v.owner, uid: v.uid, stuff }); }

  const toValleys = () => valleys().catch(e => { if (!token) welcome(); else { show(`${title('Turnip Bottom')}${errorBox}<button id="e-again" class="${GO} mt-3">Try again</button><button id="e-solo" class="${SOFT} mt-2">Play alone on this device</button>`); error(e); on('e-again', toValleys); on('e-solo', solo); } });

  function ask(head, value, max, button, fn, hint = '') {
    show(`${title(head, hint)}<div class="space-y-2"><input id="q-in" class="${FIELD} text-center" value="${esc(value)}" maxlength="${max}" aria-label="${head}" autocomplete="off"${max === 8 ? ' autocapitalize="characters"' : ''}><button id="q-go" class="${GO}">${button}</button></div>${errorBox}<div class="mt-2"><button id="q-back" class="${LINK}">Back</button></div>`);
    job('q-go', () => fn($('q-in').value)); enterRuns(['q-in'], 'q-go'); on('q-back', toValleys); $('q-in').focus(); $('q-in').select();
  }
  async function signOut() { if (live) { live.stop(); live = null; game.leftShared(); } game.closeModal(); await api('/logout', 'POST').catch(() => {}); signedOut(); welcome(); }

  // For the owner of the game: how busy it is, how close to Cloudflare's free limits, and reported chat
  async function adminPage() {
    show(`${title('Admin')}<div class="text-xs text-white/70 text-center">Counting turnips...</div>${errorBox}`);
    let u, r; try { [u, r] = await Promise.all([api('/admin/usage'), api('/admin/reports')]); } catch (e) { await valleys(); error(e); return; }
    const day = new Date().toISOString().slice(0, 10), today = (k) => (u.days.find(d => d.day === day && d.k === k) || { n: 0 }).n;
    const bar = (label, k) => { const p = Math.min(100, today(k) / u.free[k] * 100), few = p > 0 && p < 1; return `<div class="text-xs"><div class="flex justify-between mb-1"><span class="text-white/85">${label}</span><b class="${p > 80 ? 'text-rose-300' : 'text-emerald-300'}">${few ? 'under 1' : Math.round(p)}%</b></div><div class="h-2 rounded-full bg-white/15 overflow-hidden"><div class="h-full ${p > 80 ? 'bg-rose-400' : 'bg-emerald-400'}" style="width:${Math.max(p, p ? 1.5 : 0)}%"></div></div></div>`; };
    const box = (n, t) => `<div class="bg-white/8 rounded-2xl py-3 text-center"><b class="text-xl text-white">${n}</b><div class="text-[11px] text-white/70">${t}</div></div>`;
    show(`${title('Admin')}
      <div class="grid grid-cols-3 gap-2 mb-4">${box(u.players, 'players')}${box(u.valleys, 'valleys')}${box(u.played, 'played today')}</div>
      <div class="text-xs font-semibold text-amber-200 mb-2">Used of today's free Cloudflare allowance</div>
      <div class="space-y-2.5 mb-4">${bar('Page and sign-in requests', 'req')}${bar('Live play messages', 'dor')}${bar('Live play time', 'dos')}</div>
      <div class="text-xs font-semibold text-amber-200 mb-2">Reported chat</div>
      <div class="space-y-1.5 text-xs mb-4 max-h-48 overflow-y-auto">${r.reports.length ? r.reports.map(q => `<div class="bg-white/5 rounded-xl px-3 py-2"><b>${esc(q.who)}:</b> ${esc(q.t)}<div class="text-[11px] text-white/60">${new Date(q.at).toLocaleString()} · from ${esc(q.reporter)}</div></div>`).join('') : '<div class="text-white/70">None. Everyone is being nice.</div>'}</div>
      <div class="text-xs font-semibold text-amber-200 mb-2">Put somebody's valley right</div>
      <div class="flex gap-2 mb-2"><input id="ad-who" class="${FIELD}" placeholder="Player name" aria-label="Player name" autocapitalize="off" autocomplete="off"><button id="ad-find" class="px-4 rounded-xl bg-white/15 text-white text-sm font-bold cursor-pointer">Find</button></div><div id="ad-list" class="space-y-1.5 mb-4"></div>${errorBox}
      <button id="ad-back" class="${SOFT}">Back</button>`);
    job('ad-find', async () => { const l = (await api('/admin/valleys?owner=' + encodeURIComponent($('ad-who').value.trim()))).valleys, box = $('ad-list'); box.innerHTML = l.map(v => `<button data-id="${v.id}" class="w-full text-left bg-white/10 rounded-xl px-3 py-2 text-xs text-white cursor-pointer"><b>${esc(v.name)}</b> · saved copies</button>`).join('') || '<div class="text-xs text-white/70">Nobody by that name has a valley.</div>'; box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => earlier(+b.dataset.id, l.find(v => v.id === +b.dataset.id).name, adminPage).catch(error))); }); enterRuns(['ad-who'], 'ad-find');
    on('ad-back', toValleys);
  }

  // Saved copies of a valley, and going back to one. `done` is where Back leads
  const WHEN = { morning: 'that morning', open: 'when you came back in', before: 'just before going back' }, SEASON = ['Spring', 'Summer', 'Fall', 'Winter'];
  async function earlier(id, name, done, inside) {
    const { list } = await api(`/valleys/${id}/backups`); let pick = null, bags = false; const when = (t) => new Date(t).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const draw = () => {
      show(`${title('Go back in time', `${esc(name)} is saved every morning. Going back puts the land, buildings, chests and animals as they were.`)}
        <div class="space-y-1.5 mb-3 max-h-64 overflow-y-auto">${list.map(b => `<button data-id="${b.id}" class="b-pick w-full text-left rounded-2xl px-4 py-2.5 border cursor-pointer ${pick === b.id ? 'bg-amber-400/25 border-amber-300' : 'bg-white/10 border-white/15'}"><b class="text-white text-sm">Day ${b.day}, ${SEASON[b.season] || ''}</b><br><span class="text-[11px] text-white/70">${when(b.at)} · ${WHEN[b.why] || ''}</span></button>`).join('') || '<p class="text-sm text-white/80 text-center">No copies yet. The first one is made tomorrow morning in the game.</p>'}</div>
        ${pick ? `<button id="b-bags" role="switch" aria-checked="${bags}" class="w-full flex items-center justify-between gap-3 text-left bg-white/10 rounded-2xl px-4 py-2.5 mb-2 text-xs cursor-pointer"><span><b class="text-white">Everyone's bags and gold too</b><br><span class="text-white/70">${bags ? 'What anyone has earned since then goes.' : 'Off: everybody keeps what they have now.'}</span></span><span class="shrink-0 px-3 py-1.5 rounded-full font-bold ${bags ? 'bg-emerald-400 text-slate-950' : 'bg-white/15 text-white'}">${bags ? 'On' : 'Off'}</span></button><button id="b-go" class="${GO}">Go back to day ${list.find(b => b.id === pick).day}</button>` : ''}${errorBox}
        <div class="mt-2"><button id="b-back" class="${LINK}">Never mind</button></div>`);
      card.querySelectorAll('.b-pick').forEach(b => b.addEventListener('click', () => { pick = +b.dataset.id; draw(); })); on('b-back', done); on('b-bags', () => { bags = !bags; draw(); });
      if ($('b-go')) $('b-go').addEventListener('click', async (e) => { const b = e.currentTarget; if (b.disabled) return; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really? Tap again to go back'; return; } b.disabled = true; try { await api(`/valleys/${id}/backups`, 'POST', { id: pick, bags }); if (inside) return;      // the connection brings us back in by itself
        show(`${title('Done', 'It\'s back as it was. A copy of how things were a minute ago is in the list too, in case you change your mind.')}<button id="b-ok" class="${GO}">OK</button>`); on('b-ok', done); } catch (err) { b.disabled = false; error(err); } });
    }; draw();
  }

  function manage() {
    show(`${title(esc(user), 'Your account')}<div class="space-y-2"><button id="m-code" class="${SOFT}">Get a new recovery code</button><button id="m-out" class="${SOFT}">Sign out</button></div>${errorBox}
      <div class="flex justify-between mt-2"><button id="m-back" class="${LINK}">Back</button><button id="m-del" class="${LINK} text-rose-300">Delete account</button></div>`);
    job('m-code', async () => recovery((await api('/recovery', 'POST')).recovery, toValleys)); job('m-out', signOut); on('m-back', toValleys); on('m-del', () => {
      show(`${title('Delete your account?', 'This deletes your account and every valley you own, for everyone in them. It can\'t be undone.')}<input id="d-pass" class="${FIELD} mb-2" type="password" placeholder="Your password" aria-label="Your password" autocomplete="current-password"><button id="d-go" class="${BIG} bg-rose-500 text-white">Delete everything</button>${errorBox}<div class="mt-2"><button id="d-back" class="${LINK}">Keep my account</button></div>`);
      job('d-go', async () => { await api('/account/delete', 'POST', { pass: $('d-pass').value }); signedOut(); welcome(); }); on('d-back', manage);
    });
  }

  // ---------------------------------------------------------------- the live connection
  function enter(id, name) {
    show(`${title(esc(name), 'Walking over there...')}`);
    if (live) live.stop();
    live = connect(id, name);
  }

  function connect(id, name, trip = null) {
    const me = { id, name, trip, my: user, uid: 0, role: 0, ready: false, asleep: false, people: new Map(), beds: { n: 0, of: 1 }, act, bed, tick, saveStuff, stop, say, panel, leave, help(to) { send({ t: 'help', to }); }, get online() { return !!ws && ws.readyState === 1 && me.ready; } };
    let ws = null, stopped = false, tries = 0, serial = 0, waiting = new Map(), hello = null, land = [], lastSent = '', sentAt = 0, lastStuff = '', stuffAt = 0, joinedOnce = false, heard = 0;
    const send = (o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

    function open() {
      if (stopped) return; heard = Date.now();
      ws = new WebSocket(location.origin.replace(/^http/, 'ws') + `/api/valleys/${id}/ws`, ['tb', token]);
      const mine = ws;
      ws.onmessage = (e) => { if (mine !== ws) return; heard = Date.now(); let m; try { m = JSON.parse(e.data); } catch (_) { return; } hear(m); };
      ws.onclose = (e) => { if (mine === ws) lost(e.code); };
    }
    function lost(code) {
      if (stopped) return; me.ready = false;
      for (const w of waiting.values()) { if (w.undo) w.undo(); } waiting.clear();
      if (code === 4001) return over('You opened this valley on another device.'); if (code === 4003) return over('You\'re not in this valley any more.'); if (code === 4005) return trip ? over(`${trip.owner} just turned back the clock there.`) : again(); if (code === 4004) return over(`${trip ? trip.owner : 'The owner'} has closed the gate for now.`);
      if (!joinedOnce && tries >= 2) return over('Couldn\'t get into that valley. It may be full, or the server may be busy.');
      $('net-banner').classList.toggle('hidden', !joinedOnce); setTimeout(open, Math.min(8000, 700 * 2 ** tries++));
    }
    // The valley went back to an earlier day: come in again from the start
    function again() { stopped = true; clearInterval(beat); game.closeModal(); game.leftShared(); $('net-banner').classList.add('hidden'); live = null; enter(id, name); setTimeout(() => game.toast('🕰️ Back as it was! A copy of how things were just now is in the list too.', 'gold'), 2500); }
    function over(why) { if (trip && joinedOnce) keepTrip(true); stopped = true; clearInterval(beat); live = null; game.leftShared(); $('net-banner').classList.add('hidden'); show(`${title('Turnip Bottom', esc(why))}<button id="o-ok" class="${GO}">OK</button>`); on('o-ok', toValleys); }

    function hear(m) {
      if (m.t === 'hi') {
        hello = m; land = [];
        if (!joinedOnce && m.build !== __BUILD__) { let tried = null; try { tried = sessionStorage.getItem('tb_new'); sessionStorage.setItem('tb_new', m.build); } catch (_) { tried = m.build; } if (tried !== m.build) { stopped = true; location.reload(); return; } }      // an old copy of the game: get the new one first
      }
      else if (m.t === 'land') { land.push(...m.l); if (m.end) arrive(); }
      else if (!me.ready) return;
      else if (m.t === 'p') { const q = me.people.get(m.u); if (q) { q.to = m.p; if (!q.at) q.at = m.p.slice(); } }
      else if (m.t === 'd') game.changed(m.d);
      else if (m.t === 'r') { const w = waiting.get(m.n); waiting.delete(m.n); if (m.d) game.changed(m.d); if (m.fix) game.changed(m.fix); if (!w) return; if (m.r.ok) { game.keep(m.r); if (w.done) w.done(m.r); } else { if (w.undo) w.undo(); if (!w.quiet || m.r.why !== 'gone') game.toast(whyText(m.r.why), 'warn'); } game.refresh(); }
      else if (m.t === 'in') { const old = me.people.get(m.p.u); if (m.p.u === me.uid) return; if (!old) game.toast(`👋 ${m.p.n} is here!`, 'good'); if (!old && me.role === 2 && m.p.v) game.toast(`${m.p.n} came to visit. They can water, but not dig.`, 'info'); else if (!old && me.role === 2 && m.p.r === 0) game.toast(`Tap Friends to let ${m.p.n} build.`, 'info'); person(m.p); count(); }
      else if (m.t === 'off') { const q = me.people.get(m.u); if (q) { game.toast(`${q.name} headed home.`, 'info'); me.people.delete(m.u); count(); } }
      else if (m.t === 'gift') game.gift(m);
      else if (m.t === 'help') game.helped(m);
      else if (m.t === 'say') { heardSay(m.l, true); }
      else if (m.t === 'bed') { me.beds = m; drawBed(); }
      else if (m.t === 'day') { me.asleep = false; for (const q of me.people.values()) q.asleep = false; drawBed(); game.changed(m.d); game.morning(m.report); }
      else if (m.t === 'role') { me.role = m.role; game.toast(m.role ? '🔨 You can build here now!' : 'You\'re a visitor here now.', m.role ? 'gold' : 'info'); }
    }
    function person(p) { const q = me.people.get(p.u) || {}; Object.assign(q, { uid: p.u, name: p.n, look: p.l, asleep: p.z, role: p.r, pet: p.e }); if (p.p) { q.to = p.p; if (!q.at) q.at = p.p.slice(); } me.people.set(p.u, q); }

    function arrive() {
      const again = joinedOnce; joinedOnce = true; tries = 0; me.uid = hello.you; me.role = hello.role; me.people.clear(); hello.people.forEach(person); me.asleep = false;
      game.enterShared(me, { seed: hello.seed, gen: hello.gen, valley: hello.valley, slimes: hello.slimes, edits: land, visit: !!trip, stuff: again ? null : trip ? trip.stuff : hello.stuff, look: hello.look, again, offset: hello.now - Date.now() });
      land = []; me.ready = true; lastSent = ''; lastStuff = ''; drawBed(); newer(hello.build);
      $('net-banner').classList.add('hidden'); $('chat-lines').innerHTML = ''; hello.chat.slice(-4).forEach(l => heardSay(l, false)); hide(); $('btn-friends').classList.remove('hidden'); $('chat-box').classList.remove('hidden'); count();
      if (trip) { const d = game.stuff(); send({ t: 'stuff', d: { look: d.look, life: { pet: d.life.pet } } }); }
      if (!again && trip) game.toast(`Welcome to ${trip.owner}'s farm! Water something, leave a present, and sign the guest book 📒`, 'good');
      else if (!again) game.toast(me.role === 0 ? `Welcome to ${name}! You're visiting, so look around. The owner can let you build.` : `Welcome to ${name}!`, 'good');
    }

    // Try it here right away so it feels instant; the server has the final say
    function act(a, w = {}) {
      if (!me.online) { game.toast(whyText('offline'), 'warn'); return { ok: false, why: 'offline' }; }
      const r = game.guess(a, me.role > 0, name0()); if (!r.ok) { if (!w.quiet || r.why !== 'gone') game.toast(whyText(r.why), 'warn'); return r; }
      const n = ++serial; waiting.set(n, w); if (w.now) w.now(r); send({ t: 'a', n, a }); return r;
    }
    const name0 = () => user;
    function bed(yes) { if (!me.online) return; if (yes && me.role === 0) { game.toast('Only people who can build here can end the day.', 'info'); return; } me.asleep = yes; send({ t: 'bed', on: yes }); drawBed(); }
    function drawBed() {
      $('bed-banner').classList.toggle('hidden', !me.asleep);
      $('bed-text').textContent = me.beds.of > 1 ? `💤 ${me.beds.n} of ${me.beds.of} in bed. Morning comes when everyone is.` : '💤 Sleeping...';
    }
    // While you're visiting, your things are saved to your own valley instead. One save at a time, the newest last
    let saving = null, next = null, tripAt = 0, tripLast = '';
    function keepTrip(now) {
      const t = Date.now(); if (!now && t - tripAt < 15000) return; const d = { ...game.stuff() }, was = trip.stuff || {}; for (const k of ['seenDay', 'player', 'festivalEnteredToday', 'festivalTreatToday', 'lastPrizeSeason']) if (was[k] !== undefined) d[k] = was[k]; else delete d[k];
      const text = JSON.stringify(d); if (text === tripLast || text === next) return; tripAt = t; next = text; if (saving) return;
      saving = (async () => {
        while (next) { const s = next; next = null; for (let n = 1; n <= 5; n++) { try { await api(`/valleys/${trip.home.id}/stuff`, 'POST', { d: JSON.parse(s) }, s.length < 60000); tripLast = s; break; } catch (e) { if (next) break; if (n === 5) { game.toast(e.message, 'warn'); break; } await new Promise(r => setTimeout(r, 500 * n)); } } }
        saving = null;
      })();
    }
    function saveStuff(now) { if (trip) { if (me.ready) keepTrip(now); return; } const t = Date.now(); if (!me.ready || (!now && t - stuffAt < 4000)) return; const d = game.stuff(), s = JSON.stringify(d), key = JSON.stringify({ ...d, player: 0 }); if (key === lastStuff && !now && t - stuffAt < 20000) return; lastStuff = key; stuffAt = t; if (ws && ws.readyState === 1) ws.send(`{"t":"stuff","d":${s}}`); }
    function tick(p, dt) {
      for (const q of me.people.values()) if (q.at && q.to) {
        const far = Math.hypot(q.to[0] - q.at[0], q.to[1] - q.at[1], q.to[2] - q.at[2]), k = far > 12 ? 1 : Math.min(1, dt * 9); q.step = Math.min(far * k, 8 * dt);
        for (let i = 0; i < 3; i++) q.at[i] += (q.to[i] - q.at[i]) * k; let turn = (q.to[3] - q.at[3]) % (Math.PI * 2); if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2; q.at[3] += turn * Math.min(1, dt * 12); q.at[4] = q.to[4]; q.at[5] = q.to[5] || 0; q.walk = (q.walk || 0) + (q.step > dt * 0.4 ? dt * 14 : 0); q.moving = q.step > dt * 0.4;
      }
      const t = Date.now(); if (!me.online) return;
      const now = p.map(v => Math.round(v * 100) / 100), key = now.join(); if (key !== lastSent && t - sentAt > 150) { lastSent = key; sentAt = t; send({ t: 'p', p: now }); }
      saveStuff(false);
    }
    function say(text) { if (text.trim()) send({ t: 'say', m: text }); }
    function stop() { saveStuff(true); stopped = true; clearInterval(beat); me.ready = false; if (ws) ws.close(); }
    function count() { $('friends-count').textContent = me.people.size + 1; }

    function heardSay(l, fresh) {
      const box = $('chat-lines'), row = document.createElement('div'), who = document.createElement('b'); row.className = 'hud-glass rounded-xl px-2.5 py-1 text-xs self-start max-w-full'; who.className = 'text-amber-200'; who.textContent = l.n + ': '; row.append(who, document.createTextNode(l.m)); box.append(row);
      while (box.children.length > 4) box.firstChild.remove(); if (fresh) { const q = me.people.get(l.u); if (q) { q.said = l.m; q.saidAt = Date.now(); } } setTimeout(() => row.remove(), fresh ? 12000 : 6000);
      (me.log || (me.log = [])).push(l); if (me.log.length > 40) me.log.shift();
    }

    // Home again, once your things are safely there
    async function goHome() { game.closeModal(); show(title('Heading home', 'Mind the gate.')); stop(); live = null; game.leftShared(); await saving; enter(trip.home.id, trip.home.name); }
    // From one of your own valleys, or on from one friend's to the next
    async function visitList() {
      let l; try { l = (await api('/visits')).valleys.filter(v => v.id !== id); } catch (e) { game.toast(e.message, 'warn'); return; }
      game.modal(`<div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">🚪 Visit a friend</h2><button id="p-x" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer" aria-label="Close">✕</button></div><div class="space-y-2">${visitRows(l) || `<p class="text-sm text-white/80 leading-relaxed">${NOBODY}</p>`}</div>`);
      $('p-x').addEventListener('click', () => game.closeModal()); document.querySelectorAll('#modal-card .v-visit').forEach(b => b.addEventListener('click', async () => {
        const v = l.find(q => q.id === +b.dataset.id); if (!v || b.disabled || !me.ready) return; b.disabled = true; let d; const home = trip ? trip.home : { id, name };
        if (trip) { keepTrip(true); await saving; try { d = (await api(`/valleys/${home.id}/stuff`)).d; } catch (e) { b.disabled = false; game.toast(e.message, 'warn'); return; } } else d = JSON.parse(JSON.stringify(game.stuff()));
        game.closeModal(); stop(); live = null; game.leftShared(); setOff(v, home, d);
      }));
    }
    function tripPanel() {
      const big = 'py-3 rounded-2xl font-bold text-sm cursor-pointer w-full ';
      game.modal(`<div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">🚪 ${esc(name)}</h2><button id="p-x" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer" aria-label="Close">✕</button></div>
        <p class="text-xs text-white/75 leading-relaxed mb-3">This is ${esc(trip.owner)}'s place. You can water the beds, fish, gather, sign the guest book and chip in for the town. Digging and building are for the people who live here.</p>
        <div class="text-xs text-white/85 mb-3">${me.people.size ? `Here now: ${[...me.people.values()].map(q => esc(q.name)).join(', ')}` : 'Nobody else is about.'}</div>
        <div class="space-y-2"><button id="t-gift" class="${big}bg-white/12 text-white">🎁 Leave a present for ${esc(trip.owner)}</button><button id="t-book" class="${big}bg-white/12 text-white">📒 Sign the guest book</button><button id="t-next" class="${big}bg-white/12 text-white">🚪 Visit somebody else</button><button id="t-home" class="${big}bg-amber-400 text-slate-950">🏡 Go home</button></div>`);
      const at = (i, fn) => $(i).addEventListener('click', fn); at('p-x', () => game.closeModal()); at('t-gift', () => game.giveTo(trip.uid, trip.owner)); at('t-book', () => game.guestBook()); at('t-next', visitList); at('t-home', goHome);
    }
    function leave() { if (trip) { goHome(); return; } game.closeModal(); stop(); live = null; game.leftShared(); toValleys(); }
    // The friends panel: who's here, the invite code, and who may build
    async function panel() {
      if (trip) return tripPanel();
      let v; try { v = await api('/valleys/' + id); } catch (e) { game.toast(e.message, 'warn'); return; }
      const here = new Set([me.uid, ...me.people.keys()]), owner = v.role === 2, small = 'px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ';
      game.modal(`<div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-white">👥 ${esc(v.name)}</h2><button id="p-x" class="text-white/60 hover:text-white text-lg px-1 cursor-pointer" aria-label="Close">✕</button></div>
        ${owner ? `<div class="bg-amber-500/15 border border-amber-400/35 rounded-xl p-3 mb-3 text-xs"><div class="text-white/80 mb-1">Invite code. Friends type this after tapping "Join with a code".</div><div class="flex items-center gap-2 flex-wrap"><b class="font-mono text-xl text-amber-200 select-text">${esc(v.code)}</b><button id="p-copy" class="${small}bg-amber-400 text-slate-950">Copy invite</button><button id="p-new" class="${small}bg-white/12 text-white">New code</button></div></div>` : ''}
        <div class="space-y-1.5 mb-3">${v.people.map(p => `<div class="bg-white/5 border border-white/10 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs flex-wrap"><span><span class="inline-block w-2 h-2 rounded-full mr-1 ${here.has(p.id) ? 'bg-emerald-400' : 'bg-white/25'}"></span><b class="text-white">${esc(p.name)}</b> <span class="text-white/60">${p.role === 2 ? 'owner' : p.role ? 'can build' : 'visiting'}</span></span>${p.id !== me.uid ? `<button data-g="${p.id}" data-n="${esc(p.name)}" class="p-gift ${small}bg-white/12 text-white" aria-label="Give ${esc(p.name)} something">🎁 Give</button>` : ''}${owner && p.role < 2 ? `<span class="flex gap-1"><button data-u="${p.id}" data-r="${p.role ? 0 : 1}" class="p-role ${small}${p.role ? 'bg-white/12 text-white' : 'bg-emerald-500 text-slate-950'}">${p.role ? 'Stop building' : 'Let them build'}</button><button data-u="${p.id}" data-r="" class="p-role ${small}bg-white/12 text-rose-300">Remove</button></span>` : ''}</div>`).join('')}</div>
        ${owner ? `<button id="p-open" class="w-full text-left bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 mb-2 text-xs flex items-center justify-between gap-3 cursor-pointer" role="switch" aria-checked="${v.open}"><span><b class="text-white">Friends can drop by</b><br><span class="text-white/65">People you share a valley with may look around, water and leave presents, even when you're away.</span></span><span class="shrink-0 px-3 py-1.5 rounded-full font-bold ${v.open ? 'bg-emerald-400 text-slate-950' : 'bg-white/15 text-white'}">${v.open ? 'On' : 'Off'}</span></button>` : ''}
        <div class="grid grid-cols-2 gap-1.5 mb-2"><button id="p-visit" class="${small}bg-white/12 text-white w-full py-2.5">🚪 Visit a friend</button><button id="p-book" class="${small}bg-white/12 text-white w-full py-2.5">📒 Guest book</button></div>
        ${owner ? `<button id="p-old" class="${small}bg-white/12 text-white w-full py-2.5 mb-2">🕰️ Go back to an earlier day</button>` : ''}
        <button id="p-look" class="${small}bg-white/12 text-white w-full py-2.5 mb-3">👕 Change your look</button>
        ${me.log && me.log.some(l => l.u !== me.uid) ? `<details class="text-xs text-white/75 mb-3"><summary class="cursor-pointer py-1">Recent chat</summary><div class="space-y-1 mt-1">${me.log.slice(-12).map((l, i) => `<div class="flex justify-between gap-2"><span><b>${esc(l.n)}:</b> ${esc(l.m)}</span>${l.u !== me.uid ? `<button data-w="${esc(l.n)}" data-m="${esc(l.m)}" class="p-report text-rose-300 underline cursor-pointer shrink-0">Report</button>` : ''}</div>`).join('')}</div></details>` : ''}
        <div class="flex justify-between pt-2 border-t border-white/10"><button id="p-leave" class="${LINK}">My valleys</button><button id="p-out" class="${LINK}">Sign out</button>${owner ? `<button id="p-del" class="${LINK} text-rose-300">Delete valley</button>` : `<button id="p-quit" class="${LINK} text-rose-300">Leave for good</button>`}</div>`);
      const go = (el, fn) => el && el.addEventListener('click', async () => { try { await fn(); } catch (e) { game.toast(e.message, 'warn'); } }), q = (s) => document.querySelectorAll('#modal-card ' + s);
      q('.p-gift').forEach(b => b.addEventListener('click', () => game.giveTo(+b.dataset.g, b.dataset.n)));
      go($('p-x'), () => game.closeModal()); go($('p-new'), async () => { await api(`/valleys/${id}/code`, 'POST'); panel(); });
      go($('p-copy'), async () => { const text = `Come play Turnip Bottom with me! ${location.origin} Tap "Join with a code" and enter ${v.code}`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); game.toast('Invite copied!', 'good'); } } catch (_) {} });
      q('.p-role').forEach(b => go(b, async () => { if (b.dataset.r === '' && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really?'; return; } await api(`/valleys/${id}/role`, 'POST', { user: +b.dataset.u, role: b.dataset.r === '' ? null : +b.dataset.r }); panel(); }));
      go($('p-look'), () => game.wardrobe()); go($('p-visit'), visitList); go($('p-old'), async () => { saveStuff(true); game.closeModal(); await earlier(id, name, () => { if (live && live.online) hide(); else enter(id, name); }, true); }); go($('p-book'), () => game.guestBook()); go($('p-open'), async () => { await api(`/valleys/${id}/open`, 'POST', { on: !v.open }); if (!v.open) game.toast('Your gate is open. Friends will find your farm under Visit a friend.', 'good'); panel(); });
      q('.p-report').forEach(b => go(b, async () => { await api('/report', 'POST', { who: b.dataset.w, text: b.dataset.m }); b.textContent = 'Sent'; b.disabled = true; }));
      go($('p-leave'), leave); go($('p-out'), signOut);
      const sure = (b, fn) => go(b, async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really? This can\'t be undone'; return; } await fn(); game.closeModal(); stop(); live = null; game.leftShared(); toValleys(); });
      if ($('p-del')) sure($('p-del'), () => api('/valleys/' + id, 'DELETE')); if ($('p-quit')) sure($('p-quit'), () => api(`/valleys/${id}/leave`, 'POST'));
    }

    // Phones drop connections quietly when the screen sleeps, so keep checking somebody is there
    const check = () => {
      if (stopped || !ws || ws.readyState !== 1) return; const quiet = Date.now() - heard;
      if (quiet > 40000) { const dead = ws; ws = null; try { dead.close(); } catch (_) {} lost(0); } else if (quiet > 12000) ws.send('ping');
    };
    const beat = setInterval(check, 10000); me.check = check;
    open(); return me;
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden && live) live.check(); });
  const newer = (build) => { if (build && build !== __BUILD__) $('update-banner').classList.remove('hidden'); };
  $('update-banner').addEventListener('click', () => { if (live) live.saveStuff(true); setTimeout(() => location.reload(), 150); });
  $('btn-friends').addEventListener('click', () => live && live.panel());
  $('bed-up').addEventListener('click', () => live && live.bed(false));
  const input = $('chat-input'), form = $('chat-form');
  const chat = (open) => { form.classList.toggle('hidden', !open); $('btn-chat').classList.toggle('hidden', open); if (open) input.focus(); else input.blur(); };
  $('btn-chat').addEventListener('click', () => chat(true));
  form.addEventListener('submit', (e) => { e.preventDefault(); if (live) live.say(input.value); input.value = ''; chat(false); });
  input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') chat(false); });
  input.addEventListener('blur', () => setTimeout(() => { if (!input.value) chat(false); }, 150));

  // The ☰ menu
  const leave = () => { if (live) live.leave(); else if (server) { game.save(); if (token) toValleys(); else welcome(); } };
  $('m-btn-home').addEventListener('click', () => { game.closeMenu(); leave(); });
  $('m-btn-out').addEventListener('click', () => { game.closeMenu(); signOut(); });
  const menu = () => { $('m-btn-home').classList.toggle('hidden', !server); $('m-btn-out').classList.toggle('hidden', !(server && token)); $('m-out-label').textContent = `Sign out${user ? ` (${user})` : ''}`; };

  return {
    menu, saveLook, get look() { return look; },
    get server() { return server; },
    openChat: () => live && chat(true),
    // Shows the front door if this copy of the game has a server behind it; otherwise just plays alone
    async start() {
      if (!/^http/.test(location.protocol)) return game.startSolo();
      show(title('Turnip Bottom', 'Waking the turnips...'));
      let ok = false; try { const r = await fetch('/api/health', { signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined }); const o = r.ok ? await r.json() : {}; ok = o.game === 'turnip-bottom'; if (ok) newer(o.build); } catch (_) {}
      server = ok; if (!ok) { solo(); return; }
      if (token) toValleys(); else welcome();
    }
  };
}
