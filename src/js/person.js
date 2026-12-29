// Draws a person (players and villagers): body, face, hair, clothes, hat and bag, all made from smooth shapes.
// The shapes for each look are worked out once and stay on the graphics chip; every frame just says where they go (arms and legs swing from the shoulder and hip).
// In here a person stands at 0,0,0 facing -z. Everything is in blocks; a person is about 1.6 tall.

const PI = Math.PI, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dark = (c, k) => c.map(v => v * k), unit = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const KNEE = 0.255, HEAD = 1.27, HX = 0.285, HY = 0.27, HZ = 0.265, INK = [0.17, 0.12, 0.12], WHITE = [0.99, 0.98, 0.96];

export function createPeople(U, V) {
  let fine = 1;                                                                                    // 1 up close, less for people far away
  const seg = (n) => Math.max(5, Math.round(n * fine)), vert = (o, p, n, c, g) => o.push(p[0], p[1], p[2], n[0], n[1], n[2], U, V, c[0], c[1], c[2], g, 4);      // 4 = a person: the shader keeps their shady side warm
  function tri(o, a, b, c, na, nb, nc, col, g = 0) {                                                 // turns itself to face the way its normals point
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    if (x * x + y * y + z * z < 1e-14) return; const out = x * (na[0] + nb[0] + nc[0]) + y * (na[1] + nb[1] + nc[1]) + z * (na[2] + nb[2] + nc[2]) >= 0;
    vert(o, a, na, col, g); if (out) { vert(o, b, nb, col, g); vert(o, c, nc, col, g); } else { vert(o, c, nc, col, g); vert(o, b, nb, col, g); }
  }
  // Joins rows of points into a skin. color(i, j) picks the color of each little square
  function skin(o, P, N, color, g = 0) {
    for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < P[i].length; j++) { const c = typeof color === 'function' ? color(i, j) : color; if (!c) continue; tri(o, P[i][j], P[i][j + 1], P[i + 1][j], N[i][j], N[i][j + 1], N[i + 1][j], c, g); tri(o, P[i][j + 1], P[i + 1][j + 1], P[i + 1][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j], c, g); }
  }
  function ball(o, c, r, col, rings = 7, segs = 10, g = 0) {
    rings = Math.max(4, Math.round(rings * fine)); segs = seg(segs); const P = [], N = [];
    for (let i = 0; i <= rings; i++) { const t = i / rings * PI, p = [], n = []; for (let j = 0; j <= segs; j++) { const a = j / segs * PI * 2, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; p.push([c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]]); n.push(unit([d[0] / r[0], d[1] / r[1], d[2] / r[2]])); } P.push(p); N.push(n); }
    skin(o, P, N, col, g);
  }
  const curve = (pts, n) => { const out = [], m = pts.length - 1; for (let i = 0; i <= n; i++) { const f = i / n * m, k = Math.min(m - 1, Math.floor(f)), t = f - k, a = pts[Math.max(0, k - 1)], b = pts[k], c = pts[k + 1], d = pts[Math.min(m, k + 2)]; out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } return out; };
  // A tube through points [x, y, z, thickness], round at the ends, or cut straight across at the far end (sleeves, hems)
  function tube(o, pts, col, segs = 8, steps = 0, cut = false) {
    segs = seg(segs); let q = steps ? curve(pts, Math.max(2, Math.round(steps * fine))).map(p => [p[0], p[1], p[2], Math.max(0.002, p[3])]) : pts;
    const along = q.map((_, i) => unit([0, 1, 2].map(k => q[Math.min(q.length - 1, i + 1)][k] - q[Math.max(0, i - 1)][k]))), rows = [], cap = (p, t, s, i) => { const a = i / 2 * PI / 2; return [[p[0] + t[0] * p[3] * Math.sin(a) * s, p[1] + t[1] * p[3] * Math.sin(a) * s, p[2] + t[2] * p[3] * Math.sin(a) * s, p[3] * Math.cos(a)], t, s * Math.sin(a)]; };
    for (let i = 2; i > 0; i--) rows.push(cap(q[0], along[0], -1, i)); q.forEach((p, i) => rows.push([p, along[i], 0])); const e = q.length - 1; if (cut) rows.push([q[e], along[e], 0.98], [[q[e][0], q[e][1], q[e][2], q[e][3] * 0.5], along[e], 0.98]); else for (let i = 1; i <= 2; i++) rows.push(cap(q[e], along[e], 1, i));
    let side = Math.abs(along[0][1]) < 0.8 ? [0, 1, 0] : [0, 0, 1]; const P = [], N = [];
    for (const [p, t, lean] of rows) {
      const d = side[0] * t[0] + side[1] * t[1] + side[2] * t[2]; side = unit([side[0] - t[0] * d, side[1] - t[1] * d, side[2] - t[2] * d]); const up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]], pr = [], nr = [], flat = Math.sqrt(1 - lean * lean);
      for (let j = 0; j <= segs; j++) { const a = j / segs * PI * 2, c = Math.cos(a), s = Math.sin(a), n = [0, 1, 2].map(k => side[k] * c + up[k] * s); pr.push([0, 1, 2].map(k => p[k] + n[k] * p[3])); nr.push([0, 1, 2].map(k => n[k] * flat + t[k] * lean)); } P.push(pr); N.push(nr);
    }
    skin(o, P, N, col);
  }
  // Something turned on a lathe: rows of [height, half width, half depth]. Angle 0 is the front. from/to leave a gap (an open jacket); back draws the inside too
  function lathe(o, rows, col, { segs = 20, from = -PI, to = PI, edge = null, grow = 0, back = false, cy = 0, wave = null, g = 0 } = {}) {
    segs = seg(segs * (to - from) / (2 * PI) + 1); const P = [], N = [];
    rows.forEach(([y, rx, rz], i) => { const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)], dy = b[0] - a[0], s = Math.abs(dy) < 1e-5 ? (b[1] > a[1] ? -40 : 40) * (dy < 0 ? -1 : 1) : -(b[1] - a[1]) / dy, p = [], n = [];
      const [lo, hi] = edge ? edge(y) : [from, to];
      for (let j = 0; j <= segs; j++) { const t = mix(lo, hi, j / segs), w = wave ? wave(t, i / (rows.length - 1)) : 0; p.push([Math.sin(t) * (rx + grow + w), y + cy, -Math.cos(t) * (rz + grow + w)]); n.push(unit([Math.sin(t), s, -Math.cos(t)])); } P.push(p); N.push(n); });
    const paint = typeof col === 'function' ? (i, j) => col((rows[i][0] + rows[i + 1][0]) / 2, mix(from, to, (j + 0.5) / segs), Math.min(j, segs - 1 - j)) : col; skin(o, P, N, paint, g);
    if (back) skin(o, P, N.map(r => r.map(n => n.map(v => -v))), (i, j) => { const c = typeof paint === 'function' ? paint(i, j) : paint; return c && dark(c, 0.72); }, g);
  }

  // ---------------------------------------------------------------- the face is drawn right on the round of the head, in thin layers
  const face = (u, v, lift) => { const z = -HZ * Math.sqrt(Math.max(0.03, 1 - (u / HX) ** 2 - (v / HY) ** 2)), k = 1 + lift / 0.28; return [[u * k, HEAD + v * k, z * k], unit([u / HX ** 2, v / HY ** 2, z / HZ ** 2])]; };
  function dot(o, u, v, ru, rv, layer, col, { turn = 0, from = 0, to = PI * 2, g = 0, segs = 16 } = {}) {
    segs = seg(segs); const at = (a) => { const x = Math.cos(a) * ru, y = Math.sin(a) * rv; return face(u + x * Math.cos(turn) - y * Math.sin(turn), v + x * Math.sin(turn) + y * Math.cos(turn), 0.003 + layer * 0.0028); }, mid = (from + to) / 2, whole = to - from > 6.2, c = whole ? face(u, v, 0.003 + layer * 0.0028) : at(from);
    for (let i = whole ? 0 : 1; i < segs; i++) { const [a, na] = at(mix(from, to, i / segs)), [b, nb] = at(mix(from, to, (i + 1) / segs)); tri(o, c[0], a, b, c[1], na, nb, col, g); }
  }
  function line(o, pts, w, layer, col, n = 10, blunt = 0.35) {
    n = Math.max(3, Math.round(n * fine)); const q = curve(pts, n), P = [], N = [];
    q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n, r = w * mix(blunt, 1, Math.sqrt(Math.max(0, Math.sin(t * PI)))), nx = -(b[1] - a[1]) / d * r, ny = (b[0] - a[0]) / d * r, [l, nl] = face(p[0] + nx, p[1] + ny, 0.003 + layer * 0.0028), [m, nm] = face(p[0] - nx, p[1] - ny, 0.003 + layer * 0.0028); P.push([l, m]); N.push([nl, nm]); }); skin(o, P, N, col);
  }
  function eye(o, side, kind, f) {
    const x = 0.108 * side, y = -0.012, big = kind === 2 ? 1.2 : 1, iris = f.eyecol, happy = kind === 4 || (kind === 7 && side > 0), brow = blend(f.hair, INK, 0.35), skinDark = blend(f.skin, [0.55, 0.3, 0.25], 0.22);
    if (happy) line(o, [[x - 0.042, y - 0.012], [x, y + 0.026], [x + 0.042, y - 0.012]], 0.0085, 1, INK);
    else if (kind === 3) { dot(o, x, y, 0.024, 0.032, 1, INK); dot(o, x + 0.007, y + 0.011, 0.007, 0.009, 2, WHITE, { g: 0.5, segs: 8 }); }
    else {
      dot(o, x, y, 0.043 * big, 0.053 * big, 0, INK); dot(o, x, y - 0.002, 0.038 * big, 0.047 * big, 1, WHITE); dot(o, x - 0.004 * side, y - 0.004, 0.029 * big, 0.039 * big, 2, dark(iris, 0.62)); dot(o, x - 0.004 * side, y - 0.011, 0.024 * big, 0.029 * big, 3, blend(iris, WHITE, 0.12)); dot(o, x - 0.004 * side, y - 0.004, 0.014 * big, 0.020 * big, 4, INK, { segs: 12 });
      dot(o, x + 0.008, y + 0.014, 0.0105 * big, 0.0125 * big, 5, WHITE, { g: 0.6, segs: 10 }); if (kind === 2) dot(o, x - 0.013, y - 0.019, 0.006, 0.007, 5, WHITE, { g: 0.6, segs: 8 });
      if (kind === 5) { dot(o, x, y, 0.046, 0.056, 6, skinDark, { from: 0, to: PI }); line(o, [[x - 0.045, y], [x, y - 0.003], [x + 0.045, y]], 0.0065, 7, INK); }
      else if (kind === 6) line(o, [[x - 0.047 * side, y + 0.022], [x, y + 0.043], [x + 0.047 * side, y + 0.046]], 0.0125, 6, INK);
      else line(o, [[x - 0.041 * big, y + 0.018], [x, y + 0.052 * big], [x + 0.041 * big, y + 0.018]], f.body ? 0.0085 : 0.0065, 6, INK);
      if (kind === 1 || (f.body && kind !== 5 && kind !== 6)) for (const [a, b, c, d] of [[0.036, 0.026, 0.063, 0.040], [0.041, 0.010, 0.066, 0.016]]) line(o, [[x + a * side * big, y + b * big], [x + (a + c) / 2 * side * big, y + (b + d) / 2 * big - 0.003], [x + c * side * big, y + d * big]], kind === 1 ? 0.0055 : 0.004, 6, INK, 4, 0.2);
    }
    const w = f.body ? 0.0062 : 0.0098, by = y + (kind === 2 ? 0.095 : 0.086), slant = kind === 6 ? -0.024 : 0.006; line(o, [[x - 0.040 * side, by + slant], [x, by + 0.010], [x + 0.044 * side, by + (kind === 6 ? 0.012 : -0.004)]], w, 1, brow, 8, 0.3);
  }
  function shutEye(o, side) { const x = 0.108 * side, y = -0.018; line(o, [[x - 0.042, y + 0.006], [x, y - 0.012], [x + 0.042, y + 0.006]], 0.0075, 1, INK, 8); }
  function mouth(o, kind, f) {
    const y = -0.128, c = blend(f.skin, [0.45, 0.12, 0.12], 0.62), inside = [0.48, 0.14, 0.16], tongue = [0.93, 0.48, 0.50];
    if (kind === 0) line(o, [[-0.036, y + 0.008], [0, y - 0.010], [0.036, y + 0.008]], 0.0065, 1, c);
    else if (kind === 1) { dot(o, 0, y + 0.012, 0.050, 0.046, 1, inside, { from: PI, to: PI * 2 }); dot(o, 0, y + 0.012, 0.043, 0.017, 2, WHITE, { from: PI, to: PI * 2 }); dot(o, 0, y - 0.022, 0.022, 0.010, 2, tongue, { segs: 10 }); }
    else if (kind === 2) { line(o, [[-0.042, y + 0.008], [-0.021, y - 0.010], [0, y + 0.008]], 0.0062, 1, c); line(o, [[0, y + 0.008], [0.021, y - 0.010], [0.042, y + 0.008]], 0.0062, 1, c); }
    else if (kind === 3) line(o, [[-0.026, y], [0, y - 0.001], [0.026, y]], 0.006, 1, c);
    else if (kind === 4) line(o, [[-0.030, y - 0.006], [0.006, y - 0.006], [0.040, y + 0.016]], 0.0065, 1, c);
    else if (kind === 5) { dot(o, 0.014, y - 0.006, 0.017, 0.027, 1, tongue, { from: PI, to: PI * 2 }); line(o, [[-0.036, y + 0.006], [0, y - 0.008], [0.036, y + 0.006]], 0.0065, 2, c); }
    else if (kind === 6) { const l = blend(f.skin, [0.80, 0.20, 0.28], 0.68); dot(o, -0.013, y + 0.005, 0.020, 0.010, 1, l, { turn: 0.18, segs: 12 }); dot(o, 0.013, y + 0.005, 0.020, 0.010, 1, l, { turn: -0.18, segs: 12 }); dot(o, 0, y - 0.006, 0.026, 0.0125, 1, blend(l, WHITE, 0.12), { segs: 14 }); line(o, [[-0.034, y + 0.004], [0, y - 0.002], [0.034, y + 0.004]], 0.003, 2, dark(l, 0.6)); }
    else { dot(o, 0, y - 0.004, 0.019, 0.024, 1, inside); dot(o, 0, y - 0.014, 0.011, 0.009, 2, tongue, { segs: 10 }); }
  }
  function extras(o, kind, f) {
    const pink = blend(f.skin, [0.95, 0.36, 0.38], 0.42);
    for (const s of [-1, 1]) { dot(o, 0.175 * s, -0.082, kind === 2 ? 0.044 : 0.034, kind === 2 ? 0.029 : 0.019, 0, kind === 2 ? pink : blend(f.skin, pink, 0.5)); if (kind === 1) for (const [a, b] of [[0.150, -0.066], [0.178, -0.058], [0.164, -0.090], [0.196, -0.084], [0.060, -0.058], [0.036, -0.072]]) dot(o, a * s, b, 0.0062, 0.0058, 1, blend(f.skin, [0.55, 0.26, 0.14], 0.55), { segs: 7 }); }
    if (kind >= 3 && kind <= 5) {
      const frame = kind === 5 ? [0.13, 0.12, 0.15] : kind === 4 ? [0.20, 0.17, 0.20] : [0.72, 0.52, 0.24], z = -HZ - 0.022, y = HEAD - 0.014, round = kind === 3, w = round ? 0.068 : 0.070, h = round ? 0.068 : 0.054;
      for (const s of [-1, 1]) {
        const pts = [], n = 16; for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, c = Math.cos(a), q = Math.sin(a), p = round ? 1 : 0.42, sx = Math.sign(c) * Math.abs(c) ** p, sy = Math.sign(q) * Math.abs(q) ** p; pts.push([s * 0.108 + sx * w, y + sy * h, z + Math.abs(s * 0.108 + sx * w) * 0.22, 0.0085]); }
        tube(o, pts, frame, 6); if (kind === 5) { const N = [0, 0.15, -1]; for (let i = 0; i < n; i++) tri(o, [s * 0.108, y, z + 0.004], pts[i], pts[i + 1], N, N, N, [0.16, 0.17, 0.24]); }
        tube(o, [[s * (0.108 + w), y + 0.010, z + 0.042, 0.008], [s * 0.262, y + 0.014, -0.115, 0.008], [s * (HX + 0.012), y + 0.004, 0.03, 0.008]], frame, 5);
      }
      tube(o, [[-0.042, y + 0.012, z + 0.006, 0.008], [0, y + 0.022, z - 0.004, 0.008], [0.042, y + 0.012, z + 0.006, 0.008]], frame, 5);
    }
    if (kind === 6) { const c = [0.96, 0.80, 0.62]; line(o, [[-0.034, -0.050], [0, -0.055], [0.034, -0.062]], 0.0135, 7, c, 6, 0.8); dot(o, 0, -0.056, 0.010, 0.010, 8, blend(c, WHITE, 0.55), { segs: 8 }); }
    if (kind === 7) { const c = [1, 0.80, 0.28], cu = 0.178, cv = -0.082; for (let i = 0; i < 5; i++) { const a = PI / 2 + i * PI * 0.4, p = (r, b) => face(cu + Math.cos(b) * r * 0.9, cv + Math.sin(b) * r, 0.012), m = p(0, 0), t = p(0.036, a), l = p(0.015, a - 0.63), r = p(0.015, a + 0.63); tri(o, m[0], l[0], t[0], m[1], l[1], t[1], c, 0.25); tri(o, m[0], t[0], r[0], m[1], t[1], r[1], c, 0.25); } }
  }

  // ---------------------------------------------------------------- hair. "round" is the way round the head (0 front, 3.14 back), "down" is how far from the top
  const onHead = (round, down, out) => { const s = Math.sin(down), n = [Math.sin(round) * s, Math.cos(down), -Math.cos(round) * s]; return [[n[0] * (HX + out), HEAD + n[1] * (HY + out), n[2] * (HZ + out)], n]; };
  // A smooth cap of hair: hem(round) is how far down it goes, thick(round, down) how far it stands off, hang(round) how much falls straight down after that
  function mop(o, hem, thick, col, { hang = null, flare = 0, curl = null } = {}) {
    const m = seg(42), rows = Math.max(5, Math.round(10 * fine)), P = [], N = [];
    for (let i = 0; i <= rows; i++) { const p = [], n = []; for (let j = 0; j <= m; j++) { const a = j / m * PI * 2 - PI, d = hem(Math.abs(a), a) * i / rows, [q, w] = onHead(a, d, thick(Math.abs(a), d)); p.push(q); n.push(w); } P.push(p); N.push(n); }
    if (!hang) { const p = [], n = []; for (let j = 0; j <= m; j++) { const a = j / m * PI * 2 - PI, d = hem(Math.abs(a), a), [q, w] = onHead(a, d + 0.05, -0.006); p.push(q); n.push(unit([w[0] * 0.5, -0.9, w[2] * 0.5])); } P.push(p); N.push(n); skin(o, P, N, col); return; }
    const drops = Math.max(4, Math.round(7 * fine)), top = P.length - 1; for (let i = 1; i <= drops; i++) { const t = i / drops, p = [], n = []; for (let j = 0; j <= m; j++) { const a = j / m * PI * 2 - PI, l = hang(Math.abs(a)), b = P[top][j], out = (flare * t + (curl ? curl(t, a) : 0)) * (l > 0.02 ? 1 : 0), x = Math.sin(a), z = -Math.cos(a); p.push([b[0] + x * out, b[1] - l * t, b[2] + z * out]); n.push(unit([x, 0.1, z])); } P.push(p); N.push(n); }
    skin(o, P, N, col); skin(o, P.slice(top), N.slice(top).map(r => r.map(n => [-n[0], -n[1], -n[2]])), dark(typeof col === 'function' ? col(0, 0) : col, 0.62));
  }
  // One lock of hair lying along the head, from one spot to another
  const strand = (o, a0, d0, a1, d1, w, out, col, tip = 0.25) => { const pts = []; for (let i = 0; i <= 4; i++) { const t = i / 4, [p] = onHead(mix(a0, a1, t), mix(d0, d1, t), out * (0.5 + Math.sin(Math.min(1, t * 1.15) * PI) * 0.6)); pts.push([...p, w * mix(1, tip, ease(0.35, 1, t))]); } tube(o, pts, col, 7, 6); };
  const spike = (o, a, d, len, w, col, tilt = [0, 0, 0]) => { const [p, n] = onHead(a, d, 0.01), e = [0, 1, 2].map(k => p[k] + n[k] * len + tilt[k]), m = [0, 1, 2].map(k => p[k] + n[k] * len * 0.55 + tilt[k] * 0.3); tube(o, [[...p, w], [...m, w * 0.72], [...e, 0.008]], col, 7, 4); };
  const front = (line, side, back) => (r) => r < 1.75 ? mix(line, side, ease(0.62, 1.2, r)) : mix(side, back, ease(1.75, 2.35, r));

  function hair(o, f, covered) {
    const c = f.hair, deep = dark(c, 0.86), hi = blend(c, [1, 0.94, 0.85], 0.10), s = f.style, tie = blend(f.shirt, WHITE, 0.1), streaks = (i, j) => [c, deep, c, hi, c, c, deep][j % 7];
    if (s === 4) return;                                                                          // bald
    if (s === 3 || (s === 7 && !covered)) { mop(o, front(0.98, 1.55, 2.0), () => 0.010, blend(c, f.skin, s === 7 ? 0.42 : 0.22)); if (s === 7) for (let i = 0; i < 9; i++) { const t = i / 8, d = mix(-0.62, 1.55, t); spike(o, d < 0 ? 0 : PI, Math.abs(d), 0.17 + Math.sin(t * PI) * 0.05, 0.052, i % 2 ? c : hi, [0, 0.01, 0.03]); } return; }
    if (s === 6) { if (covered) { for (const q of [-1, 1]) ball(o, [q * 0.24, HEAD - 0.02, 0.08], [0.15, 0.17, 0.19], c, 8, 12); ball(o, [0, HEAD - 0.02, 0.19], [0.25, 0.19, 0.17], c, 8, 12); return; } mop(o, front(0.92, 1.62, 2.15), (r, d) => 0.135 + 0.014 * Math.sin(r * 9) * Math.sin(d * 11) - 0.05 * ease(1.1, 2.2, d) - 0.035 * (1 - ease(0.4, 1.2, r)) * ease(0.5, 0.9, d), c); return; }
    if (s === 5) { mop(o, front(0.95, 1.6, 2.1), () => 0.022, deep); const n = 62; for (let i = 0; i < n; i++) { const d = Math.acos(1 - 1.42 * (i + 0.5) / n), a = i * 2.39996, r = Math.abs(((a + PI) % (PI * 2)) - PI); if (d > front(1.02, 1.6, 2.05)(r) || (covered && d < 1.05)) continue; const [p] = onHead(a, d, 0.035); ball(o, p, [0.058, 0.056, 0.058], [c, hi, deep][i % 3], 5, 7); } return; }

    const long = s === 9 || s === 10, bob = s === 8, tied = s >= 11, lift = covered ? 0.018 : 0.034;
    if (long || bob) mop(o, (r) => mix(1.0, 1.55, ease(0.55, 1.05, r)), (r, d) => lift + 0.006 * ease(1, 1.5, d), streaks, bob
      ? { hang: (r) => 0.17 * ease(0.80, 1.25, r) + 0.02 * ease(1.6, 2.6, r), flare: 0.012, curl: (t) => 0.02 * Math.sin(t * PI) - 0.018 * ease(0.7, 1, t) }
      : { hang: (r) => (s === 9 ? 0.44 : 0.40) * ease(0.86, 1.5, r) + 0.08 * ease(1.7, 2.8, r), flare: 0.028, curl: s === 10 ? (t, a) => 0.022 * Math.sin(t * 13) * ease(0, 0.25, t) + 0.010 * Math.sin(a * 11) * t : (t, a) => 0.006 * Math.sin(a * 13) * ease(0.1, 0.6, t) });
    else mop(o, tied ? front(0.92, 1.42, 1.95) : front(0.94, 1.56, 2.36), (r, d) => (tied ? 0.022 : lift) + (tied ? 0 : 0.012 * ease(0.2, 0.9, d) * (1 - ease(1.2, 2, d))), streaks);

    // Fringe and loose locks (a bandana holds them all back)
    const lock = f.hat === 2 ? () => {} : strand;
    if (s === 0) for (const [a, b, w] of [[-0.5, -0.86, 0.052], [-0.2, -0.46, 0.056], [0.1, -0.06, 0.058], [0.34, 0.34, 0.055], [0.55, 0.74, 0.050]]) lock(o, a * 0.7 + 0.1, covered ? 1.0 : 0.30, b, 1.20, w, 0.030, b > 0.2 ? hi : c);
    if (s === 1) { for (const [a, b, d, w] of [[-0.4, -0.92, 1.36, 0.050], [-0.2, -0.52, 1.24, 0.052], [0.05, -0.12, 1.32, 0.050], [0.3, 0.30, 1.20, 0.052], [0.5, 0.70, 1.34, 0.050], [0.7, 1.05, 1.40, 0.046]]) lock(o, a, covered ? 1.0 : 0.35, b, d, w, 0.034, w > 0.05 ? hi : c, 0.12); if (!covered) for (const [a, d, l] of [[0, 0.15, 0.13], [1.2, 0.5, 0.12], [-1.3, 0.5, 0.13], [2.3, 0.6, 0.13], [-2.4, 0.65, 0.12], [PI, 0.35, 0.14], [0.7, 0.55, 0.11], [-0.7, 0.5, 0.11], [1.7, 1.0, 0.10], [-1.7, 1.0, 0.10], [2.7, 1.15, 0.12], [-2.8, 1.2, 0.12]]) spike(o, a, d, l, 0.062, a > 0 ? c : hi, [0.02, 0.01, 0.02]); }
    if (s === 2) { for (const [a, b, d, w] of [[-0.55, 0.35, 1.02, 0.060], [-0.60, 0.72, 1.16, 0.060], [-0.72, 1.05, 1.32, 0.054], [-0.35, 0.10, 0.92, 0.056]]) lock(o, a, covered ? 1.0 : 0.34, b, d, w, 0.046, w > 0.055 ? hi : c, 0.3); lock(o, -0.7, covered ? 1.0 : 0.4, -1.12, 1.30, 0.046, 0.026, c); }
    if (bob) for (let i = -3; i <= 3; i++) lock(o, i * 0.10, covered ? 1.0 : 0.35, i * 0.235, 1.20 - Math.abs(i) * 0.01, 0.050, 0.026, i % 2 ? c : hi, 0.55);
    if (s === 9 || s === 10) { for (const [a, b, d] of [[0.10, 0.52, 1.10], [0.08, 0.88, 1.40], [0.06, 1.16, 1.62]]) { lock(o, -a, covered ? 1.0 : 0.30, -b, d, 0.052, 0.028, c, 0.3); lock(o, a, covered ? 1.0 : 0.30, b, d, 0.052, 0.028, hi, 0.3); } }
    if (s === 11 || s === 14) for (const [b, d, w] of [[-0.75, 1.18, 0.046], [-0.42, 1.10, 0.050], [-0.05, 1.12, 0.050], [0.30, 1.10, 0.048], [1.05, 1.50, 0.034], [-1.08, 1.52, 0.034]]) lock(o, 0.35 + b * 0.35, covered ? 1.0 : 0.42, b, d, w, 0.026, b > 0 ? hi : c, 0.2);
    if (s === 12 || s === 13 || s === 15) for (let i = -2; i <= 2; i++) lock(o, i * 0.12, covered ? 1.0 : 0.38, i * 0.33, 1.17 - Math.abs(i) * 0.02, 0.050, 0.024, i % 2 ? hi : c, 0.4);

    if (s === 11) { const [p] = onHead(PI, covered ? 1.35 : 0.95, 0.03), y = p[1], z = p[2]; ball(o, [0, y, z + 0.02], [0.058, 0.058, 0.040], tie, 6, 10); tube(o, [[0, y, z + 0.03, 0.050], [0, y + 0.02, z + 0.12, 0.085], [0, y - 0.13, z + 0.17, 0.088], [0, y - 0.32, z + 0.14, 0.060], [0, y - 0.44, z + 0.17, 0.012]], c, 10, 12); }
    if (s === 12) for (const q of [-1, 1]) { const x = q * 0.285, y = HEAD + (covered ? -0.06 : 0.07); ball(o, [x, y, 0.06], [0.040, 0.050, 0.050], tie, 6, 9); tube(o, [[x + q * 0.01, y, 0.06, 0.045], [x + q * 0.10, y + 0.01, 0.07, 0.078], [x + q * 0.13, y - 0.13, 0.06, 0.078], [x + q * 0.09, y - 0.27, 0.05, 0.050], [x + q * 0.12, y - 0.36, 0.04, 0.010]], q > 0 ? hi : c, 9, 12); }
    if (s === 13) for (const q of [-1, 1]) { const at = (t) => [q * mix(0.262, 0.215, t), HEAD - 0.12 - t * 0.40, mix(0.02, -0.13, ease(0, 0.7, t))]; for (let i = 0; i < 7; i++) { const t = i / 6.5, p = at(t), w = 0.056 * (1 - t * 0.35); ball(o, [p[0] + (i % 2 ? 0.010 : -0.010), p[1], p[2]], [w, 0.046, w], i % 2 ? hi : c, 6, 8); } const e = at(1.02); ball(o, e, [0.034, 0.020, 0.034], tie, 5, 8); ball(o, [e[0], e[1] - 0.04, e[2]], [0.034, 0.040, 0.034], c, 5, 8); }
    if (s === 14) { const p = covered ? [0, HEAD - 0.11, 0.30] : [0, HEAD + 0.29, 0.10]; ball(o, p, [0.128, 0.108, 0.124], c, 8, 12); for (let i = 0; i < 3; i++) { const a = i * 2.09; tube(o, [[p[0] + Math.cos(a) * 0.10, p[1] - 0.03, p[2] + Math.sin(a) * 0.10, 0.030], [p[0] + Math.cos(a + 0.9) * 0.085, p[1] + 0.055, p[2] + Math.sin(a + 0.9) * 0.085, 0.034], [p[0] + Math.cos(a + 1.9) * 0.03, p[1] + 0.098, p[2] + Math.sin(a + 1.9) * 0.03, 0.018]], hi, 6, 6); } if (!covered) lathe(o, [[p[1] - 0.098, 0.088, 0.088], [p[1] - 0.074, 0.108, 0.106], [p[1] - 0.050, 0.100, 0.098]], tie, { segs: 14, cy: 0 }); }
    if (s === 15) for (const q of [-1, 1]) { const p = covered ? [q * 0.25, HEAD - 0.10, 0.16] : [q * 0.195, HEAD + 0.225, 0.05]; ball(o, p, [0.102, 0.094, 0.100], q > 0 ? hi : c, 7, 11); tube(o, [[p[0] - 0.07, p[1] + 0.03, p[2] - 0.06, 0.022], [p[0] + 0.01, p[1] + 0.085, p[2] - 0.03, 0.026], [p[0] + 0.07, p[1] + 0.03, p[2] + 0.05, 0.020]], c, 6, 5); }
  }
  function beard(o, kind, f) {
    if (!kind) return; const c = f.hair, y = HEAD, stub = blend(f.skin, c, 0.30);
    const jaw = (top, out, col, gap) => { const m = seg(26), rows = 6, P = [], N = []; for (let i = 0; i <= rows; i++) { const p = [], n = []; for (let j = 0; j <= m; j++) { const a = mix(-1.52, 1.52, j / m), r = Math.abs(a), hi = mix(gap, top, ease(0.10, 0.62, r)) + 0.10 * ease(1.0, 1.5, r) * -1, d = mix(hi, 2.75, i / rows), t = i === 0 ? 0.004 : out * ease(0, 0.35, i / rows) + 0.004, [q, w] = onHead(a, d, t); p.push(q); n.push(w); } P.push(p); N.push(n); } skin(o, P, N, col); };
    if (kind === 1) { jaw(1.86, 0.004, stub, 2.16); return; }
    if (kind >= 3) jaw(1.84, kind === 4 ? 0.040 : 0.024, c, 2.13);
    if (kind === 4) { ball(o, [0, y - 0.27, -0.165], [0.175, 0.150, 0.110], c, 8, 12); for (const [x, l] of [[-0.09, 0.10], [0, 0.15], [0.09, 0.10]]) tube(o, [[x, y - 0.31, -0.20, 0.060], [x * 0.9, y - 0.38, -0.19, 0.050], [x * 0.6, y - 0.36 - l, -0.17, 0.010]], x ? c : blend(c, WHITE, 0.08), 8, 5); }
    for (const q of [-1, 1]) if (kind !== 3) { const at = (u, v, l) => face(u * q, v, l)[0]; tube(o, [[...at(0.008, -0.092, 0.010), 0.017], [...at(0.045, -0.098, 0.014), 0.020], [...at(0.085, -0.118, 0.012), 0.013], [...at(0.112, -0.112, 0.012), 0.005]], c, 7, 6); } else { const at = (u, v, l) => face(u * q, v, l)[0]; tube(o, [[...at(0.006, -0.094, 0.006), 0.013], [...at(0.045, -0.100, 0.006), 0.014], [...at(0.082, -0.128, 0.006), 0.014]], c, 6, 5); }
  }
  function hat(o, f) {
    const c = f.hatcol, h = f.hat, y = HEAD + [0.030, 0, 0, 0.055, 0, 0.060, 0, 0.070, 0, 0][f.hat], pale = blend(c, WHITE, 0.72), band = blend(f.shirt, WHITE, 0.05), turned = (rows) => rows.map(([a, r, z]) => [y + a, r, z ?? r]);
    if (h === 0) { lathe(o, turned([[0.075, 0.315], [0.055, 0.40], [0.070, 0.50], [0.085, 0.505], [0.095, 0.49], [0.100, 0.40], [0.112, 0.325]]), c, { segs: 26, wave: (a, t) => Math.sin(a * 3) * 0.010 * (t > 0.2 && t < 0.8 ? 1 : 0) }); lathe(o, turned([[0.10, 0.328], [0.165, 0.322]]), band, { segs: 24 }); lathe(o, turned([[0.16, 0.320], [0.23, 0.300], [0.285, 0.235], [0.310, 0.13], [0.315, 0]]), c, { segs: 24 }); ball(o, [0.28, y + 0.14, -0.16], [0.045, 0.045, 0.030], [0.99, 0.97, 0.92], 5, 8); ball(o, [0.29, y + 0.14, -0.185], [0.018, 0.018, 0.014], [0.98, 0.76, 0.28], 4, 6); }
    if (h === 2) { mop(o, front(1.04, 1.22, 1.75), () => 0.050, (i, j) => (i * 7 + j * 5) % 13 === 0 ? pale : c); for (const [x, l] of [[-0.05, 0.16], [0.05, 0.13]]) tube(o, [[0, y - 0.05, 0.315, 0.030], [x, y - 0.12, 0.355, 0.040], [x * 1.8, y - 0.06 - l, 0.36, 0.012]], c, 7, 5); ball(o, [0, y - 0.05, 0.322], [0.040, 0.034, 0.030], dark(c, 0.88), 5, 8); }
    if (h === 3) { lathe(o, turned([[0.045, 0.340, 0.330], [0.12, 0.345, 0.335], [0.21, 0.300, 0.295], [0.285, 0.20, 0.20], [0.312, 0.08, 0.08], [0.316, 0]]), (q, a) => Math.abs(a) < 0.62 ? pale : c, { segs: 24 }); const rows = 5, P = [], N = [], D = []; for (let i = 0; i <= rows; i++) { const t = i / rows, p = [], n = [], d = []; for (let j = 0; j <= 14; j++) { const a = mix(-0.95, 0.95, j / 14), out = 0.335 + t * 0.20 * Math.cos(a * 1.35); p.push([Math.sin(a) * out, y + 0.075 - t * t * 0.035 - Math.abs(Math.sin(a)) * t * 0.03, -Math.cos(a) * out]); n.push(unit([0, 1, -0.35])); d.push(unit([0, -1, 0.2])); } P.push(p); N.push(n); D.push(d); } skin(o, P, N, c); skin(o, P.map(r => r.map(q => [q[0], q[1] - 0.014, q[2]])), D, dark(c, 0.7)); ball(o, [0, y + 0.318, 0], [0.026, 0.016, 0.026], pale, 4, 8); }
    if (h === 4) for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, q = [c, WHITE, blend(c, WHITE, 0.45), [1, 0.88, 0.46]][i % 4], p = [Math.sin(a) * 0.325, y + 0.135 + Math.sin(a * 2) * 0.01 + Math.cos(a) * 0.02, -Math.cos(a) * 0.310], big = i % 2 ? 0.046 : 0.058; for (let k = 0; k < 5; k++) { const b = k * 1.2566 + a, t = [Math.cos(a), 0, Math.sin(a)]; ball(o, [p[0] + t[0] * Math.cos(b) * big * 0.75, p[1] + Math.sin(b) * big * 0.75, p[2] + t[2] * Math.cos(b) * big * 0.75], [big * 0.55, big * 0.55, big * 0.55], q, 4, 6, 0.04); } ball(o, [p[0] * 1.06, p[1], p[2] * 1.06], [big * 0.42, big * 0.42, big * 0.42], i % 4 === 3 ? [0.95, 0.55, 0.25] : [0.99, 0.80, 0.32], 4, 6); if (i % 3 === 0) ball(o, [Math.sin(a + 0.26) * 0.325, y + 0.10, -Math.cos(a + 0.26) * 0.312], [0.032, 0.022, 0.032], [0.42, 0.68, 0.38], 4, 6); }
    if (h === 5) { lathe(o, turned([[0.02, 0.345, 0.335], [0.055, 0.362, 0.352], [0.10, 0.360, 0.350], [0.125, 0.342, 0.332]]), pale, { segs: 30, wave: (a) => Math.abs(Math.sin(a * 13)) * 0.008 }); lathe(o, turned([[0.12, 0.338, 0.328], [0.21, 0.310, 0.30], [0.29, 0.235, 0.23], [0.345, 0.12, 0.12], [0.355, 0]]), (q) => q > y + 0.17 && q < y + 0.24 ? blend(c, WHITE, 0.35) : c, { segs: 24 }); ball(o, [0, y + 0.40, 0], [0.080, 0.078, 0.080], pale, 7, 10); }
    if (h === 6) { const x = 0.17, q = y + 0.265, z = -0.09; for (const s of [-1, 1]) { ball(o, [x + s * 0.092, q + 0.018 * s * -1 + 0.012, z], [0.080, 0.066, 0.040], c, 7, 10); ball(o, [x + s * 0.098, q + 0.018 * s * -1 + 0.012, z - 0.026], [0.044, 0.036, 0.022], dark(c, 0.84), 5, 8); } ball(o, [x, q, z - 0.012], [0.034, 0.038, 0.040], blend(c, WHITE, 0.25), 6, 8); }
    if (h === 7) { lathe(o, turned([[0.02, 0.325, 0.315], [0.05, 0.365, 0.355], [0.13, 0.385, 0.375], [0.24, 0.345, 0.335], [0.33, 0.22, 0.215], [0.375, 0.09, 0.09], [0.378, 0]]), (q) => q > y + 0.17 ? c : q > y + 0.13 ? blend(c, WHITE, 0.5) : [0.99, 0.96, 0.96], { segs: 26 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566, k = 0.10; tube(o, [[Math.cos(a) * 0.02, y + 0.36, Math.sin(a) * 0.02, 0.018], [Math.cos(a) * k * 0.7, y + 0.50, Math.sin(a) * k * 0.7, 0.042], [Math.cos(a) * k * 1.6, y + 0.60, Math.sin(a) * k * 1.6, 0.036], [Math.cos(a) * k * 2.2, y + 0.60, Math.sin(a) * k * 2.2, 0.010]], i % 2 ? [0.40, 0.74, 0.38] : [0.50, 0.80, 0.42], 7, 7); } }
    if (h === 8) { for (const s of [-1, 1]) for (const [k, q, dz] of [[1, c, 0], [0.62, [0.98, 0.70, 0.74], -0.020]]) { const x = s * 0.175, b = y + 0.205; tube(o, [[x, b, dz, 0.075 * k], [x + s * 0.030, b + 0.075, dz, 0.058 * k], [x + s * 0.050, b + 0.165 * mix(0.8, 1, k), dz, 0.012]], q, 8, 5); } }
    if (h === 9) { const g = [0.44, 0.76, 0.36]; tube(o, [[0, y + 0.27, 0, 0.016], [0.006, y + 0.36, 0, 0.013], [0, y + 0.43, 0, 0.011]], dark(g, 0.8), 6, 4); for (const s of [-1, 1]) tube(o, [[0, y + 0.43, 0, 0.010], [s * 0.05, y + 0.475, -0.01, 0.040], [s * 0.115, y + 0.485, -0.015, 0.042], [s * 0.18, y + 0.455, -0.02, 0.006]], s > 0 ? g : blend(g, WHITE, 0.14), 8, 7); }
  }

  // ---------------------------------------------------------------- body and clothes
  const SHAPE = [
    [[0.365, 0.075, 0.055], [0.41, 0.146, 0.098], [0.52, 0.168, 0.134], [0.63, 0.170, 0.136], [0.76, 0.196, 0.150], [0.87, 0.206, 0.146], [0.945, 0.165, 0.122], [0.985, 0.085, 0.080], [1.05, 0.066, 0.066]],
    [[0.365, 0.080, 0.055], [0.41, 0.156, 0.104], [0.51, 0.180, 0.142], [0.64, 0.138, 0.116], [0.76, 0.160, 0.142], [0.86, 0.165, 0.134], [0.940, 0.130, 0.106], [0.985, 0.068, 0.066], [1.05, 0.055, 0.055]]];
  const at = (rows, y) => { for (let i = 0; i + 1 < rows.length; i++) if (y <= rows[i + 1][0]) { const t = clamp((y - rows[i][0]) / (rows[i + 1][0] - rows[i][0]), 0, 1); return [mix(rows[i][1], rows[i + 1][1], t), mix(rows[i][2], rows[i + 1][2], t)]; } return rows[rows.length - 1].slice(1); };

  function make(f) {
    const her = f.body === 1, stout = f.build === 3, wide = [1, 0.88, 1.15, 1.18][f.build], belly = stout ? 0.055 : 0, limb = [1, 0.86, 1.18, 1.16][f.build], low = SHAPE[her ? 1 : 0].map(([y, a, b]) => { const k = y > 0.97 ? 1 : wide, t = belly * Math.max(0, 1 - Math.abs(y - 0.60) / 0.27); return [y, a * k + t, b * k + t * 1.15]; });
    const rows = (a, b, n = 12) => { const out = []; for (let i = 0; i <= n; i++) { const y = mix(a, b, i / n); out.push([y, ...at(torso, y)]); } return out; }, torso = curve(low, 22);
    const still = [], armL = [], armR = [], legL = [], legR = [], shinL = [], shinR = [], open = [], shut = [], sk = f.skin, main = f.shirt, legs = f.pants, trim = f.trim, w = f.outfit;
    const dress = w === 2, skirt = w === 3, jacket = w === 5, jumper = w === 6, apron = w === 7, vest = w === 8, bib = w === 1, shorts = w === 4, long = jacket || jumper || vest, inner = jacket || vest ? trim : main, waist = bib ? 0.585 : 0.515;
    // Middle
    lathe(still, torso, (y) => y > 0.975 ? sk : dress ? main : y < waist ? legs : jumper && ((y > 0.70 && y < 0.735) || (y > 0.765 && y < 0.80)) ? trim : jumper && y < waist + 0.035 ? dark(main, 0.88) : inner, { segs: 22 });
    lathe(still, [[0.955, ...at(torso, 0.952).map(v => v * 0.92)], [0.975, her ? 0.092 : 0.108, her ? 0.088 : 0.100], [jumper ? 1.030 : 0.992, her ? 0.074 : 0.090, her ? 0.074 : 0.086], [jumper ? 1.034 : 0.994, 0.05, 0.05]], jumper || w === 0 ? dark(main, 0.84) : dark(inner, 0.90), { segs: 16, grow: 0.004 });
    if (dress || skirt) {
      const top = her ? 0.640 : 0.60, hem = dress ? 0.265 : 0.315, a = at(torso, top), col = dress ? main : legs, tw = her ? 0.285 : 0.275, R = []; for (let i = 0; i <= 9; i++) { const t = i / 9, y = mix(top, hem, t), k = ease(0, 1, t * 0.55 + 0.28) / ease(0, 1, 0.83); R.push([y, mix(a[0] + 0.006, (tw + belly) * (0.6 + wide * 0.4), t ** 0.72), mix(a[1] + 0.006, (tw - 0.03 + belly) * (0.6 + wide * 0.4), t ** 0.72)]); }
      lathe(still, R, (y) => dress && y < hem + 0.045 ? trim : col, { segs: 36, back: true, wave: (q, t) => Math.sin(q * 9) * 0.016 * t }); lathe(still, [[top - 0.022, ...at(torso, top)], [top - 0.010, ...at(torso, top).map(v => v + 0.012)], [top + 0.018, ...at(torso, top + 0.02).map(v => v + 0.010)], [top + 0.028, ...at(torso, top + 0.03)]], dress ? trim : dark(legs, 0.80), { segs: 20 });
      if (dress) { for (const s of [-1, 1]) ball(still, [s * 0.050, top + 0.004, -at(torso, top)[1] - 0.022], [0.044, 0.028, 0.018], trim, 5, 8); ball(still, [0, top + 0.004, -at(torso, top)[1] - 0.026], [0.018, 0.020, 0.016], dark(trim, 0.85), 5, 7); }
    } else lathe(still, [[waist - 0.022, ...at(torso, waist - 0.02)], [waist - 0.014, ...at(torso, waist - 0.014).map(v => v + 0.008)], [waist + 0.012, ...at(torso, waist + 0.012).map(v => v + 0.008)], [waist + 0.020, ...at(torso, waist + 0.02)]], bib ? dark(legs, 0.85) : jumper ? dark(main, 0.80) : [0.42, 0.28, 0.18], { segs: 20 });
    if (!dress && !skirt && !bib && !jumper && !apron) ball(still, [0, waist, -at(torso, waist)[1] - 0.010], [0.020, 0.018, 0.010], [0.90, 0.74, 0.36], 4, 7);
    const strap = (a, b, col, r = 0.016) => { for (const s of [-1, 1]) { const y0 = a, f0 = at(torso, y0), x = s * 0.088 * wide; tube(still, [[x, y0, -f0[1] * 0.93 - 0.012, r], [x * 1.08, 0.905, -at(torso, 0.90)[1] * 0.80, r], [x * 1.12, 0.968, -0.015, r], [x * 1.08, 0.905, at(torso, 0.90)[1] * 0.80, r], [x * 0.9, b, at(torso, b)[1] * 0.93 + 0.012, r]], col, 6, 12); } };
    if (bib) { lathe(still, rows(0.56, 0.80, 7), legs, { segs: 24, from: -0.72, to: 0.72, grow: 0.012, back: true }); lathe(still, rows(0.66, 0.74, 3), dark(legs, 0.86), { segs: 24, from: -0.34, to: 0.34, grow: 0.018, back: true }); strap(0.79, 0.58, legs); for (const s of [-1, 1]) ball(still, [s * 0.088 * wide, 0.785, -at(torso, 0.785)[1] * 0.93 - 0.022], [0.018, 0.018, 0.012], [0.95, 0.80, 0.40], 5, 8); }
    if (jacket || vest) {
      const bottom = jacket ? 0.40 : 0.49, R = rows(bottom, 0.935, 10).map(([y, a, b]) => [y, a + 0.018 + Math.max(0, 0.55 - y) * 0.16, b + 0.018 + Math.max(0, 0.55 - y) * 0.16]), gap = (y) => (jacket ? 0.30 : 0.10) + Math.max(0, y - 0.66) * (jacket ? 1.2 : 2.0); lathe(still, R, (y, a, j) => j < 1 || y < bottom + 0.035 ? dark(main, 0.82) : main, { segs: 34, edge: (y) => [gap(y), PI * 2 - gap(y)], back: true });
      if (jacket) lathe(still, [[0.925, 0.150 * wide, 0.118 * wide], [0.965, 0.130, 0.118], [0.998, 0.118, 0.110]], dark(main, 0.80), { segs: 24, from: 0.5, to: PI * 2 - 0.5, grow: 0.012, back: true });
      for (const y of [0.55, 0.62, 0.69]) ball(still, [jacket ? 0.078 : 0, y, -at(torso, y)[1] - (jacket ? 0.014 : 0.020)], [0.013, 0.013, 0.009], [0.96, 0.82, 0.46], 4, 7);
      if (vest) { for (const s of [-1, 1]) ball(still, [s * 0.040, 0.962, -0.118], [0.038, 0.026, 0.018], blend(main, INK, 0.45), 5, 8); ball(still, [0, 0.962, -0.124], [0.014, 0.016, 0.014], blend(main, INK, 0.6), 4, 6); }
    }
    if (apron) { const R = rows(0.52, 0.83, 6).map(q => [q[0], q[1] + 0.014, q[2] + 0.014]), b = at(torso, 0.54); for (let i = 1; i <= 4; i++) R.unshift([0.54 - i * 0.055, b[0] + 0.014 + i * 0.012, b[1] + 0.014 + i * 0.014]); lathe(still, R, (y) => y < 0.36 ? blend(trim, main, 0.45) : trim, { segs: 44, edge: (y) => { const e = mix(1.15, 0.62, ease(0.54, 0.68, y)); return [-e, e]; }, back: true }); lathe(still, rows(0.545, 0.585, 2), dark(trim, 0.86), { segs: 22, grow: 0.017 }); strap(0.82, 0.60, dark(trim, 0.90), 0.012); lathe(still, rows(0.46, 0.53, 2), dark(trim, 0.88), { from: -0.42, to: 0.42, grow: 0.034, back: true }); for (const s of [-1, 1]) ball(still, [s * 0.045, 0.565, at(torso, 0.56)[1] + 0.030], [0.044, 0.028, 0.018], dark(trim, 0.88), 5, 8); }

    // Arms and legs, each built where it hangs; draw() swings them from these joints
    const ax = at(torso, 0.875)[0] - 0.012, ay = 0.905, ar = (her ? 0.044 : 0.052) * limb, lx = (her ? 0.090 : 0.084) * (0.45 + wide * 0.55) + belly * 0.4, ly = 0.455, lr = (her ? 0.080 : 0.083) * limb;
    for (const [o, s] of [[armL, -1], [armR, 1]]) {
      const p = (t, r) => [s * (ax + 0.012 + t * 0.075), ay - 0.018 - t * 0.335, 0.0 - t * 0.012, r], sleeve = vest ? trim : main;
      if (long) { tube(o, [p(-0.02, ar + 0.018), p(0.35, ar + 0.014), p(0.92, ar + 0.010)], sleeve, 12, 6, true); tube(o, [p(0.84, ar + 0.016), p(0.97, ar + 0.017)], jumper ? trim : dark(sleeve, 0.82), 12, 0, true); }
      else { tube(o, [p(0, ar), p(0.5, ar * 0.95), p(0.95, ar * 0.84)], sk, 10, 5); tube(o, [p(-0.02, ar + 0.018), p(0.18, ar + 0.020), p(her && dress ? 0.30 : 0.44, ar + (dress ? 0.022 : 0.017))], sleeve, 12, 4, true); }
      ball(o, p(1.06, 0).slice(0, 3), [0.049 * (0.6 + limb * 0.4), 0.054, 0.052], sk, 7, 10); ball(o, [p(1.02, 0)[0] - s * 0.020, p(1.02, 0)[1], -0.046], [0.018, 0.026, 0.020], sk, 4, 7);
    }
    const bare = dress || skirt || shorts;
    for (const [o, d, s] of [[legL, shinL, -1], [legR, shinR, 1]]) {                               // o: hip to knee, d: knee to sole
      const x = s * lx, K = KNEE;
      if (bare) { tube(o, [[x, ly - 0.02, 0, lr * 0.86], [x, K, 0, lr * 0.74]], sk, 10, 2); tube(d, [[x, K, 0, lr * 0.74], [x, 0.10, 0, lr * 0.62]], sk, 10, 2); tube(d, [[x, 0.09, 0, lr * 0.76], [x, 0.195, 0, lr * 0.80]], dress ? trim : WHITE, 10, 0, true); if (shorts) tube(o, [[x, ly, 0, lr + 0.004], [x, 0.285, 0, lr + 0.014]], legs, 12, 3, true); }
      else { tube(o, [[x, ly, 0, lr + 0.004], [x, K, 0, lr * 0.98]], legs, 12, 3); tube(d, [[x, K, 0, lr * 0.98], [x, 0.125, 0, lr * 1.0]], legs, 12, 3, true); if (bib) tube(d, [[x, 0.165, 0, lr * 1.05], [x, 0.120, 0, lr * 1.07]], blend(legs, WHITE, 0.22), 12, 0, true); }
      const c = f.shoes; tube(d, [[x, 0.07, 0.004, lr * 0.90], [x, bare ? 0.150 : 0.135, 0.004, lr * 0.92]], c, 12, 0, true); ball(d, [x, 0.062, -0.040], [lr * 1.0, 0.056, 0.110], c, 7, 11); ball(d, [x, 0.018, -0.036], [lr * 1.07, 0.018, 0.118], blend(c, [0.95, 0.88, 0.76], 0.62), 4, 11);
    }

    // Bag
    const bz = at(torso, 0.70)[1], bag = [0.66, 0.43, 0.26];
    if (f.bag === 0) { ball(still, [0, 0.695, bz + 0.075], [0.150, 0.165, 0.092], bag, 9, 13); ball(still, [0, 0.655, bz + 0.142], [0.095, 0.080, 0.045], dark(bag, 0.86), 6, 10); ball(still, [0, 0.790, bz + 0.080], [0.146, 0.078, 0.096], blend(bag, WHITE, 0.14), 7, 12); ball(still, [0, 0.735, bz + 0.176], [0.018, 0.024, 0.010], [0.93, 0.78, 0.40], 4, 7); strap(0.60, 0.62, dark(bag, 0.78), 0.015); }
    if (f.bag === 2) { const pts = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * PI * 2, y = 0.71 - 0.235 * Math.sin(a), [x, z] = at(torso, y), g = 0.020 + (w === 5 || w === 8 || apron ? 0.014 : 0); pts.push([Math.sin(a) * (x + g), y, -Math.cos(a) * (z + g), 0.013]); } tube(still, pts, dark(bag, 0.78), 6); const x = at(torso, 0.50)[0] + (dress || skirt ? 0.085 : 0.055); ball(still, [x, 0.425, -0.01], [0.052, 0.088, 0.110], bag, 8, 11); ball(still, [x + 0.008, 0.465, -0.01], [0.055, 0.058, 0.114], blend(bag, WHITE, 0.14), 6, 11); ball(still, [x + 0.058, 0.430, -0.01], [0.010, 0.017, 0.017], [0.93, 0.78, 0.40], 4, 7); }
    if (f.bag === 3) { const s = [0.84, 0.66, 0.40], z = bz + 0.105; const R = [[0.545, 0.100, 0.075], [0.62, 0.128, 0.092], [0.72, 0.142, 0.100], [0.80, 0.150, 0.106]], b = []; lathe(b, R, (y, a) => (Math.floor(y * 28) + Math.floor((a + 9) * 3.2)) % 2 ? s : dark(s, 0.84), { segs: 26, back: true }); lathe(b, [[0.785, 0.150, 0.106], [0.800, 0.166, 0.122], [0.820, 0.150, 0.106]], dark(s, 0.78), { segs: 20 }); lathe(b, [[0.545, 0, 0], [0.546, 0.10, 0.075]], dark(s, 0.7)); ball(b, [-0.05, 0.830, 0], [0.070, 0.062, 0.066], [0.90, 0.72, 0.90], 6, 10); ball(b, [-0.05, 0.808, 0], [0.066, 0.050, 0.062], WHITE, 6, 10); ball(b, [0.062, 0.820, 0.01], [0.058, 0.058, 0.058], [0.92, 0.50, 0.32], 6, 9); for (const q of [-0.02, 0.02]) tube(b, [[-0.05 + q, 0.88, 0, 0.010], [-0.05 + q * 2.5, 0.95, 0, 0.020], [-0.05 + q * 4, 0.985, 0, 0.005]], [0.42, 0.74, 0.38], 6, 4); for (let i = 0; i < b.length; i += 13) b[i + 2] += z; for (const v of b) still.push(v); strap(0.60, 0.62, dark(s, 0.62), 0.014); }

    // Head
    ball(still, [0, HEAD, 0], [HX, HY, HZ], sk, 14, 20); for (const s of [-1, 1]) { ball(still, [s * (HX - 0.004), HEAD - 0.025, 0.012], [0.030, 0.052, 0.040], sk, 6, 9); ball(still, [s * (HX + 0.014), HEAD - 0.025, 0.002], [0.016, 0.030, 0.022], blend(sk, [0.9, 0.4, 0.36], 0.22), 5, 7); }
    ball(still, face(0, -0.058, 0.004)[0], [0.021, 0.017, 0.018], blend(sk, [0.92, 0.42, 0.36], 0.16), 6, 9);
    const covered = f.hat === 0 || f.hat === 2 || f.hat === 3 || f.hat === 5 || f.hat === 7; extras(still, f.extra, f); mouth(still, f.mouth, f); beard(still, f.beard, f); hair(still, f, covered); hat(still, f);
    for (const s of [-1, 1]) { eye(open, s, f.eyes, f); shutEye(shut, s); }
    return { still, armL, armR, legL, legR, shinL, shinR, open, shut, ax, ay, ly, size: (f.small || 1) * [1, 0.90, 1.09][f.height || 0] * (her ? 0.975 : 1) };
  }

  const PIECES = ['still', 'open', 'shut', 'legL', 'legR', 'shinL', 'shinR', 'armL', 'armR'];
  // All of one person's points in one list, piece after piece. level: 1 right up close, less for people further off
  function build(f, level) {
    fine = level; const m = make(f); fine = 1; let n = 0; const at = {}; for (const k of PIECES) { at[k] = [n / 13, m[k].length / 13]; n += m[k].length; }
    const data = new Float32Array(n); for (const k of PIECES) data.set(m[k], at[k][0] * 13); return { data, at, ax: m.ax, ay: m.ay, ly: m.ly, size: m.size, happy: f.eyes === 4 };
  }
  // Which pieces to draw this moment: [piece, how far it's tipped forward, the joint it turns on, how much it's lifted, how far it's shifted back]
  // walk: how far through their stride; go: 0 standing to 1 walking; run: 0 strolling to 1 running; air: 0 to 1, off the ground
  // swing: using a tool; up: hands up holding a glider
  function pose(m, { walk = 0, go = 1, run = 0, air = 0, bob = 0, swing = false, up = false, t = 0, act = 0 } = {}) {
    if (act === 5 || act === 6) {                              // sitting: on the ground, or on a chair
      const chair = act === 6, lift = (chair ? 0.55 : 0.10) - m.ly + bob, thigh = m.ly - KNEE, hip = chair ? 1.45 : 1.50, shin = chair ? 0.12 : 1.32 + Math.sin(t * 1.4) * 0.05, out = [], rest = Math.sin(t * 1.9) * 0.03;
      out.push(['still', 0.04, m.ly, lift, 0], [(t + m.ax * 37) % 4.4 < 0.13 && !m.happy ? 'shut' : 'open', 0.04, m.ly, lift, 0]); for (const [a, b, k] of [['legL', 'shinL', 0], ['legR', 'shinR', 0.06]]) out.push([a, hip - k, m.ly, lift, 0], [b, shin - k, KNEE, lift + thigh * (1 - Math.cos(hip - k)), -thigh * Math.sin(hip - k)]);
      out.push(['armL', 0.62 + rest, m.ay, lift, 0], ['armR', 0.62 - rest, m.ay, lift, 0]); return out;
    }
    if (act === 2) { walk = t * 9; go = Math.max(go, 0.55); bob += Math.abs(Math.sin(t * 9)) * 0.07; } if (act === 4) bob += Math.abs(Math.sin(t * 8)) * 0.16;
    if (up) air = 1; const step = go * (1 - air), thigh = m.ly - KNEE, lean = -0.13 * run * step, rest = Math.sin(t * 1.9) * 0.03, out = []; let low = 9;
    // Each leg swings from the hip; the knee folds while that leg comes forward
    const legs = [['legL', 'shinL', 0], ['legR', 'shinR', Math.PI]].map(([a, b, off]) => {
      const hip = Math.sin(walk + off) * step * (0.50 + 0.32 * run) + step * 0.10 * run + air * (off ? 0.10 : 0.55), knee = step * (0.12 + (0.65 + 0.65 * run) * Math.max(0, Math.cos(walk + off))) + air * (off ? 0.55 : 0.85), shin = hip - knee, s = Math.sin(shin);
      low = Math.min(low, m.ly - thigh * Math.cos(hip) - KNEE * Math.cos(shin) + Math.min(0.14 * s, -0.07 * s)); return [a, b, hip, shin];
    });
    const lift = bob - low * (1 - air) + Math.abs(Math.cos(walk)) * 0.035 * run * step;              // whichever foot is lowest is on the ground
    out.push(['still', lean, m.ly, lift, 0], [(t + m.ax * 37) % 4.4 < 0.13 && !m.happy ? 'shut' : 'open', lean, m.ly, lift, 0]);
    for (const [a, b, hip, shin] of legs) out.push([a, hip, m.ly, lift, 0], [b, shin, KNEE, lift + thigh * (1 - Math.cos(hip)), -thigh * Math.sin(hip)]);
    const arm = Math.sin(walk) * step * (0.50 + 0.40 * run), up2 = m.ay - m.ly, at = [lift - up2 * (1 - Math.cos(lean)), up2 * Math.sin(lean)];
    const show = { 1: [rest, 2.75 + Math.sin(t * 11) * 0.38], 2: [1.5 + Math.sin(t * 9) * 1.3, 1.5 - Math.sin(t * 9) * 1.3], 3: [1.35 + Math.sin(t * 16) * 0.22, 1.35 + Math.sin(t * 16) * 0.22], 4: [2.8 + Math.sin(t * 12) * 0.2, 2.8 - Math.sin(t * 12) * 0.2], 7: [1.25 + Math.sin(t * 13) * 0.18, 1.25 + Math.sin(t * 13) * 0.18] }[act]; if (show) { out.push(['armL', show[0], m.ay, ...at], ['armR', show[1], m.ay, ...at]); return out; }
    out.push(['armL', up ? 2.85 : -arm + rest + air * 0.5, m.ay, ...at], ['armR', up ? 2.85 : swing ? 1.15 + Math.sin(t * 17) * 0.55 : arm - rest + air * 0.5, m.ay, ...at]); return out;
  }
  return { build, pose };
}
