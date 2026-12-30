// Soft music made up as it goes: slow plucked notes over a quiet chord, brighter by day and sleepier at night. Rain gets its own hush.
const CHORDS = { day: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]], night: [[-3, 0, 4, 7], [2, 5, 9, 12], [-5, 0, 2, 7], [-3, 2, 5, 9]] };
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
export function createMusic(getCtx) {
  let on = true, vol = 0.7, timer = null, out = null, rain = null, step = 0, mood = 'day', wet = false; const hz = (n) => 261.6 * 2 ** (n / 12);
  function note(ctx, f, at, long, loud, type = 'triangle') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + 0.05); }
  function tick() {
    const ctx = getCtx(); if (!ctx || ctx.state !== 'running' || document.hidden) return;
    if (!out) { out = ctx.createGain(); out.gain.value = vol * 0.72; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; out.connect(lp); lp.connect(ctx.destination); }
    if (wet && !rain) { const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { v = v * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = v; } rain = ctx.createBufferSource(); rain.buffer = b; rain.loop = true; const g = ctx.createGain(); g.gain.value = 0.10; rain.connect(g); g.connect(ctx.destination); rain.start(); }
    if (!wet && rain) { rain.stop(); rain = null; }
    if (!on || !vol) return; const now = ctx.currentTime + 0.05, chord = CHORDS[mood][Math.floor(step / 8) % 4];
    if (step % 8 === 0) for (const n of chord) note(ctx, hz(n - 12), now, 5.6, 0.018, 'sine');
    if (step % 64 < 52 && Math.random() < (mood === 'day' ? 0.62 : 0.4)) note(ctx, hz(chord[0] % 12 + SCALE[Math.floor(Math.random() * SCALE.length)]), now, 1.7, 0.030); if (step % 4 === 0 && Math.random() < 0.5) note(ctx, hz(chord[step % 3]), now + 0.18, 2.2, 0.020);
    step++;
  }
  return { volume(v) { vol = v; if (out) out.gain.value = v * 0.72; }, set(o) { on = o.on; mood = o.night ? 'night' : 'day'; wet = o.rain; if (!timer) timer = setInterval(tick, 720); } };
}
