// Animals, pets and the things that live in the Burrow. Each kind is a handful of round shapes in separate pieces (body,
// head, legs, tail), kept on the graphics chip and moved every frame, the same way people are (see person.js).
// The front of an animal is toward -z. A piece turns around a joint: [piece, tip, height of the joint, lift, back].
const lerp = (a, b, t) => a + (b - a) * t;
export const DOGS = [['Biscuit', [.86, .66, .42], [.97, .90, .78]], ['Cocoa', [.46, .31, .22], [.80, .62, .44]], ['Snowy', [.96, .95, .92], [1, 1, 1]], ['Pepper', [.32, .32, .36], [.92, .92, .92]], ['Ginger', [.86, .50, .26], [.98, .92, .82]], ['Smoke', [.60, .62, .68], [.94, .94, .95]]];
export const CATS2 = [['Marmalade', [.93, .60, .28], [1, .93, .82]], ['Soot', [.20, .20, .24], [.34, .34, .38]], ['Milk', [.97, .95, .91], [1, 1, 1]], ['Ash', [.60, .62, .67], [.90, .90, .92]], ['Mitten', [.30, .29, .31], [.98, .98, .97]], ['Toast', [.74, .56, .40], [.96, .88, .76]]];
export const PET_KINDS = { dog: ['🐶', 'Dog', DOGS], cat: ['🐱', 'Cat', CATS2] };
// A pet as short text everyone can share: kind,color,name
export function readPet(t) { if (typeof t !== 'string') return null; const [kind, col, ...n] = t.split(','), name = n.join(',').trim().slice(0, 14); return Object.prototype.hasOwnProperty.call(PET_KINDS, kind) && /^[0-5]$/.test(col) && name ? { kind, col: +col, name } : null; }
export const writePet = (p) => p ? `${p.kind},${p.col},${p.name}` : '';

export function createCritters(d) {
  let fine = 1; const F = 4, ball = (a, x, y, z, rx, ry, rz, c, r = 7, s = 11, g = 0) => { const k = Math.max(rx, ry, rz) < .07 ? fine * .75 : fine; d.ball(a, x, y, z, rx, ry, rz, c[0], c[1], c[2], Math.max(3, Math.round(r * k)), Math.max(5, Math.round(s * k)), g, F); }, cyl = (a, x, y, z, r0, r1, h, c, s = 8, g = 0) => d.cyl(a, x, y, z, r0, r1, h, c[0], c[1], c[2], s, g, F);
  const cone = (a, x, y, z, r, h, c, lean = 0, s = 7) => { for (let i = 0; i < 5; i++) { const t = i / 5; cyl(a, x + lean * t, y + h * t, z, lerp(r, .01, t), lerp(r, .01, t + .2), h * .21, c, s); } };
  const eyes = (a, x, y, z, r, c = [.13, .11, .13]) => { for (const s of [-1, 1]) { ball(a, s * x, y, z, r, r * 1.15, r * .6, c, 6, 8); ball(a, s * x - r * .25, y + r * .4, z - r * .5, r * .34, r * .34, r * .2, [1, 1, 1], 4, 6, .3); } };
  const PINK = [.96, .68, .68], DARK = [.24, .20, .20];
  // Four legs: names, and where each one hangs from
  const four = (out, w, f, b, h, r, c, foot = DARK) => { for (const [n, x] of [['fl', -w], ['fr', w], ['bl', -w], ['br', w]]) { const a = out[n] = []; cyl(a, x, .05, 0, r * .9, r, h, c, 8); ball(a, x, .05, -r * .25, r * 1.12, .055, r * 1.25, foot, 5, 8); } out.legs = [['fl', f, 0], ['fr', f, 3.14], ['bl', b, 3.14], ['br', b, 0]]; out.hip = h; };

  const MAKE = {
    cow(o) {
      const W = [.97, .95, .92], P = [.38, .27, .22], b = o.body = []; four(o, .19, -.36, .34, .40, .085, W);
      ball(b, 0, .66, 0, .36, .33, .56, W, 9, 14); ball(b, -.24, .76, -.12, .15, .19, .22, P); ball(b, .27, .70, .20, .13, .20, .24, P); ball(b, .02, .93, .22, .19, .08, .20, P); ball(b, 0, .38, .22, .16, .10, .15, PINK);
      const h = o.head = []; ball(h, 0, .92, -.60, .21, .20, .23, W, 8, 12); ball(h, -.12, .99, -.58, .13, .14, .18, P); ball(h, 0, .82, -.79, .17, .13, .12, PINK, 7, 11); for (const s of [-1, 1]) { ball(h, s * .06, .84, -.90, .022, .028, .02, [.60, .36, .38], 4, 6); ball(h, s * .26, .96, -.54, .12, .055, .07, s < 0 ? P : W); cone(h, s * .13, 1.06, -.56, .04, .14, [.90, .84, .70], s * .05); } eyes(h, .115, .96, -.765, .038); ball(h, 0, 1.10, -.60, .10, .05, .08, P);
      const t = o.tail = []; cyl(t, 0, .42, 0, .02, .025, .40, W, 6); ball(t, 0, .40, 0, .05, .08, .05, P); o.tailAt = [.80, .55]; o.neck = [.80, 0];
    },
    goat(o) {
      const W = [.90, .82, .70], P = [.98, .95, .90], G = [.42, .36, .32], b = o.body = []; four(o, .13, -.24, .24, .34, .055, W, G); ball(b, 0, .54, 0, .24, .23, .38, W, 8, 13); ball(b, 0, .46, 0, .20, .18, .34, P); ball(b, 0, .74, .10, .10, .05, .24, G);
      const h = o.head = []; cyl(h, 0, .58, -.30, .11, .08, .26, W); ball(h, 0, .88, -.40, .13, .13, .17, W, 8, 11); ball(h, 0, .82, -.53, .085, .075, .09, P); ball(h, 0, .85, -.61, .03, .022, .02, [.45, .32, .32]); cone(h, 0, .74, -.50, .035, -.14, P); for (const s of [-1, 1]) { ball(h, s * .17, .90, -.36, .10, .035, .05, W); for (let i = 0; i < 5; i++) ball(h, s * (.05 + i * .012), 1.0 + i * .05, -.36 + i * i * .014, .032 - i * .004, .04, .032 - i * .004, G, 5, 7); } eyes(h, .085, .92, -.52, .03);
      const t = o.tail = []; ball(t, 0, .70, .02, .045, .09, .04, P); o.tailAt = [.62, .34]; o.neck = [.60, -.24];
    },
    sheep(o) {
      const W = [.98, .96, .91], K = [.33, .28, .28], b = o.body = []; four(o, .16, -.22, .24, .26, .058, K, [.2, .17, .17]); ball(b, 0, .50, 0, .34, .29, .42, W, 9, 13); for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -.6 + 1.5 * (i / 15), r = Math.sqrt(Math.max(.1, 1 - y * y * .5)); ball(b, Math.cos(a) * .27 * r, .50 + y * .23, Math.sin(a) * .34 * r, .14, .13, .14, i % 2 ? W : [.94, .91, .85], 5, 8); }
      const h = o.head = []; ball(h, 0, .62, -.44, .145, .155, .17, K, 8, 11); ball(h, 0, .76, -.38, .15, .10, .13, W, 6, 9); ball(h, .06, .79, -.42, .08, .07, .08, W); for (const s of [-1, 1]) ball(h, s * .19, .64, -.38, .10, .042, .055, K); eyes(h, .075, .66, -.585, .034, [.97, .97, .95]); for (const s of [-1, 1]) ball(h, s * .075, .655, -.612, .018, .022, .01, [.1, .1, .1], 4, 6); ball(h, 0, .555, -.60, .03, .02, .02, PINK);
      const t = o.tail = []; ball(t, 0, .52, .04, .07, .08, .07, W); o.tailAt = [.52, .38]; o.neck = [.58, -.2];
    },
    chicken(o, v) {
      const W = v % 2 ? [.80, .52, .32] : [.99, .97, .91], Y = [.97, .68, .22], R = [.90, .26, .24], b = o.body = []; ball(b, 0, .30, 0, .20, .185, .25, W, 8, 12); ball(b, 0, .42, .20, .10, .15, .12, W); for (const s of [-1, 1]) ball(b, s * .18, .31, .02, .06, .11, .16, v % 2 ? [.66, .40, .24] : [.93, .90, .82]);
      const h = o.head = []; ball(h, 0, .42, -.15, .11, .15, .11, W); ball(h, 0, .55, -.18, .115, .11, .115, W, 7, 11); for (let i = 0; i < 3; i++) ball(h, 0, .665 - Math.abs(i - 1) * .02, -.24 + i * .07, .025, .055, .04, R, 5, 7); cone(h, 0, .53, -.28, .001, .001, Y); ball(h, 0, .535, -.31, .035, .028, .06, Y, 5, 7); ball(h, 0, .465, -.28, .025, .045, .025, R); eyes(h, .065, .575, -.268, .021);
      for (const [n, x] of [['fl', -.07], ['fr', .07]]) { const a = o[n] = []; cyl(a, x, .02, 0, .016, .018, .16, Y, 5); ball(a, x, .015, -.03, .04, .015, .06, Y, 4, 6); } o.legs = [['fl', 0, 0], ['fr', 0, 3.14]]; o.hip = .17; o.neck = [.36, -.08]; o.peck = 1;
    },
    duck(o, v) {
      const W = v % 2 ? [.98, .92, .66] : [.98, .97, .94], H = v % 3 === 0 ? [.20, .48, .38] : W, Y = [.96, .62, .20], b = o.body = []; ball(b, 0, .20, 0, .19, .15, .28, W, 8, 12); ball(b, 0, .27, .25, .08, .06, .10, W); for (const s of [-1, 1]) ball(b, s * .16, .23, .03, .05, .09, .18, v % 3 === 0 ? [.62, .56, .50] : [.92, .89, .80]); if (v % 3 === 0) ball(b, 0, .21, -.12, .15, .13, .15, [.58, .36, .26]);
      const h = o.head = []; cyl(h, 0, .26, -.17, .07, .065, .16, H); ball(h, 0, .46, -.19, .10, .095, .105, H, 7, 11); ball(h, 0, .44, -.31, .055, .022, .08, Y, 5, 8); if (v % 3 === 0) cyl(h, 0, .32, -.17, .074, .072, .03, [1, 1, 1]); eyes(h, .06, .485, -.268, .019);
      for (const [n, x] of [['fl', -.07], ['fr', .07]]) { const a = o[n] = []; cyl(a, x, .02, 0, .016, .016, .10, Y, 5); ball(a, x, .012, -.03, .05, .012, .06, Y, 4, 6); } o.legs = [['fl', 0, 0], ['fr', 0, 3.14]]; o.hip = .10; o.neck = [.28, -.1]; o.peck = 1;
    },
    dog(o, v) {
      const [, A, C] = DOGS[v % 6], b = o.body = []; four(o, .095, -.17, .17, .20, .045, A, C); ball(b, 0, .33, 0, .155, .145, .26, A, 8, 12); ball(b, 0, .29, -.13, .12, .12, .13, C); cyl(b, 0, .385, -.19, .115, .11, .035, [.86, .28, .30], 12); ball(b, 0, .33, -.31, .028, .03, .015, [.98, .82, .34], 5, 7, .2);
      const h = o.head = []; ball(h, 0, .52, -.27, .15, .14, .145, A, 8, 12); ball(h, 0, .465, -.395, .085, .068, .085, C, 7, 10); ball(h, 0, .50, -.475, .032, .025, .022, DARK, 5, 8); ball(h, 0, .425, -.41, .035, .02, .05, [.94, .50, .54], 4, 7); for (const s of [-1, 1]) ball(h, s * .15, .50, -.24, .042, .115, .07, A.map(q => q * .76), 6, 9); eyes(h, .062, .555, -.392, .025); if (v === 3 || v === 0) ball(h, .06, .56, -.345, .055, .06, .05, C);
      const t = o.tail = []; for (let i = 0; i < 5; i++) ball(t, 0, .40 + i * .045, i * i * .009, .034 - i * .002, .04, .034, i === 4 ? C : A, 5, 7); o.tailAt = [.38, .23]; o.neck = [.42, -.16]; o.wag = 1;
    },
    cat(o, v) {
      const [, A, C] = CATS2[v % 6], b = o.body = []; four(o, .075, -.14, .15, .17, .034, A, v === 4 ? [1, 1, 1] : A); ball(b, 0, .27, 0, .115, .115, .22, A, 8, 12); ball(b, 0, .25, -.12, .085, .095, .10, C); if (v === 0 || v === 5) for (let i = 0; i < 4; i++) ball(b, 0, .335, -.08 + i * .08, .095, .05, .018, A.map(q => q * .72), 5, 8);
      const h = o.head = []; ball(h, 0, .43, -.23, .13, .115, .115, A, 8, 12); ball(h, 0, .395, -.325, .06, .042, .04, C); ball(h, 0, .415, -.362, .016, .012, .012, PINK, 4, 6); for (const s of [-1, 1]) { cone(h, s * .078, .505, -.22, .05, .115, A, s * .02); cone(h, s * .078, .51, -.236, .03, .08, PINK, s * .02); } eyes(h, .054, .447, -.328, .024, [.30, .52, .30]); for (const s of [-1, 1]) ball(h, s * .054, .447, -.345, .008, .02, .006, [.08, .08, .08], 4, 6);
      const t = o.tail = []; for (let i = 0; i < 9; i++) ball(t, 0, .30 + i * .042, Math.sin(i * .42) * .06, .024, .032, .024, i > 6 ? C : A, 5, 7); o.tailAt = [.30, .20]; o.neck = [.34, -.14]; o.sway = 1;
    },
    // ---- the Burrow
    mole(o) {
      const A = [.36, .30, .34], b = o.body = []; ball(b, 0, .34, 0, .30, .32, .32, A, 9, 13); ball(b, 0, .28, -.14, .21, .22, .20, [.62, .52, .50]); ball(b, 0, .46, -.32, .055, .05, .06, PINK); eyes(b, .10, .50, -.285, .022); cyl(b, 0, .60, 0, .24, .20, .10, [.98, .80, .26], 12); ball(b, 0, .69, 0, .20, .09, .20, [.98, .80, .26], 6, 12); cyl(b, 0, .60, -.02, .29, .29, .025, [.94, .72, .20], 14); ball(b, 0, .68, -.20, .06, .06, .04, [1, .96, .74], 6, 9, 1.1); for (const s of [-1, 1]) { ball(b, s * .055, .39, -.35, .02, .035, .01, [1, 1, 1], 4, 6); }
      for (const [n, x] of [['fl', -.26], ['fr', .26]]) { const a = o[n] = []; ball(a, x, .28, -.04, .09, .10, .09, A); ball(a, x, .20, -.10, .09, .05, .09, PINK); } for (const [n, x] of [['bl', -.12], ['br', .12]]) { const a = o[n] = []; ball(a, x, .05, -.04, .08, .05, .12, PINK); } o.legs = [['fl', 0, 0], ['fr', 0, 3.14], ['bl', 0, 3.14], ['br', 0, 0]]; o.hip = .30;
    },
    bat(o) {
      const A = [.48, .36, .58], b = o.body = []; ball(b, 0, .30, 0, .15, .16, .14, A, 8, 11); eyes(b, .06, .33, -.12, .032); for (const s of [-1, 1]) { cone(b, s * .09, .42, 0, .055, .14, A, s * .02); ball(b, s * .03, .24, -.13, .012, .025, .01, [1, 1, 1], 4, 6); }
      for (const [n, s] of [['fl', -1], ['fr', 1]]) { const a = o[n] = []; for (let i = 0; i < 5; i++) ball(a, s * (.15 + i * .075), .33 - i * .006, .02 + i * .012, .055, .014, .13 - i * .014, i % 2 ? [.62, .46, .70] : [.54, .40, .64], 4, 7); } o.legs = [['fl', 0, 0], ['fr', 0, 0]]; o.flap = 1; o.hip = .33;
    },
    cap(o) {
      const S = [.94, .88, .78], b = o.body = []; cyl(b, 0, .06, 0, .15, .18, .30, S, 12); ball(b, 0, .16, 0, .17, .13, .17, S); ball(b, 0, .42, 0, .34, .22, .34, [.84, .34, .36], 9, 14); cyl(b, 0, .36, 0, .33, .30, .03, [.96, .88, .78], 14); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .10 + (i % 3) * .08; ball(b, Math.cos(a) * r, .60 - r * .55, Math.sin(a) * r, .045, .035, .045, [1, .96, .90], 5, 7); } eyes(b, .065, .25, -.165, .026);
      for (const [n, x] of [['fl', -.08], ['fr', .08]]) { const a = o[n] = []; ball(a, x, .05, -.03, .07, .05, .10, [.62, .46, .36], 5, 8); } o.legs = [['fl', 0, 0], ['fr', 0, 3.14]]; o.hip = .14; o.hop = 1;
    },
    crab(o) {
      const A = [.62, .62, .66], R = [.90, .52, .40], b = o.body = []; ball(b, 0, .24, .02, .32, .24, .28, A, 7, 10); ball(b, -.12, .40, .06, .13, .10, .12, [.70, .70, .73], 5, 7); ball(b, .13, .37, -.04, .12, .10, .12, [.54, .55, .60], 5, 7); ball(b, .02, .46, .10, .07, .09, .07, [.56, .84, .72], 4, 6, .5); ball(b, 0, .13, -.10, .26, .10, .20, R); for (const s of [-1, 1]) { cyl(b, s * .08, .18, -.24, .018, .018, .12, R, 5); ball(b, s * .08, .32, -.24, .04, .04, .04, [1, 1, 1], 6, 8); ball(b, s * .08, .32, -.272, .02, .024, .014, [.1, .1, .1], 5, 7); }
      for (const [n, s] of [['fl', -1], ['fr', 1]]) { const a = o[n] = []; ball(a, s * .30, .16, -.24, .10, .08, .12, R); ball(a, s * .28, .17, -.36, .035, .03, .07, [.98, .72, .60], 5, 7); } for (const [n, s] of [['bl', -1], ['br', 1]]) { const a = o[n] = []; for (const z of [-.06, .08, .2]) cyl(a, s * .28, 0, z, .02, .035, .14, R, 5); } o.legs = [['fl', 0, 0], ['fr', 0, 1.6], ['bl', 0, 3.14], ['br', 0, 0]]; o.hip = .16;
    },
    slime(o, v) {
      const A = [[.46, .84, .50], [.50, .78, .98], [.98, .62, .42], [.80, .60, .96]][v % 4], b = o.body = []; ball(b, 0, .27, 0, .33, .27, .33, A, 9, 14, .12); ball(b, -.12, .40, -.12, .08, .05, .07, [1, 1, 1], 5, 8, .3); eyes(b, .10, .28, -.29, .042); ball(b, 0, .18, -.315, .045, .018, .02, [.16, .20, .18], 4, 7); o.legs = []; o.hip = 0; o.hop = 1; o.squash = 1;
    },
    pumpkin(o) {
      const A = [.95, .52, .18], b = o.body = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; ball(b, Math.cos(a) * .15, .36, Math.sin(a) * .15, .17, .23, .17, i % 2 ? A : [.90, .46, .14], 7, 9); } cyl(b, 0, .54, 0, .05, .035, .14, [.42, .56, .28], 7); eyes(b, .10, .42, -.30, .04); ball(b, 0, .29, -.315, .07, .028, .02, [.30, .14, .08], 5, 8);
      for (const [n, x] of [['fl', -.10], ['fr', .10]]) { const a = o[n] = []; cyl(a, x, .03, 0, .028, .028, .18, [.42, .56, .28], 6); ball(a, x, .035, -.04, .06, .035, .09, [.36, .24, .18], 5, 8); } o.legs = [['fl', 0, 0], ['fr', 0, 3.14]]; o.hip = .19;
    },
    wisp(o) {
      const b = o.body = []; ball(b, 0, .46, 0, .17, .20, .17, [.72, .94, 1], 8, 12, 1.1); ball(b, 0, .30, .03, .12, .16, .12, [.60, .86, 1], 6, 10, .8); ball(b, 0, .17, .07, .07, .12, .07, [.54, .80, 1], 5, 8, .7); for (const s of [-1, 1]) ball(b, s * .06, .48, -.155, .026, .04, .014, [.14, .22, .34], 5, 7); cyl(b, 0, .64, 0, .10, .05, .06, [.34, .30, .34], 8); ball(b, 0, .73, 0, .035, .05, .035, [.34, .30, .34], 5, 7); o.legs = []; o.hip = 0; o.float = 1;
    }
  };

  // Builds one kind: all its pieces in one list, and where each piece is in it
  function build(kind, v = 0, detail = 1) {
    fine = detail; const o = {}; MAKE[kind](o, v); const at = {}, all = []; let n = 0;
    for (const p of ['body', 'head', 'tail', 'fl', 'fr', 'bl', 'br']) if (o[p]) { at[p] = [n, o[p].length / 13]; n += o[p].length / 13; all.push(o[p]); }
    const data = new Float32Array(n * 13); let i = 0; for (const a of all) { data.set(a, i); i += a.length; } return { data, at, o };
  }
  // go: 0 standing, 1 walking. sit: 0 to 1. Returns the pieces and how each is turned
  function pose({ at, o }, { walk = 0, go = 0, t = 0, sit = 0, happy = false, swim = false } = {}) {
    const out = [], hop = o.hop ? Math.abs(Math.sin(walk * .5)) * .20 * Math.max(go, .12) : 0, lift = hop + (o.float ? .15 + Math.sin(t * 2.2) * .08 : 0) + (o.flap ? .75 + Math.sin(t * 5) * .08 : 0) + go * Math.abs(Math.sin(walk)) * .025 + (happy ? Math.abs(Math.sin(t * 9)) * .09 : 0) - sit * (o.hip || 0) * .45 - (swim ? .10 - Math.sin(t * 2) * .012 : 0), lean = -sit * .42;
    if (at.body) out.push(['body', -lean * .9, o.hip || 0, lift, 0]);
    if (at.head) { const [ny, nz] = o.neck, pick = o.peck && !go && !swim && Math.sin(t * .7 + 1) > .55 ? Math.max(0, Math.sin(t * 7)) * .75 : 0; out.push(['head', Math.sin(t * .9) * .06 * (1 - go) - pick + sit * .05, ny, lift + sit * .10, sit * .04 + nz * 0]); }
    if (at.tail) out.push(['tail', o.wag ? .5 + Math.sin(t * (happy ? 22 : 9)) * .30 : o.sway ? -.25 + Math.sin(t * 1.7) * .22 : .10 + Math.sin(t * 2.1) * .14, o.tailAt[0], lift - sit * .05, o.tailAt[1]]);
    for (const [n, z, off] of o.legs) { if (swim) continue; const s = o.flap ? 0 : Math.sin(walk + off) * .62 * go, back = z > 0; out.push([n, s + (back ? sit * 1.25 : 0), o.hip, lift + (sit && back ? -.02 : sit * o.hip * .45), z]); } return out;
  }
  return { build, pose, kinds: Object.keys(MAKE) };
}
