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
  if (b === B.PICTURE) {
    // Hangs on whichever wall is next to it; with no wall it leans on the floor
    const side = [[0, -1], [-1, 0], [1, 0], [0, 1]].find(([dx, dz]) => solidAt(dx, dz)) || [0, -1], [dx, dz] = side, along = dz ? [1, 0] : [0, 1], seed = Math.abs(Math.floor(mx) * 7 + Math.floor(mz) * 13 + y) % 4, out = .47;
    const slab = (u0, y0, u1, y1, o0, o1, c, glow = 0) => { const xs = [mx + along[0] * u0 + dx * (out - o0), mx + along[0] * u1 + dx * (out - o1)], zs = [mz + along[1] * u0 + dz * (out - o0), mz + along[1] * u1 + dz * (out - o1)]; d.box(op, Math.min(...xs), y + y0, Math.min(...zs), Math.max(...xs), y + y1, Math.max(...zs), d.T.WHITE, ...c, glow); };
    const sky = [[.66, .84, .94], [.98, .76, .54], [.40, .44, .66], [.93, .90, .80]][seed], land = [[.52, .74, .42], [.62, .44, .50], [.24, .32, .42], [.96, .62, .62]][seed];
    slab(-.40, .12, .40, .78, 0, .05, dark); slab(-.34, .18, .34, .72, .05, .06, sky, .1); slab(-.34, .18, .34, .38, .06, .065, land, .1); slab(.06, .50, .20, .64, .06, .066, [1, .92, .62], .25); slab(-.24, .30, -.10, .52, .064, .07, [.98, .97, .95], .1); return true;
  }
  return false;
}
