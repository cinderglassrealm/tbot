// Soft music made up as it goes: slow plucked notes over a quiet chord, brighter by day and sleepier at night. Rain gets its own hush.
const CHORDS = { day: [[0, 4, 7, 11], [5, 9, 12, 16], [9, 12, 16, 19], [7, 11, 14, 17]], night: [[-3, 0, 4, 7], [2, 5, 9, 12], [-5, 0, 2, 7], [-3, 2, 5, 9]] };
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
export function createMusic(getCtx) {
  let on = true, vol = 0.7, timer = null, out = null, rain = null, step = 0, mood = 'day', wet = false, band = 0, beat = 0, bandTimer = null; const hz = (n) => 261.6 * 2 ** (n / 12);
  function note(ctx, f, at, long, loud, type = 'triangle') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + 0.05); }
  function tick() {
    const ctx = getCtx(); if (!ctx || ctx.state !== 'running' || document.hidden) return;
    if (!out) { out = ctx.createGain(); out.gain.value = vol * 0.72; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; out.connect(lp); lp.connect(ctx.destination); }
    if (wet && !rain) { const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { v = v * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = v; } rain = ctx.createBufferSource(); rain.buffer = b; rain.loop = true; const g = ctx.createGain(); g.gain.value = 0.10; rain.connect(g); g.connect(ctx.destination); rain.start(); }
    if (!wet && rain) { rain.stop(); rain = null; }
    if (!on || !vol) return; const now = ctx.currentTime + 0.05, chord = CHORDS[mood][Math.floor(step / 8) % 4];
    if (band > 0.25) { step++; return; }      // the band has the floor
    if (step % 8 === 0) for (const n of chord) note(ctx, hz(n - 12), now, 5.6, 0.018, 'sine');
    if (step % 64 < 52 && Math.random() < (mood === 'day' ? 0.62 : 0.4)) note(ctx, hz(chord[0] % 12 + SCALE[Math.floor(Math.random() * SCALE.length)]), now, 1.7, 0.030); if (step % 4 === 0 && Math.random() < 0.5) note(ctx, hz(chord[step % 3]), now + 0.18, 2.2, 0.020);
    step++;
  }
  // The bandstand: a bouncy tune in turns of eight, louder the nearer you are. Bass, a plucked chord on the off-beat, and a melody that remembers itself
  const TUNE = [0, 4, 2, 4, 5, 4, 2, 7, 5, 4, 2, 0, 4, 2, 0, -1], CHANGES = [0, 5, 7, 0];
  function jig() {
    const ctx = getCtx(); if (!ctx || ctx.state !== 'running' || document.hidden || !on || !vol || band <= 0.03 || !out) return; const at = ctx.currentTime + 0.04, bar = Math.floor(beat / 8), root = CHANGES[bar % 4], k = band;
    if (beat % 4 === 0) note(ctx, hz(root - 24), at, 0.34, 0.075 * k, 'triangle'); if (beat % 4 === 2) for (const n of [0, 4, 7]) note(ctx, hz(root + n - 12), at, 0.16, 0.016 * k, 'square');
    const m = TUNE[(beat + (bar % 8 > 3 ? 5 : 0)) % 16]; if (beat % 8 !== 7 && m >= 0) note(ctx, hz(root + m + 12), at, 0.24, 0.040 * k, 'triangle'); beat++;
  }
  return { get band() { return band; }, volume(v) { vol = v; if (out) out.gain.value = v * 0.72; }, set(o) { on = o.on; mood = o.night ? 'night' : 'day'; wet = o.rain; band = o.band || 0; if (band > 0.03 && !bandTimer) bandTimer = setInterval(jig, 175); if (band <= 0.03 && bandTimer) { clearInterval(bandTimer); bandTimer = null; } if (!timer) timer = setInterval(tick, 720); } };
}
