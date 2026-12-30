// How the game looks, sounds and handles on this device: the Settings screen, buzzing, and easing off when a phone struggles.
// Kept on the device, not with the account, because a phone and a computer want different things.
const KEY = 'tb_settings', TEXT = [1, 1.13, 1.28];
const START = { quality: 'auto', auto: null, text: 0, lefty: false, buzz: true, music: 70, sfx: 80, look: 100, saver: false };
export const QUALITY = ['low', 'mid', 'high', 'best'];

// Watches how long each picture takes. Drops a step after a few slow seconds; tries one step up again after a long smooth spell, but only twice
export function createTuner(level, top = 3) {
  let sum = 0, n = 0, slow = 0, fine = 0, tries = 0, rest = 3;
  return {
    get level() { return level; }, set(l) { level = l; slow = fine = 0; rest = 3; },
    // dt in seconds. Gives the new level when it changes, otherwise null
    feed(dt) {
      if (dt <= 0 || dt > 0.5) return null; if (rest > 0) { rest -= dt; return null; } sum += dt; n++; if (sum < 1.5) return null; const each = sum / n; sum = n = 0;
      if (each > 0.030) { fine = 0; if (++slow >= 3 && level > 0) { level--; slow = 0; rest = 3; return level; } } else { slow = 0; if (each < 0.0185) { if (++fine >= 24 && level < top && tries < 2) { tries++; level++; fine = 0; rest = 3; return level; } } else fine = 0; }
      return null;
    }
  };
}

export function createSettings(G) {
  let v = { ...START }; try { const old = JSON.parse(localStorage.getItem(KEY) || 'null'); if (old && typeof old === 'object') v = { ...START, ...old }; else if (localStorage.getItem('tb_music') === '0') v.music = 0; } catch (_) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {} }, small = Math.min(window.innerWidth, window.innerHeight) < 560;
  const tuner = createTuner(QUALITY.includes(v.quality) ? QUALITY.indexOf(v.quality) : Number.isInteger(v.auto) ? Math.max(0, Math.min(3, v.auto)) : small ? 2 : 3);
  const buzzes = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' && small;
  function apply() {
    const b = document.body.classList; b.toggle('lefty', v.lefty); b.toggle('plain', tuner.level < 3); document.documentElement.style.setProperty('--ui', TEXT[v.text] || 1);
    G.quality(tuner.level); G.volume(v.music / 100, v.sfx / 100);
  }
  const BUZZ = { bite: [40, 50, 40], hurt: 70, treasure: [20, 40, 20, 40, 60], level: [25, 40, 45], gem: 25, dig: 12, catch: [20, 30, 50] };
  const seg = (k, list, on) => `<div class="flex gap-1 mt-1.5">${list.map(([id, t]) => `<button data-s="${k}|${id}" class="flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${String(on) === String(id) ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white'}">${t}</button>`).join('')}</div>`;
  const slide = (k, name, lo, hi) => `<label class="block bg-white/6 rounded-2xl px-3 py-2.5"><span class="flex justify-between text-xs"><b class="text-white">${name}</b><span id="s-${k}" class="text-white/70">${v[k]}%</span></span><input type="range" data-r="${k}" min="${lo}" max="${hi}" step="5" value="${v[k]}" class="w-full accent-amber-400 h-7"></label>`;
  const flip = (k, name, text) => `<button data-s="${k}|flip" role="switch" aria-checked="${v[k]}" class="w-full text-left bg-white/6 rounded-2xl px-3 py-2.5 flex items-center justify-between gap-3 cursor-pointer"><span class="text-xs"><b class="text-white">${name}</b><br><span class="text-white/70 text-[11px]">${text}</span></span><span class="shrink-0 w-11 h-6 rounded-full p-0.5 ${v[k] ? 'bg-emerald-400' : 'bg-white/20'}"><span class="block w-5 h-5 rounded-full bg-white ${v[k] ? 'ml-5' : ''}"></span></span></button>`;
  function open() {
    const top = G.scroll();
    G.modal(`<div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-amber-200">⚙️ Settings</h2><button data-s="close|1" aria-label="Close" class="text-white/70 hover:text-white text-lg px-2 cursor-pointer">✕</button></div><div id="settings" class="space-y-1.5">
      ${slide('music', '🎵 Music', 0, 100)}${slide('sfx', '🔊 Sounds', 0, 100)}
      <div class="bg-white/6 rounded-2xl px-3 py-2.5"><b class="text-white text-xs">🔎 Text size</b>${seg('text', [[0, 'Normal'], [1, 'Big'], [2, 'Bigger']], v.text)}</div>
      <div class="bg-white/6 rounded-2xl px-3 py-2.5"><b class="text-white text-xs">🖼️ Picture</b><div class="text-white/70 text-[11px]">${v.quality === 'auto' ? `Automatic keeps it smooth. Right now: ${['simple', 'medium', 'good', 'best'][tuner.level]}.` : 'Pick a lower one if the game stutters or the phone gets hot.'}</div>${seg('quality', [['auto', 'Auto'], ['low', 'Simple'], ['mid', 'Medium'], ['high', 'Good'], ['best', 'Best']], v.quality)}</div>
      ${flip('saver', '🔋 Save battery', 'Draws half as often. Less smooth, much cooler.')}${flip('lefty', '🫲 Left-handed', 'Swaps the walking stick and the buttons.')}${buzzes ? flip('buzz', '📳 Buzz', 'A little shake when a fish bites or something bonks you.') : ''}
      ${slide('look', '👀 Looking around speed', 40, 200)}
      <button data-s="touch|1" class="w-full text-left bg-white/6 rounded-2xl px-3 py-2.5 text-xs text-white font-bold cursor-pointer">🕹️ On-screen stick: ${G.touchShown() ? 'showing' : 'hidden'}</button></div>`);
    const card = document.getElementById('settings').parentElement; G.scroll(top);
    card.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { const [k, x] = b.dataset.s.split('|'); if (k === 'close') return G.close(); if (k === 'touch') { G.toggleTouch(); return open(); } set(k, x === 'flip' ? !v[k] : k === 'text' ? +x : x); open(); }));
    card.querySelectorAll('[data-r]').forEach(r => r.addEventListener('input', () => { set(r.dataset.r, +r.value); document.getElementById('s-' + r.dataset.r).textContent = r.value + '%'; }));
  }
  function set(k, x) { v[k] = x; if (k === 'quality') { if (x === 'auto') { v.auto = null; tuner.set(small ? 2 : 3); } else tuner.set(QUALITY.indexOf(x)); } if (k === 'buzz' && x) buzz('level'); keep(); apply(); }
  function buzz(what) { if (!v.buzz || !buzzes) return; try { navigator.vibrate(BUZZ[what] || 20); } catch (_) {} }
  return { open, set, buzz, apply, get v() { return v; }, get level() { return tuner.level; }, get lookSpeed() { return v.look / 100; }, feed(dt) { if (v.quality !== 'auto') return; const l = tuner.feed(dt); if (l !== null) { v.auto = l; keep(); apply(); } } };
}
