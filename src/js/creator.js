// The character creator: your person stands on a little round of grass that you can spin, with the choices underneath (beside, if the phone is sideways).
// main.js draws the person; this file is the buttons, the spinning and where the camera should be.
import { LOOKS, LOOK_TABS, PARTS, readLook, writeLook, withBody, randomLook } from './looks.js';

const CAMERA = { body: [0.80, 2.35], face: [1.24, 1.05], hair: [1.26, 1.45], clothes: [0.74, 2.12] };      // how high to look, and how much to fit in, on each tab
const CHIP = 'px-3 min-h-10 rounded-xl text-xs font-bold cursor-pointer ';

export function createCreator(G) {
  const box = document.getElementById('creator'), $ = (q) => box.querySelector(q);
  let o = null, tab = 'body', opts = null, first = null, spin = 0, touched = 0, drag = null, at = [...CAMERA.body];

  const look = () => writeLook(o);
  const hidden = (p) => (p === 'pants' && o.outfit === 2) || (p === 'hatcol' && (o.hat === 1 || o.hat === 9)) || (p === 'hair' && o.style === 4 && !o.beard);
  function choices(p) {
    const L = LOOKS[p], list = L.order || L.list.map((_, i) => i);
    if (p === 'body') return `<div class="grid grid-cols-2 gap-2">${list.map(i => `<button data-p="body" data-i="${i}" aria-pressed="${o.body === i}" class="py-3 rounded-2xl text-sm font-bold cursor-pointer ${o.body === i ? 'bg-amber-400 text-slate-950' : 'bg-white/12 text-white'}">${L.list[i]}</button>`).join('')}</div>`;
    return `<div class="flex flex-wrap gap-2">${list.map(i => { const v = L.list[i], on = o[p] === i; return Array.isArray(v)
      ? `<button data-p="${p}" data-i="${i}" aria-label="${v[0]}" aria-pressed="${on}" class="w-10 h-10 rounded-full border-[3px] cursor-pointer ${on ? 'border-amber-300 scale-110' : 'border-white/20'}" style="background:${v[1]}"></button>`
      : `<button data-p="${p}" data-i="${i}" aria-pressed="${on}" class="${CHIP}${on ? 'bg-amber-400 text-slate-950' : 'bg-white/12 text-white'}">${v}</button>`; }).join('')}</div>`;
  }
  function draw() {
    const was = $('#c-list') ? $('#c-list').scrollTop : 0;
    box.innerHTML = `<div id="c-stage" class="cursor-grab" role="img" aria-label="Your character. Drag to turn."></div>
      <div id="c-panel" class="hud-glass rounded-t-3xl flex flex-col">
        <div class="flex items-center justify-between gap-2 px-4 pt-3 pb-2"><h2 class="text-base font-bold text-white">${opts.first ? 'Who are you?' : 'Your look'}</h2><div class="flex gap-2">${opts.first ? '' : `<button data-c="cancel" class="${CHIP}bg-white/12 text-white">Cancel</button>`}<button data-c="dice" class="${CHIP}bg-white/12 text-white">🎲 Surprise me</button><button id="c-done" data-c="done" class="${CHIP}bg-emerald-400 text-slate-950">${opts.first ? 'That\'s me!' : 'Save'}</button></div></div>
        <div class="grid grid-cols-4 gap-1.5 px-4 pb-2" role="tablist">${Object.entries(LOOK_TABS).map(([k, [ic, nm]]) => `<button role="tab" aria-selected="${tab === k}" data-tab="${k}" class="py-2 rounded-xl text-xs font-bold cursor-pointer ${tab === k ? 'bg-white/25 text-white' : 'bg-white/8 text-white/70'}">${ic} ${nm}</button>`).join('')}</div>
        <div id="c-list" class="flex-1 overflow-y-auto px-4 pb-6 pt-1">${PARTS.filter(p => LOOKS[p].tab === tab && !hidden(p)).map(p => `<div class="mb-3.5">${p === 'body' ? '' : `<div class="text-xs font-bold text-amber-200 mb-1.5">${LOOKS[p].name}</div>`}${choices(p)}</div>`).join('')}</div>
      </div>`;
    $('#c-list').scrollTop = was;
  }
  function open(options) {
    opts = options; first = options.look; o = readLook(options.look); tab = 'body'; spin = 0.35; touched = 0; at = [...CAMERA.body]; box.classList.remove('hidden'); document.body.classList.add('creating'); G.opened(); draw();
  }
  function close() { if (!opts) return; opts = null; drag = null; box.classList.add('hidden'); box.innerHTML = ''; document.body.classList.remove('creating'); G.closed(); }
  function finish(l) { const done = opts.done; close(); if (done) done(l); }

  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !opts) return; const d = b.dataset;
    if (d.tab) { tab = d.tab; if (tab === 'face') { spin = 0.2; touched = 0; } draw(); $('#c-list').scrollTop = 0; }
    else if (d.p) { o = d.p === 'body' ? withBody(o, +d.i) : { ...o, [d.p]: +d.i }; if (d.p === 'bag' && +d.i !== 1) { spin = Math.PI * 0.8; touched = performance.now(); } G.sfx('place'); draw(); }
    else if (d.c === 'dice') { o = randomLook(o.body); G.sfx('place'); draw(); }
    else if (d.c === 'cancel') finish(null); else if (d.c === 'done') { G.sfx('found'); finish(look()); }
  });
  box.addEventListener('pointerdown', (e) => { if (e.target.id !== 'c-stage') return; e.preventDefault(); drag = { id: e.pointerId, x: e.clientX, spin }; try { e.target.setPointerCapture(e.pointerId); } catch (_) {} });
  box.addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id) { spin = drag.spin + (e.clientX - drag.x) * 0.012; touched = performance.now(); } });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; });
  window.addEventListener('keydown', (e) => { if (opts && e.code === 'Escape' && !opts.first) finish(null); });

  return {
    open, close, get on() { return !!opts; }, get look() { return look(); }, get first() { return first; },
    // Where to draw, and from where. The camera glides between tabs
    view(dt) {
      const r = $('#c-stage').getBoundingClientRect(), to = CAMERA[tab], k = 1 - Math.exp(-dt * 9); at = at.map((v, i) => v + (to[i] - v) * k);
      return { rect: r, high: at[0], fit: at[1], turn: spin + (touched ? 0 : Math.sin(performance.now() * 0.0007) * 0.28) };
    }
  };
}
