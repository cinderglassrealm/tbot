// Draws the block world around the player: makes chunks as they come into view, remakes the ones that change,
// and skips the ones the camera can't see.
import { buildChunkMesh } from './mesher.js';

const HIGH = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';

const VS = `precision highp float;
  attribute vec4 aA; attribute vec4 aB; attribute vec4 aC; attribute vec4 aD; attribute vec4 aE;
  uniform mat4 uVP; uniform vec3 uBase; uniform float uTime;
  varying vec3 vNormal; varying vec2 vUv; varying vec4 vColor; varying vec2 vLight; varying float vDist; varying vec3 vPos; varying float vWater; varying vec2 vPaint; varying vec2 vSpot;
  void main() {
    vec3 pos = uBase + aA.xyz + aD.xyz;
    float s = aA.w, corner = aB.y, flags = floor(corner / 4.0);
    corner -= flags * 4.0;
    vNormal = s < 0.5 ? vec3(0., 1., 0.) : s < 1.5 ? vec3(0., -1., 0.) : s < 2.5 ? vec3(1., 0., 0.) : s < 3.5 ? vec3(-1., 0., 0.) : s < 4.5 ? vec3(0., 0., 1.) : vec3(0., 0., -1.);
    if (dot(aE.xyz, aE.xyz) > 0.2) vNormal = aE.xyz;
    vPaint = vec2(aD.w, aE.w);
    vWater = step(0.5, flags);
    float right = mod(corner, 2.0), bottom = step(1.5, corner);
    if (flags > 2.5 && (s < 0.5 || (s > 1.5 && bottom < 0.5))) pos.y += -0.2 + sin(uTime * 1.9 + pos.x * 1.3 + pos.z * 1.1) * 0.03;
    vec2 tile = vec2(mod(aB.x, 8.0), floor(aB.x / 8.0));
    vUv = (tile + 0.25 + vec2(right, bottom) * 0.5) / 8.0;
    vSpot = vec2(right, 1.0 - bottom); vColor = aC; vLight = aB.zw / 255.0; vPos = pos;
    gl_Position = uVP * vec4(pos, 1.0); vDist = gl_Position.w;
  }`;

const FS = HIGH + `
  uniform sampler2D uAtlas; uniform vec3 uFogColor; uniform vec3 uSunDir; uniform vec3 uSunWarmth; uniform vec3 uShadowTint; uniform vec3 uEyePos; uniform vec3 uHand;
  uniform float uDaylight; uniform float uTime; uniform vec2 uFog; uniform float uCut;      // the Burrow: walls between you and the camera aren't drawn
  varying vec3 vNormal; varying vec2 vUv; varying vec4 vColor; varying vec2 vLight; varying float vDist; varying vec3 vPos; varying float vWater; varying vec2 vPaint; varying vec2 vSpot;
  uniform vec3 uGrass; uniform vec3 uGrassDeep; uniform vec3 uSand;
  float dot2(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 47.0); }
  float cloud(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(dot2(i), dot2(i + vec2(1., 0.)), f.x), mix(dot2(i + vec2(0., 1.)), dot2(i + 1.0), f.x), f.y); }
  vec3 grassy(float wash, float dab, float fade) { return mix(uGrassDeep, uGrass * 1.05, smoothstep(0.15, 0.8, wash * 0.65 + dab * 0.35)) + (smoothstep(0.62, 0.70, dab) * 0.045 - smoothstep(0.30, 0.22, dab) * 0.035) * fade; }
  // Ground painted by hand rather than tiled: broad washes of colour with small brush dabs on top
  vec3 painted(vec3 N) {
    vec2 g = vPos.xz + 700.0; float wash = cloud(g * 0.13), dab = cloud(g * vec2(1.9, 2.3) + wash * 3.0), fade = clamp(1.0 - vDist / 46.0, 0.0, 1.0);
    vec2 wall = vec2(vPos.x + vPos.z + 700.0, vPos.y * 2.2 + 90.0); float up = smoothstep(0.55, 0.8, abs(N.y));
    float strata = mix(cloud(wall * vec2(0.55, 0.9)), cloud(g * 0.6 + 40.0), up), chip = mix(cloud(wall * vec2(1.7, 1.5)), cloud(g * 1.6), up);
    vec3 grass = grassy(wash, dab, fade);
    vec3 sand = uSand * (0.97 + 0.09 * wash + 0.05 * sin(g.x * 1.1 + g.y * 2.6 + wash * 9.0) * fade);
    vec3 snow = vec3(0.93, 0.955, 0.985) + 0.04 * wash;
    vec3 dirt = vec3(0.60, 0.435, 0.30) * (0.86 + 0.22 * strata + smoothstep(0.66, 0.72, chip) * 0.16 * fade);
    vec3 rock = mix(vec3(0.50, 0.52, 0.56), vec3(0.67, 0.68, 0.69), strata) * (0.95 + smoothstep(0.55, 0.62, chip) * 0.10 * fade - smoothstep(0.34, 0.28, chip) * 0.09 * fade);
    float g1 = vColor.r, s1 = vColor.g, n1 = vColor.b, d1 = vPaint.y, r1 = max(0.0, 1.0 - g1 - s1 - n1 - d1);
    // A little wobble, so one kind of ground doesn't meet the next in a straight line
    float edge = (dab - 0.5) * 1.1; g1 = smoothstep(0.18, 0.82, g1 + edge * g1 * (1.0 - g1) * 3.0); s1 = smoothstep(0.18, 0.82, s1 - edge * s1 * (1.0 - s1) * 2.0); n1 = smoothstep(0.18, 0.82, n1); d1 = smoothstep(0.12, 0.88, d1); r1 = smoothstep(0.12, 0.88, r1);
    // Grass gives way to earth where it gets steep
    float steep = smoothstep(0.80, 0.66, N.y + (dab - 0.5) * 0.12) * g1 * 0.75; g1 -= steep; d1 += steep;
    return (grass * g1 + sand * s1 + snow * n1 + dirt * d1 + rock * r1) / max(0.05, g1 + s1 + n1 + d1 + r1);
  }
  // Things people build. Boards and stones run on from block to block, so a wall reads as one wall.
  float bit(float v, float n) { return step(0.5, fract(floor(v / n) * 0.5)); }
  vec4 built(vec3 N) {
    float what = floor(vPaint.y * 127.0 / 14.0 + 0.5), open = floor(vColor.r * 15.0 + 0.5), meets = floor(vColor.g * 15.0 + 0.5), fade = clamp(1.0 - vDist / 40.0, 0.0, 1.0);
    vec3 A = abs(N); bool flatWay = A.y > max(A.x, A.z) * 0.98;
    vec2 g = flatWay ? vec2(vPos.x, vPos.z) : A.x > A.z ? vec2(vPos.z, vPos.y) : vec2(vPos.x, vPos.y); g += 700.0;
    vec4 edge = vec4(vSpot.x, 1.0 - vSpot.x, 1.0 - vSpot.y, vSpot.y), isOpen = vec4(bit(open, 1.0), bit(open, 2.0), bit(open, 4.0), bit(open, 8.0)), isLand = vec4(bit(meets, 1.0), bit(meets, 2.0), bit(meets, 4.0), bit(meets, 8.0));
    vec3 c; float a = 1.0;
    if (what < 1.5) {                                   // boards of uneven length
      float row = floor(g.y * 3.0), along = g.x + dot2(vec2(row, 7.0)) * 2.6, id = floor(along / 2.6), f = fract(g.y * 3.0), e = fract(along / 2.6);
      float tone = dot2(vec2(id, row) + 3.0), grain = cloud(vec2(along * 1.3, g.y * 21.0 + tone * 40.0));
      c = mix(vec3(0.70, 0.49, 0.30), vec3(0.87, 0.67, 0.44), tone * 0.65 + grain * 0.35 * fade + 0.10);
      float gap = min(min(f, 1.0 - f) / 3.0, min(e, 1.0 - e) * 2.6); c *= 1.0 - 0.45 * (1.0 - smoothstep(0.008, 0.030, gap)) * fade; c *= 0.95 + 0.09 * f;
      c = mix(c, vec3(0.36, 0.25, 0.17), (1.0 - smoothstep(0.018, 0.030, length(vec2(abs(e - 0.5) * 2.6 - 1.17, (f - 0.5) / 3.0)))) * 0.7 * fade);
    } else if (what < 2.5) {                            // fieldstones, each its own shape
      vec2 p = g * 1.75, i = floor(p), q = p - i; float d1 = 9.0, d2 = 9.0; vec2 who = i;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), h = i + o; vec2 r = o + 0.18 + 0.64 * vec2(dot2(h), dot2(h + 31.0)) - q; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; who = h; } else if (d < d2) d2 = d; }
      float seam = sqrt(d2) - sqrt(d1), tone = dot2(who + 11.0);
      vec3 stone = mix(vec3(0.68, 0.65, 0.61), vec3(0.86, 0.82, 0.75), tone) * (0.93 + 0.12 * cloud(g * 5.0) * fade) * (1.04 - d1 * 0.22);
      c = mix(vec3(0.53, 0.49, 0.43), stone, smoothstep(0.05, 0.17, seam) * mix(0.75, 1.0, fade) + (1.0 - fade) * 0.12);
    } else if (what < 4.5) {                            // dug soil in soft, uneven rows
      float w = cloud(g * 1.1), r = sin((g.y + (w - 0.5) * 0.16) * 6.2832 * 3.0) * 0.5 + 0.5, crumb = cloud(g * 7.0);
      c = mix(vec3(0.42, 0.28, 0.18), vec3(0.66, 0.46, 0.31), r * 0.75 + 0.2 * w) * (0.92 + 0.16 * crumb * fade); if (what > 3.5) c *= vec3(0.50, 0.50, 0.54);
    } else if (what > 7.5) {                            // roof tiles, each row lapping over the one below
      vec2 r = A.x > A.z ? vec2(vPos.z, vPos.x) : vec2(vPos.x, vPos.z); if (A.y < 0.3) r.y = vPos.y; r += 700.0; float row = floor(r.y * 3.0), f = fract(r.y * 3.0), u = r.x * 3.2 + mod(row, 2.0) * 0.5, tone = dot2(vec2(floor(u), row)), q = fract(u) - 0.5;
      c = mix(vec3(0.25, 0.43, 0.55), vec3(0.40, 0.60, 0.68), tone * 0.7 + 0.2) * (1.0 - 0.30 * fade * smoothstep(0.42, 0.5, abs(q))) * (1.0 - 0.32 * fade * smoothstep(0.80, 0.98, f)) * (0.94 + 0.12 * f);
    } else if (what > 6.5) {                            // plaster, brushed on by hand
      float w = cloud(g * 0.7), d = cloud(g * vec2(3.2, 6.0) + w * 3.0); c = mix(vec3(0.93, 0.87, 0.76), vec3(0.99, 0.95, 0.87), w * 0.6 + d * 0.4);
    } else if (what > 5.5) {                            // bricks
      vec2 p = g * vec2(2.0, 4.0); float row = floor(p.y); p.x += mod(row, 2.0) * 0.5; vec2 i = floor(p), q = fract(p); float seam = min(min(q.x, 1.0 - q.x) * 0.5, min(q.y, 1.0 - q.y) * 0.25), tone = dot2(i + 5.0);
      c = mix(vec3(0.66, 0.32, 0.25), vec3(0.84, 0.50, 0.37), tone) * (0.93 + 0.12 * cloud(g * 6.0) * fade); c = mix(vec3(0.84, 0.76, 0.67), c, mix(0.82, 1.0, smoothstep(0.012, 0.028, seam) * fade + (1.0 - fade)) * smoothstep(0.010, 0.026, seam + (1.0 - fade) * 0.03));
    } else {                                            // glass: one pane, framed only round the outside
      float rim = 1.0; for (int k = 0; k < 4; k++) { float near = k == 0 ? edge.x : k == 1 ? edge.y : k == 2 ? edge.z : edge.w, on = k == 0 ? isOpen.x : k == 1 ? isOpen.y : k == 2 ? isOpen.z : isOpen.w; if (on > 0.5) rim = min(rim, near); }
      float frame = 1.0 - smoothstep(0.075, 0.095, rim), shine = smoothstep(0.80, 0.86, sin((g.x + g.y) * 2.1)) * 0.16;
      c = mix(vec3(0.80, 0.94, 0.98), vec3(0.96, 0.93, 0.86), frame); a = mix(0.24 + shine, 1.0, frame);
    }
    // Where it lies level with the land, grass creeps over the edge so beds and paths aren't squares
    vec4 reach = vec4(9.0); if (isLand.x > 0.5) reach.x = edge.x; if (isLand.y > 0.5) reach.y = edge.y; if (isLand.z > 0.5) reach.z = edge.z; if (isLand.w > 0.5) reach.w = edge.w;
    float in1 = min(min(reach.x, reach.y), min(reach.z, reach.w)), round1 = min(reach.x, reach.y), round2 = min(reach.z, reach.w);
    if (round1 < 0.45 && round2 < 0.45) in1 = min(in1, 0.45 - length(vec2(0.45 - round1, 0.45 - round2)));
    if (in1 < 1.0) {
      vec2 l = vPos.xz + 700.0; float wash = cloud(l * 0.13), dab = cloud(l * vec2(1.9, 2.3) + wash * 3.0), kind = floor(vColor.b * 3.0 + 0.5);
      vec3 land = kind < 0.5 ? grassy(wash, dab, clamp(1.0 - vDist / 46.0, 0.0, 1.0)) : kind < 1.5 ? uSand : kind < 2.5 ? vec3(0.94, 0.96, 0.99) : vec3(0.60, 0.435, 0.30);
      c = mix(land, c, smoothstep(0.0, 0.05, in1 - 0.03 - 0.24 * cloud(l * 3.4)));
    }
    return vec4(c, a);
  }
  void main() {
    vec4 tex = texture2D(uAtlas, vUv); if (tex.a < 0.14) discard;
    if (uCut > 0.5 && vPos.y > uHand.y - 0.75) { vec3 way = uHand - uEyePos, q = vPos - uEyePos; float l = length(way), t = dot(q, way) / l; if (t < l - 0.5 && length(q - way * (t / l)) < 1.1 + (l - t) * 0.42) discard; }
    vec3 N = normalize(vNormal), L = normalize(uSunDir), base = tex.rgb * vColor.rgb;
    float alpha = tex.a, ndl = dot(N, L);
    if (vWater > 0.5) {
      float w1 = sin(vPos.x * 3.6 + uTime * 2.3 + cos(vPos.z * 2.8)) * 0.5 + 0.5, w2 = sin(vPos.z * 4.4 - uTime * 1.9 + vPos.x * 2.1) * 0.5 + 0.5;
      vec3 V = normalize(uEyePos - vPos);
      base = mix(base, vec3(0.88, 0.98, 1.0), smoothstep(0.75, 0.95, w1 * w2) * 0.40) + pow(max(0.0, dot(N, normalize(L + V))), 30.0) * 0.5 * vLight.x;
      alpha = 0.78;
    } else if (vPaint.x > 0.9) {
      base = painted(N);
    } else if (vPaint.x > 0.5) {
      vec4 b = built(N); base = b.rgb; alpha = b.a;
    } else {
      base *= 0.97 + 0.05 * sin(vPos.x * 1.7 + sin(vPos.z * 1.3) * 1.4) * cos(vPos.z * 1.1 + vPos.y);
    }
    vec3 lightCol = mix(mix(uShadowTint * 0.62, uShadowTint * 0.94, N.y * 0.5 + 0.5), uSunWarmth * 1.05, smoothstep(-0.35, 0.85, ndl));
    float sky = vLight.x * vLight.x * (1.6 - 0.6 * vLight.x), lamp = vLight.y;
    vec3 day = lightCol * max(0.34, uDaylight) * sky;
    vec3 glow = vec3(1.12, 0.84, 0.54) * (lamp * lamp * 0.5 + lamp * 1.0) * (0.97 + 0.03 * sin(uTime * 6.5 + vPos.x * 2.5)) * (1.0 - 0.55 * sky * uDaylight);
    // You always carry a small light, so caves are dim rather than black
    float near = max(0.0, 1.0 - distance(uHand, vPos) / 11.0);
    vec3 own = vec3(1.0, 0.86, 0.66) * near * 1.15 * (1.0 - sky) * (1.0 - lamp);
    vec3 lit = base * vColor.a * (max(day, vec3(0.27, 0.28, 0.34)) + glow + own);
    float fog = clamp((vDist - uFog.x) / (uFog.y - uFog.x), 0.0, 1.0);
    gl_FragColor = vec4(mix(lit, uFogColor, fog * fog), alpha);
  }`;

export function createTerrain(gl, { world, tiles, createProgram, buildDecor }) {
  const prog = createProgram(VS, FS), u = {}, a = {};
  for (const n of ['uVP', 'uBase', 'uTime', 'uAtlas', 'uFogColor', 'uSunDir', 'uSunWarmth', 'uShadowTint', 'uEyePos', 'uDaylight', 'uFog', 'uCut', 'uHand', 'uGrass', 'uGrassDeep', 'uSand']) u[n] = gl.getUniformLocation(prog, n);
  for (const n of ['aA', 'aB', 'aC', 'aD', 'aE']) a[n] = gl.getAttribLocation(prog, n);

  const idx = new Uint16Array(16383 * 6);
  for (let q = 0; q < 16383; q++) { const v = q * 4, i = q * 6; idx[i] = v; idx[i + 1] = v + 1; idx[i + 2] = v + 2; idx[i + 3] = v; idx[i + 4] = v + 2; idx[i + 5] = v + 3; }
  const quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  const meshes = new Map(), urgent = new Set(), lazy = new Set();
  const keyOf = (cx, cz) => cx + ',' + cz;
  let radius = 5, ring = [], visible = [];

  function setRadius(r) {
    radius = r; ring = [];
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= (r + 0.4) * (r + 0.4)) ring.push([x, z, x * x + z * z]);
    ring.sort((p, q) => p[2] - q[2]);
  }
  setRadius(radius);

  function drop(k, m) { for (const b of ['solid', 'clear', 'decor', 'shadow']) if (m[b]) gl.deleteBuffer(m[b]); meshes.delete(k); }
  const upload = (buf, data) => { const b = buf || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };

  function decorate(m) {
    const d = buildDecor(m.cx, m.cz), op = new Float32Array(d.op), sh = new Float32Array(d.sh);
    m.decor = upload(m.decor, op); m.decorCount = op.length / 13; m.shadow = upload(m.shadow, sh); m.shadowCount = sh.length / 13; m.extras = d;
    m.decorOld = false;
  }
  function build(cx, cz) {
    const k = keyOf(cx, cz), r = buildChunkMesh(world, cx, cz, tiles), m = meshes.get(k) || { cx, cz };
    m.solid = upload(m.solid, r.solid); m.solidQuads = r.solidQuads; m.clear = upload(m.clear, r.clear); m.clearQuads = r.clearQuads; m.yLo = r.yLo; m.yHi = r.yHi + 7;
    if (cx * 16 >= 1000) { m.yLo = 0; m.yHi = Math.max(m.yHi, 56); }                 // the farmhouse has furniture but no blocks of land
    meshes.set(k, m); urgent.delete(k); lazy.delete(k); decorate(m);
  }

  // A block changed: redraw its chunk now, touching neighbours now, and nearby ones (their light may change) soon
  function changed(x, y, z) {
    const cx = x >> 4, cz = z >> 4, lx = x & 15, lz = z & 15;
    for (let gx = -1; gx <= 1; gx++) for (let gz = -1; gz <= 1; gz++) {
      const k = keyOf(cx + gx, cz + gz); if (!meshes.has(k)) continue;
      const farX = gx < 0 ? lx : gx > 0 ? 15 - lx : 0, farZ = gz < 0 ? lz : gz > 0 ? 15 - lz : 0;
      if (farX < 1 && farZ < 1) urgent.add(k); else if (farX < 8 && farZ < 8) lazy.add(k);
    }
  }
  function decorChanged(x, z) { const m = meshes.get(keyOf(x >> 4, z >> 4)); if (m) m.decorOld = true; }

  function update(px, pz, budgetMs) {
    const t0 = performance.now(), cx = Math.floor(px) >> 4, cz = Math.floor(pz) >> 4;
    for (const k of [...urgent]) { const m = meshes.get(k); if (m) build(m.cx, m.cz); else urgent.delete(k); }
    for (const m of meshes.values()) if (m.decorOld && performance.now() - t0 < budgetMs) decorate(m);
    for (const k of [...lazy]) { if (performance.now() - t0 > budgetMs) break; const m = meshes.get(k); if (m) build(m.cx, m.cz); else lazy.delete(k); }
    let missing = 0;
    for (const [dx, dz] of ring) {
      const x = cx + dx, z = cz + dz;
      if (!world.within(x * 16, z * 16) || meshes.has(keyOf(x, z))) continue;
      if (performance.now() - t0 > budgetMs) { missing++; continue; }
      build(x, z);
    }
    for (const [k, m] of meshes) if (Math.abs(m.cx - cx) > radius + 2 || Math.abs(m.cz - cz) > radius + 2) drop(k, m);
    if (world.chunks.size > (radius * 2 + 9) ** 2) for (const c of [...world.chunks.values()]) if (Math.abs(c.cx - cx) > radius + 4 || Math.abs(c.cz - cz) > radius + 4) world.forget(c.cx, c.cz);
    return missing;
  }

  function cull(vp, eye) {
    const planes = [];
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) planes.push([vp[3] + s * vp[i], vp[7] + s * vp[4 + i], vp[11] + s * vp[8 + i], vp[15] + s * vp[12 + i]]);
    visible = [];
    for (const m of meshes.values()) {
      const x0 = m.cx * 16 - 2, z0 = m.cz * 16 - 2;
      if (planes.every(([a1, b, c, d]) => a1 * (a1 > 0 ? x0 + 20 : x0) + b * (b > 0 ? m.yHi : m.yLo) + c * (c > 0 ? z0 + 20 : z0) + d >= 0)) { m.far = Math.hypot(m.cx * 16 + 8 - eye[0], m.cz * 16 + 8 - eye[2]); visible.push(m); }
    }
    visible.sort((p, q) => p.far - q.far);
    return visible;
  }

  function begin(f) {
    gl.useProgram(prog);
    gl.uniformMatrix4fv(u.uVP, false, f.vp); gl.uniform1f(u.uTime, f.time); gl.uniform1i(u.uAtlas, 0); gl.uniform3fv(u.uFogColor, f.fogColor); gl.uniform2fv(u.uFog, f.fog);
    gl.uniform3fv(u.uSunDir, f.sunDir); gl.uniform3fv(u.uSunWarmth, f.sunWarmth); gl.uniform3fv(u.uShadowTint, f.shadowTint); gl.uniform3fv(u.uEyePos, f.eye); gl.uniform3fv(u.uHand, f.hand); gl.uniform1f(u.uDaylight, f.daylight); gl.uniform1f(u.uCut, f.cut ? 1 : 0);
    gl.uniform3fv(u.uGrass, f.grass); gl.uniform3fv(u.uGrassDeep, f.grassDeep); gl.uniform3fv(u.uSand, f.sand);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadBuf);
    for (const n in a) gl.enableVertexAttribArray(a[n]);
  }
  function part(m, buf, quads) {
    if (!quads) return;
    gl.uniform3f(u.uBase, m.cx * 16, -32, m.cz * 16); gl.bindBuffer(gl.ARRAY_BUFFER, m[buf]);
    gl.vertexAttribPointer(a.aA, 4, gl.UNSIGNED_BYTE, false, 20, 0); gl.vertexAttribPointer(a.aB, 4, gl.UNSIGNED_BYTE, false, 20, 4); gl.vertexAttribPointer(a.aC, 4, gl.UNSIGNED_BYTE, true, 20, 8);
    gl.vertexAttribPointer(a.aD, 4, gl.BYTE, true, 20, 12); gl.vertexAttribPointer(a.aE, 4, gl.BYTE, true, 20, 16);
    gl.drawElements(gl.TRIANGLES, quads * 6, gl.UNSIGNED_SHORT, 0);
  }
  const end = () => { for (const n in a) gl.disableVertexAttribArray(a[n]); };

  return {
    setRadius, update, changed, remade(x0, z0, x1, z1) { for (const m of meshes.values()) if (m.cx >= x0 && m.cx <= x1 && m.cz >= z0 && m.cz <= z1) urgent.add(keyOf(m.cx, m.cz)); }, decorChanged, cull, meshes,
    get radius() { return radius; },
    get visible() { return visible; },
    allDecorChanged() { for (const m of meshes.values()) m.decorOld = true; },
    clear() { for (const [k, m] of [...meshes]) drop(k, m); urgent.clear(); lazy.clear(); },
    drawSolid(f) { begin(f); for (const m of visible) part(m, 'solid', m.solidQuads); end(); },
    drawClear(f) { begin(f); for (let i = visible.length - 1; i >= 0; i--) part(visible[i], 'clear', visible[i].clearQuads); end(); }
  };
}
