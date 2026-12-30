// Shows new players around on their first day: one short hint at a time, a finger pointing at the spot, and a glow on the right button.
// Where you are is state.life.guide: a step number, or 99 when it's over (or never needed).
export function createGuide(G) {
  const el = document.getElementById('guide'), text = document.getElementById('guide-text'), finger = document.getElementById('guide-finger'), next = document.getElementById('guide-ok'); let wait = 0, from = null, glow = null, shown = '', extra = null;
  const L = () => G.state.life, s1 = (i) => L().done.includes('s1') ? 3 : (L().quests.s1 || [])[i] || 0, holding = (id) => G.state.selectedId === id;
  const slot = (id) => `[data-slot="${G.slots().findIndex(s => s.id === id)}"]`;
  const STEPS = [
    { text: 'Welcome! Tap the ground and you\'ll walk there. Or push the round stick.', on: '#joy-zone', done: () => from && Math.hypot(G.player.x - from.x, G.player.z - from.z) > 2.5 },
    { text: 'Drag anywhere on the screen to look around.', done: () => from && Math.abs(G.player.yaw - from.yaw) + Math.abs(G.player.pitch - from.pitch) > 0.45 },
    { text: 'Let\'s make a garden. Pick up your hoe.', on: () => slot('hoe'), done: () => holding('hoe') || s1(0) >= 3 },
    { text: () => `Tap the grass to make garden beds. ${s1(0)} of 3`, at: 'grass', on: () => holding('hoe') ? null : slot('hoe'), done: () => s1(0) >= 3 },
    { text: 'Good digging! Now pick up your seeds.', on: () => slot('seeds'), done: () => holding('seeds') || s1(1) >= 3 },
    { text: () => `Tap each bed to plant a seed. ${s1(1)} of 3`, at: 'bed', on: () => holding('seeds') ? null : slot('seeds'), done: () => s1(1) >= 3 },
    { text: 'They\'re thirsty. Pick up the watering can.', on: () => slot('water'), done: () => holding('water') || s1(2) >= 3 },
    { text: () => `Tap each bed to water it. ${s1(2)} of 3`, at: 'dry', on: () => holding('water') ? null : slot('water'), done: () => s1(2) >= 3 },
    { text: 'Maren wants to see this! Tap 👣, then follow the arrow over the bridge and tap her.', at: 'maren', on: () => holding('walk') ? null : slot('walk'), done: () => L().done.includes('s1') },
    { text: 'That\'s the idea! Your 📖 always shows what to do next, and the 🗺️ shows where everybody is. Water your beds each day, and sleep when it\'s dark.', on: '#btn-town', ok: true }
  ];
  const live = () => L() && !G.visiting() && L().guide !== undefined && L().guide < STEPS.length;
  function light(sel) { const q = sel ? document.querySelector(sel) : null; if (q === glow) return; if (glow) glow.classList.remove('guide-glow'); glow = q; if (q) { q.classList.add('guide-glow'); if (sel.startsWith('[data-slot')) { const h = q.parentElement, a = q.offsetLeft - h.offsetLeft; if (a < h.scrollLeft || a > h.scrollLeft + h.clientWidth - 50) h.scrollLeft = a - 60; } } }
  function hide() { if (!shown) return; shown = ''; el.classList.add('hidden'); finger.classList.add('hidden'); document.body.classList.remove('guided'); light(null); }
  // Is there anything to point at, and where is it on the screen?
  function point(what) {
    const p = what && G.spot(what); if (!p) { finger.classList.add('hidden'); return; } const q = G.screen(p.x, p.y, p.z), w = G.width(), h = G.height(); finger.classList.remove('hidden'); let x, y, turn = 0;
    if (q && q.x > 30 && q.x < w - 30 && q.y > 250 && q.y < h - 230) { x = q.x; y = q.y - 26 - Math.abs(Math.sin(performance.now() / 260)) * 9; } else { const a = Math.atan2(p.x - G.player.x, p.z - G.player.z) - G.player.yaw - Math.PI, sx = -Math.sin(a), sy = -Math.cos(a), k = Math.min((w / 2 - 34) / Math.max(0.01, Math.abs(sx)), (h * 0.22) / Math.max(0.01, Math.abs(sy))); x = w / 2 + sx * k; y = h * 0.50 + sy * k; turn = Math.atan2(sx, -sy) * 180 / Math.PI + 180; }
    finger.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) translate(-50%,-50%) rotate(${turn.toFixed(0)}deg)`;
  }
  function update(dt) {
    if (extra) { extra.left -= dt; if (extra.left <= 0) { extra = null; hide(); } }
    if (!live() || G.busy()) { if (!extra) hide(); return; } const st = STEPS[L().guide]; if (!from || from.step !== L().guide) from = { step: L().guide, x: G.player.x, z: G.player.z, yaw: G.player.yaw, pitch: G.player.pitch };
    if (st.at) point(st.at); else finger.classList.add('hidden');
    if ((wait -= dt) > 0) return; wait = 0.2; if (st.done && st.done()) { L().guide++; from = null; if (L().guide < STEPS.length) G.sfx('found'); G.save(); return; }
    const t = typeof st.text === 'function' ? st.text() : st.text; if (t !== shown) { shown = t; text.textContent = t; next.classList.toggle('hidden', !st.ok); document.getElementById('guide-skip').classList.toggle('hidden', !!st.ok); el.classList.remove('hidden'); document.body.classList.add('guided'); } light(typeof st.on === 'function' ? st.on() : st.on);
  }
  // A one-time hint later on, such as the first evening
  function hint(id, t, on, long = 9) { if (live() || extra || !L() || (L().hints || (L().hints = {}))[id]) return; L().hints[id] = 1; extra = { left: long }; shown = t; text.textContent = t; next.classList.remove('hidden'); document.getElementById('guide-skip').classList.add('hidden'); el.classList.remove('hidden'); document.body.classList.add('guided'); if (on) light(on); }
  const over = () => { if (extra) extra = null; else if (L()) L().guide = 99; hide(); G.save(); };
  next.addEventListener('click', over); document.getElementById('guide-skip').addEventListener('click', over);
  return { update, hint, start() { if (L().guide === undefined) L().guide = L().done.length || s1(0) || G.state.stats.harvested ? 99 : 0; from = null; return L().guide === 0; }, get step() { return L().guide; }, STEPS };
}
