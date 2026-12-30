// Draws the inside of the farmhouse: floor, walls, windows and door. Walls only show from the inside, so the near ones
// never block the view. The furniture is ordinary blocks, drawn by main.js. `d` holds the shape makers from main.js.
import { HOUSE_X as X, HOUSE_Y as Y, HOUSE_Z as Z, houseSize, WALLS, FLOORS } from './places.js';

export const WALL_HIGH = 3.5;
export function drawHouse(d, arr, home) {
  const [w, dp] = houseSize(home.lv), [, up, stripe, low] = WALLS[home.wall] || WALLS[0], [fname, fc] = FLOORS[home.floor] || FLOORS[0], x1 = X + w, z1 = Z + dp, T = d.T;
  const quad = (a, b, c, e, col, n, glow = 0) => d.quad(arr, a, b, c, e, T.WHITE, col[0], col[1], col[2], glow, 0, n), dim = (c, k) => c.map(v => v * k), box = (x0, y0, z0, x2, y2, z2, c, glow = 0) => d.box(arr, x0, y0, z0, x2, y2, z2, T.WHITE, c[0], c[1], c[2], glow);
  // Floor: boards of slightly different shades, or square tiles
  const tiles = fname === 'Slate' || fname === 'Terracotta';
  for (let z = Z; z < z1; z++) for (let x = X; x < x1; x++) {
    if (tiles) { quad([x, Y, z + 1], [x + 1, Y, z + 1], [x + 1, Y, z], [x, Y, z], dim(fc, 0.78), [0, 1, 0]); const k = 0.95 + d.rand(x * 7 + z * 31) * 0.1; quad([x + .03, Y + .004, z + .97], [x + .97, Y + .004, z + .97], [x + .97, Y + .004, z + .03], [x + .03, Y + .004, z + .03], dim(fc, k), [0, 1, 0]); }
    else for (let i = 0; i < 2; i++) { const a = z + i / 2, k = 0.92 + d.rand(Math.floor((x + (z * 2 + i) * 3) / 4) * 13 + (z * 2 + i) * 57) * 0.14; quad([x, Y, a + .5], [x + 1, Y, a + .5], [x + 1, Y, a], [x, Y, a], dim(fc, k), [0, 1, 0]); quad([x, Y + .003, a + .02], [x + 1, Y + .003, a + .02], [x + 1, Y + .003, a], [x, Y + .003, a], dim(fc, 0.72), [0, 1, 0]); }
  }
  // Each wall is drawn in its own flat coordinates: u along it, seen from inside
  const walls = [
    { n: [0, 0, 1], long: w, at: (u, y, o = 0) => [X + u, Y + y, Z + o] }, { n: [0, 0, -1], long: w, at: (u, y, o = 0) => [x1 - u, Y + y, z1 - o] },
    { n: [1, 0, 0], long: dp, at: (u, y, o = 0) => [X + o, Y + y, z1 - u] }, { n: [-1, 0, 0], long: dp, at: (u, y, o = 0) => [x1 - o, Y + y, Z + u] }
  ];
  const H = WALL_HIGH, front = 1;
  walls.forEach((q, wi) => {
    const pane = (u0, y0, u1, y1, c, o = 0, glow = 0) => { if (u1 - u0 > 1.3) for (let u = u0; u < u1 - .01; u += 1) for (let v = y0; v < y1 - .01; v += 1.25) one(u, v, Math.min(u + 1, u1), Math.min(v + 1.25, y1), c, o, glow); else one(u0, y0, u1, y1, c, o, glow); };
    const one = (u0, y0, u1, y1, c, o = 0, glow = 0) => quad(q.at(u0, y0, o), q.at(u1, y0, o), q.at(u1, y1, o), q.at(u0, y1, o), c, q.n, glow), shade = wi === front ? 0.9 : 1;
    pane(0, 0, q.long, 1, dim(low, shade)); pane(0, 1, q.long, H, dim(up, shade)); for (let u = 0.25; u < q.long; u += 0.5) { pane(u - .1, 1.1, u + .1, H - .12, dim(stripe, shade), .004); pane(u - .012, 0.12, u + .012, 1, dim(low, 0.8 * shade), .004); }
    pane(0, 0, q.long, .14, dim(low, 0.72), .03); pane(0, 1, q.long, 1.1, dim(low, 0.86), .03); pane(0, H - .14, q.long, H, dim(low, 0.8), .03);
    // Windows, away from the fireplace and the door
    const spots = wi === 0 ? (w > 9 ? [w - 2.2, ...(w > 13 ? [w - 5.4] : [])] : []) : wi === front ? [w - 1.8] : [q.long * .3, q.long * .72];
    for (const u of spots) {
      const wood = [0.95, 0.90, 0.80]; pane(u - .62, 1.42, u + .62, 2.72, wood, .03); pane(u - .53, 1.51, u + .53, 2.63, [0.66, 0.85, 0.96], .04, 0.55); pane(u - .53, 1.51, u + .53, 1.80, [0.56, 0.78, 0.50], .045, 0.4); pane(u - .025, 1.51, u + .025, 2.63, wood, .05); pane(u - .53, 2.06, u + .53, 2.11, wood, .05); pane(u - .72, 1.34, u + .72, 1.44, dim(wood, .9), .09);
      for (const s of [-1, 1]) { const a = u + s * .74, b = u + s * .42; pane(Math.min(a, b), 1.36, Math.max(a, b), 2.80, dim(stripe, .84), .07); } pane(u - .8, 2.74, u + .8, 2.80, [0.45, 0.32, 0.24], .09);
    }
  });
  // The door, its mat, and beams overhead that you only see from below
  quad([X + 5.0, Y, z1 - .03], [X + 3.0, Y, z1 - .03], [X + 3.0, Y + 2.32, z1 - .03], [X + 5.0, Y + 2.32, z1 - .03], dim(low, .7), [0, 0, -1]); d.quad(arr, [X + 4.9, Y, z1 - .05], [X + 3.1, Y, z1 - .05], [X + 3.1, Y + 2.2, z1 - .05], [X + 4.9, Y + 2.2, z1 - .05], T.DOOR, 1, 1, 1, 0, 0, [0, 0, -1]);
  box(X + 3.15, Y, z1 - .82, X + 4.85, Y + .03, z1 - .12, [0.52, 0.42, 0.30]); box(X + 3.24, Y + .03, z1 - .74, X + 4.76, Y + .034, z1 - .20, [0.70, 0.58, 0.40]);
  quad([X, Y + H, Z], [x1, Y + H, Z], [x1, Y + H, z1], [X, Y + H, z1], [0.90, 0.84, 0.74], [0, -1, 0]);
}

// New furniture, drawn like the rest. box(x0, y0, z0, x1, y1, z1, colour, glow) already faces the right way; mx, mz is the middle
export function drawFurnitureMore(d, B, b, op, sh, mx, y, mz, box, solidAt, spin) {
  const oak = [0.86, 0.66, 0.46], dark = [0.58, 0.40, 0.27], iron = [0.27, 0.28, 0.32];
  if (b === B.STOVE) {
    d.disc(sh, mx, y, mz, 0.75); box(-.46, .08, -.44, .46, .86, .40, iron); for (const a of [-.42, .34]) for (const c of [-.4, .28]) box(a, 0, c, a + .08, .08, c + .08, [.18, .18, .20]); box(-.49, .86, -.47, .49, .93, .44, [.36, .37, .41]); box(-.30, .22, .40, .30, .62, .43, [.20, .20, .23]); box(-.24, .28, .43, .24, .54, .44, [1, .62, .26], 1.2); box(-.32, .68, .42, .32, .72, .47, [.82, .70, .42]);
    d.cyl(op, mx + .18, y + .93, mz - .1, .17, .18, .20, .78, .42, .22, 10); d.ball(op, mx + .18, y + 1.12, mz - .1, .15, .04, .15, .96, .74, .34, 5, 8); d.cyl(op, mx - .24, y + .93, mz - .22, .07, .07, 1.9, .30, .31, .35, 8); return true;
  }
  if (b === B.FIREPLACE) {
    d.disc(sh, mx, y, mz, 0.8); const st = [.72, .68, .64], ds = [.60, .56, .53]; box(-.5, 0, -.5, -.30, 1.15, .34, st); box(.30, 0, -.5, .5, 1.15, .34, st); box(-.30, .82, -.5, .30, 1.15, .34, ds); box(-.30, 0, -.5, .30, .82, -.34, [.20, .16, .15]); box(-.30, 0, -.34, .30, .05, .40, ds); box(-.60, 1.15, -.5, .60, 1.27, .46, oak); box(-.34, 1.27, -.5, .34, 3.4, .06, st); box(-.22, .05, -.24, .22, .15, .02, [.34, .22, .16]);
    d.ball(op, mx, y + .22, mz - .1, .17, .16, .12, 1, .52, .18, 5, 8, 1.3); d.ball(op, mx, y + .34, mz - .1, .10, .18, .08, 1, .82, .36, 5, 8, 1.4); d.cyl(op, mx - .3, y + 1.27, mz - .05, .06, .05, .18, .92, .88, .78, 7); d.ball(op, mx + .28, y + 1.38, mz - .05, .10, .11, .10, .88, .56, .36, 5, 7); return true;
  }
  if (b === B.SOFA) { d.disc(sh, mx, y, mz, .8); const c = [.44, .60, .62], p = [.93, .80, .56]; box(-.5, .08, -.42, .5, .36, .36, c); box(-.5, .30, -.44, .5, .92, -.20, c); for (const a of [-.52, .38]) box(a, .08, -.42, a + .14, .60, .38, c.map(v => v * .9)); box(-.36, .36, -.20, .36, .46, .34, c.map(v => v * 1.12)); box(-.32, .44, -.24, -.02, .74, -.10, p); for (const a of [-.44, .36]) for (const z of [-.36, .24]) box(a, 0, z, a + .08, .08, z + .08, dark); return true; }
  if (b === B.PLANT) { d.disc(sh, mx, y, mz, .5); d.cyl(op, mx, y, mz, .20, .26, .32, .93, .90, .84, 12); d.cyl(op, mx, y + .30, mz, .24, .24, .03, .36, .26, .20, 10); d.cyl(op, mx, y + .3, mz, .035, .025, .55, .46, .36, .24, 6); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .16 + (i % 3) * .07, h = .62 + (i % 4) * .17; d.ball(op, mx + Math.cos(a) * r, y + h, mz + Math.sin(a) * r, .17, .06, .11, .30 + (i % 3) * .05, .60 + (i % 2) * .08, .34, 5, 7); } return true; }
  if (b === B.CLOCK) { d.disc(sh, mx, y, mz, .5); box(-.24, 0, -.42, .24, .22, -.02, dark); box(-.19, .22, -.40, .19, 1.35, -.08, oak); box(-.26, 1.35, -.43, .26, 1.86, -.04, dark); box(-.18, 1.42, -.04, .18, 1.78, -.025, [.98, .95, .86], .15); box(-.012, 1.60, -.025, .012, 1.74, -.015, iron); box(0, 1.588, -.025, .10, 1.612, -.015, iron); box(-.11, .34, -.08, .11, 1.22, -.07, [.32, .24, .20]); box(-.012, .62, -.07, .012, 1.2, -.06, [.92, .76, .36]); box(-.06, .5, -.07, .06, .62, -.055, [.95, .80, .40], .1); return true; }
  if (b === B.TUB) { d.disc(sh, mx, y, mz, .7); d.cyl(op, mx, y + .06, mz, .38, .48, .50, .97, .96, .95, 16, 0, 0, false); d.cyl(op, mx, y + .52, mz, .49, .49, .05, .88, .76, .46, 16); d.cyl(op, mx, y + .565, mz, .41, .41, .01, .60, .84, .94, 16, .1); for (let i = 0; i < 6; i++) d.ball(op, mx + Math.cos(i * 1.7) * .22, y + .59, mz + Math.sin(i * 2.3) * .22, .10, .06, .10, 1, 1, 1, 4, 7); d.ball(op, mx + .16, y + .66, mz - .12, .07, .06, .08, 1, .84, .30, 5, 7); return true; }
  if (b === B.HATCH) { box(-.46, 0, -.46, .46, .10, .46, [.42, .30, .22]); box(-.38, .10, -.38, .38, .13, .38, oak); for (const z of [-.2, 0, .2]) box(-.38, .13, z - .008, .38, .135, z + .008, dark); box(-.12, .13, .18, .12, .17, .24, iron); d.cyl(op, mx - .40, y, mz - .40, .035, .03, 1.15, .46, .32, .22, 6); box(-.40, 1.05, -.42, -.10, 1.10, -.38, dark); d.ball(op, mx - .14, y + .92, mz - .40, .09, .11, .09, 1, .84, .46, 6, 9, 1.3); return true; }
  if (b === B.LADDER) { for (const s of [-.24, .20]) box(s, 0, -.10, s + .05, 2.6, -.04, oak); for (let i = 0; i < 9; i++) box(-.22, .18 + i * .28, -.10, .22, .23 + i * .28, -.05, dark); d.ball(op, mx + .34, y + 1.25, mz - .06, .08, .10, .08, 1, .86, .5, 6, 8, 1.2); return true; }
  if (b === B.TROVE) { const open = d.opened(Math.floor(mx), Math.floor(mz)), g = [.95, .76, .32], p2 = [.42, .24, .36]; d.disc(sh, mx, y, mz, .7); box(-.40, 0, -.28, .40, .36, .28, p2); for (const a of [-.42, -.05, .32]) box(a, 0, -.30, a + .10, .38, .30, g, .08); if (open) { box(-.40, .34, -.44, .40, .74, -.30, p2); box(-.34, .30, -.22, .34, .345, .22, [.18, .12, .16]); } else { box(-.42, .36, -.30, .42, .56, .30, p2); box(-.05, .36, -.32, .05, .60, .32, g, .1); box(-.07, .28, .28, .07, .44, .33, g, .3); d.ball(op, mx, y + .62, mz, .05, .05, .05, 1, .95, .7, 5, 7, 1); } return true; }
  if (b === B.CRYSTAL) { const c = { mossagate: [.50, .86, .54], moonpearl: [.86, .92, 1], emberglass: [1, .56, .28], rootheart: [.80, .46, .96] }[d.gem(mz)] || [.8, .7, 1]; d.disc(sh, mx, y, mz, .55); d.ball(op, mx, y + .02, mz, .36, .12, .34, .46, .44, .48, 5, 9); for (const [x, z, h, r] of [[0, 0, .72, .13, .02], [.17, .08, .46, .09, .09], [-.16, .06, .52, .10, -.08], [.05, -.17, .40, .085, .02], [-.06, .20, .30, .07, -.02]]) { d.cyl(op, mx + x, y, mz + z, r * .8, r, h * .7, ...c, 6, .75); d.cyl(op, mx + x, y + h * .7, mz + z, r, .01, h * .3, c[0], c[1], c[2], 6, .9); } return true; }
  if (b === B.GLOWCAP) { for (const [x, z, s] of [[0, 0, 1], [.2, .1, .62], [-.18, .14, .7], [.04, -.2, .5]]) { d.cyl(op, mx + x, y, mz + z, .05 * s, .04 * s, .34 * s, .90, .94, .92, 7, .25); d.ball(op, mx + x, y + .34 * s, mz + z, .17 * s, .11 * s, .17 * s, .46, .88, .84, 6, 10, .95); } return true; }
  if (b === B.TROPHY) { const g = [1, .80, .30]; d.disc(sh, mx, y, mz, .5); box(-.26, 0, -.26, .26, .34, .26, dark); box(-.20, .34, -.20, .20, .42, .20, [.36, .26, .20]); box(-.12, .10, .26, .12, .24, .27, g, .2); d.cyl(op, mx, y + .42, mz, .11, .05, .10, ...g, 10, .15); d.cyl(op, mx, y + .52, mz, .04, .05, .10, ...g, 8, .15); d.cyl(op, mx, y + .62, mz, .08, .20, .30, ...g, 14, .15); d.cyl(op, mx, y + .92, mz, .21, .21, .03, ...g, 14, .2); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = i / 4 * 3.14 - 1.57; d.ball(op, mx + s * (.17 + Math.cos(a) * .10), y + .78 + Math.sin(a) * .09, mz, .026, .026, .026, ...g, 4, 6, .15); } return true; }
  if (b === B.FERRY) { d.disc(sh, mx, y, mz, .5); d.cyl(op, mx - .3, y, mz, .06, .05, 1.9, ...dark, 7); d.cyl(op, mx + .3, y, mz, .06, .05, 1.9, ...dark, 7); box(-.44, 1.84, -.07, .44, 1.96, .07, oak); d.ball(op, mx, y + 1.62, mz, .13, .15, .13, .95, .78, .34, 7, 10, .15); d.cyl(op, mx, y + 1.44, mz, .17, .13, .08, .95, .78, .34, 10, .15); d.ball(op, mx, y + 1.42, mz, .04, .05, .04, .4, .3, .2, 5, 7); d.box(op, mx - .40, y + .62, mz - .035, mx + .40, y + 1.18, mz + .035, d.T.PLANKS, .96, .92, .84); for (const s of [-1, 1]) { d.box(op, mx - .20, y + .78, mz + s * .045 - .008, mx + .20, y + .88, mz + s * .045 + .008, d.T.WHITE, .28, .46, .66); d.box(op, mx - .07, y + .88, mz + s * .045 - .008, mx + .07, y + 1.04, mz + s * .045 + .008, d.T.WHITE, .86, .36, .32); } d.ball(op, mx + .3, y + 2.02, mz, .08, .10, .08, 1, .86, .5, 6, 8, 1.2); return true; }
  if (b === B.SHELLLAMP) { d.disc(sh, mx, y, mz, .45); d.cyl(op, mx, y, mz, .20, .14, .10, .92, .86, .76, 12); for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; d.ball(op, mx + Math.sin(a) * .20, y + .36 + Math.cos(a) * .16, mz, .10, .20, .09, 1, .70 + (i % 2) * .08, .66, 6, 8, .85); } d.ball(op, mx, y + .24, mz + .05, .12, .12, .10, 1, .92, .82, 7, 9, 1.3); return true; }
  if (b === B.PLANS) {        // the town plans: a drawing pinned to a board
    d.disc(sh, mx, y, mz, .7); for (const a of [-.55, .47]) box(a, 0, -.05, a + .08, 1.62, .05, dark); d.box(op, mx - .60, y + .52, mz - .04, mx + .60, y + 1.46, mz + .04, d.T.PLANKS, .92, .84, .74); box(-.70, 1.56, -.20, .70, 1.66, .20, [.33, .52, .60]);
    for (const s of [-1, 1]) { const z0 = s > 0 ? .04 : -.052, z1 = s > 0 ? .052 : -.04, ink = [.97, .97, .92]; box(-.50, .60, z0, .50, 1.38, z1, [.30, .50, .66], .1); const q0 = s > 0 ? .052 : -.058, q1 = s > 0 ? .058 : -.052; for (const [x0, y0, x1, y1] of [[-.40, .68, .40, .70], [-.36, .70, -.34, .98], [-.06, .70, -.04, .98], [-.36, .98, -.04, 1.0], [-.28, 1.06, -.12, 1.08], [.10, .70, .12, 1.22], [.32, .70, .34, 1.22], [.10, 1.22, .34, 1.24], [.18, 1.02, .26, 1.10]]) box(x0, y0, q0, x1, y1, q1, ink, .3); } return true;
  }
  if (b === B.GUESTBOOK) {    // an open book on a stand
    d.disc(sh, mx, y, mz, .5); box(-.20, 0, -.20, .20, .08, .20, dark); d.cyl(op, mx, y + .08, mz, .07, .06, .72, ...oak, 8); box(-.36, .80, -.26, .36, .86, .26, dark); box(-.33, .86, -.23, .33, .885, .23, [.72, .30, .30]); for (const s of [-1, 1]) box(Math.min(0, s * .30), .885, -.20, Math.max(0, s * .30), .93, .20, [.99, .96, .88], .1); box(-.008, .93, -.20, .008, .935, .20, [.6, .5, .4]);
    for (const [x, z, c] of [[-.20, -.10, [.92, .36, .42]], [-.10, .06, [.98, .78, .30]], [.12, -.08, [.46, .72, .42]], [.20, .08, [.44, .62, .90]]]) d.ball(op, mx + x, y + .932, mz + z, .035, .008, .035, ...c, 4, 8, .3); d.cyl(op, mx + .30, y + .86, mz - .16, .03, .03, .06, .20, .22, .30, 7); d.ball(op, mx + .31, y + 1.0, mz - .16, .02, .12, .05, .95, .93, .86, 5, 7); return true;
  }
  if (b === B.BIGCLOCK) {     // sits inside the tower and shows a face on each side of it
    const cx = mx + .5, cz = mz + .5, now = d.minutes(), out = 2.06, cream = [.99, .96, .86], ink = [.22, .20, .26];
    for (const [ax, az] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
      const at = (u, v, w) => [cx + ax * (out + w) + (az ? -az * u : 0), y + v, cz + az * (out + w) + (ax ? ax * u : 0)], dot = (u, v, r, w, c, g) => { const p = at(u, v, w); d.ball(op, p[0], p[1], p[2], ax ? .035 : r, r, ax ? r : .035, ...c, 7, 14, g); };
      dot(0, .5, 1.12, -.02, [.86, .68, .32], .1); dot(0, .5, .98, .005, cream, .8); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; dot(Math.sin(a) * .80, .5 + Math.cos(a) * .80, i % 3 ? .04 : .075, .04, ink, 0); }
      for (const [turn, len, r] of [[now / 720, .46, .05], [now / 60, .70, .032]]) { const a = turn * Math.PI * 2; for (let i = 0; i <= 16; i++) dot(Math.sin(a) * len * i / 16, .5 + Math.cos(a) * len * i / 16, r, .045, ink, 0); } dot(0, .5, .08, .05, [.86, .68, .32], .1);
    } return true;
  }
  if (b === B.TRAP) {         // a net basket hanging from two floats
    const w = y - .22, net = [.80, .70, .50]; for (const [a, c] of [[-.32, -.32], [.32, -.32], [-.32, .32], [.32, .32]]) d.cyl(op, mx + a, w - .30, mz + c, .025, .025, .52, ...oak, 5); for (const h of [-.28, -.10, .08]) { box(-.33, -.22 + h, -.335, .33, -.19 + h, -.31, net); box(-.33, -.22 + h, .31, .33, -.19 + h, .335, net); box(-.335, -.22 + h, -.33, -.31, -.19 + h, .33, net); box(.31, -.22 + h, -.33, .335, -.19 + h, .33, net); }
    d.cyl(op, mx, w + .16, mz, .36, .36, .06, .66, .46, .28, 14); d.cyl(op, mx, w + .20, mz, .25, .25, .03, .34, .56, .62, 12); for (const [a, c, col] of [[-.34, 0, [.92, .36, .28]], [.34, 0, [.98, .96, .90]], [0, .34, [.92, .36, .28]], [0, -.34, [.98, .96, .90]]]) d.ball(op, mx + a, w + .20, mz + c, .10, .10, .10, ...col, 6, 9); d.cyl(op, mx, w + .2, mz, .02, .015, .62, ...oak, 5); box(0, .56, -.01, .24, .72, .01, [.98, .80, .30]); return true;
  }
  if (b === B.NESTBOX) {      // the basket by a coop or barn door: fuller when there's something in it
    d.disc(sh, mx, y, mz, .6); d.cyl(op, mx, y, mz, .30, .40, .30, .78, .58, .34, 14); d.cyl(op, mx, y + .28, mz, .42, .42, .06, .62, .44, .26, 14); d.cyl(op, mx, y + .31, mz, .34, .30, .04, .94, .84, .50, 12); const full = d.basket(Math.floor(mx), Math.floor(mz)); for (let i = 0; i < Math.min(7, full); i++) { const a = i * 2.4, r = i ? .17 : 0; d.ball(op, mx + Math.cos(a) * r, y + .42 + (i > 4 ? .10 : 0), mz + Math.sin(a) * r, .085, .11, .085, ...[[.99, .95, .88], [.96, .84, .70], [.78, .88, .92]][i % 3], 7, 10); }
    box(-.44, 0, -.46, -.38, 1.1, -.40, dark); box(-.42, .78, -.45, .30, 1.08, -.41, oak); d.ball(op, mx - .06, y + .93, mz - .40, .08, .10, .02, .99, .95, .88, 6, 9, .2); return true;
  }
  if (b === B.ANCHOR) { const c = [.36, .40, .46]; d.disc(sh, mx, y, mz, .55); d.cyl(op, mx, y + .10, mz, .06, .05, 1.15, ...c, 8); box(-.28, .98, -.045, .28, 1.07, .045, c); for (let i = 0; i < 9; i++) { const a = i / 8 * 3.1416; d.ball(op, mx + Math.cos(a) * .40, y + .44 - Math.sin(a) * .34, mz, .06, .06, .06, ...c, 5, 7); } for (const s of [-1, 1]) d.ball(op, mx + s * .42, y + .50, mz, .09, .10, .05, ...c, 5, 7); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; d.ball(op, mx + Math.cos(a) * .10, y + 1.34 + Math.sin(a) * .10, mz, .03, .03, .03, ...c, 4, 6); } d.ball(op, mx + .1, y + .18, mz + .06, .05, .04, .04, .56, .72, .50, 4, 6); return true; }
  if (b === B.RADISH) {
    const m = d.mended(), st = m ? [.80, .62, .66] : [.70, .69, .68], g = m ? .3 : 0; d.disc(sh, mx, y, mz, 1.3); d.cyl(op, mx, y, mz, .85, .70, .30, .60, .58, .57, 14); d.ball(op, mx, y + 1.0, mz, .68, .72, .68, ...st, 10, 15, g); d.ball(op, mx, y + .5, mz, .34, .42, .34, st[0] * 1.08, st[1] * 1.12, st[2] * 1.1, 8, 12, g);
    if (m) { for (let i = 0; i < 6; i++) { const a = i * 1.047; d.ball(op, mx + Math.cos(a) * .26, y + 1.95, mz + Math.sin(a) * .26, .15, .42, .09, .42, .72, .42, 6, 9, .2, 2); } for (const e of [-.22, .22]) d.ball(op, mx + e, y + 1.08, mz + .62, .07, .09, .05, .22, .18, .22, 6, 8, .4); for (let i = -3; i <= 3; i++) d.ball(op, mx + i * .045, y + .86 + i * i * .008, mz + .655, .026, .02, .02, .22, .18, .22, 4, 6); }
    else { for (let i = 0; i < 4; i++) { const a = i * 1.7; d.ball(op, mx + Math.cos(a) * .18, y + 1.66, mz + Math.sin(a) * .18, .12, .10, .10, .64, .63, .60, 5, 7); } for (const [x, z, h] of [[.5, .2, .8], [-.42, .36, 1.2], [.1, -.6, 1.1]]) d.ball(op, mx + x, y + h, mz + z, .20, .13, .16, .48, .64, .40, 5, 7); } return true;
  }
  if (b === B.PICTURE) {
    // Hangs on whichever wall is next to it; with no wall it leans on the floor
    const side = [[0, -1], [-1, 0], [1, 0], [0, 1]].find(([dx, dz]) => solidAt(dx, dz)) || [0, -1], [dx, dz] = side, along = dz ? [1, 0] : [0, 1], seed = Math.abs(Math.floor(mx) * 7 + Math.floor(mz) * 13 + y) % 4, out = .47;
    const slab = (u0, y0, u1, y1, o0, o1, c, glow = 0) => { const xs = [mx + along[0] * u0 + dx * (out - o0), mx + along[0] * u1 + dx * (out - o1)], zs = [mz + along[1] * u0 + dz * (out - o0), mz + along[1] * u1 + dz * (out - o1)]; d.box(op, Math.min(...xs), y + y0, Math.min(...zs), Math.max(...xs), y + y1, Math.max(...zs), d.T.WHITE, ...c, glow); };
    const sky = [[.66, .84, .94], [.98, .76, .54], [.40, .44, .66], [.93, .90, .80]][seed], land = [[.52, .74, .42], [.62, .44, .50], [.24, .32, .42], [.96, .62, .62]][seed];
    slab(-.40, .12, .40, .78, 0, .05, dark); slab(-.34, .18, .34, .72, .05, .06, sky, .1); slab(-.34, .18, .34, .38, .06, .065, land, .1); slab(.06, .50, .20, .64, .06, .066, [1, .92, .62], .25); slab(-.24, .30, -.10, .52, .064, .07, [.98, .97, .95], .1); return true;
  }
  return false;
}
