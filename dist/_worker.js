// src/server/names.js
var NameFilter = /* @__PURE__ */ (function() {
  const ANY = ["fuck", "shit", "cunt", "bitch", "nigger", "nigga", "faggot", "fagot", "retard", "whore", "slut", "penis", "vagina", "pussy", "asshole", "dickhead", "cocksucker", "motherfuck", "rapist", "nazi", "hitler", "kkk", "molest", "pedo", "paedo", "tranny", "chink", "kike", "wetback", "gook", "beaner", "jizz", "porn", "dildo", "titties", "twat", "bollock", "bastard", "killyourself", "heilhitler", "siegheil"];
  const WORD = ["ass", "fag", "dick", "cock", "hoe", "fap", "sex", "homo", "coon", "negro", "crap", "piss", "arse", "knob", "tit", "tits", "cum", "anal", "rape", "spic", "dyke", "kys", "boner", "clit", "wank"];
  const STAFF = ["admin", "administrator", "moderator", "mod", "gm", "gamemaster", "staff", "support", "official", "system", "server", "turnipbottom", "tbot", "oakharrow", "anthropic", "claude", "maren", "pip", "bram"];
  const leet = (s) => String(s || "").toLowerCase().replace(/[0@4]/g, (c2) => ({ "0": "o", "@": "a", "4": "a" })[c2]).replace(/1|!|\|/g, "i").replace(/3/g, "e").replace(/[5$]/g, "s").replace(/7/g, "t");
  function check(name) {
    const l = leet(name), flat = l.replace(/[^a-z]/g, ""), words = l.split(/[^a-z]+/).filter(Boolean);
    if (ANY.some((w) => flat.includes(w))) return "That name isn\u2019t allowed. Please pick another.";
    if (words.some((w) => WORD.includes(w)) || WORD.includes(flat)) return "That name isn\u2019t allowed. Please pick another.";
    if (STAFF.includes(flat) || /^(admin|moderator|gamemaster|official)/.test(flat) || /^(mod|gm|staff)([^a-z]|$)/.test(l)) return "That name is reserved. Please pick another.";
    return "";
  }
  return { check };
})();
var isRude = (t) => /allowed/.test(NameFilter.check(t));

// src/js/looks.js
var CLOTH = [["Blue", "#478fd6"], ["Red", "#d65a4f"], ["Green", "#58ad5c"], ["Purple", "#9168cf"], ["Orange", "#e8953f"], ["Pink", "#e07fae"], ["Teal", "#3fa9a5"], ["Yellow", "#e2c044"], ["Cream", "#f1e8d6"], ["Charcoal", "#474a57"], ["Navy", "#3a4a78"], ["Cocoa", "#8a6142"]];
var LOOKS = {
  body: { name: "Body", tab: "body", list: ["Male", "Female"] },
  build: { name: "Build", tab: "body", list: ["Medium", "Slim", "Sturdy", "Round"], order: [1, 0, 2, 3] },
  height: { name: "Height", tab: "body", list: ["Medium", "Short", "Tall"], order: [1, 0, 2] },
  skin: { name: "Skin", tab: "body", list: [["Peach", "#f7d4b8"], ["Rose", "#f0c0a0"], ["Honey", "#dca878"], ["Amber", "#c08a5c"], ["Chestnut", "#96643f"], ["Umber", "#6f4830"], ["Moss", "#a9c78c"], ["Dusk", "#b3a2d6"], ["Porcelain", "#fbe3d3"], ["Ebony", "#4f3325"]], order: [8, 0, 1, 2, 3, 4, 5, 9, 6, 7] },
  eyes: { name: "Eyes", tab: "face", list: ["Round", "Lashes", "Big", "Dots", "Happy", "Sleepy", "Fierce", "Wink"] },
  eyecol: { name: "Eye color", tab: "face", list: [["Brown", "#7a4a2a"], ["Dark", "#33272a"], ["Blue", "#3f86cf"], ["Green", "#4a9a58"], ["Hazel", "#a07a34"], ["Violet", "#8a63c4"], ["Gray", "#7d8a99"], ["Rose", "#cf5f7c"]] },
  mouth: { name: "Mouth", tab: "face", list: ["Smile", "Grin", "Cat", "Calm", "Smirk", "Tongue", "Lips", "Surprised"] },
  extra: { name: "Extras", tab: "face", list: ["None", "Freckles", "Rosy cheeks", "Round glasses", "Square glasses", "Sunglasses", "Plaster", "Star"] },
  beard: { name: "Beard", tab: "face", list: ["None", "Stubble", "Mustache", "Short beard", "Big beard"] },
  style: { name: "Hairstyle", tab: "hair", list: ["Short", "Messy", "Swept", "Buzz cut", "Bald", "Curls", "Afro", "Mohawk", "Bob", "Long", "Waves", "Ponytail", "Pigtails", "Braids", "Bun", "Two buns"] },
  hair: { name: "Hair color", tab: "hair", list: [["Brown", "#5c3824"], ["Black", "#2a2226"], ["Gold", "#e0ae48"], ["Copper", "#b8552c"], ["Silver", "#c9ccd4"], ["Rose", "#e08aa8"], ["Sea", "#4a98a8"], ["Plum", "#6d4a8c"], ["Chestnut", "#84502c"], ["Sand", "#cfae7c"], ["Mint", "#86c9a4"], ["Scarlet", "#c23a34"]] },
  hat: { name: "On your head", tab: "hair", list: ["Sun hat", "Nothing", "Bandana", "Cap", "Flowers", "Beanie", "Bow", "Turnip", "Cat ears", "Sprout"], order: [1, 0, 2, 3, 5, 6, 4, 8, 9, 7] },
  hatcol: { name: "Its color", tab: "hair", list: [["Straw", "#f5d680"], ...CLOTH.slice(0, 10)] },
  outfit: { name: "Outfit", tab: "clothes", list: ["T-shirt", "Dungarees", "Dress", "Skirt", "Shorts", "Jacket", "Jumper", "Apron", "Waistcoat"] },
  shirt: { name: "Main color", tab: "clothes", list: CLOTH },
  pants: { name: "Bottoms", tab: "clothes", list: [["Navy", "#3d4761"], ["Brown", "#6b5238"], ["Moss", "#5c7f57"], ["Plum", "#6d4a68"], ["Sand", "#c3a677"], ["Slate", "#6f7884"], ["Berry", "#9b3d52"], ["Cream", "#e6dcc6"], ["Denim", "#5279ab"], ["Black", "#35343c"], ["Rose", "#d58aa6"], ["Gold", "#d2a441"]] },
  trim: { name: "Second color", tab: "clothes", list: [...CLOTH], order: [8, 0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11] },
  shoes: { name: "Shoes", tab: "clothes", list: [["Leather", "#6b4630"], ["Black", "#34313a"], ["Red", "#b8453d"], ["Blue", "#3f6fa8"], ["Green", "#4d8a55"], ["Yellow", "#dcb13c"], ["Pink", "#d9799f"], ["White", "#ece6da"]] },
  bag: { name: "Bag", tab: "clothes", list: ["Backpack", "None", "Satchel", "Basket"], order: [1, 0, 2, 3] }
};
var PARTS = ["body", "build", "height", "skin", "eyes", "eyecol", "mouth", "extra", "beard", "style", "hair", "hat", "hatcol", "outfit", "shirt", "pants", "trim", "shoes", "bag"];
var PLAIN = { ...Object.fromEntries(PARTS.map((p) => [p, 0])), trim: 8 };
var writeLook = (o) => PARTS.map((p) => (o[p] | 0).toString(36)).join("");
var NEW_LOOK = writeLook({ ...PLAIN, hat: 1 });
var cleanLook = (l) => typeof l === "string" && /^[0-9a-z]{1,32}$/.test(l) ? l : Number.isFinite(+l) && typeof l !== "string" ? Math.max(0, Math.min(32767, Math.trunc(+l))) : 0;
var isMade = (look) => typeof look === "string";

// src/js/places.js
var PLACES = {
  house: { x: 1024, z: 0, w: 32, d: 32, name: "Farmhouse" },
  cove: { x: 2048, z: 0, w: 96, d: 96, name: "Saltbutton Cove" },
  burrow: { x: 3072, z: 0, w: 48, d: 48, name: "The Burrow" }
  // floor n sits at z = (n - 1) * 64
};
var BURROW_STEP = 64;
var BURROW_FLOORS = 20;
function placeOf(x, z) {
  if (x < 1e3) return "valley";
  if (x < 2e3) return "house";
  if (x < 3e3) return "cove";
  return "burrow";
}
var floorOf = (z) => Math.max(1, Math.min(BURROW_FLOORS, Math.floor(z / BURROW_STEP) + 1));
var HOUSE_X = 1026;
var HOUSE_Z = 2;
var HOUSE_Y = 9;
var HOUSE_SIZES = [[8, 8], [12, 10], [16, 13]];
var houseSize = (lv) => HOUSE_SIZES[Math.max(1, Math.min(HOUSE_SIZES.length, lv || 1)) - 1];
var inHouse = (lv, x, z) => {
  const [w, d] = houseSize(lv);
  return x >= HOUSE_X && x < HOUSE_X + w && z >= HOUSE_Z && z < HOUSE_Z + d;
};
var c = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
var WALLS = [["Cream", "#f3e7d2", "#efe0c6", "#c79a6b"], ["Sage", "#cfdcc0", "#bccda9", "#a9805a"], ["Sky", "#cfe2ec", "#bad4e3", "#d8c3a0"], ["Rose", "#f1d3d3", "#e8c0c4", "#b98768"], ["Butter", "#f6e3a4", "#f0d784", "#a87a4e"], ["Plum", "#8f7aa6", "#826c9a", "#5d4a5e"], ["Forest", "#5f7f68", "#54735d", "#6a4d38"], ["Cabin", "#c49468", "#b98659", "#8f6242"]].map(([n, ...cs]) => [n, ...cs.map(c)]);
var FLOORS = [["Cedar", "#d3a272"], ["Oak", "#b98c5e"], ["Walnut", "#7d583f"], ["Birch", "#e4cfa8"], ["Slate", "#8b95a3"], ["Terracotta", "#c9795a"], ["Moss", "#8fa77a"], ["Snow", "#e9eaee"]].map(([n, h]) => [n, c(h)]);

// src/js/burrow.js
var FLOOR_Y = 9;
var WALL_TOP = 12;
var SIZE = 48;
var THEMES = [
  { name: "Mossy Tunnels", gem: "mossagate", floor: (B2) => [B2.DIRT, B2.GRASS], wall: (B2) => B2.DIRT, foes: ["slime", "mole", "slime", "cap"], light: [0.62, 0.8, 0.56] },
  { name: "Moonlit Hollow", gem: "moonpearl", floor: (B2) => [B2.SNOW, B2.STONE], wall: (B2) => B2.STONE, foes: ["bat", "slime", "crab", "bat"], light: [0.6, 0.74, 0.96] },
  { name: "The Warm Deep", gem: "emberglass", floor: (B2) => [B2.SAND, B2.STONE], wall: (B2) => B2.STONE, foes: ["crab", "mole", "cap", "slime"], light: [1, 0.72, 0.5] },
  { name: "The Oldest Root", gem: "rootheart", floor: (B2) => [B2.DEEPSTONE, B2.DIRT], wall: (B2) => B2.DEEPSTONE, foes: ["wisp", "cap", "crab", "bat"], light: [0.8, 0.64, 0.96] }
];
var themeOf = (n) => THEMES[Math.min(3, Math.floor((n - 1) / 5))];
var FOES = {
  slime: { name: "Cave Slime", hp: 2, speed: 1.3, r: 0.42 },
  mole: { name: "Grumblemole", hp: 3, speed: 1.6, r: 0.4 },
  bat: { name: "Flitterbat", hp: 1, speed: 2.6, r: 0.34, high: 0.8 },
  cap: { name: "Stompcap", hp: 3, speed: 1.4, r: 0.4 },
  crab: { name: "Pebbleback", hp: 5, speed: 0.9, r: 0.42 },
  wisp: { name: "Lost Lantern", hp: 4, speed: 1.8, r: 0.34, high: 0.2 }
};
var foeHp = (kind, n) => FOES[kind].hp + Math.floor((n - 1) / 5);
var damage = (lv) => Math.max(1, Math.min(3, lv | 0));
var kept = /* @__PURE__ */ new Map();
function floorPlan(seed, day, n) {
  const key = `${seed}:${day}:${n}`;
  const old = kept.get(key);
  if (old) return old;
  let k = 0;
  const r = () => hash3(k++, day * 31 + n, 7, seed + 4242), pick = (a, b) => a + Math.floor(r() * (b - a + 1)), S = SIZE, open = new Uint8Array(S * S), at = (x, z) => x + z * S, inside = (x, z) => x > 2 && z > 2 && x < S - 3 && z < S - 3, th = themeOf(n);
  const carve = (cx, cz, rx, rz, v = 1) => {
    for (let z = Math.floor(cz - rz - 1); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const wob = 0.86 + hash3(x >> 1, n, z >> 1, seed + day) * 0.3;
      if (inside(x, z) && Math.hypot((x - cx) / rx, (z - cz) / rz) < wob) open[at(x, z)] = v;
    }
  };
  const rooms = [];
  for (let tries = 0; tries < 200 && rooms.length < 8; tries++) {
    const q = { x: pick(8, S - 9), z: pick(8, S - 9), rx: 3.2 + r() * 2.6, rz: 3.2 + r() * 2.6 };
    if (rooms.every((o) => Math.hypot(o.x - q.x, o.z - q.z) > 11)) rooms.push(q);
  }
  rooms.forEach((q, i) => {
    carve(q.x, q.z, q.rx, q.rz);
    if (!i) return;
    const o = rooms.slice(0, i).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0];
    let x = q.x, z = q.z;
    for (let s = 0; s < 120 && Math.hypot(x - o.x, z - o.z) > 1; s++) {
      const a = Math.atan2(o.z - z, o.x - x) + (r() - 0.5) * 1.5;
      x += Math.cos(a);
      z += Math.sin(a);
      carve(x, z, 1.5, 1.5);
    }
  });
  const start = rooms[0], far = new Int16Array(S * S).fill(-1), queue = [at(start.x, start.z)];
  far[queue[0]] = 0;
  for (let i = 0; i < queue.length; i++) {
    const c2 = queue[i];
    for (const s of [1, -1, S, -S]) if (open[c2 + s] === 1 && far[c2 + s] < 0) {
      far[c2 + s] = far[c2] + 1;
      queue.push(c2 + s);
    }
  }
  const end = rooms.slice(1).sort((a, b) => far[at(b.x, b.z)] - far[at(a.x, a.z)])[0] || start, taken = /* @__PURE__ */ new Set(), use = (x, z) => taken.add(at(x, z)), free = (x, z) => open[at(x, z)] === 1 && far[at(x, z)] > 0 && !taken.has(at(x, z)) && Math.hypot(x - start.x, z - start.z) > 2.5 && Math.hypot(x - end.x, z - end.z) > 1.8;
  const things = [], blocked = new Uint8Array(S * S), put = (x, z, id, up = 0) => {
    things.push([x, z, id, up]);
    use(x, z);
    if (id !== B.TORCH) blocked[at(x, z)] = 1;
  };
  const count = () => {
    const seen = new Uint8Array(S * S), q = [at(start.x, start.z)];
    seen[q[0]] = 1;
    for (let i = 0; i < q.length; i++) for (const s of [1, -1, S, -S]) {
      const c2 = q[i] + s;
      if (open[c2] === 1 && !blocked[c2] && !seen[c2]) {
        seen[c2] = 1;
        q.push(c2);
      }
    }
    return q.length;
  };
  const scenery = (x, z, id) => {
    const c2 = at(x, z);
    if (id !== B.TORCH) {
      const n0 = count();
      blocked[c2] = 1;
      const ok = count() >= n0 - 1;
      blocked[c2] = 0;
      if (!ok) return;
    }
    put(x, z, id);
  };
  put(start.x, start.z - 1, B.LADDER);
  use(start.x, start.z);
  if (n < BURROW_FLOORS) put(end.x, end.z, B.HATCH);
  put(start.x + 1, start.z - 1, B.TORCH);
  let trove = null;
  const nook = () => {
    for (let t = 0; t < 240; t++) {
      const x = pick(6, S - 7), z = pick(6, S - 7);
      let near = 99, solid = true;
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (open[at(x + a, z + b)]) {
        solid = false;
      }
      if (!solid) continue;
      for (let i = 0; i < queue.length; i++) {
        const q = queue[i], d = Math.hypot(q % S - x, Math.floor(q / S) - z);
        if (d < near) {
          near = d;
          nook.to = q;
        }
      }
      if (near > 6.5) continue;
      carve(x, z, 1.7, 1.7, 2);
      const tx = nook.to % S, tz = Math.floor(nook.to / S);
      for (let i = 0; i <= 20; i++) {
        const X = Math.round(x + (tx - x) * i / 20), Z = Math.round(z + (tz - z) * i / 20);
        if (!open[at(X, Z)]) {
          things.push([X, Z, B.COBBLE, 0], [X, Z, B.COBBLE, 1]);
          open[at(X, Z)] = 3;
        }
      }
      return { x, z };
    }
    return null;
  };
  if (n % 5 === 0) {
    const q = end;
    trove = { x: q.x, z: q.z + 2 };
    if (open[at(trove.x, trove.z)] !== 1) trove = { x: q.x + 1, z: q.z };
  } else if (r() < 0.45) trove = nook();
  if (trove) put(trove.x, trove.z, B.TROVE);
  const pools = /* @__PURE__ */ new Set();
  for (const q of rooms.slice(1)) if (q !== end && r() < 0.34) {
    const R = 1.3 + r() * 1.1, px = q.x + pick(-1, 1), pz = q.z + pick(-1, 1);
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < R && free(px + x, pz + z)) {
      pools.add(at(px + x, pz + z));
      use(px + x, pz + z);
    }
  }
  const spot = (need) => {
    for (let t = 0; t < 60; t++) {
      const c2 = queue[Math.floor(r() * queue.length)], x = c2 % S, z = Math.floor(c2 / S);
      if (free(x, z) && need(x, z)) return [x, z];
    }
    return null;
  }, wallBy = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !open[at(x + a, z + b)]);
  for (let i = 0; i < 3 + (n % 3 === 0 ? 1 : 0); i++) {
    const q = spot((x, z) => wallBy(x, z).length === 1);
    if (q) scenery(q[0], q[1], B.CRYSTAL);
  }
  for (let i = 0; i < 6; i++) {
    const q = spot((x, z) => wallBy(x, z).length >= 1);
    if (q) scenery(q[0], q[1], i % 2 ? B.TORCH : B.GLOWCAP);
  }
  const ore = () => {
    const v = r() + n * 0.02;
    return v > 0.95 ? B.GOLD_ORE : v > 0.62 ? B.IRON_ORE : B.COPPER_ORE;
  };
  for (let i = 0; i < 9; i++) {
    const q = spot((x, z) => wallBy(x, z).length === 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => free(x + a, z + b)));
    if (q) scenery(q[0], q[1], r() < 0.5 ? ore() : B.STONE);
  }
  for (let i = 0; i < 12; i++) {
    const q = spot((x, z) => wallBy(x, z).length > 0);
    if (!q) continue;
    const [a, b] = wallBy(...q)[0];
    things.push([q[0] + a, q[1] + b, ore(), r() < 0.6 ? 0 : 1]);
  }
  const foes = [], many = Math.min(8, 4 + Math.floor(n / 4));
  for (let i = 0; i < many; i++) {
    const q = spot((x, z) => Math.hypot(x - start.x, z - start.z) > 7 && wallBy(x, z).length === 0);
    if (!q) continue;
    const kind = th.foes[Math.floor(r() * th.foes.length)];
    foes.push({ id: `${n}:${foes.length}`, kind, x: q[0], z: q[1], hp: foeHp(kind, n) });
  }
  const plan = { n, open, things, pools, start, end, trove, foes, theme: th };
  kept.set(key, plan);
  if (kept.size > 12) kept.delete(kept.keys().next().value);
  return plan;
}
var toWorld = (n, x, z) => [PLACES.burrow.x + x, PLACES.burrow.z + (n - 1) * BURROW_STEP + z];
function digFloor(set, seed, day, n) {
  const p = floorPlan(seed, day, n), [X, Z] = toWorld(n, 0, 0), [fa, fb] = p.theme.floor(B), wall = p.theme.wall(B);
  for (let z = 0; z < SIZE; z++) for (let x = 0; x < SIZE; x++) {
    const c2 = x + z * SIZE, o = p.open[c2];
    for (let y = FLOOR_Y - 4; y < FLOOR_Y - 1; y++) set(X + x, y, Z + z, B.DEEPSTONE);
    if (p.pools.has(c2)) {
      set(X + x, FLOOR_Y - 2, Z + z, B.SAND);
      set(X + x, FLOOR_Y - 1, Z + z, B.WATER);
      continue;
    }
    set(X + x, FLOOR_Y - 1, Z + z, hash3(x >> 2, n, z >> 2, seed + day) > 0.55 ? fb : fa);
    if (o !== 1 && o !== 2) for (let y = FLOOR_Y; y < WALL_TOP; y++) set(X + x, y, Z + z, o === 3 && y < FLOOR_Y + 2 ? B.COBBLE : wall);
  }
  for (const [x, z, id, up] of p.things) set(X + x, FLOOR_Y + up, Z + z, id);
}
var mayDig = (x, y, z) => {
  const a = x - PLACES.burrow.x, b = z % BURROW_STEP;
  return y >= FLOOR_Y && y < WALL_TOP && a > 1 && a < SIZE - 2 && b > 1 && b < SIZE - 2;
};

// src/js/cove.js
var COVE_X = 2048;
var DOCK = [47, 81];
var LIGHT = [66, 26];
var RADISH = [30, 40];
var COTTAGES = [[36, 61, [0.62, 1, 1.2]], [54, 57, [1.12, 0.92, 0.72]]];
var smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
var PATHS = [[47.5, 80, 47.5, 63], [47.5, 63, 47, 50], [47, 50, 62, 31], [47, 50, 33, 42], [47.5, 63, 53, 63], [47.5, 64, 41.5, 64]];
var nearPath = (x, z) => {
  let d = 99;
  for (const [a, b, c2, e] of PATHS) {
    const l = (c2 - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c2 - a) + (z - b) * (e - b)) / l));
    d = Math.min(d, Math.hypot(x - a - (c2 - a) * t, z - b - (e - b) * t));
  }
  return d;
};
function coveAt(x, z) {
  const px = x + 0.5, pz = z + 0.5, r = Math.hypot((px - 48) / 1.15, pz - 43), edge = 32 + (noise2(px / 13, pz / 13, 91) - 0.5) * 11, in_ = edge - r;
  if (in_ < 0) return { top: Math.round(7 - Math.min(4, -in_ * 0.34)), sand: true, sea: true };
  const town = smooth(17, 10, Math.hypot(px - 47, (pz - 61) * 1.1)), old = smooth(9, 5, Math.hypot(px - 30.5, pz - 40.5)), hill = smooth(4, 14, in_) * (noise2(px / 15, pz / 15, 92) * 4.2 - 0.9) * (1 - town) * (1 - old), cliff = smooth(13, 5, Math.hypot(px - 66.5, pz - 26.5)) * 5.5;
  return { top: Math.round(8 + Math.max(0, hill) + cliff), sand: in_ < 4.5 + noise2(px / 6, pz / 6, 93) * 2, sea: false };
}
function buildCove(c2, x0, z0, put) {
  const lx0 = x0 - COVE_X, lz0 = z0;
  for (let z = lz0; z < lz0 + 16; z++) for (let x = lx0; x < lx0 + 16; x++) {
    const q = coveAt(x, z), p = nearPath(x + 0.5, z + 0.5);
    for (let y = -4; y <= q.top; y++) put(x, y, z, y < q.top - 3 ? B.STONE : q.sand ? B.SAND : y === q.top ? B.GRASS : B.DIRT);
    if (q.sea) {
      for (let y = q.top + 1; y <= 8; y++) put(x, y, z, B.WATER);
    } else if (p < 0.9 + hash3(x, 2, z, 94) * 0.5 && !(q.sand && z > 66)) put(x, q.top, z, B.COBBLE);
    if (q.sea || p < 2.6) continue;
    const r = hash3(x, 5, z, 95);
    if (q.sand ? r < 0.018 && z < 72 : r < 0.026) {
      const far = Math.min(...COTTAGES.map(([a, b]) => Math.hypot(x - a - 2, z - b - 2)), Math.hypot(x - LIGHT[0], z - LIGHT[1]), Math.hypot(x - RADISH[0], z - RADISH[1]));
      if (far > 5 && !c2.trees.some((t) => Math.hypot(t.x - x - COVE_X, t.z - z) < 4)) c2.trees.push({ x: x + COVE_X, y: q.top + 1, z, kind: q.sand || r < 0.012 ? 6 : 4 + (x & 1), size: 0.85 + hash3(x, 6, z, 95) * 0.35 });
    } else if (!q.sand && r > 0.86) c2.flora.push({ x: x + COVE_X + 0.2 + hash3(x, 7, z, 95) * 0.6, y: q.top + 1, z: z + 0.2 + hash3(x, 8, z, 95) * 0.6, kind: r > 0.93 ? "flower" : r > 0.915 ? "pebble" : "tuft", color: Math.floor(hash3(x, 9, z, 95) * 5), size: 0.8 + hash3(x, 10, z, 95) * 0.5 });
  }
  for (const t of c2.trees) {
    put(t.x - COVE_X, t.y, t.z, B.WOOD);
    put(t.x - COVE_X, t.y + 1, t.z, B.WOOD);
  }
  for (let z = 70; z <= DOCK[1] + 3; z++) for (const x of [46, 47, 48]) if (coveAt(x, z).sea || coveAt(x, z).sand) put(x, 8, z, B.PLANKS);
  for (let x = 44; x <= 50; x++) for (const z of [DOCK[1] + 2, DOCK[1] + 3]) put(x, 8, z, B.PLANKS);
  put(46, 9, DOCK[1] - 1, B.FERRY);
  put(48, 9, 72, B.TORCH);
  put(46, 9, 77, B.TORCH);
  put(50, 9, DOCK[1] + 3, B.TORCH);
  for (const [a, b] of COTTAGES) for (let x = a; x < a + 5; x++) for (let z = b; z < b + 5; z++) {
    put(x, 8, z, B.GRASS);
    for (let y = 9; y <= 11; y++) put(x, y, z, B.HOUSE_PART);
  }
  const base = coveAt(...LIGHT).top;
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) < 2.4) for (let y = base; y <= base + 9; y++) put(LIGHT[0] + x, y, LIGHT[1] + z, B.HOUSE_PART);
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.hypot(x, z) < 2.5) put(RADISH[0] + x, 8, RADISH[1] + z, B.COBBLE);
  put(RADISH[0], 9, RADISH[1], B.RADISH);
  put(RADISH[0], 10, RADISH[1], B.RADISH);
  put(43, 9, 62, B.BENCH);
  put(51, 9, 66, B.CAMPFIRE);
  put(50, 9, 65, B.BENCH);
  put(45, 9, 59, B.TORCH);
  put(52, 9, 56, B.TORCH);
  put(33, 9, 44, B.TORCH);
  put(61, coveAt(61, 31).top + 1, 31, B.TORCH);
}

// src/js/world.js
var GEN_VERSION = 5;
var NEW_IN_2 = [[23, 27, 32, 33], [4, 30, 9, 34], [2, 3, 7, 7], [9, 5, 12, 19], [21, 17, 21, 17], [11, 14, 11, 14]];
var NEW_CELLS = [[3, "31,3,2"], [4, "21,9,24"], [4, "21,8,24"], [4, "21,10,24"], [5, "24,9,17"], [5, "11,9,12"]];
var B = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  TILLED: 3,
  WET_TILLED: 4,
  STONE: 5,
  COBBLE: 6,
  WOOD: 7,
  PLANKS: 8,
  LEAVES: 9,
  WATER: 10,
  SAND: 11,
  GLASS: 12,
  ROOF: 13,
  COPPER_ORE: 14,
  IRON_ORE: 15,
  GOLD_ORE: 16,
  SHIPPING_BIN: 17,
  TORCH: 18,
  FURNACE: 19,
  AWNING: 20,
  DOOR: 22,
  HOUSE_PART: 23,
  SPRINKLER: 24,
  KEG: 25,
  BEEHIVE: 26,
  SCARECROW: 27,
  COOP: 28,
  FESTIVAL_BOOTH: 29,
  SNOW: 30,
  DEEPSTONE: 31,
  CHEST: 32,
  CHAIR: 33,
  TABLE: 34,
  BENCH: 35,
  LAMP: 36,
  SHELF: 37,
  POT: 38,
  FENCE: 39,
  CAMPFIRE: 40,
  RUG: 41,
  BED: 42,
  HAY: 43,
  GNOME: 44,
  SHRINE: 50,
  BOARD: 51,
  MAILBOX: 52,
  STOVE: 53,
  FIREPLACE: 54,
  SOFA: 55,
  PICTURE: 56,
  PLANT: 57,
  CLOCK: 58,
  TUB: 59,
  FERRY: 60,
  HATCH: 61,
  LADDER: 62,
  TROVE: 63,
  CRYSTAL: 64,
  GLOWCAP: 65,
  TROPHY: 66,
  SHELLLAMP: 67,
  RADISH: 68,
  ANCHOR: 69,
  BRICK: 70,
  PLASTER: 71,
  TILE: 72,
  PLANS: 73,
  GUESTBOOK: 74,
  BIGCLOCK: 75,
  SPRINKLER2: 76,
  SPRINKLER3: 77,
  TRAP: 78,
  NESTBOX: 79
};
var CHUNK = 16;
var Y_MIN = -32;
var Y_MAX = 47;
var HEIGHT = Y_MAX - Y_MIN + 1;
var CHUNK_CELLS = CHUNK * CHUNK * HEIGHT;
var WORLD_LIMIT = 512;
var SEA_LEVEL = 8;
var HOME = 36;
var NON_SOLID = /* @__PURE__ */ new Set([B.AIR, B.WATER, B.TORCH, B.SPRINKLER, B.SPRINKLER2, B.SPRINKLER3, B.TRAP, B.RUG, B.PICTURE]);
var table = (ids) => {
  const t = new Uint8Array(256);
  ids.forEach((i) => {
    t[i] = 1;
  });
  return t;
};
var IS_CUBE = table([B.BRICK, B.PLASTER, B.TILE, B.GRASS, B.DIRT, B.TILLED, B.WET_TILLED, B.STONE, B.COBBLE, B.PLANKS, B.SAND, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE, B.SNOW, B.DEEPSTONE]);
var BLOCKS_LIGHT = table([B.BRICK, B.PLASTER, B.TILE, B.GRASS, B.DIRT, B.TILLED, B.WET_TILLED, B.STONE, B.COBBLE, B.PLANKS, B.SAND, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE, B.SNOW, B.DEEPSTONE, B.HOUSE_PART, B.DOOR]);
var NATURAL = table([B.GRASS, B.DIRT, B.STONE, B.SAND, B.SNOW, B.DEEPSTONE, B.COPPER_ORE, B.IRON_ORE, B.GOLD_ORE]);
var LIGHT_SOURCE = new Uint8Array(256);
LIGHT_SOURCE[B.TORCH] = 14;
LIGHT_SOURCE[B.FURNACE] = 14;
LIGHT_SOURCE[B.FESTIVAL_BOOTH] = 15;
LIGHT_SOURCE[B.CAMPFIRE] = 14;
LIGHT_SOURCE[B.LAMP] = 15;
LIGHT_SOURCE[B.SHRINE] = 9;
LIGHT_SOURCE[B.FIREPLACE] = 14;
LIGHT_SOURCE[B.STOVE] = 9;
LIGHT_SOURCE[B.HATCH] = 9;
LIGHT_SOURCE[B.SHELLLAMP] = 14;
LIGHT_SOURCE[B.FERRY] = 9;
LIGHT_SOURCE[B.LADDER] = 10;
LIGHT_SOURCE[B.TROVE] = 7;
LIGHT_SOURCE[B.CRYSTAL] = 12;
LIGHT_SOURCE[B.GLOWCAP] = 10;
var TRACKED = [B.TILLED, B.WET_TILLED, B.SPRINKLER, B.SPRINKLER2, B.SPRINKLER3, B.COOP];
var IS_TRACKED = table(TRACKED);
function hash3(x, y, z, seed) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 1103515245) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  h ^= h >>> 16;
  h = Math.imul(h, 2246822519);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var fade = (t) => t * t * (3 - 2 * t);
function smoothstep(e0, e1, x) {
  return fade(Math.max(0, Math.min(1, (x - e0) / (e1 - e0))));
}
function noise2(x, z, seed) {
  const x0 = Math.floor(x), z0 = Math.floor(z), u = fade(x - x0), v = fade(z - z0);
  const a = hash3(x0, 0, z0, seed), b = hash3(x0 + 1, 0, z0, seed), c2 = hash3(x0, 0, z0 + 1, seed), d = hash3(x0 + 1, 0, z0 + 1, seed);
  return a + (b - a) * u + (c2 - a) * v + (a - b - c2 + d) * u * v;
}
function noise3(x, y, z, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), u = fade(x - x0), v = fade(y - y0), w = fade(z - z0);
  const L = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash3(x0 + i, y0 + j, z0 + k, seed);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
var fbm2 = (x, z, seed) => noise2(x, z, seed) * 0.55 + noise2(x * 2.1, z * 2.1, seed + 1) * 0.3 + noise2(x * 4.3, z * 4.3, seed + 2) * 0.15;
function riverCenter(z, seed) {
  const out = z < 0 ? -z : z > HOME ? z - HOME : 0;
  return 17.5 + Math.sin(z * 0.26) * 1.45 + (noise2(z / 46, 0.5, seed + 40) - 0.5) * 70 * smoothstep(4, 80, out);
}
function homeHeight(x, z) {
  let h = 9;
  const hill = smoothstep(21.5, 31, x) * smoothstep(12.2, 3.5, z);
  const mineCut = 1 - smoothstep(2.4, 1, Math.abs(x - 28.5)) * smoothstep(12.5, 9.5, z) * (1 - smoothstep(8, 4.5, z));
  h += hill * 4.4 * mineCut;
  const pond = Math.hypot((x - 6.2) * 0.95, z - 28);
  return h - (1 - smoothstep(1, 2.5, pond)) * 1.15;
}
function columnAt(x, z, seed) {
  const cx = x + 0.5, cz = z + 0.5;
  const dx = Math.max(0, -cx, cx - HOME), dz = Math.max(0, -cz, cz - HOME), away = smoothstep(2, 30, Math.hypot(dx, dz));
  let h = homeHeight(cx, cz), biome = "meadow";
  if (away > 0) {
    const rolling = 9.6 + (fbm2(cx / 44, cz / 44, seed + 10) - 0.45) * 9;
    const high = smoothstep(0.52, 0.74, noise2(cx / 120, cz / 120, seed + 20));
    const ridge = 1 - Math.abs(noise2(cx / 34, cz / 34, seed + 24) * 2 - 1);
    const outer = rolling + high * (7 + ridge * 15);
    h = h * (1 - away) + outer * away;
    const wet = noise2(cx / 90, cz / 90, seed + 30);
    if (high * away > 0.45) biome = "highland";
    else if (wet > 0.56) biome = "forest";
    else if (wet < 0.24) biome = "dunes";
  }
  const width = 2.35 + away * 2.6, off = Math.abs(cx - riverCenter(cz, seed));
  h = 9 + (h - 9) * (off < 26 ? smoothstep(width, width + 5 + away * 18, off) * away + (1 - away) : 1);
  h -= (1 - smoothstep(width * 0.26, width, off)) * (1.18 + away * 1.6);
  const water = h < 8.65;
  let top;
  if (water) top = Math.min(SEA_LEVEL - 1, Math.max(3, Math.round(h) - 1));
  else top = Math.min(32, Math.max(SEA_LEVEL, Math.round(h) - 1));
  return { top, water, biome, shore: !water && h < 9.05 && off < width + 1.5 && away > 0.05 };
}
function buildHome(seed) {
  const cells = /* @__PURE__ */ new Map(), trees = [];
  const set = (x, y, z, id) => cells.set(`${x},${y},${z}`, id);
  const isWater = (x, z) => columnAt(x, z, seed).water;
  for (let x = 15; x <= 20; x++) for (let z = 19; z <= 21; z++) set(x, 8, z, B.PLANKS);
  for (const [x, z] of [[16, 18], [19, 18], [16, 22], [19, 22]]) {
    set(x, 8, z, B.WOOD);
    set(x, 9, z, B.WOOD);
  }
  set(16, 10, 18, B.TORCH);
  set(19, 10, 22, B.TORCH);
  for (let x = 7; x <= 8; x++) set(x, 8, 27, B.PLANKS);
  for (let x = 10; x <= 25; x++) if (!(x >= 15 && x <= 20) && !isWater(x, 20)) set(x, 8, 20, B.COBBLE);
  for (let z = 13; z <= 25; z++) set(23, 8, z, B.COBBLE);
  for (let x = 21; x <= 26; x++) for (let z = 19; z <= 23; z++) set(x, 8, z, B.COBBLE);
  set(23, 9, 21, B.WOOD);
  set(23, 10, 21, B.TORCH);
  for (let x = 6; x <= 10; x++) for (let z = 14; z <= 18; z++) for (let y = 9; y <= 11; y++) set(x, y, z, B.HOUSE_PART);
  set(10, 9, 16, B.DOOR);
  set(10, 10, 16, B.DOOR);
  set(11, 9, 15, B.TORCH);
  set(11, 9, 17, B.SHIPPING_BIN);
  set(11, 9, 18, B.KEG);
  for (let x = 27; x <= 31; x++) for (let z = 18; z <= 22; z++) for (let y = 9; y <= 11; y++) set(x, y, z, B.HOUSE_PART);
  for (let x = 24; x <= 27; x++) set(x, 9, 26, B.HOUSE_PART);
  set(25, 10, 26, B.TORCH);
  for (let x = 22; x <= 25; x++) {
    for (let z = 11; z <= 14; z++) set(x, 8, z, B.COBBLE);
    for (let y = 9; y <= 11; y++) set(x, y, 11, B.HOUSE_PART);
  }
  set(23, 9, 11, B.FURNACE);
  set(24, 10, 12, B.TORCH);
  for (let x = 9; x <= 13; x++) for (let z = 22; z <= 25; z++) set(x, 8, z, x <= 10 ? B.WET_TILLED : B.TILLED);
  for (const [x0, z0] of [[28, 29], [4, 30], [2, 3]]) for (let x = x0; x < x0 + 5; x++) for (let z = z0; z < z0 + 5; z++) {
    set(x, 8, z, B.GRASS);
    for (let y = 9; y <= 11; y++) set(x, y, z, B.HOUSE_PART);
  }
  for (let z = 26; z <= 31; z++) set(23, 8, z, B.COBBLE);
  for (let x = 24; x <= 27; x++) set(x, 8, 31, B.COBBLE);
  set(27, 9, 29, B.TORCH);
  set(9, 9, 34, B.TORCH);
  set(7, 9, 3, B.TORCH);
  set(25, 9, 29, B.CAMPFIRE);
  set(25, 9, 28, B.BENCH);
  for (let x = 9; x <= 11; x++) for (let z = 6; z <= 8; z++) set(x, 8, z, B.COBBLE);
  for (let z = 8; z <= 19; z++) set(12, 8, z, B.COBBLE);
  set(10, 9, 7, B.SHRINE);
  set(10, 10, 7, B.SHRINE);
  set(21, 9, 17, B.BOARD);
  set(11, 9, 14, B.MAILBOX);
  set(21, 8, 24, B.COBBLE);
  set(21, 9, 24, B.FERRY);
  set(24, 9, 17, B.PLANS);
  set(11, 9, 12, B.GUESTBOOK);
  set(26, 10, 12, B.TORCH);
  set(30, 10, 12, B.TORCH);
  for (let x = 24; x <= 32; x++) for (let z = 2; z <= 6; z++) {
    for (let y = 3; y <= 6; y++) set(x, y, z, B.AIR);
    set(x, 2, z, B.STONE);
  }
  for (let step = 0; step < 6; step++) {
    const z = 11 - step, floorY = 8 - step;
    for (let x = 27; x <= 29; x++) {
      for (let y = floorY + 1; y <= floorY + 4; y++) set(x, y, z, B.AIR);
      set(x, floorY, z, B.COBBLE);
    }
    if (step === 2 || step === 4) set(27, floorY + 2, z, B.TORCH);
  }
  const ores = [
    [23, 3, 4, B.COPPER_ORE],
    [23, 4, 4, B.COPPER_ORE],
    [23, 3, 5, B.COPPER_ORE],
    [25, 3, 1, B.COPPER_ORE],
    [26, 4, 1, B.IRON_ORE],
    [27, 3, 1, B.IRON_ORE],
    [28, 3, 1, B.IRON_ORE],
    [29, 4, 1, B.GOLD_ORE],
    [30, 3, 1, B.GOLD_ORE],
    [33, 3, 3, B.GOLD_ORE],
    [33, 3, 4, B.IRON_ORE],
    [33, 4, 5, B.COPPER_ORE],
    [26, 3, 7, B.COPPER_ORE],
    [31, 4, 1, B.GOLD_ORE]
  ];
  for (const [x, y, z, id] of ores) set(x, y, z, id);
  set(25, 3, 5, B.TORCH);
  set(31, 3, 5, B.TORCH);
  set(28, 3, 3, B.TORCH);
  set(31, 3, 2, B.HATCH);
  set(20, 9, 10, B.COPPER_ORE);
  set(21, 9, 10, B.COPPER_ORE);
  set(19, 9, 11, B.IRON_ORE);
  set(20, 9, 11, B.STONE);
  [[4, 8], [10, 6], [14, 9], [5, 12], [13, 12], [3, 20], [14, 30], [20, 29], [30, 28], [32, 14], [19, 6], [15, 5], [27, 29], [32, 24]].forEach(([x, z], i) => {
    const c2 = columnAt(x, z, seed);
    if (!c2.water && !NEW_IN_2.some(([x0, z0, x1, z1]) => x >= x0 - 1 && x <= x1 + 1 && z >= z0 - 1 && z <= z1 + 1)) trees.push({ x, y: c2.top + 1, z, kind: i % 4, size: 0.9 + i % 3 * 0.12 });
  });
  return { cells, trees };
}
function hasLand(x, z) {
  const name = placeOf(x, z), p = PLACES[name];
  if (name === "burrow") return x >= p.x && x < p.x + p.w && z >= 0 && z < BURROW_STEP * BURROW_FLOORS && z % BURROW_STEP < p.d;
  return !!p && x >= p.x && x < p.x + p.w && z >= p.z && z < p.z + p.d;
}
var HOUSE_SPINS = [["1026,9,6", 1], ["1032,9,7", 2]];
function furnish(set, lv) {
  const [w, d] = houseSize(lv), X = HOUSE_X, Z = HOUSE_Z, Y = HOUSE_Y;
  for (let x = X - 1; x <= X + w; x++) for (let z = Z - 1; z <= Z + d; z++) {
    set(x, Y - 1, z, B.HOUSE_PART);
    if (x < X || x >= X + w || z < Z || z >= Z + d) for (let y = Y; y < Y + 5; y++) set(x, y, z, B.HOUSE_PART);
  }
  for (const x of [X + 3, X + 4]) for (const y of [Y, Y + 1]) set(x, y, Z + d, B.DOOR);
  set(X + 3, Y, Z, B.FIREPLACE);
  set(X + 5, Y, Z, B.STOVE);
  set(X, Y, Z, B.SHELF);
  set(X, Y, Z + 4, B.BED);
  set(X + 7, Y, Z, B.PLANT);
  for (let x = X + 2; x <= X + 4; x++) for (let z = Z + 3; z <= Z + 4; z++) set(x, Y, z, B.RUG);
  set(X + 6, Y, Z + 4, B.TABLE);
  set(X + 6, Y + 1, Z + 4, B.TORCH);
  set(X + 6, Y, Z + 3, B.CHAIR);
  set(X + 6, Y, Z + 5, B.CHAIR);
  set(X + 1, Y + 1, Z, B.PICTURE);
}
var chunkKey = (cx, cz) => (cx + 2048) * 4096 + (cz + 2048);
var cellIndex = (lx, y, lz) => lx + lz * CHUNK + (y - Y_MIN) * CHUNK * CHUNK;
var World = class {
  constructor(seed = 1) {
    this.houseLv = 1;
    this.day = 1;
    this.onChange = null;
    this.onRemake = null;
    this.reset(seed);
  }
  reset(seed) {
    this.seed = seed >>> 0;
    this.chunks = /* @__PURE__ */ new Map();
    this.edits = /* @__PURE__ */ new Map();
    this.tracked = new Map(TRACKED.map((id) => [id, /* @__PURE__ */ new Set()]));
    this.last = null;
    const home = buildHome(this.seed);
    this.home = /* @__PURE__ */ new Map();
    this.homeTrees = home.trees;
    for (const [k, id] of home.cells) {
      const [x, y, z] = k.split(",").map(Number), key = chunkKey(x >> 4, z >> 4);
      if (!this.home.has(key)) this.home.set(key, []);
      this.home.get(key).push([cellIndex(x & 15, y, z & 15), id]);
    }
  }
  chunk(cx, cz) {
    const l = this.last;
    if (l && l.cx === cx && l.cz === cz) return l;
    const key = chunkKey(cx, cz);
    let c2 = this.chunks.get(key);
    if (!c2) {
      c2 = this.generate(cx, cz, key);
      this.chunks.set(key, c2);
    }
    return this.last = c2;
  }
  peek(cx, cz) {
    return this.chunks.get(chunkKey(cx, cz));
  }
  forget(cx, cz) {
    this.chunks.delete(chunkKey(cx, cz));
    this.last = null;
  }
  // safe: it can always be made again
  getBlock(x, y, z) {
    if (y > Y_MAX) return B.AIR;
    if (y < Y_MIN || !this.within(x, z)) return B.DEEPSTONE;
    return this.chunk(x >> 4, z >> 4).data[(x & 15) + (z & 15) * 16 + (y - Y_MIN) * 256];
  }
  within(x, z) {
    return x < 1e3 ? x >= -WORLD_LIMIT && x < WORLD_LIMIT && z >= -WORLD_LIMIT && z < WORLD_LIMIT : hasLand(x, z);
  }
  canEdit(x, y, z) {
    if (y <= Y_MIN || y > Y_MAX || !this.within(x, z)) return false;
    if (x < 1e3) return true;
    const p = placeOf(x, z);
    return p === "house" ? inHouse(this.houseLv, x, z) && y >= HOUSE_Y && y < HOUSE_Y + 4 : p === "burrow" ? mayDig(x, y, z) : false;
  }
  // The house got bigger: make its rooms again. What's in them stays, because that's kept as changes
  setHouse(lv) {
    if (lv === this.houseLv) return;
    this.houseLv = lv;
    this.remake(HOUSE_X, HOUSE_Z, HOUSE_X + 29, HOUSE_Z + 29);
  }
  // The Burrow is dug afresh every night, so what was changed down there goes
  setDay(day) {
    if (day === this.day) return;
    this.day = day;
    for (const [k, e] of [...this.edits]) if (e.cx * 16 >= 3e3) this.edits.delete(k);
    for (const c2 of [...this.chunks.values()]) if (c2.cx * 16 >= 3e3) this.forget(c2.cx, c2.cz);
    if (this.onRemake) this.onRemake(3e3 >> 4, -1, 3300 >> 4, 200);
  }
  remake(x0, z0, x1, z1) {
    for (let cx = x0 >> 4; cx <= x1 >> 4; cx++) for (let cz = z0 >> 4; cz <= z1 >> 4; cz++) this.forget(cx, cz);
    if (this.onRemake) this.onRemake(x0 >> 4, z0 >> 4, x1 >> 4, z1 >> 4);
  }
  setBlock(x, y, z, id) {
    if (!this.canEdit(x, y, z)) return false;
    const cx = x >> 4, cz = z >> 4, c2 = this.chunk(cx, cz), i = cellIndex(x & 15, y, z & 15), old = c2.data[i];
    if (old === id) return false;
    c2.data[i] = id;
    const key = chunkKey(cx, cz);
    let e = this.edits.get(key);
    if (!e) this.edits.set(key, e = { cx, cz, cells: /* @__PURE__ */ new Map() });
    e.cells.set(i, id);
    if (IS_TRACKED[old]) this.tracked.get(old).delete(`${x},${y},${z}`);
    if (IS_TRACKED[id]) this.tracked.get(id).add(`${x},${y},${z}`);
    this.updateTop(c2, x & 15, z & 15);
    if (this.onChange) this.onChange(x, y, z, id, old);
    return true;
  }
  all(id) {
    return [...this.tracked.get(id)].map((k) => k.split(",").map(Number));
  }
  // Highest block that stops sunlight in a column
  updateTop(c2, lx, lz) {
    let y = Y_MAX;
    const col = lx + lz * 16;
    while (y >= Y_MIN && !BLOCKS_LIGHT[c2.data[col + (y - Y_MIN) * 256]]) y--;
    c2.tops[col] = y - Y_MIN + 1;
  }
  topAt(x, z) {
    return this.chunk(x >> 4, z >> 4).tops[(x & 15) + (z & 15) * 16] - 1 + Y_MIN;
  }
  treeAt(x, y, z) {
    const t = this.chunk(x >> 4, z >> 4).trees.find((q) => q.x === x && q.z === z && (y === q.y || y === q.y + 1));
    return t && this.getBlock(x, t.y, z) === B.WOOD ? t : null;
  }
  // A piece of one of the places in places.js: empty, except for what's built there
  generatePlace(cx, cz, key) {
    const c2 = { cx, cz, data: new Uint8Array(CHUNK_CELLS), tops: new Uint8Array(256), land: new Uint8Array(256), trees: [], flora: [], light: null }, x0 = cx * 16, z0 = cz * 16;
    const set = (x, y, z, id) => {
      if (x >= x0 && x < x0 + 16 && z >= z0 && z < z0 + 16) c2.data[cellIndex(x - x0, y, z - z0)] = id;
    };
    if (hasLand(x0, z0)) {
      const p = placeOf(x0, z0);
      if (p === "house") furnish(set, this.houseLv);
      if (p === "cove") buildCove(c2, x0, z0, (x, y, z, id) => set(x + COVE_X, y, z, id));
      if (p === "burrow") digFloor(set, this.seed, this.day, floorOf(z0));
    }
    return this.finish(c2, key);
  }
  // Puts changes on top, and works out what sunlight and the daily update need to know
  finish(c2, key) {
    const { data } = c2, x0 = c2.cx * 16, z0 = c2.cz * 16, e = this.edits.get(key);
    for (let i = 0; i < 256; i++) {
      let y = HEIGHT - 1;
      while (y > 0 && !NATURAL[data[i + y * 256]]) y--;
      c2.land[i] = NATURAL[data[i + y * 256]] ? y + 1 : 0;
    }
    if (e) for (const [i, id] of e.cells) data[i] = id;
    for (let i = 0; i < CHUNK_CELLS; i++) if (IS_TRACKED[data[i]]) this.tracked.get(data[i]).add(`${x0 + (i & 15)},${Y_MIN + (i >> 8)},${z0 + (i >> 4 & 15)}`);
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) this.updateTop(c2, lx, lz);
    return c2;
  }
  generate(cx, cz, key) {
    if (cx * 16 >= 1e3) return this.generatePlace(cx, cz, key);
    const seed = this.seed, data = new Uint8Array(CHUNK_CELLS), x0 = cx * 16, z0 = cz * 16;
    const c2 = { cx, cz, data, tops: new Uint8Array(256), land: new Uint8Array(256), trees: [], flora: [], light: null };
    const rng = makeRng(Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ Math.imul(seed, 83492791));
    const cols = new Array(256);
    const gy = HEIGHT / 4 + 1, tunA = new Float32Array(25 * gy), tunB = new Float32Array(25 * gy), hall = new Float32Array(25 * gy);
    for (let j = 0; j < gy; j++) for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) {
      const x = x0 + i * 4, y = Y_MIN + j * 4, z = z0 + k * 4, n = i + k * 5 + j * 25;
      tunA[n] = noise3(x / 22, y / 13, z / 22, seed + 50);
      tunB[n] = noise3(x / 22, y / 13, z / 22, seed + 60);
      hall[n] = noise3(x / 26, y / 11, z / 26, seed + 70);
    }
    const blend = (g, lx, ly, lz) => {
      const i = lx >> 2, k = lz >> 2, j = ly >> 2, u = (lx & 3) / 4, w = (lz & 3) / 4, v = (ly & 3) / 4, n = i + k * 5 + j * 25;
      const a = g[n] + (g[n + 1] - g[n]) * u, b = g[n + 5] + (g[n + 6] - g[n + 5]) * u, d = g[n + 25] + (g[n + 26] - g[n + 25]) * u, e = g[n + 30] + (g[n + 31] - g[n + 30]) * u;
      const p = a + (b - a) * w, q = d + (e - d) * w;
      return p + (q - p) * v;
    };
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const x = x0 + lx, z = z0 + lz, col = columnAt(x, z, seed), at = lx + lz * 16;
      cols[at] = col;
      const nearHome = x > -6 && x < HOME + 6 && z > -6 && z < HOME + 6;
      const sandy = col.water || col.shore || col.biome === "dunes", snowy = col.top >= 24, bare = col.biome === "highland" && col.top >= 19 && !snowy;
      const mouth = !nearHome && col.top >= 12 && noise2(x / 18, z / 18, seed + 80) > 0.66;
      const caveTop = nearHome ? -3 : col.water ? col.top - 5 : mouth ? col.top : col.top - 4;
      for (let y = Y_MIN; y <= col.top; y++) {
        let id = y < -12 + (hash3(x, 7, z, seed) > 0.5 ? 1 : 0) ? B.DEEPSTONE : B.STONE;
        const depth = col.top - y;
        if (depth === 0) id = sandy ? B.SAND : snowy ? B.SNOW : bare ? B.STONE : B.GRASS;
        else if (depth <= 3 && !bare) id = sandy ? B.SAND : B.DIRT;
        if (y > Y_MIN + 1 && y <= caveTop) {
          const ly = y - Y_MIN, wide = y < 0 ? 0.062 : 0.05;
          if (Math.abs(blend(tunA, lx, ly, lz) - 0.5) < wide && Math.abs(blend(tunB, lx, ly, lz) - 0.5) < wide || y < 2 && blend(hall, lx, ly, lz) > 0.76) id = B.AIR;
        }
        data[at + (y - Y_MIN) * 256] = id;
      }
      if (col.water) for (let y = col.top + 1; y <= SEA_LEVEL; y++) data[at + (y - Y_MIN) * 256] = B.WATER;
    }
    const vein = (id, tries, lo, hi, size) => {
      for (let t = 0; t < tries; t++) {
        let x = Math.floor(rng() * 16), z = Math.floor(rng() * 16), y = lo + Math.floor(rng() * (hi - lo + 1));
        for (let n = 2 + Math.floor(rng() * size); n > 0; n--) {
          if (x >= 0 && x < 16 && z >= 0 && z < 16 && y > Y_MIN && y <= Y_MAX) {
            const i = cellIndex(x, y, z);
            if (data[i] === B.STONE || data[i] === B.DEEPSTONE) data[i] = id;
          }
          const r = rng();
          if (r < 0.34) x += rng() < 0.5 ? 1 : -1;
          else if (r < 0.68) z += rng() < 0.5 ? 1 : -1;
          else y += rng() < 0.5 ? 1 : -1;
        }
      }
    };
    vein(B.COPPER_ORE, 9, -14, 18, 5);
    vein(B.IRON_ORE, 8, -26, 2, 4);
    vein(B.GOLD_ORE, 5, -31, -10, 4);
    const spots = [];
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const x = x0 + lx, z = z0 + lz, col = cols[lx + lz * 16], ground = data[cellIndex(lx, col.top, lz)];
      const inHome = x >= 0 && x < HOME && z >= 0 && z < HOME;
      const r1 = rng(), r2 = rng(), r3 = rng(), r4 = rng();
      if (inHome || col.water || ground !== B.GRASS && ground !== B.SNOW) continue;
      const density = col.biome === "forest" ? 0.034 : col.biome === "highland" ? 0.013 : 6e-3;
      if (r1 < density && !spots.some((q) => Math.abs(q.x - x) < 3 && Math.abs(q.z - z) < 3)) {
        const pine = col.biome === "highland" || col.top >= 17 || col.biome === "forest" && r2 < 0.22;
        spots.push({ x, y: col.top + 1, z, kind: pine ? 4 + (r2 < 0.5 ? 0 : 1) : Math.floor(r3 * 4), size: 0.85 + r4 * 0.4 });
      }
    }
    for (const t of this.homeTrees) if (t.x >> 4 === cx && t.z >> 4 === cz) spots.push({ ...t });
    for (const t of spots) {
      data[cellIndex(t.x - x0, t.y, t.z - z0)] = B.WOOD;
      data[cellIndex(t.x - x0, t.y + 1, t.z - z0)] = B.WOOD;
    }
    c2.trees = spots;
    const home = this.home.get(key);
    if (home) for (const [i, id] of home) data[i] = id;
    for (let lz = 0; lz < 16; lz++) for (let lx = 0; lx < 16; lx++) {
      const x = x0 + lx, z = z0 + lz, y = cols[lx + lz * 16].top, r = hash3(x, 3, z, seed);
      if (r > 0.86 && data[cellIndex(lx, y, lz)] === B.GRASS && data[cellIndex(lx, y + 1, lz)] === B.AIR) {
        c2.flora.push({ x: x + 0.2 + hash3(x, 4, z, seed) * 0.6, y: y + 1, z: z + 0.2 + hash3(x, 5, z, seed) * 0.6, kind: r > 0.93 ? "flower" : r > 0.915 ? "pebble" : "tuft", color: Math.floor(hash3(x, 6, z, seed) * 3), size: 0.75 + hash3(x, 8, z, seed) * 0.55 });
      }
    }
    return this.finish(c2, key);
  }
  // Sunlight and lantern light (0 to 1) in one cell, from the last time its chunk was lit
  lightAt(x, y, z) {
    x = Math.floor(x);
    y = Math.floor(y);
    z = Math.floor(z);
    if (y > Y_MAX) return [1, 0];
    const c2 = this.peek(x >> 4, z >> 4);
    if (!c2 || !c2.light || y < Y_MIN) return [y > this.topAt(x, z) && x < 3e3 ? 1 : 0, 0];
    const v = c2.light[(x & 15) + (z & 15) * 16 + (y - Y_MIN) * 256];
    return [(v >> 4) / 15, (v & 15) / 15];
  }
  saveEdits() {
    return [...this.edits.values()].map((e) => [e.cx, e.cz, [...e.cells].flat()]);
  }
  loadEdits(list) {
    this.chunks.clear();
    this.last = null;
    this.edits.clear();
    for (const s of this.tracked.values()) s.clear();
    for (const [cx, cz, flat] of list || []) {
      const cells = /* @__PURE__ */ new Map();
      for (let i = 0; i < flat.length; i += 2) cells.set(flat[i], flat[i + 1]);
      this.edits.set(chunkKey(cx, cz), { cx, cz, cells });
      if ([...cells.values()].some((id) => IS_TRACKED[id])) this.chunk(cx, cz);
    }
    for (let cx = 0; cx < 3; cx++) for (let cz = 0; cz < 3; cz++) this.chunk(cx, cz);
  }
};

// src/js/sheds.js
var SHED_ROOM = 8;
var MAX_SHEDS = 4;
var SHEDS = {
  coop: { name: "Coop", icon: "\u{1F414}", kinds: ["chicken", "duck"], w: 5, d: 4, needs: { $: 500, planks: 60, cobble: 20 }, text: "A home for eight chickens and ducks", build(set) {
    for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) {
      set(x, -1, z, B.PLANKS);
      const rim = x === 0 || x === 4 || z === 0 || z === 3;
      if (rim && !(x === 2 && z === 3)) for (let y = 0; y < 2; y++) set(x, y, z, y ? B.PLASTER : B.PLANKS);
    }
    for (let i = 0; i <= 2; i++) for (const x of [i, 4 - i]) for (let z = 0; z < 4; z++) {
      set(x, 2 + i, z, B.TILE);
      if (i) set(x, 1 + i, z, z === 0 || z === 3 ? B.PLASTER : B.TILE);
    }
    for (const z of [0, 3]) set(2, 2, z, B.PLASTER);
    set(1, 0, 1, B.HAY);
    set(3, 0, 1, B.HAY);
    set(2, 1, 0, B.GLASS);
    set(2, 0, 1, B.TORCH);
  } },
  barn: { name: "Barn", icon: "\u{1F404}", kinds: ["sheep", "goat", "cow"], w: 7, d: 6, needs: { $: 1200, planks: 120, cobble: 60, bricks: 24 }, text: "A home for eight sheep, goats and cows", build(set) {
    for (let x = 0; x < 7; x++) for (let z = 0; z < 6; z++) {
      set(x, -1, z, B.PLANKS);
      const rim = x === 0 || x === 6 || z === 0 || z === 5, post = (x === 0 || x === 6 || x === 2 || x === 4) && (z === 0 || z === 5);
      if (rim && !(x === 3 && z === 5)) for (let y = 0; y < 3; y++) set(x, y, z, post ? B.PLASTER : B.BRICK);
    }
    set(3, 2, 5, B.PLASTER);
    for (let i = 0; i <= 3; i++) for (const x of [i, 6 - i]) for (let z = 0; z < 6; z++) {
      set(x, 3 + i, z, B.TILE);
      if (i) set(x, 2 + i, z, z === 0 || z === 5 ? B.BRICK : B.TILE);
    }
    for (const z of [0, 5]) for (const [x, y] of [[2, 3], [3, 3], [4, 3], [3, 4]]) set(x, y, z, x === 3 && y === 4 ? B.GLASS : B.BRICK);
    for (const [x, z] of [[1, 1], [5, 1], [1, 3], [5, 3]]) set(x, 0, z, B.HAY);
    set(0, 1, 2, B.GLASS);
    set(6, 1, 2, B.GLASS);
    set(0, 1, 3, B.GLASS);
    set(6, 1, 3, B.GLASS);
    set(3, 0, 1, B.LAMP);
  } }
};
var turn = (k, r, x, z) => {
  const { w } = SHEDS[k], d = SHEDS[k].d + 1;
  return r === 0 ? [x, z] : r === 1 ? [z, w - 1 - x] : r === 2 ? [w - 1 - x, d - 1 - z] : [d - 1 - z, x];
};
var shedSize = (k, r) => {
  const { w, d } = SHEDS[k];
  return r % 2 ? [d + 1, w] : [w, d + 1];
};
var made = {};
for (const k in SHEDS) {
  const m = /* @__PURE__ */ new Map(), put = (x, y, z, b) => m.set(`${x},${y},${z}`, [x, y, z, b]);
  SHEDS[k].build(put);
  put(Math.floor(SHEDS[k].w / 2) + 1, 0, SHEDS[k].d, B.NESTBOX);
  made[k] = [...m.values()].sort((a, b) => a[1] - b[1]);
}
var shedBlocks = (s) => made[s.k].map(([x, y, z, b]) => {
  const [a, c2] = turn(s.k, s.r, x, z);
  return [s.x + a, s.y + y, s.z + c2, b];
});
var inShed = (s, x, z) => {
  const [w, d] = shedSize(s.k, s.r);
  return x >= s.x && x < s.x + w && z >= s.z && z < s.z + d;
};

// src/js/content.js
var SEASON_DAYS = 7;
var CROPS = {
  turnip: { name: "Spring Turnip", icon: "\u{1F96C}", season: 0, days: 2, sell: 45, seed: 15, shape: "root", body: [0.96, 0.9, 0.96], accent: [0.78, 0.44, 0.84], leaf: [0.34, 0.76, 0.38] },
  blushberry: { name: "Blushberry", icon: "\u{1F353}", season: 0, days: 3, again: 2, sell: 38, seed: 40, shape: "bush", body: [0.94, 0.26, 0.36], accent: [1, 0.86, 0.6], leaf: [0.36, 0.7, 0.36] },
  potato: { name: "Butter Potato", icon: "\u{1F954}", season: 0, days: 3, sell: 72, seed: 25, shape: "root", body: [0.9, 0.74, 0.44], accent: [0.8, 0.62, 0.34], leaf: [0.42, 0.68, 0.32] },
  sunmelon: { name: "Sunmelon", icon: "\u{1F348}", season: 1, days: 3, sell: 85, seed: 30, shape: "ball", body: [0.99, 0.76, 0.24], accent: [0.94, 0.54, 0.16], leaf: [0.28, 0.68, 0.32] },
  tomato: { name: "Sun Tomato", icon: "\u{1F345}", season: 1, days: 3, again: 2, sell: 46, seed: 48, shape: "vine", body: [0.92, 0.3, 0.2], accent: [1, 0.8, 0.3], leaf: [0.32, 0.62, 0.28] },
  corn: { name: "Honey Corn", icon: "\u{1F33D}", season: 1, days: 4, again: 3, sell: 78, seed: 60, shape: "stalk", body: [0.99, 0.84, 0.34], accent: [0.9, 0.7, 0.3], leaf: [0.44, 0.72, 0.3] },
  pumpkin: { name: "Harvest Pumpkin", icon: "\u{1F383}", season: 2, days: 3, sell: 120, seed: 40, shape: "ball", body: [0.94, 0.46, 0.14], accent: [0.76, 0.32, 0.08], leaf: [0.36, 0.56, 0.24] },
  carrot: { name: "Rainbow Carrot", icon: "\u{1F955}", season: 2, days: 2, sell: 64, seed: 22, shape: "root", body: [0.96, 0.54, 0.22], accent: [0.7, 0.34, 0.62], leaf: [0.4, 0.7, 0.34] },
  duskgrape: { name: "Duskgrape", icon: "\u{1F347}", season: 2, days: 3, again: 2, sell: 58, seed: 62, shape: "vine", body: [0.5, 0.3, 0.7], accent: [0.7, 0.5, 0.9], leaf: [0.44, 0.56, 0.26] },
  frostroot: { name: "Frostroot", icon: "\u2744\uFE0F", season: 3, days: 2, sell: 75, seed: 25, shape: "root", body: [0.46, 0.86, 0.99], accent: [0.8, 0.96, 1], leaf: [0.72, 0.92, 0.98] },
  snowcabbage: { name: "Snow Cabbage", icon: "\u{1F957}", season: 3, days: 3, sell: 112, seed: 38, shape: "ball", body: [0.8, 0.94, 0.84], accent: [0.56, 0.8, 0.7], leaf: [0.6, 0.84, 0.72] },
  iceberry: { name: "Iceberry", icon: "\u{1FAD0}", season: 3, days: 3, again: 2, sell: 54, seed: 56, shape: "bush", body: [0.42, 0.56, 0.94], accent: [0.86, 0.94, 1], leaf: [0.58, 0.78, 0.8] }
};
var MOST_FRUIT = 3;
Object.assign(CROPS, {
  cherry: { name: "Button Cherry", icon: "\u{1F352}", tree: true, seasons: [0, 1], days: 5, sell: 62, seed: 280, shape: "tree", body: [0.86, 0.14, 0.22], accent: [0.98, 0.74, 0.82], leaf: [0.4, 0.7, 0.36] },
  peach: { name: "Sun Peach", icon: "\u{1F351}", tree: true, seasons: [1, 2], days: 5, sell: 74, seed: 340, shape: "tree", body: [1, 0.66, 0.42], accent: [1, 0.86, 0.7], leaf: [0.46, 0.68, 0.3] },
  apple: { name: "Blush Apple", icon: "\u{1F34E}", tree: true, seasons: [2, 3], days: 5, sell: 70, seed: 320, shape: "tree", body: [0.88, 0.22, 0.18], accent: [0.98, 0.94, 0.9], leaf: [0.34, 0.62, 0.32] },
  frostplum: { name: "Frost Plum", icon: "\u{1F7E3}", tree: true, seasons: [3, 0], days: 5, sell: 68, seed: 310, shape: "tree", body: [0.46, 0.36, 0.78], accent: [0.86, 0.9, 1], leaf: [0.44, 0.66, 0.6] }
});
var isTree = (id) => !!(CROPS[id] && CROPS[id].tree);
function waterAt(x, z) {
  if (x >= 3e3) return "cave";
  if (x >= 2e3) return "cove";
  if (x >= 3 && x <= 10 && z >= 24 && z <= 31) return "pond";
  return Math.hypot(x - 18, z - 18) < 48 ? "river" : "wild";
}
var SEASON_CROPS = ["turnip", "sunmelon", "pumpkin", "frostroot"];
var FORAGE = {
  wildleek: { name: "Wild Leek", icon: "\u{1F331}", sell: 24, where: ["meadow", "forest"], when: [0], odds: 5, draw: "sprig", col: [0.62, 0.86, 0.46], note: "Smells like dinner." },
  daffodil: { name: "Meadow Daffodil", icon: "\u{1F33C}", sell: 28, where: ["meadow"], when: [0], odds: 4, draw: "flower", col: [1, 0.86, 0.3], note: "Always the first one up." },
  cap: { name: "Button Mushroom", icon: "\u{1F344}", sell: 30, where: ["forest"], when: [0, 1, 2], odds: 6, draw: "mushroom", col: [0.9, 0.8, 0.66], note: "The safe kind. Hazel checked." },
  brambleberry: { name: "Brambleberry", icon: "\u{1F352}", sell: 32, where: ["forest", "meadow"], when: [1, 2], odds: 5, draw: "berries", col: [0.56, 0.12, 0.3], note: "Worth the scratches." },
  sunpetal: { name: "Sunpetal", icon: "\u{1F33B}", sell: 34, where: ["meadow"], when: [1], odds: 4, draw: "flower", col: [1, 0.68, 0.18], note: "Turns to look at you." },
  hazelnut: { name: "Hazelnut", icon: "\u{1F330}", sell: 30, where: ["forest"], when: [2], odds: 5, draw: "pile", col: [0.64, 0.42, 0.22], note: "No relation to Hazel." },
  rubycap: { name: "Rubycap", icon: "\u{1F344}", sell: 58, where: ["forest", "highland"], when: [2], odds: 2, draw: "mushroom", col: [0.88, 0.22, 0.2], note: "Looks deadly. Tastes like toast." },
  thyme: { name: "Mountain Thyme", icon: "\u{1F33F}", sell: 40, where: ["highland"], when: [0, 1, 2, 3], odds: 5, draw: "sprig", col: [0.5, 0.7, 0.52], note: "Grows where goats fear to tread." },
  shell: { name: "Sand Shell", icon: "\u{1F41A}", sell: 44, where: ["dunes", "cove"], when: [0, 1, 2, 3], odds: 6, draw: "shell", col: [0.98, 0.84, 0.78], note: "Nobody knows how it got here." },
  prickle: { name: "Prickle Bloom", icon: "\u{1F335}", sell: 48, where: ["dunes"], when: [0, 1, 2], odds: 3, draw: "flower", col: [0.96, 0.44, 0.62], note: "Hold it by the other end." },
  snowdrop: { name: "Snowdrop", icon: "\u{1F90D}", sell: 42, where: ["meadow", "forest"], when: [3], odds: 6, draw: "flower", col: [0.94, 0.97, 1], note: "Brave little thing." },
  seaglass: { name: "Sea Glass", icon: "\u{1F537}", sell: 52, where: ["cove"], when: [0, 1, 2, 3], odds: 6, draw: "shell", col: [0.42, 0.86, 0.8], glow: 0.25, note: "Used to be a bottle. Retired." },
  sandstar: { name: "Sandstar", icon: "\u2B50", sell: 62, where: ["cove"], when: [0, 1, 2, 3], odds: 3, draw: "flower", col: [0.98, 0.62, 0.36], note: "Fell off the bottom of the sky." },
  samphire: { name: "Sea Beans", icon: "\u{1F33F}", sell: 38, where: ["cove"], when: [0, 1, 2, 3], odds: 5, draw: "sprig", col: [0.36, 0.76, 0.52], note: "Not beans. Salty about it." },
  driftwood: { name: "Driftwood", icon: "\u{1FAB5}", sell: 30, where: ["cove"], when: [0, 1, 2, 3], odds: 4, draw: "pile", col: [0.78, 0.7, 0.6], note: "Well traveled." },
  glowcap: { name: "Glowcap", icon: "\u{1F506}", sell: 66, where: ["cave"], when: [0, 1, 2, 3], odds: 6, draw: "mushroom", col: [0.36, 0.92, 0.86], glow: 1.1, note: "A night light you can eat." }
};
var BUGS = {
  whitewing: { name: "Whitewing", icon: "\u{1F98B}", sell: 25, where: ["meadow", "forest"], when: [0, 1, 2], hours: [7, 18], odds: 6, shy: 0.2, draw: "fly", col: [0.98, 0.98, 0.92], note: "Common, but it knows it looks good." },
  blushwing: { name: "Blushwing", icon: "\u{1F98B}", sell: 48, where: ["meadow"], when: [0], hours: [7, 17], odds: 3, shy: 0.4, draw: "fly", col: [1, 0.62, 0.76], note: "Shows up when the trees bloom." },
  sunmote: { name: "Sunmote", icon: "\u{1F98B}", sell: 60, where: ["meadow", "dunes"], when: [1], hours: [9, 17], odds: 3, shy: 0.5, draw: "fly", col: [1, 0.8, 0.24], note: "Warm to the touch." },
  embermoth: { name: "Ember Moth", icon: "\u{1F98B}", sell: 78, where: ["forest", "meadow"], when: [2], hours: [18, 5], odds: 3, shy: 0.5, draw: "fly", col: [0.96, 0.44, 0.18], glow: 0.5, note: "Keep it away from hay." },
  grumblebee: { name: "Grumble Bee", icon: "\u{1F41D}", sell: 34, where: ["meadow"], when: [0, 1, 2], hours: [8, 18], odds: 4, shy: 0.3, draw: "bee", col: [0.98, 0.8, 0.24], note: "Not angry. That's just its voice." },
  ladybug: { name: "Lucky Ladybug", icon: "\u{1F41E}", sell: 40, where: ["meadow", "forest"], when: [0, 1], hours: [7, 19], odds: 4, shy: 0.1, draw: "beetle", col: [0.9, 0.2, 0.16], note: "Seven spots, zero worries." },
  stag: { name: "Stag Beetle", icon: "\u{1FAB2}", sell: 82, where: ["forest"], when: [1, 2], hours: [17, 6], odds: 3, shy: 0.3, draw: "beetle", col: [0.3, 0.22, 0.2], note: "Wrestles sticks for practice." },
  cricket: { name: "Barn Cricket", icon: "\u{1F997}", sell: 30, where: ["meadow"], when: [1, 2], hours: [18, 6], odds: 5, shy: 0.5, draw: "beetle", col: [0.44, 0.6, 0.26], note: "Knows one song." },
  firefly: { name: "Firefly", icon: "\u2728", sell: 52, where: ["meadow", "forest"], when: [0, 1], hours: [19, 4], odds: 6, shy: 0.2, draw: "glow", col: [0.86, 1, 0.44], glow: 1.6, note: "Runs on wishes." },
  scarab: { name: "Dune Scarab", icon: "\u{1FAB2}", sell: 90, where: ["dunes"], when: [0, 1, 2, 3], hours: [8, 20], odds: 4, shy: 0.4, draw: "beetle", col: [0.2, 0.66, 0.62], note: "Polishes itself every morning." },
  frostfly: { name: "Frostfly", icon: "\u{1F98B}", sell: 72, where: ["meadow", "forest", "highland"], when: [3], hours: [0, 24], odds: 5, shy: 0.4, draw: "fly", col: [0.62, 0.86, 1], glow: 0.4, note: "Melts if you stare too long. Kidding." },
  cloudhopper: { name: "Cloudhopper", icon: "\u{1F997}", sell: 110, where: ["highland"], when: [0, 1, 2], hours: [6, 20], odds: 3, shy: 0.7, draw: "beetle", col: [0.8, 0.86, 0.96], note: "Jumps first, thinks never." },
  sandhopper: { name: "Sandhopper", icon: "\u{1F997}", sell: 46, where: ["cove"], when: [0, 1, 2, 3], hours: [6, 20], odds: 5, shy: 0.4, draw: "beetle", col: [0.94, 0.84, 0.62], note: "All legs, no plan." },
  saltmoth: { name: "Salt Moth", icon: "\u{1F98B}", sell: 88, where: ["cove"], when: [0, 1, 2, 3], hours: [18, 6], odds: 4, shy: 0.4, draw: "fly", col: [0.8, 0.92, 1], glow: 0.6, note: "In love with the lighthouse." },
  glowworm: { name: "Cave Glowworm", icon: "\u{1F41B}", sell: 95, where: ["cave"], when: [0, 1, 2, 3], hours: [0, 24], odds: 4, shy: 0.1, draw: "glow", col: [0.4, 0.9, 1], glow: 1.4, note: "Afraid of the dark. Solved it." }
};
var FISH = {
  trout: { name: "Brook Trout", icon: "\u{1F41F}", sell: 60, where: ["river", "wild"], odds: 9, pull: 0.25, note: "Dependable. Like a good spoon." },
  perch: { name: "Pond Perch", icon: "\u{1F41F}", sell: 42, where: ["pond"], odds: 9, pull: 0.15, note: "Has never left the pond. Never will." },
  koi: { name: "Golden Koi", icon: "\u{1F420}", sell: 135, where: ["pond"], odds: 3, pull: 0.45, note: "Older than the pier." },
  minnow: { name: "Rose Minnow", icon: "\u{1F420}", sell: 50, where: ["river", "pond"], when: [0], odds: 6, pull: 0.2, note: "Pink with excitement." },
  dace: { name: "Sunny Dace", icon: "\u{1F41F}", sell: 66, where: ["river", "wild"], when: [1], odds: 6, pull: 0.3, note: "Naps in the warm bits." },
  carp: { name: "Rust Carp", icon: "\u{1F41F}", sell: 84, where: ["river", "wild"], when: [2], odds: 6, pull: 0.4, note: "The color of a good barn." },
  smelt: { name: "Ice Smelt", icon: "\u{1F41F}", sell: 80, where: ["river", "wild", "pond"], when: [3], odds: 7, pull: 0.35, note: "Comes pre-chilled." },
  whisker: { name: "Mudwhisker", icon: "\u{1F421}", sell: 95, where: ["river", "wild"], rain: true, odds: 9, pull: 0.55, note: "Only comes out in the rain. Same." },
  eel: { name: "Moon Eel", icon: "\u{1FAB1}", sell: 120, where: ["river", "wild"], hours: [19, 5], odds: 5, pull: 0.6, note: "Ties itself in knots over nothing." },
  salmon: { name: "Silver Salmon", icon: "\u{1F41F}", sell: 128, where: ["wild"], when: [0, 2], odds: 5, pull: 0.6, note: "Going the other way." },
  pike: { name: "Glass Pike", icon: "\u{1F41F}", sell: 150, where: ["wild"], odds: 3, pull: 0.75, note: "You can see what it had for lunch." },
  lanternfish: { name: "Lanternfish", icon: "\u{1F420}", sell: 170, where: ["wild"], hours: [20, 5], odds: 3, pull: 0.65, note: "Reads after bedtime." },
  lord: { name: "Lord Bubblesworth", icon: "\u{1F451}", sell: 500, where: ["pond"], rain: true, odds: 1.5, pull: 0.95, level: 5, note: "The pond has a landlord." },
  sardine: { name: "Penny Sardine", icon: "\u{1F41F}", sell: 48, where: ["cove"], odds: 9, pull: 0.2, note: "Never alone. Terribly chatty." },
  mackerel: { name: "Stripe Mackerel", icon: "\u{1F41F}", sell: 92, where: ["cove"], odds: 6, pull: 0.45, note: "Dressed for a boat party." },
  puff: { name: "Worry Puff", icon: "\u{1F421}", sell: 125, where: ["cove"], odds: 4, pull: 0.4, note: "Swells up when it overthinks." },
  horsefish: { name: "Rocking Horsefish", icon: "\u{1F420}", sell: 155, where: ["cove"], hours: [6, 19], odds: 3, pull: 0.55, note: "Goes back and forth on things." },
  ollie: { name: "Eight-Hand Ollie", icon: "\u{1F419}", sell: 230, where: ["cove"], hours: [18, 6], odds: 3, pull: 0.75, note: "Will shake all of your hands." },
  blanketray: { name: "Blanket Ray", icon: "\u{1FA81}", sell: 280, where: ["cove"], odds: 1.6, pull: 0.85, level: 4, note: "King size." },
  blinkless: { name: "Blinkless", icon: "\u{1F41F}", sell: 135, where: ["cave"], odds: 7, pull: 0.5, note: "No eyes. Excellent listener." },
  ghostcarp: { name: "Ghost Carp", icon: "\u{1F47B}", sell: 210, where: ["cave"], odds: 4, pull: 0.7, note: "Not actually a ghost. It gets asked a lot." },
  boot: { name: "Somebody's Boot", icon: "\u{1F97E}", sell: 5, where: ["pond", "river", "wild", "cave"], odds: 2, pull: 0.05, note: "Left foot. Bram has been looking for it." }
};
var MINERALS = {
  copper: { name: "Copper Ore", icon: "\u{1F7E0}", sell: 25, note: "Near the top. Bram calls it breakfast." },
  iron: { name: "Iron Ore", icon: "\u26AA", sell: 50, note: "Deeper than copper." },
  gold: { name: "Gold Ore", icon: "\u{1F7E1}", sell: 95, note: "Way down deep." },
  jelly: { name: "Cave Slime Jelly", icon: "\u{1F7E2}", sell: 45, note: "Jiggles when you walk." },
  amethyst: { name: "Amethyst", icon: "\u{1F7E3}", sell: 140, note: "Turns up while digging stone." },
  sunstone: { name: "Sunstone", icon: "\u{1F536}", sell: 190, note: "Still warm from somewhere." },
  starquartz: { name: "Star Quartz", icon: "\u{1F48E}", sell: 320, note: "Fell up instead of down." },
  relic: { name: "Old Turnip Coin", icon: "\u{1FA99}", sell: 60, note: "Stamped with a turnip. In deep stone." },
  mossagate: { name: "Moss Agate", icon: "\u{1F7E9}", sell: 90, note: "The Burrow, floors 1 to 5. A tiny garden in a rock." },
  moonpearl: { name: "Moonpearl", icon: "\u{1F90D}", sell: 150, note: "The Burrow, floors 6 to 10. Cold on one side only." },
  emberglass: { name: "Emberglass", icon: "\u{1F525}", sell: 230, note: "The Burrow, floors 11 to 15. Don't put it in your pocket." },
  rootheart: { name: "Rootheart", icon: "\u{1F49C}", sell: 340, note: "The Burrow, floors 16 to 20. It has a pulse. Slow one." },
  velvet: { name: "Velvet Fluff", icon: "\u{1FAB6}", sell: 40, note: "Dropped by a Flitterbat, who has plenty." },
  wisplight: { name: "Bottled Wisp", icon: "\u{1F3EE}", sell: 130, note: "From a Lost Lantern. It's happier being found." }
};
var FARM = {
  duckegg: { name: "Duck Egg", icon: "\u{1FABA}", sell: 80, note: "Bigger, bluer, and prouder." },
  milk: { name: "Fresh Milk", icon: "\u{1F95B}", sell: 140, note: "Still warm. Moo." },
  goatmilk: { name: "Goat Milk", icon: "\u{1F37C}", sell: 125, note: "Tastes a bit like whatever the goat ate." },
  egg: { name: "Farm Egg", icon: "\u{1F95A}", sell: 55, note: "Warm, and slightly judged." },
  wool: { name: "Fluffy Wool", icon: "\u{1F9F6}", sell: 110, note: "Mallow has plenty." },
  honey: { name: "Wildflower Honey", icon: "\u{1F36F}", sell: 90, note: "From a beehive, overnight." },
  artisan: { name: "Artisan Reserve", icon: "\u{1F37E}", sell: 175, note: "From a keg, overnight." }
};
var ANIMALS = {
  chicken: { name: "Chicken", icon: "\u{1F414}", gives: "egg", price: 120, roams: [5.4, 23.1, 1.5, 1.8], speed: 0.85, looks: 2 },
  duck: { name: "Duck", icon: "\u{1F986}", gives: "duckegg", price: 170, roams: [6, 27.6, 2.6, 2.4], speed: 0.7, looks: 3, swims: true },
  sheep: { name: "Sheep", icon: "\u{1F411}", gives: "wool", price: 220, roams: [5.4, 23.1, 1.5, 1.8], speed: 0.8, looks: 1 },
  goat: { name: "Goat", icon: "\u{1F410}", gives: "goatmilk", price: 280, roams: [2.8, 14.4, 2.2, 4.6], speed: 1.1, looks: 1 },
  cow: { name: "Cow", icon: "\u{1F404}", gives: "milk", price: 340, roams: [2.8, 14.4, 2, 4.2], speed: 0.6, looks: 1 }
};
var DISHES = {
  meal_veg: { name: "Veggie Medley", icon: "\u{1F957}", sell: 95, level: 1, needs: { CROP: 1 }, focus: 60 },
  meal_egg: { name: "Sunny Omelette", icon: "\u{1F373}", sell: 110, level: 1, needs: { egg: 1 }, focus: 75, perk: "swift" },
  meal_fish: { name: "Grilled Fish", icon: "\u{1F371}", sell: 135, level: 1, needs: { FISH: 1 }, focus: 90 },
  mushsoup: { name: "Mushroom Soup", icon: "\u{1F372}", sell: 105, level: 2, needs: { SHROOM: 2 }, focus: 70, perk: "lucky" },
  jam: { name: "Bramble Jam Toast", icon: "\u{1F35E}", sell: 115, level: 2, needs: { BERRY: 2 }, focus: 60, perk: "swift" },
  mash: { name: "Butter Mash", icon: "\u{1F954}", sell: 150, level: 3, needs: { potato: 2 }, focus: 85 },
  meal_feast: { name: "Honey Glazed Feast", icon: "\u{1F356}", sell: 215, level: 3, needs: { honey: 1, CROP: 1 }, focus: 100, perk: "lucky" },
  pancakes: { name: "Tall Pancakes", icon: "\u{1F95E}", sell: 290, level: 3, needs: { egg: 1, milk: 1 }, focus: 100, perk: "swift" },
  cheesetoast: { name: "Goat Cheese Toast", icon: "\u{1F9C0}", sell: 265, level: 4, needs: { goatmilk: 1, CROP: 1 }, focus: 90, perk: "floaty" },
  custard: { name: "Duck Egg Custard", icon: "\u{1F36E}", sell: 330, level: 5, needs: { duckegg: 1, milk: 1 }, focus: 100, perk: "angler" },
  chowder: { name: "River Chowder", icon: "\u{1F963}", sell: 230, level: 4, needs: { FISH: 2, potato: 1 }, focus: 100, perk: "angler" },
  pie: { name: "Pumpkin Pie", icon: "\u{1F967}", sell: 290, level: 5, needs: { pumpkin: 1, egg: 1 }, focus: 100, perk: "floaty" },
  seastew: { name: "Two-Shore Stew", icon: "\u{1F958}", sell: 330, level: 4, needs: { FISH: 2, samphire: 1 }, focus: 100, perk: "angler" },
  thymetrout: { name: "Thyme Trout", icon: "\u{1F41F}", sell: 240, level: 5, needs: { trout: 1, thyme: 1 }, focus: 100, perk: "angler" },
  crumble: { name: "Orchard Crumble", icon: "\u{1F96E}", sell: 235, level: 3, needs: { apple: 2 }, focus: 95, perk: "swift" },
  cobbler: { name: "Peach Cobbler", icon: "\u{1F36E}", sell: 410, level: 5, needs: { peach: 2, milk: 1 }, focus: 100, perk: "lucky" },
  cherrytart: { name: "Cherry Tart", icon: "\u{1F967}", sell: 270, level: 4, needs: { cherry: 2, egg: 1 }, focus: 100, perk: "floaty" },
  cornbread: { name: "Honey Cornbread", icon: "\u{1F370}", sell: 285, level: 6, needs: { corn: 1, honey: 1 }, focus: 100, perk: "swift" },
  glowstew: { name: "Glowcap Stew", icon: "\u{1F375}", sell: 310, level: 7, needs: { glowcap: 2, CROP: 1 }, focus: 100, perk: "floaty" },
  icecake: { name: "Iceberry Cake", icon: "\u{1F382}", sell: 390, level: 8, needs: { iceberry: 2, egg: 1, honey: 1 }, focus: 100, perk: "lucky" },
  grandroast: { name: "The Whole Valley", icon: "\u{1F37D}\uFE0F", sell: 620, level: 10, needs: { FISH: 1, SHROOM: 1, BERRY: 1, CROP: 1, honey: 1 }, focus: 100, perk: "lucky" }
};
var cat = (list, c2) => Object.fromEntries(Object.entries(list).map(([k, v]) => [k, { ...v, cat: c2 }]));
var ITEMS = { ...cat(CROPS, "crop"), ...cat(FORAGE, "forage"), ...cat(FISH, "fish"), ...cat(BUGS, "bug"), ...cat(MINERALS, "mineral"), ...cat(FARM, "farm"), ...cat(DISHES, "meal") };
ITEMS.artisan.cat = "artisan";
var BERRIES = ["blushberry", "brambleberry", "iceberry", "duskgrape"];
var SHROOMS = ["cap", "rubycap", "glowcap"];
var plain = (k) => k.endsWith("*") ? k.slice(0, -1) : k;
var inGroup = (k, g) => {
  const p = plain(k), i = ITEMS[p];
  return !!i && (g === p || g === "CROP" && i.cat === "crop" || g === "FISH" && i.cat === "fish" && p !== "boot" || g === "BERRY" && BERRIES.includes(p) || g === "SHROOM" && SHROOMS.includes(p));
};
function item(k) {
  const b = Object.prototype.hasOwnProperty.call(ITEMS, plain(k)) ? ITEMS[plain(k)] : null;
  return b && k.endsWith("*") ? { ...b, star: true, sell: Math.round(b.sell * 1.5) } : b;
}
var brewable = (k) => {
  const i = item(k);
  return !!i && (i.cat === "crop" || i.cat === "forage" && !["shell"].includes(plain(k)) || i.cat === "fish" && plain(k) !== "boot" || i.cat === "farm");
};
var SUPPLIES = {
  planks: ["\u{1FAB5}", "Cedar Planks"],
  cobble: ["\u{1FAA8}", "Stone Pavers"],
  bricks: ["\u{1F9F1}", "Red Bricks"],
  plasters: ["\u2B1C", "White Plaster"],
  tiles: ["\u{1F7E6}", "Roof Tiles"],
  dirt: ["\u{1F7EB}", "Dirt"],
  sand: ["\u{1F3D6}\uFE0F", "Sand"],
  glass: ["\u{1FA9F}", "Window Glass"],
  torches: ["\u{1F3EE}", "Garden Lantern"],
  sprinklers: ["\u{1F4A6}", "Copper Sprinkler"],
  sprinklers2: ["\u{1F6BF}", "Iron Sprinkler"],
  sprinklers3: ["\u26F2", "Golden Sprinkler"],
  traps: ["\u{1FAA4}", "Fish Trap"],
  beehives: ["\u{1F41D}", "Wooden Beehive"],
  scarecrows: ["\u{1F33E}", "Cozy Scarecrow"],
  kegs: ["\u{1F6E2}\uFE0F", "Artisan Keg"],
  coops: ["\u{1F3E0}", "Nest House"],
  chests: ["\u{1F9F0}", "Wooden Chest"],
  campfires: ["\u{1F525}", "Campfire"],
  fences: ["\u{1F6A7}", "Rail Fence"],
  chairs: ["\u{1FA91}", "Cozy Chair"],
  tables: ["\u{1F7E4}", "Round Table"],
  benches: ["\u{1FAB5}", "Garden Bench"],
  lamps: ["\u{1F4A1}", "Lamp Post"],
  shelves: ["\u{1F4DA}", "Bookshelf"],
  pots: ["\u{1FAB4}", "Flower Pot"],
  rugs: ["\u{1F7E5}", "Woven Rug"],
  beds: ["\u{1F6CF}\uFE0F", "Quilted Bed"],
  hays: ["\u{1F7E8}", "Hay Bale"],
  gnomes: ["\u{1F5FF}", "Stone Turnip"],
  stoves: ["\u{1F373}", "Iron Stove"],
  fireplaces: ["\u{1F56F}\uFE0F", "Fireplace"],
  sofas: ["\u{1F6CB}\uFE0F", "Squashy Sofa"],
  pictures: ["\u{1F5BC}\uFE0F", "Painting"],
  plants: ["\u{1F33F}", "Leafy Plant"],
  clocks: ["\u{1F570}\uFE0F", "Tall Clock"],
  tubs: ["\u{1F6C1}", "Bubble Bath"],
  trophies: ["\u{1F3C6}", "Festival Trophy"],
  shelllamps: ["\u{1F41A}", "Shell Lamp"],
  anchors: ["\u2693", "Old Anchor"]
};
var BUNDLES = {
  garden: { name: "From the Garden", icon: "\u{1F33E}", needs: { turnip: 5, sunmelon: 3, pumpkin: 3, frostroot: 3, honey: 2 }, gift: "Dew Blessing", text: "Some beds water themselves every morning." },
  meadow: { name: "From the Wild", icon: "\u{1F344}", needs: { SHROOM: 5, BERRY: 5, thyme: 2, shell: 2, firefly: 1 }, gift: "Wild Blessing", text: "More things grow and flutter in the wild." },
  river: { name: "From the River", icon: "\u{1F41F}", needs: { trout: 4, koi: 1, whisker: 1, eel: 1, salmon: 1 }, gift: "River Blessing", text: "Fish bite twice as fast." },
  deep: { name: "From the Deep", icon: "\u{1F48E}", needs: { copper: 10, iron: 6, gold: 4, amethyst: 1, relic: 3 }, gift: "Deep Blessing", text: "Every ore gives one more." }
};
var bundleDone = (shrine, id) => Object.entries(BUNDLES[id].needs).every(([k, n]) => ((shrine[id] || {})[k] || 0) >= n);
var rainOn = (hash, seed, day, season) => day > 2 && day % SEASON_DAYS !== 0 && season !== 3 && hash(day, 77, 3, seed) < 0.24;

// src/js/town.js
var GOALS = {
  harvest: ["\u{1F33E}", "Pick crops", 30],
  fish: ["\u{1F41F}", "Catch fish", 10],
  forage: ["\u{1F344}", "Gather wild things", 20],
  plant: ["\u{1F331}", "Plant seeds", 30],
  ore: ["\u26CF\uFE0F", "Dig up ore", 15],
  bug: ["\u{1F98B}", "Catch bugs", 8],
  cook: ["\u{1F373}", "Cook meals", 6],
  care: ["\u{1F414}", "Pat the animals", 8],
  build: ["\u{1F9F1}", "Put down blocks", 40],
  bonk: ["\u{1F573}\uFE0F", "Bonk things in the Burrow", 10]
};
var CHEERS = /* @__PURE__ */ new Set(["fish", "forage", "bug", "cook"]);
var FIRST = ["harvest", "forage", "fish"];
var weekOf = (day) => Math.floor((day - 1) / SEASON_DAYS);
function goalsFor(seed, week, size = 1) {
  const keys = Object.keys(GOALS), pick = week === 0 ? FIRST : [];
  for (let i = 0; pick.length < 3; i++) {
    const k = keys[Math.floor(hash3(week, 17, i, seed) * keys.length)];
    if (!pick.includes(k)) pick.push(k);
  }
  return pick.map((k) => ({ k, icon: GOALS[k][0], text: GOALS[k][1], n: Math.round(GOALS[k][2] * (1 + 0.6 * (Math.max(1, Math.min(6, size)) - 1))) }));
}
var doneSoFar = (week, k) => (week && week.got[k] || []).reduce((a, [, n]) => a + n, 0);
var site = () => {
  const cells = /* @__PURE__ */ new Map();
  return { cells, set(x, y, z, id, r) {
    cells.set(`${x},${y},${z}`, [x, y, z, id, r || 0]);
  } };
};
var clear = (s, x0, z0, x1, z1, top, floor) => {
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    s.set(x, 8, z, floor);
    for (let y = 9; y <= top; y++) s.set(x, y, z, B.AIR);
  }
};
var gable = (s, x0, x1, z0, z1, y, id) => {
  for (let i = 0; x0 + i <= x1 - i; i++) for (let z = z0; z <= z1; z++) {
    for (const x of [x0 + i, x1 - i]) {
      s.set(x, y + i, z, id);
      if (i) s.set(x, y + i - 1, z, id);
    }
  }
};
var PROJECTS = {
  lamps: { name: "Lamp Lane", icon: "\u{1F4A1}", stars: 0, gift: "Quicker feet", text: "A proper street, lit all night. Everyone walks a little faster in the valley.", at: [36.5, 24.5], needs: { $: 300, planks: 40, cobble: 60, iron: 6 }, build(s) {
    for (let x = 26; x <= 35; x++) {
      s.set(x, 8, 24, B.COBBLE);
      for (let y = 9; y <= 13; y++) s.set(x, y, 24, B.AIR);
    }
    for (let z = 13; z <= 36; z++) for (const x of [36, 37]) {
      s.set(x, 8, z, B.COBBLE);
      for (let y = 9; y <= 13; y++) s.set(x, y, z, B.AIR);
    }
    for (const [x, z] of [[29, 23], [35, 23], [35, 20], [35, 27], [35, 31], [35, 35]]) {
      s.set(x, 8, z, B.GRASS);
      s.set(x, 9, z, B.LAMP);
    }
    for (const z of [21, 29, 33]) {
      s.set(35, 8, z, B.GRASS);
      s.set(35, 9, z, B.BENCH, 3);
    }
  } },
  market: { name: "Market Hall", icon: "\u{1F9FA}", stars: 1, gift: "Better prices", text: "Traders come from all over. Everything you sell from your bag fetches a tenth more.", at: [38.5, 24.5], needs: { $: 800, planks: 120, cobble: 60, CROP: 20 }, build(s) {
    clear(s, 38, 21, 44, 27, 16, B.COBBLE);
    for (const x of [39, 43]) for (const z of [21, 24, 27]) for (let y = 9; y <= 12; y++) s.set(x, y, z, B.BRICK);
    gable(s, 38, 44, 21, 27, 12, B.TILE);
    for (const z of [22, 23, 25, 26]) for (const x of [41, 42]) s.set(x, 9, z, B.PLANKS);
    s.set(41, 10, 22, B.POT);
    s.set(42, 10, 23, B.PLANT);
    s.set(42, 10, 22, B.TORCH);
    s.set(41, 10, 26, B.PLANT);
    s.set(42, 10, 25, B.POT);
    s.set(42, 10, 26, B.TORCH);
    s.set(43, 9, 22, B.HAY);
    s.set(43, 9, 26, B.HAY);
    s.set(43, 9, 25, B.HAY);
  } },
  stage: { name: "Bandstand", icon: "\u{1F3B6}", stars: 3, gift: "A song in your head", text: "Somewhere to dance. Everyone learns their skills a tenth faster.", at: [36.5, 15.5], needs: { $: 1e3, planks: 100, honey: 4, wool: 3 }, build(s) {
    clear(s, 31, 13, 35, 17, 16, B.PLANKS);
    for (const [x, z] of [[31, 13], [35, 13], [31, 17], [35, 17]]) for (let y = 9; y <= 11; y++) s.set(x, y, z, B.PLASTER);
    for (let i = 0; i <= 2; i++) for (let x = 31 + i; x <= 35 - i; x++) for (let z = 13 + i; z <= 17 - i; z++) if (i === 2 || x === 31 + i || x === 35 - i || z === 13 + i || z === 17 - i) {
      s.set(x, 12 + i, z, B.TILE);
      if (i) s.set(x, 11 + i, z, B.TILE);
    }
    s.set(32, 9, 13, B.FENCE);
    s.set(33, 9, 13, B.FENCE);
    s.set(34, 9, 13, B.FENCE);
    s.set(31, 9, 14, B.FENCE);
    s.set(31, 9, 16, B.FENCE);
    s.set(32, 9, 14, B.LAMP);
    s.set(32, 9, 16, B.LAMP);
  } },
  bath: { name: "Bathhouse", icon: "\u2668\uFE0F", stars: 5, gift: "A long soak", text: "Step into the hot water once a day. It fills your Focus and puts a spring in your step.", at: [38.5, 16], needs: { $: 1500, cobble: 150, iron: 10, glass: 12 }, build(s) {
    clear(s, 38, 13, 44, 19, 16, B.COBBLE);
    for (let x = 39; x <= 43; x++) for (let z = 13; z <= 19; z++) if (x === 39 || x === 43 || z === 13 || z === 19) {
      s.set(x, 9, z, B.BRICK);
      s.set(x, 10, z, B.PLASTER);
      s.set(x, 11, z, B.PLASTER);
    }
    for (let y = 9; y <= 10; y++) for (const z of [15, 16, 17]) s.set(39, y, z, B.AIR);
    s.set(43, 10, 15, B.GLASS);
    s.set(43, 10, 17, B.GLASS);
    s.set(41, 10, 13, B.GLASS);
    s.set(41, 10, 19, B.GLASS);
    gable(s, 38, 44, 13, 19, 12, B.TILE);
    for (const z of [13, 19]) {
      for (const x of [39, 40, 41, 42, 43]) s.set(x, 12, z, B.PLASTER);
      s.set(39, 13, z, B.TILE);
      s.set(43, 13, z, B.TILE);
      for (const x of [40, 41, 42]) s.set(x, 13, z, B.PLASTER);
      s.set(41, 14, z, B.PLASTER);
    }
    for (let x = 41; x <= 42; x++) for (let z = 15; z <= 17; z++) {
      s.set(x, 8, z, B.WATER);
      s.set(x, 7, z, B.STONE);
    }
    s.set(40, 9, 14, B.PLANT);
    s.set(42, 9, 14, B.LAMP);
    s.set(42, 9, 18, B.LAMP);
    s.set(40, 9, 18, B.PLANT);
  } },
  glass: { name: "Glasshouse", icon: "\u{1FAB4}", stars: 7, gift: "Summer all year", text: "Eighteen beds for everyone. Any seed grows here in any season, and they water themselves.", at: [38.5, 33], needs: { $: 2e3, glass: 60, copper: 12, CROP: 30 }, build(s) {
    clear(s, 39, 29, 43, 36, 13, B.COBBLE);
    for (let x = 39; x <= 43; x++) for (let z = 29; z <= 36; z++) {
      const rim = x === 39 || x === 43 || z === 29 || z === 36, post = (x === 39 || x === 43) && (z === 29 || z === 36);
      if (rim) {
        s.set(x, 9, z, B.BRICK);
        for (let y = 10; y <= 11; y++) s.set(x, y, z, post ? B.PLASTER : B.GLASS);
      } else s.set(x, 8, z, B.TILLED);
      s.set(x, 12, z, B.GLASS);
      if (x > 39 && x < 43) s.set(x, 13, z, B.GLASS);
    }
    for (const z of [32, 33]) for (let y = 9; y <= 10; y++) s.set(39, y, z, B.AIR);
  } },
  tower: { name: "Clock Tower", icon: "\u{1F570}\uFE0F", stars: 10, gift: "Good timing", text: "You can see it from everywhere, and it's nearly always right. Team goals pay double.", at: [31.5, 24.4], needs: { $: 4e3, cobble: 200, iron: 20, gold: 10, relic: 5 }, build(s) {
    clear(s, 30, 25, 33, 28, 21, B.COBBLE);
    for (let y = 9; y <= 17; y++) for (let x = 30; x <= 33; x++) for (let z = 25; z <= 28; z++) if (x === 30 || x === 33 || z === 25 || z === 28 || y === 17) s.set(x, y, z, y < 13 ? B.BRICK : B.PLASTER);
    for (let x = 30; x <= 33; x++) for (let z = 25; z <= 28; z++) s.set(x, 18, z, B.TILE);
    for (let x = 31; x <= 32; x++) for (let z = 26; z <= 27; z++) s.set(x, 19, z, B.TILE);
    for (const x of [31, 32]) for (let y = 9; y <= 10; y++) s.set(x, y, 25, B.AIR);
    s.set(31, 9, 27, B.BENCH, 0);
    s.set(32, 9, 27, B.LAMP);
    s.set(31, 16, 26, B.BIGCLOCK);
  } }
};
for (const p of Object.values(PROJECTS)) {
  const s = site();
  p.build(s);
  const all = [...s.cells.values()], first = (c2) => c2[3] === B.AIR || c2[1] <= 8;
  p.ground = all.filter(first);
  p.cells = all.filter((c2) => !first(c2)).sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2]);
  p.columns = new Set(all.map((c2) => `${c2[0]},${c2[2]}`));
}
var partDone = (town, id) => {
  const got = town && town[id] || {}, needs = Object.entries(PROJECTS[id].needs);
  return needs.reduce((a, [k, n]) => a + Math.min(1, (got[k] || 0) / n), 0) / needs.length;
};
var built = (town, id) => !!(town && town[id]) && Object.entries(PROJECTS[id].needs).every(([k, n]) => (town[id][k] || 0) >= n);
var siteAt = (town, x, z) => {
  if (x < 26 || x > 44 || z < 13 || z > 36) return null;
  for (const id in PROJECTS) if (town[id] && PROJECTS[id].columns.has(`${x},${z}`)) return id;
  return null;
};
var STICKERS = ["\u2764\uFE0F", "\u{1F31F}", "\u{1F96C}", "\u{1F602}", "\u{1F44F}", "\u{1F414}", "\u{1F308}", "\u{1F3C6}"];

// src/js/valley.js
var BUILDS = {
  planks: B.PLANKS,
  cobble: B.COBBLE,
  bricks: B.BRICK,
  plasters: B.PLASTER,
  tiles: B.TILE,
  dirt: B.DIRT,
  sand: B.SAND,
  glass: B.GLASS,
  torches: B.TORCH,
  sprinklers: B.SPRINKLER,
  sprinklers2: B.SPRINKLER2,
  sprinklers3: B.SPRINKLER3,
  traps: B.TRAP,
  beehives: B.BEEHIVE,
  scarecrows: B.SCARECROW,
  kegs: B.KEG,
  coops: B.COOP,
  chests: B.CHEST,
  campfires: B.CAMPFIRE,
  fences: B.FENCE,
  chairs: B.CHAIR,
  tables: B.TABLE,
  benches: B.BENCH,
  lamps: B.LAMP,
  shelves: B.SHELF,
  pots: B.POT,
  rugs: B.RUG,
  beds: B.BED,
  hays: B.HAY,
  gnomes: B.GNOME,
  stoves: B.STOVE,
  fireplaces: B.FIREPLACE,
  sofas: B.SOFA,
  pictures: B.PICTURE,
  plants: B.PLANT,
  clocks: B.CLOCK,
  tubs: B.TUB,
  trophies: B.TROPHY,
  shelllamps: B.SHELLLAMP,
  anchors: B.ANCHOR
};
var chestable = (k) => typeof k === "string" && k.length < 24 && (!!item(k) || k === "seeds" || k.startsWith("s_") && Object.prototype.hasOwnProperty.call(CROPS, k.slice(2)) || Object.prototype.hasOwnProperty.call(SUPPLIES, k) && k !== "chests");
var inBag = (k) => !!item(k);
var SPINS = /* @__PURE__ */ new Set([B.CHAIR, B.BENCH, B.SHELF, B.BED, B.CHEST, B.STOVE, B.FIREPLACE, B.SOFA, B.CLOCK]);
var CHEST_MAX = 9999;
var MAX_ANIMALS = 24;
var MAX_TRAPS = 8;
var MAX_HIVES = 16;
var MAX_KEGS = 20;
var SPRAYS = { [B.SPRINKLER]: 1, [B.SPRINKLER2]: 2, [B.SPRINKLER3]: 3 };
var FIXTURES = /* @__PURE__ */ new Set([B.SHIPPING_BIN, B.DOOR, B.HOUSE_PART, B.FESTIVAL_BOOTH, B.FURNACE, B.SHRINE, B.BOARD, B.MAILBOX, B.FERRY, B.HATCH, B.LADDER, B.TROVE, B.RADISH, B.PLANS, B.GUESTBOOK, B.BIGCLOCK, B.NESTBOX]);
var IN_BURROW = /* @__PURE__ */ new Set(["torches", "planks", "cobble", "dirt", "sand", "campfires", "lamps"]);
var MINUTES_PER_SECOND = 2.5;
var ANIMAL_NAMES = ["Pippin", "Buttercup", "Nutmeg", "Daisy", "Pebble", "Maple", "Waffles", "Cloud", "Dumpling", "Clementine", "Moss", "Peaches", "Button", "Marble", "Olive", "Tater"];
var ORE = { [B.COPPER_ORE]: "copper", [B.IRON_ORE]: "iron", [B.GOLD_ORE]: "gold" };
var DIG_GIVES = {
  [B.PLANKS]: "planks",
  [B.STONE]: "cobble",
  [B.COBBLE]: "cobble",
  [B.DEEPSTONE]: "cobble",
  [B.GRASS]: "dirt",
  [B.DIRT]: "dirt",
  [B.SNOW]: "dirt",
  [B.TILLED]: "dirt",
  [B.WET_TILLED]: "dirt",
  [B.SAND]: "sand",
  [B.GLASS]: "glass",
  [B.TORCH]: "torches",
  [B.SPRINKLER]: "sprinklers",
  [B.SCARECROW]: "scarecrows",
  [B.COOP]: "coops",
  [B.BEEHIVE]: "beehives",
  [B.KEG]: "kegs",
  [B.CHEST]: "chests"
};
for (const [k, id] of Object.entries(BUILDS)) if (!DIG_GIVES[id]) DIG_GIVES[id] = k;
var LEVEL_TILES = { 1: [[0, 0]], 2: [[-1, 0], [0, 0], [1, 0]], 3: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]] };
var GUESTS_MAY = /* @__PURE__ */ new Set(["slime", "offer", "bonk", "score", "gift", "heave", "chip", "cheer", "sign", "water"]);
var whole = (n) => Number.isInteger(n);
var no = (why) => ({ ok: false, why });
var Valley = class {
  constructor(seed) {
    this.world = new World(seed);
    this.crops = /* @__PURE__ */ new Map();
    this.kegs = /* @__PURE__ */ new Map();
    this.hives = /* @__PURE__ */ new Map();
    this.chests = /* @__PURE__ */ new Map();
    this.traps = /* @__PURE__ */ new Map();
    this.sheds = [];
    this.spins = /* @__PURE__ */ new Map();
    this.foes = /* @__PURE__ */ new Map();
    this.heaves = /* @__PURE__ */ new Map();
    this.scores = { day: 0, list: [] };
    this.shrine = {};
    this.town = {};
    this.fresh(seed);
  }
  fresh(seed) {
    this.home = { lv: 1, wall: 0, floor: 0 };
    this.world.houseLv = 1;
    this.world.reset(seed);
    this.world.loadEdits([]);
    for (const m of [this.crops, this.kegs, this.hives, this.chests, this.traps, this.spins]) m.clear();
    this.sheds = [];
    this.shrine = {};
    this.town = {};
    this.stars = 0;
    this.week = { n: 0, size: 1, got: {}, done: [] };
    this.last = null;
    this.book = [];
    for (const [k, r] of HOUSE_SPINS) this.spins.set(k, r);
    this.day = 1;
    this.world.setDay(1);
    this.foes.clear();
    this.heaves.clear();
    this.scores = { day: 0, list: [] };
    this.seasonIdx = 0;
    this.minutes = 8 * 60 + 20;
    this.festival = false;
    this.animals = [{ id: "a1", kind: "chicken", name: "Clover", hearts: 1, pettedToday: false, readyDrop: false }, { id: "a2", kind: "sheep", name: "Mallow", hearts: 1, pettedToday: false, readyDrop: false }];
    this.slimes = [{ id: "s1", hp: 2, alive: true }, { id: "s2", hp: 2, alive: true }];
    this.kegs.set("11,9,18", { item: null, ready: false });
    for (const [k, stage] of [["9,9,22", 2], ["9,9,23", 2], ["10,9,22", 1], ["10,9,23", 1]]) this.crops.set(k, { id: "turnip", stage, wateredToday: true });
    this.delta = null;
  }
  // ---- saving
  toSave() {
    return {
      gen: GEN_VERSION,
      seed: this.world.seed,
      day: this.day,
      season: this.seasonIdx,
      minutes: this.minutes,
      festival: this.festival,
      animals: this.animals,
      crops: [...this.crops],
      kegs: [...this.kegs],
      hives: [...this.hives],
      chests: [...this.chests],
      spins: [...this.spins],
      shrine: this.shrine,
      home: this.home,
      foes: [...this.foes],
      scores: this.scores,
      town: this.town,
      stars: this.stars,
      week: this.week,
      last: this.last,
      book: this.book,
      traps: [...this.traps],
      sheds: this.sheds
    };
  }
  fromSave(s, edits) {
    const gen = s.gen || 1;
    this.moved = gen < GEN_VERSION;
    const cells = new Set(NEW_CELLS.filter(([v]) => gen < v).map(([, c2]) => c2)), keeps = new Set(NEW_CELLS.filter(([v]) => v >= 5).map(([, c2]) => c2));
    if (this.moved) edits = (edits || []).map(([cx, cz, flat]) => {
      const keep = [];
      for (let i = 0; i < flat.length; i += 2) {
        const x = cx * 16 + (flat[i] & 15), z = cz * 16 + (flat[i] >> 4 & 15), y = (flat[i] >> 8) + Y_MIN;
        if ((!cells.has(`${x},${y},${z}`) || keeps.has(`${x},${y},${z}`) && flat[i + 1] !== B.AIR) && (gen >= 2 || y < 8 || !NEW_IN_2.some(([a, b, c2, d]) => x >= a && x <= c2 && z >= b && z <= d))) keep.push(flat[i], flat[i + 1]);
      }
      return [cx, cz, keep];
    });
    this.fresh(s.seed);
    if (s.home) this.home = { ...this.home, ...s.home };
    this.world.houseLv = this.home.lv;
    this.world.loadEdits(edits);
    this.shrine = s.shrine || {};
    Object.assign(this, { day: s.day, seasonIdx: s.season, festival: !!s.festival });
    this.world.day = s.day;
    for (const [k, v] of s.foes || []) this.foes.set(k, v);
    if (s.scores && Array.isArray(s.scores.list)) this.scores = s.scores;
    if (Number.isFinite(s.minutes)) this.minutes = s.minutes;
    this.town = s.town || {};
    this.stars = s.stars || 0;
    if (s.week) this.week = s.week;
    this.last = s.last || null;
    this.book = s.book || [];
    this.thisWeek();
    if (Array.isArray(s.animals)) this.animals = s.animals.map((a) => ({ id: a.id, kind: a.kind, name: a.name, hearts: a.hearts || 1, pettedToday: !!a.pettedToday, readyDrop: !!a.readyDrop, ...a.home ? { home: a.home } : {} }));
    this.sheds = s.sheds || [];
    for (const [map, list] of [[this.crops, s.crops], [this.kegs, s.kegs], [this.hives, s.hives], [this.chests, s.chests], [this.traps, s.traps], [this.spins, s.spins]]) {
      map.clear();
      for (const [k, v] of list || []) map.set(k, v);
    }
    if (!s.home) for (const [k, r] of HOUSE_SPINS) this.spins.set(k, r);
    if (this.moved) for (const map of [this.crops, this.kegs, this.hives, this.chests]) for (const k of [...map.keys()]) {
      const [x, y, z] = k.split(",").map(Number), under = this.world.getBlock(x, y, z);
      if (map === this.crops && isTree(map.get(k).id)) continue;
      if (map === this.crops ? this.world.getBlock(x, y - 1, z) !== B.TILLED && this.world.getBlock(x, y - 1, z) !== B.WET_TILLED : under !== B.KEG && under !== B.BEEHIVE && under !== B.CHEST) map.delete(k);
    }
  }
  // ---- changing things (every change is noted so it can be sent on)
  note(kind, v) {
    const d = this.delta || (this.delta = {});
    (d[kind] || (d[kind] = [])).push(v);
  }
  takeDelta() {
    const d = this.delta;
    this.delta = null;
    return d;
  }
  setB(x, y, z, id) {
    if (this.world.setBlock(x, y, z, id)) this.note("b", [x, y, z, id]);
  }
  put(kind, map, key, v) {
    if (v) map.set(key, v);
    else map.delete(key);
    this.note(kind, [key, v ? { ...v } : null]);
  }
  setCrop(k, v) {
    this.put("c", this.crops, k, v);
  }
  setKeg(k, v) {
    this.put("k", this.kegs, k, v);
  }
  setHive(k, v) {
    this.put("h", this.hives, k, v);
  }
  setChest(k, v) {
    this.put("x", this.chests, k, v);
  }
  setTrap(k, v) {
    this.put("t", this.traps, k, v);
  }
  setSpin(k, r) {
    if (r) this.spins.set(k, r);
    else if (!this.spins.delete(k)) return;
    this.note("r", [k, r || 0]);
  }
  setHome(h) {
    this.home = { ...this.home, ...h };
    this.world.setHouse(this.home.lv);
    (this.delta || (this.delta = {})).m = { ...this.home };
  }
  setShrine(id, v) {
    this.shrine[id] = v;
    this.note("o", [id, { ...v }]);
  }
  // ---- the town and the week's goals
  has(id) {
    return built(this.town, id);
  }
  goals(week = this.week) {
    return goalsFor(this.world.seed, week.n, week.size);
  }
  // Starts a new week when it's time. How much is asked goes by how many people helped last week
  thisWeek() {
    const n = weekOf(this.day);
    if (this.week.n === n) return;
    const names = new Set(Object.values(this.week.got).flat().map(([q]) => q));
    this.last = this.week.n === n - 1 ? this.week : null;
    this.week = { n, size: Math.max(1, names.size), got: {}, done: [] };
    this.noteWeek();
  }
  noteWeek() {
    (this.delta || (this.delta = {})).j = { week: this.week, last: this.last, stars: this.stars };
  }
  tally(k, n, name) {
    this.thisWeek();
    const w = this.week, g = this.goals().find((q) => q.k === k);
    if (!g || w.done.includes(k) || !(n > 0)) return;
    const who = name || "You", list = [...w.got[k] || []], i = list.findIndex(([q]) => q === who);
    n = Math.min(n, g.n - doneSoFar(w, k));
    if (i < 0) list.push([who, n]);
    else list[i] = [who, list[i][1] + n];
    const now = { ...w, got: { ...w.got, [k]: list } };
    if (doneSoFar(now, k) >= g.n) {
      now.done = [...w.done, k];
      this.stars += now.done.length === 3 ? 2 : 1;
    }
    this.week = now;
    this.noteWeek();
  }
  // Puts up as much of a building as has been paid for
  raise(id) {
    const p = PROJECTS[id], part = partDone(this.town, id);
    for (const [x, y, z, b, r] of [...p.ground, ...p.cells.slice(0, Math.floor(part * p.cells.length + 1e-6))]) {
      const k = `${x},${y},${z}`;
      if (this.crops.has(k) && this.world.getBlock(x, y - 1, z) !== B.TILLED) this.setCrop(k, null);
      if (b === B.TILLED && this.world.getBlock(x, y, z) === B.WET_TILLED) continue;
      this.setB(x, y, z, b);
      if (r && this.spins.get(k) !== r) this.setSpin(k, r);
    }
  }
  // Has somebody built where this is meant to go?
  inTheWay(id) {
    const p = PROJECTS[id], own = new Map(p.cells.map(([x, y, z, b]) => [`${x},${y},${z}`, b]));
    for (const c2 of p.columns) {
      const [x, z] = c2.split(",").map(Number);
      for (let y = 8; y <= 21; y++) {
        const b = this.world.getBlock(x, y, z);
        if (b !== own.get(`${x},${y},${z}`) && b !== B.AIR && b !== B.WATER && b !== B.WOOD && b !== B.LEAVES && !NATURAL[b] && !(b === B.COBBLE && y === 8)) return [x, y, z];
        if (this.crops.has(`${x},${y},${z}`)) return [x, y, z];
      }
    }
    return null;
  }
  setTown(id, v) {
    this.town = { ...this.town, [id]: v };
    this.note("w", [id, { ...v }]);
  }
  blessed(id) {
    return bundleDone(this.shrine, id);
  }
  rainy(day = this.day) {
    return rainOn(hash3, this.world.seed, day, this.seasonIdx);
  }
  noteWhen() {
    const d = this.delta || (this.delta = {});
    d.v = { day: this.day, season: this.seasonIdx, festival: this.festival, minutes: this.minutes };
  }
  // Loads changes made somewhere else. Values are complete, so loading one twice is harmless.
  load(d) {
    if (d.v && d.v.day !== this.day) {
      this.world.setDay(d.v.day);
      this.foes.clear();
    }
    for (const [k, v] of d.f || []) this.foes.set(k, v);
    if (d.g) this.scores = d.g;
    for (const [id, v] of d.w || []) this.town = { ...this.town, [id]: v };
    if (d.j) {
      this.week = d.j.week;
      this.last = d.j.last;
      this.stars = d.j.stars;
    }
    if (d.q) this.book = d.q;
    if (d.y) this.sheds = d.y;
    if (d.m) {
      this.home = d.m;
      this.world.setHouse(d.m.lv);
    }
    for (const [x, y, z, id] of d.b || []) this.world.setBlock(x, y, z, id);
    for (const [kind, map] of [["c", this.crops], ["k", this.kegs], ["h", this.hives], ["x", this.chests], ["t", this.traps]]) for (const [k, v] of d[kind] || []) {
      if (v) map.set(k, v);
      else map.delete(k);
    }
    for (const [kind, list] of [["a", this.animals], ["s", this.slimes]]) for (const v of d[kind] || []) {
      const old = list.find((q) => q.id === v.id);
      if (old) Object.assign(old, v);
      else list.push({ ...v });
    }
    for (const [k, r] of d.r || []) {
      if (r) this.spins.set(k, r);
      else this.spins.delete(k);
    }
    for (const [id, v] of d.o || []) this.shrine[id] = v;
    if (d.v) Object.assign(this, { day: d.v.day, seasonIdx: d.v.season, festival: d.v.festival, minutes: d.v.minutes });
  }
  // How things really stand around an action, to put right a phone that guessed wrong
  truthNear(a) {
    const d = { b: [], c: [], k: [], h: [], x: [], t: [] };
    if (whole(a.x) && whole(a.y) && whole(a.z)) {
      const wide = a.t === "water" ? 1 : 0;
      for (let dx = -wide; dx <= wide; dx++) for (let dz = -wide; dz <= wide; dz++) for (let dy = -2; dy <= 2; dy++) {
        const x = a.x + dx, y = a.y + dy, z = a.z + dz, k = `${x},${y},${z}`;
        d.b.push([x, y, z, this.world.getBlock(x, y, z)]);
        for (const [kind, map] of [["c", this.crops], ["k", this.kegs], ["h", this.hives], ["x", this.chests], ["t", this.traps]]) d[kind].push([k, map.get(k) || null]);
      }
    }
    if (a.t === "pet") d.a = this.animals.filter((q) => q.id === a.id);
    if (a.t === "gather") d.a = this.animals.filter((q) => q.home === a.id);
    if (a.t === "shed" || a.t === "unshed") {
      d.y = this.sheds;
      d.a = this.animals;
      if (whole(a.x) && whole(a.z)) for (let x = a.x; x < a.x + 7; x++) for (let z = a.z; z < a.z + 7; z++) for (let y = (whole(a.y) ? a.y : 9) - 5; y < (whole(a.y) ? a.y : 9) + 8; y++) d.b.push([x, y, z, this.world.getBlock(x, y, z)]);
    }
    if (a.t === "slime") d.s = this.slimes.filter((q) => q.id === a.id);
    if (a.t === "bonk" && this.foes.has(a.id)) d.f = [[a.id, this.foes.get(a.id)]];
    if (a.t === "home") d.m = { ...this.home };
    if (a.t === "chip" && Object.prototype.hasOwnProperty.call(PROJECTS, a.b)) {
      d.w = Object.entries(this.town);
      if (!this.town[a.b]) d.w.push([a.b, void 0]);
      d.b = [...PROJECTS[a.b].ground, ...PROJECTS[a.b].cells].map(([x, y, z]) => [x, y, z, this.world.getBlock(x, y, z)]);
    }
    if (a.t === "offer") d.o = Object.entries(this.shrine);
    return d;
  }
  hasNear(x, y, z, id, r) {
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) if (this.world.getBlock(x + dx, y, z + dz) === id) return true;
    return false;
  }
  // Where a town building stands: nothing may be dug or built there
  townLand(x, y, z) {
    return y >= 5 && y <= 22 && siteAt(this.town, x, z) !== null || this.sheds.some((s) => y >= s.y - 1 && y < s.y + 8 && inShed(s, x, z));
  }
  // Can a coop or barn go here? Level, open ground, nothing on it. Returns the height it would stand at, or why not
  shedFits(k, x, z, r) {
    if (this.sheds.length >= MAX_SHEDS) return { why: "sheds" };
    const [w, d] = shedSize(k, r), W = this.world, tops = [];
    for (let a = x; a < x + w; a++) for (let c2 = z; c2 < z + d; c2++) {
      if (placeOf(a, c2) !== "valley" || !W.canEdit(a, 8, c2)) return { why: "bottom" };
      if (siteAt(this.town, a, c2) || Object.values(PROJECTS).some((p) => p.columns.has(`${a},${c2}`))) return { why: "townspot" };
      if (this.sheds.some((s) => inShed(s, a, c2))) return { why: "taken" };
      let t = 46;
      while (t > Y_MIN && W.getBlock(a, t, c2) === B.AIR) t--;
      const b = W.getBlock(a, t, c2);
      if (!NATURAL[b] && b !== B.COBBLE && b !== B.PLANKS || W.getBlock(a, t + 1, c2) !== B.AIR) return { why: b === B.WATER ? "wet" : "clear" };
      tops.push(t);
      if (this.crops.has(`${a},${t + 1},${c2}`)) return { why: "clear" };
    }
    tops.sort((a, b) => a - b);
    if (tops[tops.length - 1] - tops[0] > 3) return { why: "level" };
    return { ok: true, y: tops[tops.length >> 1] + 1 };
  }
  setSheds(list) {
    this.sheds = list;
    (this.delta || (this.delta = {})).y = list;
  }
  roomIn(s) {
    return SHED_ROOM - this.animals.filter((a) => a.home === s.id).length;
  }
  // Gives homeless animals a place in any coop or barn that suits them
  houseAll() {
    for (const s of this.sheds) for (const a of this.animals) if (!a.home && SHEDS[s.k].kinds.includes(a.kind) && this.roomIn(s) > 0) {
      a.home = s.id;
      this.note("a", { ...a });
    }
  }
  room() {
    return MAX_ANIMALS + this.sheds.length * SHED_ROOM;
  }
  underGlass(x, y, z) {
    for (let dy = 1; dy <= 7; dy++) if (this.world.getBlock(x, y + dy, z) === B.GLASS) return true;
    return false;
  }
  // ---- one action. who = { trusted, x, y, z } (position is only checked when it's known)
  apply(a, who = { trusted: true }) {
    if (!a || typeof a.t !== "string") return no("huh");
    if (!who.trusted && !GUESTS_MAY.has(a.t)) return no("guest");
    const fn = Object.prototype.hasOwnProperty.call(ACTIONS, a.t) ? ACTIONS[a.t] : null;
    if (!fn) return no("huh");
    if ("x" in a || fn.spot) {
      if (!whole(a.x) || !whole(a.y) || !whole(a.z)) return no("huh");
      if (Number.isFinite(who.x) && Math.hypot(a.x + 0.5 - who.x, a.y - who.y, a.z + 0.5 - who.z) > 13) return no("far");
    }
    return fn(this, a, `${a.x},${a.y},${a.z}`, who) || { ok: true };
  }
  // ---- a new morning
  newDay() {
    const w = this.world;
    this.day++;
    if ((this.day - 1) % SEASON_DAYS === 0) this.seasonIdx = (this.seasonIdx + 1) % 4;
    this.minutes = 7 * 60 + 30;
    this.world.setDay(this.day);
    this.foes.clear();
    const report = { grown: 0, frosted: 0, watered: 0, kegs: 0, honey: 0, rain: false, dew: 0 };
    if (this.festival) this.setB(24, 9, 20, B.AIR);
    this.festival = this.day % SEASON_DAYS === 0;
    if (this.festival) this.setB(24, 9, 20, B.FESTIVAL_BOOTH);
    for (const [k, keg] of this.kegs) if (keg.item && !keg.ready) {
      this.setKeg(k, { ...keg, ready: true });
      report.kegs++;
    }
    for (const [k] of this.hives) {
      this.setHive(k, { ready: true });
      report.honey++;
    }
    for (const an of this.animals) {
      an.readyDrop = true;
      an.pettedToday = false;
      this.note("a", { ...an });
    }
    for (const sl of this.slimes) {
      sl.alive = true;
      sl.hp = 2;
      this.note("s", { ...sl });
    }
    for (const [k] of this.traps) {
      const [x, , z] = k.split(",").map(Number), c2 = this.trapped(x, z);
      this.setTrap(k, c2);
      if (c2.item) report.traps = (report.traps || 0) + 1;
    }
    for (const [k, c2] of this.crops) {
      const [x, y, z] = k.split(",").map(Number);
      if (isTree(c2.id)) {
        const t = CROPS[c2.id];
        if (c2.stage < t.days - 1) {
          this.setCrop(k, { ...c2, stage: c2.stage + 1 });
          report.grown++;
        } else if (t.seasons.includes(this.seasonIdx) && c2.stage < t.days - 1 + MOST_FRUIT) {
          this.setCrop(k, { ...c2, stage: c2.stage + 1 });
          report.fruit = (report.fruit || 0) + 1;
        }
        continue;
      }
      const next = { ...c2, wateredToday: false };
      if (c2.wateredToday || w.getBlock(x, y - 1, z) === B.WET_TILLED) {
        if (CROPS[c2.id].season !== this.seasonIdx && !this.underGlass(x, y, z)) report.frosted++;
        else if (c2.stage < CROPS[c2.id].days) {
          next.stage++;
          report.grown++;
        }
      }
      this.setCrop(k, next);
    }
    for (const [k, c2] of this.crops) {
      if (c2.giant || c2.of || CROPS[c2.id].again || c2.stage < CROPS[c2.id].days) continue;
      const [x, y, z] = k.split(",").map(Number);
      if (hash3(x, this.day, z, w.seed + 5) > 0.3) continue;
      const all = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) all.push([`${x + a},${y},${z + b}`, a || b]);
      if (!all.every(([q]) => {
        const o = this.crops.get(q);
        return o && o.id === c2.id && !o.giant && !o.of && o.stage >= CROPS[o.id].days;
      })) continue;
      for (const [q, side] of all) this.setCrop(q, side ? { ...this.crops.get(q), of: k } : { ...c2, giant: true });
      report.giants = (report.giants || 0) + 1;
    }
    for (const [x, y, z] of w.all(B.WET_TILLED)) this.setB(x, y, z, B.TILLED);
    if (this.rainy()) {
      report.rain = true;
      for (const [x, y, z] of w.all(B.TILLED)) this.wet(x, y, z);
    } else if (this.blessed("garden")) {
      for (const [x, y, z] of w.all(B.TILLED)) if (this.crops.has(`${x},${y + 1},${z}`) && hash3(x, this.day, z, w.seed) < 0.4) {
        this.wet(x, y, z);
        report.dew++;
      }
    }
    for (const b in SPRAYS) for (const [x, y, z] of w.all(+b)) report.watered += this.sprinkle(x, y, z, SPRAYS[b]);
    const regrow = [];
    for (const e of w.edits.values()) for (const [i, id] of e.cells) {
      if (id !== B.DIRT) continue;
      const x = e.cx * 16 + (i & 15), z = e.cz * 16 + (i >> 4 & 15), y = (i >> 8) + Y_MIN;
      if (w.topAt(x, z) === y && w.getBlock(x, y + 1, z) === B.AIR && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => [-1, 0, 1].some((dy) => w.getBlock(x + dx, y + dy, z + dz) === B.GRASS))) regrow.push([x, y, z]);
    }
    for (const [x, y, z] of regrow) this.setB(x, y, z, B.GRASS);
    if (this.has("glass")) {
      for (const [x, y, z, b] of PROJECTS.glass.ground) if (b === B.TILLED && w.getBlock(x, y, z) === B.TILLED) this.wet(x, y, z);
    }
    this.thisWeek();
    this.noteWhen();
    return report;
  }
  // What a trap has in it this morning: something from that water, in that season. The rare ones are too clever for it
  trapped(x, z) {
    const where = waterAt(x, z), pool = Object.entries(FISH).filter(([, f]) => f.where.includes(where) && !f.rain && !f.hours && !f.level && f.odds > 1 && (!f.when || f.when.includes(this.seasonIdx))), seed = this.world.seed;
    let at = hash3(x, this.day, z, seed + 31) * pool.reduce((a, [, f]) => a + f.odds, 0);
    for (const [k, f] of pool) {
      at -= f.odds;
      if (at <= 0) return { item: k, n: k !== "boot" && hash3(z, this.day, x, seed + 32) < 0.35 ? 2 : 1 };
    }
    return { item: null, n: 0 };
  }
  sprinkle(x, y, z, r = 1) {
    let n = 0;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      const b = this.world.getBlock(x + dx, y - 1, z + dz);
      if (b !== B.TILLED && b !== B.WET_TILLED) continue;
      this.wet(x + dx, y - 1, z + dz);
      n++;
    }
    return n;
  }
  wet(x, y, z) {
    this.setB(x, y, z, B.WET_TILLED);
    const k = `${x},${y + 1},${z}`, c2 = this.crops.get(k);
    if (c2 && !c2.wateredToday) this.setCrop(k, { ...c2, wateredToday: true });
  }
  // Water beside or above a new hole flows in and drops to the bottom
  letWaterIn(x, y, z) {
    const w = this.world;
    if (![[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([dx, dy, dz]) => w.getBlock(x + dx, y + dy, z + dz) === B.WATER)) return;
    for (let n = 0; n < 24 && w.getBlock(x, y - n, z) === B.AIR; n++) this.setB(x, y - n, z, B.WATER);
  }
};
var ACTIONS = {
  dig(v, { x, y, z, lv }, key, who) {
    const w = v.world, block = w.getBlock(x, y, z);
    if (block === B.AIR || block === B.WATER) return no("gone");
    if (!w.canEdit(x, y, z)) return no(placeOf(x, z) === "cove" ? "cove" : "bottom");
    if (v.townLand(x, y, z)) return no("town");
    if (FIXTURES.has(block) || FIXTURES.has(w.getBlock(x, y + 1, z))) return no("fixture");
    {
      const c2 = v.crops.get(`${x},${y + 1},${z}`);
      if (c2 && (c2.giant || c2.of)) return no("giant");
    }
    const got = { inv: {}, pack: {} }, tree = block === B.WOOD ? w.treeAt(x, y, z) : null;
    let note = null;
    if (ORE[block]) v.tally("ore", 1, who.name);
    if (ORE[block]) got.pack[ORE[block]] = (lv >= 2 ? 2 : 1) + (v.blessed("deep") ? 1 : 0);
    else if (block === B.WOOD) got.inv.planks = tree ? 4 : 2;
    else if (block === B.CRYSTAL) got.pack[themeOf(floorOf(z)).gem] = 1;
    else if (block === B.GLOWCAP) got.pack.glowcap = 1;
    else if (DIG_GIVES[block]) got.inv[DIG_GIVES[block]] = 1;
    if (tree) note = "tree";
    if (block === B.CHEST) {
      const c2 = v.chests.get(key);
      if (c2 && Object.keys(c2.items).length) return no("chestfull");
      v.setChest(key, null);
    }
    if (block === B.BEEHIVE) {
      const h = v.hives.get(key);
      if (h && h.ready) {
        got.pack.honey = 1;
        note = "honey";
      }
      v.setHive(key, null);
    }
    if (block === B.KEG) {
      const k = v.kegs.get(key);
      if (k && k.ready) {
        got.pack.artisan = 1;
        note = "brew";
      } else if (k && k.item) {
        got.pack[k.item] = 1;
        note = "unbrew";
      }
      v.setKeg(key, null);
    }
    if (block === B.TRAP) {
      const t = v.traps.get(key);
      if (t && t.item) {
        got.pack[t.item] = t.n;
        note = "trap";
      }
      v.setTrap(key, null);
    }
    if (v.spins.has(key)) v.setSpin(key, 0);
    const above = `${x},${y + 1},${z}`;
    if (v.crops.has(above)) {
      const c2 = v.crops.get(above);
      if (isTree(c2.id)) {
        got.inv["s_" + c2.id] = 1;
        note = "sapling";
      }
      v.setCrop(above, null);
    }
    if (tree) {
      v.setB(x, tree.y, z, B.AIR);
      v.setB(x, tree.y + 1, z, B.AIR);
    } else {
      v.setB(x, y, z, B.AIR);
      v.letWaterIn(x, y, z);
    }
    return { ok: true, got, note, block };
  },
  place(v, { x, y, z, i, r }, key, who) {
    const w = v.world, id = Object.prototype.hasOwnProperty.call(BUILDS, i) ? BUILDS[i] : 0, now = w.getBlock(x, y, z);
    if (!id) return no("huh");
    if (placeOf(x, z) === "burrow" && !IN_BURROW.has(i)) return no("burrow");
    if (placeOf(x, z) === "cove") return no("cove");
    if (!w.canEdit(x, y, z) || now !== B.AIR && now !== B.WATER || v.crops.has(key)) return no("taken");
    if (v.townLand(x, y, z)) return no("town");
    if (id === B.TRAP) {
      if (now !== B.AIR || w.getBlock(x, y - 1, z) !== B.WATER || placeOf(x, z) !== "valley") return no("dry");
      if (siteAt(v.town, x, z)) return no("town");
      if (v.traps.size >= MAX_TRAPS) return no("traps");
      v.setTrap(key, { item: null, n: 0 });
    }
    if (id === B.BEEHIVE && v.hives.size >= MAX_HIVES || id === B.KEG && v.kegs.size >= MAX_KEGS) return no(id === B.KEG ? "kegs" : "hives");
    v.setB(x, y, z, id);
    v.tally("build", 1, who.name);
    let n = 0;
    if (SPINS.has(id) && (r === 1 || r === 2 || r === 3)) v.setSpin(key, r);
    if (SPRAYS[id]) n = v.sprinkle(x, y, z, SPRAYS[id]);
    if (id === B.BEEHIVE) v.setHive(key, { ready: false });
    if (id === B.KEG) v.setKeg(key, { item: null, ready: false });
    if (id === B.CHEST) v.setChest(key, { items: {} });
    let covers = false;
    if (id === B.GLASS) {
      for (let dy = 1; dy <= 7; dy++) if (v.crops.has(`${x},${y - dy},${z}`)) covers = true;
    }
    return { ok: true, n, covers };
  },
  till(v, { x, y, z }) {
    if (v.townLand(x, y, z)) return no("town");
    const b = v.world.getBlock(x, y, z);
    if (b !== B.GRASS && b !== B.DIRT) return no("gone");
    if (!v.world.canEdit(x, y, z)) return no(placeOf(x, z) === "cove" ? "cove" : "bottom");
    if (placeOf(x, z) === "burrow") return no("burrow");
    if (v.world.getBlock(x, y + 1, z) !== B.AIR || v.crops.has(`${x},${y + 1},${z}`)) return no("taken");
    v.setB(x, y, z, B.TILLED);
  },
  water(v, { x, y, z, lv }) {
    let n = 0;
    for (const [dx, dz] of LEVEL_TILES[lv] || LEVEL_TILES[1]) {
      const b = v.world.getBlock(x + dx, y, z + dz);
      if (b === B.TILLED || b === B.WET_TILLED) {
        v.wet(x + dx, y, z + dz);
        n++;
      }
    }
    if (!n) return no("gone");
  },
  plant(v, { x, y, z, i }, _, who) {
    const b = v.world.getBlock(x, y, z), key = `${x},${y + 1},${z}`;
    if (typeof i === "string" && isTree(i)) {
      if (b !== B.GRASS && b !== B.DIRT) return no("grass");
      if (placeOf(x, z) !== "valley" || !v.world.canEdit(x, y, z)) return no("bottom");
      if (v.townLand(x, y, z)) return no("town");
      for (let u = 1; u <= 3; u++) if (v.world.getBlock(x, y + u, z) !== B.AIR) return no("taken");
      if (v.crops.has(key)) return no("taken");
      for (let a = -1; a <= 1; a++) for (let c2 = -1; c2 <= 1; c2++) for (let u = 0; u <= 2; u++) {
        const o = v.crops.get(`${x + a},${y + u},${z + c2}`);
        if (o && isTree(o.id) || v.world.getBlock(x + a, y + u, z + c2) === B.WOOD) return no("crowded");
      }
      v.setCrop(key, { id: i, stage: 0, wateredToday: false });
      v.tally("plant", 1, who.name);
      return { ok: true, tree: true };
    }
    if (b !== B.TILLED && b !== B.WET_TILLED) return no("gone");
    if (v.crops.has(key) || v.world.getBlock(x, y + 1, z) !== B.AIR) return no("taken");
    const crop = i == null ? SEASON_CROPS[v.seasonIdx] : i;
    if (typeof crop !== "string" || !Object.prototype.hasOwnProperty.call(CROPS, crop)) return no("huh");
    if (CROPS[crop].season !== v.seasonIdx && !v.underGlass(x, y + 1, z)) return no("season");
    v.setCrop(key, { id: crop, stage: 0, wateredToday: b === B.WET_TILLED });
    v.tally("plant", 1, who.name);
    return { ok: true, covers: v.underGlass(x, y + 1, z) };
  },
  harvest(v, { x, y, z }, key, who) {
    const c2 = v.crops.get(key);
    if (!c2) return no("gone");
    if (c2.giant || c2.of) return no("giant");
    const def = CROPS[c2.id];
    if (c2.stage < def.days) return no("unripe");
    if (def.tree) {
      const got = c2.stage - def.days + 1;
      v.setCrop(key, { ...c2, stage: def.days - 1 });
      v.tally("harvest", got, who.name);
      return { ok: true, got: { pack: { [c2.id]: got } }, crop: c2.id, n: got, tree: true };
    }
    const n = v.hasNear(x, y, z, B.SCARECROW, 3) ? 2 : 1;
    v.setCrop(key, def.again ? { ...c2, stage: def.days - def.again } : null);
    v.tally("harvest", 1, who.name);
    return { ok: true, got: { pack: { [c2.id]: n } }, crop: c2.id, n };
  },
  trap(v, { x, y, z }, key) {
    const t = v.traps.get(key);
    if (!t || !t.item || v.world.getBlock(x, y, z) !== B.TRAP) return no("gone");
    v.setTrap(key, { item: null, n: 0 });
    return { ok: true, got: { pack: { [t.item]: t.n } }, item: t.item, n: t.n };
  },
  keg(v, { x, y, z, i }, key) {
    if (v.world.getBlock(x, y, z) !== B.KEG) return no("gone");
    const k = v.kegs.get(key) || { item: null, ready: false };
    if (i == null) {
      if (!k.ready) return no("gone");
      v.setKeg(key, { item: null, ready: false });
      return { ok: true, got: { pack: { artisan: 1 } } };
    }
    if (k.item || typeof i !== "string" || !brewable(i)) return no("taken");
    v.setKeg(key, { item: i, ready: false });
  },
  hive(v, { x, y, z }, key) {
    const h = v.hives.get(key);
    if (!h || !h.ready || v.world.getBlock(x, y, z) !== B.BEEHIVE) return no("gone");
    v.setHive(key, { ready: false });
    return { ok: true, got: { pack: { honey: 1 } } };
  },
  pet(v, { id }, _, who) {
    const an = v.animals.find((q) => q.id === id);
    if (!an) return no("gone");
    if (!an.readyDrop && an.pettedToday) return no("petted");
    const item2 = ANIMALS[an.kind].gives, n = an.readyDrop ? v.world.all(B.COOP).length ? 2 : 1 : 0, first = !an.pettedToday;
    an.readyDrop = false;
    if (first) {
      an.pettedToday = true;
      an.hearts = Math.min(5, an.hearts + 1);
      v.tally("care", 1, who.name);
    }
    v.note("a", { ...an });
    return { ok: true, got: n ? { pack: { [item2]: n } } : null, item: item2, n, first };
  },
  // Everything a coop or barn's animals made overnight, all at once. Quick, but the extra one from a Nest House is only for patting them yourself
  gather(v, { id }) {
    const s = v.sheds.find((q) => q.id === id);
    if (!s) return no("gone");
    const each = 1, pack = {};
    for (const an of v.animals) if (an.home === id && an.readyDrop) {
      an.readyDrop = false;
      const k = ANIMALS[an.kind].gives;
      pack[k] = (pack[k] || 0) + each;
      v.note("a", { ...an });
    }
    if (!Object.keys(pack).length) return no("basket");
    return { ok: true, got: { pack }, all: pack };
  },
  // Putting up a coop or barn, and taking one down again (half the wood and stone comes back)
  shed(v, { k, x, z, r }, _, who) {
    if (typeof k !== "string" || !Object.prototype.hasOwnProperty.call(SHEDS, k) || !whole(x) || !whole(z) || !whole(r) || r < 0 || r > 3) return no("huh");
    if (Number.isFinite(who.x) && Math.hypot(x - who.x, z - who.z) > 16) return no("far");
    const fit = v.shedFits(k, x, z, r);
    if (!fit.ok) return no(fit.why);
    let n = 1;
    while (v.sheds.some((s2) => s2.id === "h" + n)) n++;
    const s = { id: "h" + n, k, x, y: fit.y, z, r };
    const [w, d] = shedSize(k, r);
    for (let a = x; a < x + w; a++) for (let c2 = z; c2 < z + d; c2++) {
      let t = 46;
      while (t > Y_MIN && v.world.getBlock(a, t, c2) === B.AIR) t--;
      for (let y = t; y >= fit.y; y--) v.setB(a, y, c2, B.AIR);
      for (let y = t + 1; y < fit.y - 1; y++) v.setB(a, y, c2, B.COBBLE);
      v.setB(a, fit.y - 1, c2, B.GRASS);
    }
    for (const [a, b, c2, id] of shedBlocks(s)) v.setB(a, b, c2, id);
    v.setSheds([...v.sheds, s]);
    v.houseAll();
    return { ok: true, id: s.id };
  },
  unshed(v, { id }) {
    const s = v.sheds.find((q) => q.id === id);
    if (!s) return no("gone");
    for (const [a, b, c2] of shedBlocks(s)) v.setB(a, b, c2, b < s.y ? B.GRASS : B.AIR);
    v.setSheds(v.sheds.filter((q) => q !== s));
    for (const an of v.animals) if (an.home === id) {
      an.home = "";
      v.note("a", { ...an });
    }
    v.houseAll();
    return { ok: true, got: { inv: Object.fromEntries(Object.entries(SHEDS[s.k].needs).filter(([k]) => k !== "$").map(([k, n]) => [k, Math.floor(n / 2)])) } };
  },
  slime(v, { id, lv }) {
    const s = v.slimes.find((q) => q.id === id);
    if (!s || !s.alive) return no("gone");
    s.hp -= lv >= 2 ? 2 : 1;
    if (s.hp <= 0) s.alive = false;
    v.note("s", { ...s });
    return { ok: true, popped: !s.alive, got: s.alive ? null : { pack: { jelly: 1, copper: 1 } } };
  },
  // Heaving a giant crop out of the ground. Slow going alone; quick when somebody else pulls at the same time. Everyone who helped gets a share
  heave(v, { x, y, z }, key, who) {
    const c2 = v.crops.get(key);
    if (!c2 || !c2.giant) return no("gone");
    if (who.guess) return { ok: true, left: -1 };
    const h = v.heaves.get(key) || { n: 0, by: {} }, now = Date.now(), me = who.uid || 0, others = Object.entries(h.by).filter(([u, t]) => +u !== me && now - t < 7e3).map(([u]) => +u);
    h.n += 1 + others.length * 2;
    h.by[me] = now;
    v.heaves.set(key, h);
    if (h.n < 9) return { ok: true, left: 9 - h.n, together: others.length > 0 };
    v.heaves.delete(key);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) v.setCrop(`${x + a},${y},${z + b}`, null);
    return { ok: true, popped: true, crop: c2.id, n: 14, got: { pack: { [c2.id]: 14 } }, share: Object.keys(h.by).map(Number).filter((u) => u !== me) };
  },
  // The best festival scores in the valley today
  score(v, { n }, key, who) {
    if (!v.festival || !whole(n) || n < 0 || n > 999) return no("huh");
    const name = who.name || "You", old = v.scores.day === v.day ? v.scores.list : [], mine = old.find((q) => q.n === name), list = [...old.filter((q) => q.n !== name), { n: name, s: Math.max(n, mine ? mine.s : 0) }].sort((a, b) => b.s - a.s).slice(0, 9);
    v.scores = { day: v.day, list };
    (v.delta || (v.delta = {})).g = v.scores;
  },
  gift(v, { i, n, to }) {
    if (!chestable(i) && i !== "chests" || !whole(n) || n < 1 || n > CHEST_MAX || !whole(to)) return no("huh");
  },
  // the server passes it on
  // Bonking something in the Burrow. Which ones there are comes from the day, so only how much puff they have left is kept
  bonk(v, { id, lv }, key, who) {
    const m = /^(\d{1,2}):(\d)$/.exec(String(id)), n = m ? +m[1] : 0;
    if (n < 1 || n > 20) return no("huh");
    const foe = floorPlan(v.world.seed, v.day, n).foes[+m[2]];
    if (!foe) return no("huh");
    if (Number.isFinite(who.x) && (placeOf(who.x, who.z) !== "burrow" || floorOf(who.z) !== n)) return no("far");
    let hp = v.foes.has(id) ? v.foes.get(id) : foe.hp;
    if (hp <= 0) return no("gone");
    hp = Math.max(0, hp - damage(lv));
    v.foes.set(id, hp);
    v.note("f", [id, hp]);
    if (hp) return { ok: true, hp };
    v.tally("bonk", 1, who.name);
    const luck = hash3(n, v.day, +m[2], v.world.seed + 71), ore = n > 12 ? "gold" : n > 5 ? "iron" : "copper", got = { slime: ["pack", "jelly", 1], mole: ["pack", ore, 2], bat: ["pack", "velvet", 1], cap: ["pack", "glowcap", 2], crab: luck < 0.4 ? ["pack", themeOf(n).gem, 1] : ["inv", "cobble", 5], wisp: ["pack", "wisplight", 1] }[foe.kind];
    return { ok: true, hp: 0, popped: true, kind: foe.kind, got: { [got[0]]: { [got[1]]: got[2] } }, item: got[1], n: got[2] };
  },
  animal(v, { kind }) {
    if (typeof kind !== "string" || !Object.prototype.hasOwnProperty.call(ANIMALS, kind)) return no("huh");
    if (v.animals.length >= v.room()) return no("full");
    let n = 1;
    while (v.animals.some((q) => q.id === "a" + n)) n++;
    const an = { id: "a" + n, kind, name: ANIMAL_NAMES[(v.animals.length - 2) % ANIMAL_NAMES.length] || "Pippin", hearts: 1, pettedToday: false, readyDrop: false };
    v.animals.push(an);
    v.note("a", { ...an });
    v.houseAll();
    return { ok: true, name: an.name };
  },
  put(v, { x, y, z, i, n }, key) {
    const c2 = v.chests.get(key);
    if (!c2 || v.world.getBlock(x, y, z) !== B.CHEST) return no("gone");
    if (!chestable(i) || !whole(n) || n < 1) return no("huh");
    const have = c2.items[i] || 0;
    if (have + n > CHEST_MAX) return no("full");
    v.setChest(key, { items: { ...c2.items, [i]: have + n } });
  },
  take(v, { x, y, z, i, n }, key) {
    const c2 = v.chests.get(key);
    if (!c2 || v.world.getBlock(x, y, z) !== B.CHEST) return no("gone");
    if (!chestable(i) || !whole(n) || n < 1 || (c2.items[i] || 0) < n) return no("gone");
    const items = { ...c2.items, [i]: c2.items[i] - n };
    if (!items[i]) delete items[i];
    v.setChest(key, { items });
    return { ok: true, raw: true, got: { [inBag(i) ? "pack" : "inv"]: { [i]: n } } };
  },
  // Giving something to the Old Turnip: it goes to the first project that still needs it
  offer(v, { b, i, n }) {
    if (typeof b !== "string" || !Object.prototype.hasOwnProperty.call(BUNDLES, b) || typeof i !== "string" || !item(i) || !whole(n) || n < 1) return no("huh");
    const need = Object.keys(BUNDLES[b].needs).find((g) => inGroup(i, g) && ((v.shrine[b] || {})[g] || 0) < BUNDLES[b].needs[g]);
    if (!need) return no("full");
    const have = (v.shrine[b] || {})[need] || 0;
    if (n > BUNDLES[b].needs[need] - have) return no("full");
    v.setShrine(b, { ...v.shrine[b], [need]: have + n });
    return { ok: true, need, finished: v.blessed(b) ? b : null };
  },
  // Bringing something for one of the town's buildings. It goes up a bit more each time
  chip(v, { b, i, n }) {
    if (typeof b !== "string" || !Object.prototype.hasOwnProperty.call(PROJECTS, b) || typeof i !== "string" || !whole(n) || n < 1) return no("huh");
    const p = PROJECTS[b];
    if (v.stars < p.stars) return no("stars");
    const was = v.town[b], need = Object.keys(p.needs).find((k) => k === i || item(i) && inGroup(i, k));
    if (!need) return no("huh");
    const have = (was || {})[need] || 0;
    if (n > p.needs[need] - have) return no("full");
    if (!was) {
      const at = v.inTheWay(b);
      if (at) return { ok: false, why: "intheway", at };
    }
    v.setTown(b, { ...was, [need]: have + n });
    v.raise(b);
    return { ok: true, need, finished: v.has(b) ? b : null };
  },
  // Your phone saying you caught, gathered or cooked something, for the team goals
  cheer(v, { k, n }, _, who) {
    if (!CHEERS.has(k) || !whole(n) || n < 1 || n > 3) return no("huh");
    v.tally(k, n, who.name);
  },
  // A sticker in the guest book. One each a day
  sign(v, { s }, _, who) {
    if (!whole(s) || !STICKERS[s]) return no("huh");
    const n = who.name || "You";
    v.book = [{ n, s, d: v.day }, ...v.book.filter((q) => q.n !== n || q.d !== v.day)].slice(0, 40);
    (v.delta || (v.delta = {})).q = v.book;
  },
  // Changing the farmhouse: a new wallpaper or floor, or the next size up
  home(v, { lv, wall, floor }) {
    const h = {};
    if (lv !== void 0) {
      if (lv !== v.home.lv + 1 || lv > HOUSE_SIZES.length) return no("huh");
      h.lv = lv;
    }
    if (wall !== void 0) {
      if (!whole(wall) || !WALLS[wall]) return no("huh");
      h.wall = wall;
    }
    if (floor !== void 0) {
      if (!whole(floor) || !FLOORS[floor]) return no("huh");
      h.floor = floor;
    }
    if (!Object.keys(h).length) return no("huh");
    v.setHome(h);
  },
  festival(v) {
    if (v.festival) return no("taken");
    v.festival = true;
    v.setB(24, 9, 20, B.FESTIVAL_BOOTH);
    v.noteWhen();
  }
};
for (const k of ["dig", "place", "till", "water", "plant", "harvest", "heave", "trap", "keg", "hive", "put", "take"]) ACTIONS[k].spot = true;

// src/js/critters.js
var DOGS = [["Biscuit", [0.86, 0.66, 0.42], [0.97, 0.9, 0.78]], ["Cocoa", [0.46, 0.31, 0.22], [0.8, 0.62, 0.44]], ["Snowy", [0.96, 0.95, 0.92], [1, 1, 1]], ["Pepper", [0.32, 0.32, 0.36], [0.92, 0.92, 0.92]], ["Ginger", [0.86, 0.5, 0.26], [0.98, 0.92, 0.82]], ["Smoke", [0.6, 0.62, 0.68], [0.94, 0.94, 0.95]]];
var CATS2 = [["Marmalade", [0.93, 0.6, 0.28], [1, 0.93, 0.82]], ["Soot", [0.2, 0.2, 0.24], [0.34, 0.34, 0.38]], ["Milk", [0.97, 0.95, 0.91], [1, 1, 1]], ["Ash", [0.6, 0.62, 0.67], [0.9, 0.9, 0.92]], ["Mitten", [0.3, 0.29, 0.31], [0.98, 0.98, 0.97]], ["Toast", [0.74, 0.56, 0.4], [0.96, 0.88, 0.76]]];
var PET_KINDS = { dog: ["\u{1F436}", "Dog", DOGS], cat: ["\u{1F431}", "Cat", CATS2] };
function readPet(t) {
  if (typeof t !== "string") return null;
  const [kind, col, ...n] = t.split(","), name = n.join(",").trim().slice(0, 14);
  return Object.prototype.hasOwnProperty.call(PET_KINDS, kind) && /^[0-5]$/.test(col) && name ? { kind, col: +col, name } : null;
}
var writePet = (p) => p ? `${p.kind},${p.col},${p.name}` : "";

// src/server/room.js
var MAX_ONLINE = 9;
var DAY = 864e5;
var PART = 6e5;
var KEEP_NEW = 6;
var KEEP_DAYS = 7;
var FLUSH_MS = 3e3;
var STUFF_MAX = 4e4;
var CHAT_KEEP = 25;
var tidy = (t, n) => String(t || "").replace(/\s+/g, " ").trim().slice(0, n);
var mild = (t) => t.split(" ").map((w) => isRude(w) ? "*".repeat(w.length) : w).join(" ");
var num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : 0));
var ValleyRoom = class {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.valley = null;
    this.dirty = /* @__PURE__ */ new Set();
    this.stateDirty = false;
    this.timer = null;
    this.use = { dor: 0, dos: 0 };
    this.lastBeat = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.sql.exec("CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS edits(k TEXT PRIMARY KEY, d TEXT)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS people(uid INTEGER PRIMARY KEY, d TEXT)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS backups(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER, day INTEGER, season INTEGER, why TEXT)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS backup_parts(id INTEGER, n INTEGER, d TEXT, PRIMARY KEY(id, n))");
  }
  // ---- storage
  get(k) {
    const r = [...this.sql.exec("SELECT v FROM kv WHERE k=?", k)][0];
    return r ? JSON.parse(r.v) : null;
  }
  set(k, v) {
    this.sql.exec("INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", k, JSON.stringify(v));
  }
  // ---- copies of the whole valley (land, chests, animals, town, and everyone's own things), so a bad day can be undone.
  // Taken each morning, when nobody's been in for a day, and just before going back to an older one. Made from what's stored, so they're exact
  backup(why) {
    const valley = this.get("valley");
    if (!valley) return 0;
    const text = JSON.stringify({ valley, clock: this.get("clock"), edits: [...this.sql.exec("SELECT k,d FROM edits")].map((r) => [r.k, r.d]), people: [...this.sql.exec("SELECT uid,d FROM people")].map((r) => [r.uid, r.d]) });
    this.sql.exec("INSERT INTO backups(at,day,season,why) VALUES(?,?,?,?)", Date.now(), valley.day, valley.season, why);
    const id = [...this.sql.exec("SELECT MAX(id) AS id FROM backups")][0].id;
    for (let at = 0, n = 0; at < text.length; n++) {
      let to = Math.min(text.length, at + PART);
      const c2 = text.charCodeAt(to);
      if (c2 >= 56320 && c2 <= 57343) to--;
      this.sql.exec("INSERT INTO backup_parts(id,n,d) VALUES(?,?,?)", id, n, text.slice(at, to));
      at = to;
    }
    const all = this.backups(), days = /* @__PURE__ */ new Set();
    all.forEach((b, i) => {
      const d = Math.floor(b.at / DAY), last = !days.has(d);
      days.add(d);
      if (i >= KEEP_NEW && !(last && Date.now() - b.at < KEEP_DAYS * DAY)) {
        this.sql.exec("DELETE FROM backups WHERE id=?", b.id);
        this.sql.exec("DELETE FROM backup_parts WHERE id=?", b.id);
      }
    });
    return id;
  }
  backups() {
    return [...this.sql.exec("SELECT id,at,day,season,why FROM backups ORDER BY id DESC")].map((r) => ({ id: r.id, at: r.at, day: r.day, season: r.season, why: r.why }));
  }
  // Puts the valley back as it was. Everyone keeps their own bag and gold unless `bags` is set. Everybody comes back in fresh
  rollBack(id, bags) {
    const parts = [...this.sql.exec("SELECT d FROM backup_parts WHERE id=? ORDER BY n", id)].map((r) => r.d);
    if (!parts.length) return false;
    let old;
    try {
      old = JSON.parse(parts.join(""));
    } catch (_) {
      return false;
    }
    if (!old.valley || !Array.isArray(old.edits)) return false;
    if (this.valley) this.flush();
    this.backup("before");
    clearTimeout(this.timer);
    this.timer = null;
    this.dirty.clear();
    this.stateDirty = false;
    this.sql.exec("DELETE FROM edits WHERE 1");
    for (const [k, d] of old.edits) this.sql.exec("INSERT INTO edits(k,d) VALUES(?,?)", k, d);
    this.set("valley", old.valley);
    this.set("clock", { minutes: old.clock && old.clock.minutes || old.valley.minutes || 480, at: 0 });
    if (bags) for (const [uid, d] of old.people || []) this.sql.exec("INSERT INTO people(uid,d) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET d=excluded.d", uid, d);
    for (const q of this.here()) {
      q.ws.serializeAttachment({ ...q.p, gone: true });
      this.send(q.ws, { t: "back", bags: !!bags });
      try {
        q.ws.close(4005, "back");
      } catch (_) {
      }
    }
    this.valley = null;
    return true;
  }
  // Brings the valley into memory (the first time, or after Cloudflare put a quiet valley to sleep)
  open(seed) {
    if (this.valley) return;
    const saved = this.get("valley"), last = saved && this.backups()[0];
    if (saved && (!last || Date.now() - last.at > DAY * 0.8)) {
      try {
        this.backup("open");
      } catch (e) {
        console.error("backup", e);
      }
    }
    const v = new Valley(saved ? saved.seed : seed);
    if (saved) v.fromSave(saved, [...this.sql.exec("SELECT d FROM edits")].map((r) => JSON.parse(r.d)));
    if (v.moved) {
      for (const e of v.world.edits.values()) this.dirty.add(e.cx + "," + e.cz);
      this.stateDirty = true;
      this.later();
    }
    this.valley = v;
    this.chat = this.get("chat") || [];
    this.clock = this.get("clock") || { minutes: v.minutes, at: 0 };
    if (this.clock.at && !this.here().length) this.clock.at = 0;
    v.world.onChange = (x, y, z) => {
      this.dirty.add((x >> 4) + "," + (z >> 4));
      this.later();
    };
    if (!saved) {
      this.stateDirty = true;
      this.flush();
    }
  }
  minutes() {
    const c2 = this.clock;
    return (c2.minutes + (c2.at ? (Date.now() - c2.at) / 1e3 * MINUTES_PER_SECOND : 0)) % 1440;
  }
  setClock(minutes, running) {
    this.clock = { minutes, at: running ? Date.now() : 0 };
    this.set("clock", this.clock);
    this.valley.minutes = minutes;
  }
  later() {
    if (!this.timer) this.timer = setTimeout(() => this.flush(), FLUSH_MS);
  }
  flush() {
    clearTimeout(this.timer);
    this.timer = null;
    if (!this.valley) return;
    const w = this.valley.world;
    if (this.dirty.size) {
      for (const e of w.edits.values()) {
        const k = e.cx + "," + e.cz;
        if (this.dirty.has(k)) this.sql.exec("INSERT INTO edits(k,d) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET d=excluded.d", k, JSON.stringify([e.cx, e.cz, [...e.cells].flat()]));
      }
      this.dirty.clear();
    }
    if (this.stateDirty) {
      this.valley.minutes = this.minutes();
      this.set("valley", this.valley.toSave());
      this.stateDirty = false;
    }
    if (w.chunks.size > 500) for (const c2 of [...w.chunks.values()]) w.forget(c2.cx, c2.cz);
    if (this.clock.at) this.setClock(this.minutes(), true);
    this.countUse();
  }
  countUse() {
    const { dor, dos } = this.use;
    if (!this.env.DB || dor < 5 && dos < 5) return;
    this.use = { dor: 0, dos: 0 };
    const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), q = "INSERT INTO usage(day,k,n) VALUES(?,?,?) ON CONFLICT(day,k) DO UPDATE SET n=n+excluded.n";
    this.ctx.waitUntil(this.env.DB.batch([["dor", dor], ["dos", dos]].map(([k, n]) => this.env.DB.prepare(q).bind(day, k, Math.round(n * 100) / 100))).catch(() => {
    }));
  }
  beat() {
    const now = Date.now();
    this.use.dor += 0.05;
    this.use.dos += Math.min(10, (now - this.lastBeat) / 1e3) * 0.128;
    this.lastBeat = now;
  }
  // ---- people
  who(ws) {
    try {
      return ws.deserializeAttachment();
    } catch (_) {
      return null;
    }
  }
  here() {
    return this.ctx.getWebSockets().map((ws) => ({ ws, p: this.who(ws) })).filter((q) => q.p && !q.p.gone && q.ws.readyState <= 1);
  }
  send(ws, o) {
    try {
      ws.send(typeof o === "string" ? o : JSON.stringify(o));
    } catch (_) {
    }
  }
  all(o, except) {
    const t = JSON.stringify(o);
    for (const q of this.here()) if (q.ws !== except) this.send(q.ws, t);
  }
  card(p) {
    return { u: p.uid, n: p.name, l: p.look || 0, p: p.at || null, z: !!p.asleep, r: p.role, e: p.pet || "", v: p.visit ? 1 : 0 };
  }
  petOf(d) {
    const l = d && d.life && d.life.pet, q = l && readPet(`${l.kind},${l.col},${tidy(l.name, 14)}`);
    return q ? writePet({ ...q, name: mild(q.name) }) : "";
  }
  async fetch(req) {
    const h = req.headers, path = new URL(req.url).pathname;
    if (path === "/ws") {
      const p = { uid: +h.get("x-uid"), name: decodeURIComponent(h.get("x-name")), role: +h.get("x-role"), look: 0, at: null, asleep: false };
      if (h.get("x-visit")) p.visit = true;
      this.open(+h.get("x-seed"));
      const old = this.here().filter((q) => q.p.uid === p.uid);
      if (!old.length && this.here().length >= (p.visit ? MAX_ONLINE - 2 : MAX_ONLINE)) return new Response("full", { status: 409 });
      for (const q of old) {
        q.ws.serializeAttachment({ ...q.p, gone: true });
        try {
          q.ws.close(4001, "elsewhere");
        } catch (_) {
        }
      }
      const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]];
      this.ctx.acceptWebSocket(server);
      if (!this.clock.at) this.setClock(this.minutes(), true);
      const stuff = p.visit ? null : [...this.sql.exec("SELECT d FROM people WHERE uid=?", p.uid)][0];
      const own = cleanLook(h.get("x-look") || 0);
      if (isMade(own)) p.look = own;
      else if (stuff) {
        try {
          p.look = cleanLook(JSON.parse(stuff.d).look);
        } catch (_) {
        }
      }
      if (stuff) {
        try {
          p.pet = this.petOf(JSON.parse(stuff.d));
        } catch (_) {
        }
      }
      server.serializeAttachment(p);
      this.beat();
      const v = this.valley;
      v.minutes = this.minutes();
      const { seed, gen, ...rest } = v.toSave();
      this.send(server, { t: "hi", build: "ed7aeed7be", you: p.uid, role: p.role, visit: !!p.visit, now: Date.now(), seed, gen, valley: rest, stuff: stuff ? JSON.parse(stuff.d) : null, look: isMade(own) ? own : null, slimes: v.slimes, people: this.here().filter((q) => q.p.uid !== p.uid).map((q) => this.card(q.p)), chat: this.chat });
      let part = [], size = 0;
      for (const e of v.world.edits.values()) {
        const one = [e.cx, e.cz, [...e.cells].flat()];
        part.push(one);
        size += one[2].length;
        if (size > 24e3) {
          this.send(server, { t: "land", l: part });
          part = [];
          size = 0;
        }
      }
      this.send(server, { t: "land", l: part, end: true });
      const box = this.get("post" + p.uid);
      if (box) {
        this.sql.exec("DELETE FROM kv WHERE k=?", "post" + p.uid);
        for (const g of box) this.send(server, g);
      }
      this.all({ t: "in", p: this.card(p) }, server);
      this.tellBeds();
      return new Response(null, { status: 101, webSocket: client, headers: { "sec-websocket-protocol": "tb" } });
    }
    if (path === "/role") {
      const { uid, role, wipe } = await req.json();
      if (wipe) this.sql.exec("DELETE FROM people WHERE uid=?", uid);
      for (const q of this.here()) if (q.p.uid === uid) {
        if (role == null) {
          q.ws.serializeAttachment({ ...q.p, gone: true });
          this.send(q.ws, { t: "out" });
          try {
            q.ws.close(4003, "removed");
          } catch (_) {
          }
          this.gone(q.p);
        } else {
          q.ws.serializeAttachment({ ...q.p, role });
          this.send(q.ws, { t: "role", role });
          this.all({ t: "in", p: this.card({ ...q.p, role }) }, q.ws);
          this.tellBeds();
        }
      }
      return new Response("ok");
    }
    if (path === "/shut") {
      for (const q of this.here()) if (q.p.visit) {
        q.ws.serializeAttachment({ ...q.p, gone: true });
        this.send(q.ws, { t: "out" });
        try {
          q.ws.close(4004, "closed");
        } catch (_) {
        }
        this.gone(q.p);
      }
      return new Response("ok");
    }
    if (path === "/stuff") {
      const { uid, d } = await req.json(), was = [...this.sql.exec("SELECT d FROM people WHERE uid=?", uid)][0];
      if (d === void 0) return Response.json({ ok: true, d: was ? JSON.parse(was.d) : null });
      if (this.here().some((q) => q.p.uid === uid)) return Response.json({ busy: true });
      const text = d && typeof d === "object" && !Array.isArray(d) ? JSON.stringify(d) : "";
      if (!text || text.length > STUFF_MAX) return Response.json({ ok: false });
      this.sql.exec("INSERT INTO people(uid,d) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET d=excluded.d", uid, text);
      return Response.json({ ok: true });
    }
    if (path === "/backups") {
      const { id, bags } = await req.json();
      if (id === void 0) return Response.json({ list: this.backups() });
      return Response.json({ ok: this.rollBack(id, bags) });
    }
    if (path === "/online") return Response.json(this.here().map((q) => q.p.uid));
    if (path === "/delete") {
      for (const q of this.here()) {
        q.ws.serializeAttachment({ ...q.p, gone: true });
        this.send(q.ws, { t: "out" });
        try {
          q.ws.close(4003, "gone");
        } catch (_) {
        }
      }
      this.valley = null;
      clearTimeout(this.timer);
      this.timer = null;
      await this.ctx.storage.deleteAll();
      this.ctx.abort && setTimeout(() => this.ctx.abort("deleted"), 100);
      return new Response("ok");
    }
    return new Response("?", { status: 404 });
  }
  webSocketMessage(ws, raw) {
    const p = this.who(ws);
    if (!p || p.gone || typeof raw !== "string" || raw.length > STUFF_MAX + 200) return;
    let m;
    try {
      m = JSON.parse(raw);
    } catch (_) {
      return;
    }
    if (!m || typeof m !== "object") return;
    this.open(1);
    this.beat();
    const keep = () => ws.serializeAttachment(p);
    if (m.t === "p") {
      if (!Array.isArray(m.p)) return;
      p.at = [num(m.p[0], -512, 4e3), num(m.p[1], -40, 80), num(m.p[2], -512, 1400), num(m.p[3], -1e4, 1e4), num(m.p[4], 0, 15) | 0, num(m.p[5], 0, 9) | 0];
      keep();
      this.all({ t: "p", u: p.uid, p: p.at }, ws);
    } else if (m.t === "a") {
      const spot = p.at ? { x: p.at[0], y: p.at[1], z: p.at[2] } : {};
      const tooFast = this.tooFast(p.uid), r = tooFast ? { ok: false, why: "fast" } : this.valley.apply(m.a, { trusted: p.role > 0, uid: p.uid, name: p.name, ...spot }), d = this.valley.takeDelta();
      if (d) {
        this.stateDirty = true;
        this.later();
        if (d.v) d.v.minutes = this.minutes();
        this.all({ t: "d", d, u: p.uid }, ws);
      }
      if (r.ok && m.a.t === "gift" && !this.gift(p, m.a.to, m.a.i, m.a.n)) {
        r.ok = false;
        r.why = "nobody";
      }
      for (const u of r.share || []) this.gift(p, u, r.crop, r.n, "giant");
      this.send(ws, { t: "r", n: m.n, r, d: d || void 0, fix: r.ok ? void 0 : this.valley.truthNear(m.a || {}) });
    } else if (m.t === "stuff") {
      if (!m.d || typeof m.d !== "object") return;
      const look = cleanLook(m.d.look);
      const pet = this.petOf(m.d);
      if (look !== p.look || pet !== (p.pet || "")) {
        p.look = look;
        p.pet = pet;
        keep();
        this.all({ t: "in", p: this.card(p) }, ws);
      }
      if (p.visit) return;
      if (!m.d.life) {
        const was = [...this.sql.exec("SELECT d FROM people WHERE uid=?", p.uid)][0], old = was && JSON.parse(was.d);
        if (old && old.life) m.d.life = old.life;
      }
      this.sql.exec("INSERT INTO people(uid,d) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET d=excluded.d", p.uid, JSON.stringify(m.d));
    } else if (m.t === "help") {
      for (const q of this.here()) if (q.p.uid === m.to) this.send(q.ws, { t: "help", u: p.uid, n: p.name });
    } else if (m.t === "say") {
      const now = Date.now(), text = mild(tidy(m.m, 140));
      if (!text || now - (p.said || 0) < 800) return;
      p.said = now;
      keep();
      const line = { n: p.name, u: p.uid, m: text, at: now };
      this.chat.push(line);
      if (this.chat.length > CHAT_KEEP) this.chat.shift();
      this.set("chat", this.chat);
      this.all({ t: "say", l: line });
    } else if (m.t === "bed") {
      p.asleep = !!m.on;
      keep();
      this.all({ t: "in", p: this.card(p) }, ws);
      const crew = this.crew();
      if (crew.length && crew.every((q) => q.p.asleep)) this.morning();
      else this.tellBeds();
    }
  }
  // Hands something over. If they aren't here it waits for them
  gift(from, to, i, n, why) {
    if (to === from.uid || !(chestable(i) || i === "chests")) return false;
    const g = { t: "gift", f: from.name, u: from.uid, i, n, why }, there = this.here().filter((q) => q.p.uid === to);
    if (there.length) {
      this.send(there[0].ws, g);
      return true;
    }
    if (![...this.sql.exec("SELECT uid FROM people WHERE uid=?", to)].length) return false;
    const box = this.get("post" + to) || [];
    if (box.length >= 60) return false;
    box.push(g);
    this.set("post" + to, box);
    return true;
  }
  // Everyone who counts toward ending the day: people who can build here, or everyone if none of them are on
  crew() {
    const all = this.here(), b = all.filter((q) => q.p.role > 0);
    return b.length ? b : [];
  }
  tellBeds() {
    const c2 = this.crew();
    this.all({ t: "bed", n: c2.filter((q) => q.p.asleep).length, of: c2.length });
  }
  morning() {
    const report = this.valley.newDay(), d = this.valley.takeDelta();
    this.sql.exec("DELETE FROM edits WHERE CAST(k AS INTEGER) >= 188");
    this.setClock(this.valley.minutes, true);
    this.stateDirty = true;
    for (const q of this.here()) if (q.p.asleep) q.ws.serializeAttachment({ ...q.p, asleep: false });
    this.all({ t: "day", d, report });
    this.flush();
    try {
      this.backup("morning");
    } catch (e) {
      console.error("backup", e);
    }
  }
  tooFast(uid) {
    const now = Date.now(), b = (this.pace || (this.pace = /* @__PURE__ */ new Map())).get(uid) || { n: 40, at: now };
    b.n = Math.min(40, b.n + (now - b.at) / 1e3 * 15);
    b.at = now;
    this.pace.set(uid, b);
    if (b.n < 1) return true;
    b.n--;
    return false;
  }
  gone(p) {
    if (this.here().some((q) => q.p.uid === p.uid)) return;
    this.all({ t: "off", u: p.uid });
    const crew = this.crew();
    if (!this.here().length) {
      this.setClock(this.minutes(), false);
      this.stateDirty = true;
      this.flush();
    } else if (crew.length && crew.every((q) => q.p.asleep)) this.morning();
    else this.tellBeds();
  }
  webSocketClose(ws) {
    try {
      ws.close();
    } catch (_) {
    }
    const p = this.who(ws);
    if (!p || p.gone) return;
    this.open(1);
    try {
      ws.serializeAttachment({ ...p, gone: true });
    } catch (_) {
    }
    this.gone(p);
  }
  webSocketError(ws) {
    this.webSocketClose(ws);
  }
};

// src/server/worker.js
var SCHEMA = [
  "CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL COLLATE NOCASE, salt TEXT NOT NULL, hash TEXT NOT NULL, rsalt TEXT, rhash TEXT, created INTEGER NOT NULL, fails INTEGER NOT NULL DEFAULT 0, lock_until INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS valleys(id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER NOT NULL, name TEXT NOT NULL, code TEXT UNIQUE NOT NULL, seed INTEGER NOT NULL, created INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS members(valley INTEGER NOT NULL, user_id INTEGER NOT NULL, role INTEGER NOT NULL, joined INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(valley, user_id))",
  "CREATE INDEX IF NOT EXISTS members_user ON members(user_id)",
  "CREATE TABLE IF NOT EXISTS looks(user_id INTEGER PRIMARY KEY, look TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS open_valleys(valley INTEGER PRIMARY KEY)",
  "CREATE TABLE IF NOT EXISTS usage(day TEXT NOT NULL, k TEXT NOT NULL, n REAL NOT NULL DEFAULT 0, PRIMARY KEY(day, k))",
  "CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, reporter TEXT, who TEXT, t TEXT)",
  "CREATE TABLE IF NOT EXISTS signups(k TEXT PRIMARY KEY, n INTEGER NOT NULL)"
];
var ROUNDS = 1e5;
var SESSION_DAYS = 90;
var MAX_VALLEYS = 3;
var MAX_JOINED = 20;
var MAX_PEOPLE = 9;
var SIGNUPS_A_DAY = 12;
var enc = new TextEncoder();
var hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
var randHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
var sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
async function pbkdf2(pass, salt) {
  const k = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: ROUNDS }, k, 256));
}
var same = (a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
var json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
var fail = (error, status = 400) => json({ error }, status);
var ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var letters = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => ABC[b % 32]).join("");
var plainCode = (c2) => String(c2 || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
var body = async (req) => {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? b : {};
  } catch (_) {
    return {};
  }
};
var ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  ready = true;
}
var hits = 0;
var hitsAt = 0;
function countHits(db, ctx) {
  hits++;
  const now = Date.now();
  if (now - hitsAt < 6e4 && hits < 200) return;
  const n = hits;
  hits = 0;
  hitsAt = now;
  ctx.waitUntil(db.prepare("INSERT INTO usage(day,k,n) VALUES(?,?,?) ON CONFLICT(day,k) DO UPDATE SET n=n+excluded.n").bind(new Date(now).toISOString().slice(0, 10), "req", n).run().catch(() => {
  }));
}
async function newSession(db, id) {
  const token = randHex(32);
  await db.prepare("INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)").bind(await sha256(token), id, Date.now() + SESSION_DAYS * 864e5).run();
  return token;
}
async function setRecovery(db, id) {
  const code = letters(16), salt = randHex(16);
  await db.prepare("UPDATE users SET rsalt=?,rhash=? WHERE id=?").bind(salt, await pbkdf2(code, salt), id).run();
  return code.match(/.{4}/g).join("-");
}
async function whoIs(db, token) {
  if (!/^[0-9a-f]{64}$/.test(token || "")) return null;
  const r = await db.prepare("SELECT u.id,u.name,s.expires FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?").bind(await sha256(token)).first();
  return r && r.expires > Date.now() ? r : null;
}
async function wrongTry(db, u) {
  const f = u.fails + 1;
  await db.prepare("UPDATE users SET fails=?,lock_until=? WHERE id=?").bind(f >= 5 ? 0 : f, f >= 5 ? Date.now() + 3e5 : 0, u.id).run();
}
var locked = (u) => u.lock_until > Date.now() ? fail("Too many tries. Wait a few minutes and try again.", 429) : null;
var room = (env, id) => env.VALLEYS.get(env.VALLEYS.idFromName("v" + id));
var tellRoom = (env, id, path, o) => room(env, id).fetch("https://room" + path, { method: "POST", body: JSON.stringify(o || {}) });
async function dropValley(db, env, id) {
  await tellRoom(env, id, "/delete");
  await db.batch([db.prepare("DELETE FROM members WHERE valley=?").bind(id), db.prepare("DELETE FROM open_valleys WHERE valley=?").bind(id), db.prepare("DELETE FROM valleys WHERE id=?").bind(id)]);
}
var OPEN_TO = "FROM open_valleys q JOIN valleys v ON v.id=q.valley JOIN users o ON o.id=v.owner WHERE v.owner IN (SELECT b.user_id FROM members a JOIN members b ON a.valley=b.valley WHERE a.user_id=?1) AND v.id NOT IN (SELECT valley FROM members WHERE user_id=?1)";
async function api(req, env, ctx, path) {
  const db = env.DB, M = req.method;
  await setup(db);
  countHits(db, ctx);
  if (path === "/api/health") return json({ ok: true, game: "turnip-bottom", build: "ed7aeed7be", live: !!env.VALLEYS });
  if (path === "/api/register" && M === "POST") {
    const b = await body(req), user = String(b.user || "").trim(), pass = String(b.pass || "");
    if (!/^[A-Za-z0-9_-]{3,16}$/.test(user)) return fail("Pick a name of 3 to 16 letters or numbers.");
    const bad = NameFilter.check(user);
    if (bad) return fail(bad);
    if (pass.length < 8 || pass.length > 200) return fail("Use a password of at least 8 characters.");
    const spot = (await sha256((req.headers.get("cf-connecting-ip") || "x") + "|turnip")).slice(0, 20) + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const s = await db.prepare("SELECT n FROM signups WHERE k=?").bind(spot).first();
    if (s && s.n >= SIGNUPS_A_DAY) return fail("Too many new accounts from here today. Try again tomorrow.", 429);
    if (await db.prepare("SELECT id FROM users WHERE name=?").bind(user).first()) return fail("That name is taken.", 409);
    const salt = randHex(16), r = await db.prepare("INSERT INTO users(name,salt,hash,created) VALUES(?,?,?,?)").bind(user, salt, await pbkdf2(pass, salt), Date.now()).run(), id = r.meta.last_row_id;
    await db.prepare("INSERT INTO signups(k,n) VALUES(?,1) ON CONFLICT(k) DO UPDATE SET n=n+1").bind(spot).run();
    return json({ token: await newSession(db, id), user, recovery: await setRecovery(db, id) });
  }
  if (path === "/api/login" && M === "POST") {
    const b = await body(req), u = await db.prepare("SELECT * FROM users WHERE name=?").bind(String(b.user || "").trim()).first();
    if (!u) return fail("Wrong name or password.", 401);
    const l = locked(u);
    if (l) return l;
    if (!same(await pbkdf2(String(b.pass || ""), u.salt), u.hash)) {
      await wrongTry(db, u);
      return fail("Wrong name or password.", 401);
    }
    await db.batch([db.prepare("UPDATE users SET fails=0,lock_until=0 WHERE id=?").bind(u.id), db.prepare("DELETE FROM sessions WHERE user_id=? AND expires<?").bind(u.id, Date.now())]);
    return json({ token: await newSession(db, u.id), user: u.name });
  }
  if (path === "/api/reset" && M === "POST") {
    const b = await body(req), pass = String(b.pass || ""), u = await db.prepare("SELECT * FROM users WHERE name=?").bind(String(b.user || "").trim()).first();
    if (!u || !u.rhash) return fail("That name and recovery code don't match.", 401);
    const l = locked(u);
    if (l) return l;
    if (!same(await pbkdf2(plainCode(b.code), u.rsalt), u.rhash)) {
      await wrongTry(db, u);
      return fail("That name and recovery code don't match.", 401);
    }
    if (pass.length < 8 || pass.length > 200) return fail("Use a password of at least 8 characters.");
    const salt = randHex(16);
    await db.batch([db.prepare("UPDATE users SET salt=?,hash=?,fails=0,lock_until=0 WHERE id=?").bind(salt, await pbkdf2(pass, salt), u.id), db.prepare("DELETE FROM sessions WHERE user_id=?").bind(u.id)]);
    return json({ token: await newSession(db, u.id), user: u.name, recovery: await setRecovery(db, u.id) });
  }
  const live = path.match(/^\/api\/valleys\/(\d+)\/ws$/);
  const token = live ? (req.headers.get("sec-websocket-protocol") || "").split(",").map((s) => s.trim())[1] : (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const me = await whoIs(db, token);
  if (!me) return fail("Please sign in.", 401);
  if (live) {
    if ((req.headers.get("upgrade") || "").toLowerCase() !== "websocket") return fail("This address is for the game.", 426);
    let visit = false;
    const id = +live[1];
    let m = await db.prepare("SELECT m.role,v.seed,l.look FROM members m JOIN valleys v ON v.id=m.valley LEFT JOIN looks l ON l.user_id=m.user_id WHERE m.valley=? AND m.user_id=?").bind(id, me.id).first();
    if (!m) {
      m = await db.prepare(`SELECT 0 AS role,v.seed,(SELECT look FROM looks WHERE user_id=?1) AS look ${OPEN_TO} AND v.id=?2`).bind(me.id, id).first();
      visit = true;
    }
    if (!m) return fail("You're not part of that valley.", 403);
    if (!visit) ctx.waitUntil(db.prepare("UPDATE members SET seen=? WHERE valley=? AND user_id=?").bind(Date.now(), id, me.id).run());
    const h = new Headers(req.headers);
    h.delete("sec-websocket-protocol");
    h.set("x-uid", me.id);
    h.set("x-name", encodeURIComponent(me.name));
    h.set("x-role", m.role);
    h.set("x-seed", m.seed);
    h.set("x-look", m.look || "");
    h.set("x-visit", visit ? "1" : "");
    return room(env, id).fetch(new Request("https://room/ws", { headers: h }));
  }
  const isAdmin = async () => {
    const names = String(env.ADMIN || "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
    return names.length ? names.includes(me.name.toLowerCase()) : (await db.prepare("SELECT MIN(id) AS id FROM users").first()).id === me.id;
  };
  if (path === "/api/me") return json({ user: me.name, id: me.id, admin: await isAdmin() });
  if (path === "/api/logout" && M === "POST") {
    await db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
    return json({ ok: true });
  }
  if (path === "/api/look" && M === "POST") {
    const look = cleanLook((await body(req)).look);
    if (!isMade(look)) return fail("That look didn't work.");
    await db.prepare("INSERT INTO looks(user_id,look) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET look=excluded.look").bind(me.id, look).run();
    return json({ ok: true });
  }
  if (path === "/api/recovery" && M === "POST") return json({ recovery: await setRecovery(db, me.id) });
  if (path === "/api/account/delete" && M === "POST") {
    const b = await body(req), u = await db.prepare("SELECT * FROM users WHERE id=?").bind(me.id).first();
    const l = locked(u);
    if (l) return l;
    if (!same(await pbkdf2(String(b.pass || ""), u.salt), u.hash)) {
      await wrongTry(db, u);
      return fail("Wrong password.", 403);
    }
    for (const v of (await db.prepare("SELECT id FROM valleys WHERE owner=?").bind(me.id).all()).results) await dropValley(db, env, v.id);
    for (const m of (await db.prepare("SELECT valley FROM members WHERE user_id=?").bind(me.id).all()).results) await tellRoom(env, m.valley, "/role", { uid: me.id, role: null, wipe: true });
    await db.batch([db.prepare("DELETE FROM members WHERE user_id=?").bind(me.id), db.prepare("DELETE FROM sessions WHERE user_id=?").bind(me.id), db.prepare("DELETE FROM looks WHERE user_id=?").bind(me.id), db.prepare("DELETE FROM users WHERE id=?").bind(me.id)]);
    return json({ ok: true });
  }
  if (path === "/api/valleys" && M === "GET") {
    const r = await db.prepare("SELECT v.id,v.name,m.role,o.name AS owner,(SELECT COUNT(*) FROM members q WHERE q.valley=v.id) AS people FROM members m JOIN valleys v ON v.id=m.valley JOIN users o ON o.id=v.owner WHERE m.user_id=? ORDER BY m.seen DESC,v.id DESC").bind(me.id).all();
    const mine = await db.prepare("SELECT look FROM looks WHERE user_id=?").bind(me.id).first();
    return json({ admin: await isAdmin(), look: mine ? mine.look : null, valleys: r.results, canMake: r.results.filter((v) => v.role === 2).length < MAX_VALLEYS });
  }
  if (path === "/api/visits" && M === "GET") return json({ valleys: (await db.prepare(`SELECT v.id,v.name,o.name AS owner,v.owner AS uid,(SELECT MAX(seen) FROM members WHERE valley=v.id) AS seen ${OPEN_TO} ORDER BY seen DESC LIMIT 40`).bind(me.id).all()).results });
  if (path === "/api/valleys" && M === "POST") {
    const b = await body(req), name = String(b.name || "").replace(/\s+/g, " ").trim().slice(0, 24) || `${me.name}'s Valley`;
    if (isRude(name)) return fail("Try a different name for the valley.");
    if ((await db.prepare("SELECT COUNT(*) AS n FROM valleys WHERE owner=?").bind(me.id).first()).n >= MAX_VALLEYS) return fail(`You can have ${MAX_VALLEYS} valleys.`, 403);
    const seed = 1 + crypto.getRandomValues(new Uint32Array(1))[0] % 2e9, now = Date.now();
    const id = (await db.prepare("INSERT INTO valleys(owner,name,code,seed,created) VALUES(?,?,?,?,?)").bind(me.id, name, letters(6), seed, now).run()).meta.last_row_id;
    await db.prepare("INSERT INTO members(valley,user_id,role,joined,seen) VALUES(?,?,2,?,?)").bind(id, me.id, now, now).run();
    return json({ id, name });
  }
  if (path === "/api/join" && M === "POST") {
    const v = await db.prepare("SELECT id,name FROM valleys WHERE code=?").bind(plainCode((await body(req)).code)).first();
    if (!v) return fail("No valley has that code. Check it with your friend.", 404);
    if (await db.prepare("SELECT 1 AS y FROM members WHERE valley=? AND user_id=?").bind(v.id, me.id).first()) return json({ id: v.id, name: v.name });
    if ((await db.prepare("SELECT COUNT(*) AS n FROM members WHERE valley=?").bind(v.id).first()).n >= MAX_PEOPLE) return fail("That valley is full (8 friends).", 403);
    if ((await db.prepare("SELECT COUNT(*) AS n FROM members WHERE user_id=?").bind(me.id).first()).n >= MAX_JOINED) return fail("You're in too many valleys. Leave one first.", 403);
    await db.prepare("INSERT INTO members(valley,user_id,role,joined,seen) VALUES(?,?,0,?,?)").bind(v.id, me.id, Date.now(), Date.now()).run();
    return json({ id: v.id, name: v.name });
  }
  const one = path.match(/^\/api\/valleys\/(\d+)(?:\/(code|role|leave|open|stuff|backups))?$/);
  if (one) {
    const id = +one[1], what = one[2], mine = await db.prepare("SELECT m.role,v.name,v.code FROM members m JOIN valleys v ON v.id=m.valley WHERE m.valley=? AND m.user_id=?").bind(id, me.id).first();
    if (what === "backups") {
      if (!(mine && mine.role === 2) && !await isAdmin()) return fail("Only the owner can do that.", 403);
      if (!mine && !await db.prepare("SELECT 1 AS y FROM valleys WHERE id=?").bind(id).first()) return fail("No such valley.", 404);
      if (M === "GET") return json(await (await tellRoom(env, id, "/backups")).json());
      if (M !== "POST") return fail("Not found.", 404);
      const b = await body(req);
      if (!Number.isInteger(b.id)) return fail("Pick a day.");
      return (await (await tellRoom(env, id, "/backups", { id: b.id, bags: !!b.bags })).json()).ok ? json({ ok: true }) : fail("That copy isn't there any more. Nothing was changed.", 404);
    }
    if (!mine) return fail("You're not part of that valley.", 403);
    const owner = mine.role === 2;
    if (!what && M === "GET") {
      const people = (await db.prepare("SELECT u.id,u.name,m.role FROM members m JOIN users u ON u.id=m.user_id WHERE m.valley=? ORDER BY m.role DESC,m.joined").bind(id).all()).results;
      return json({ id, name: mine.name, role: mine.role, code: owner ? mine.code : null, open: !!await db.prepare("SELECT 1 AS y FROM open_valleys WHERE valley=?").bind(id).first(), people });
    }
    if (what === "stuff") {
      const r = await tellRoom(env, id, "/stuff", { uid: me.id, d: M === "POST" ? (await body(req)).d || null : void 0 }), o = await r.json();
      return o.busy ? fail("That valley is open on another device.", 409) : o.ok ? json({ d: o.d }) : fail("That didn't save.");
    }
    if (what === "leave" && M === "POST") {
      if (owner) return fail("You own this valley. Delete it instead.");
      await db.prepare("DELETE FROM members WHERE valley=? AND user_id=?").bind(id, me.id).run();
      await tellRoom(env, id, "/role", { uid: me.id, role: null });
      return json({ ok: true });
    }
    if (!owner) return fail("Only the owner can do that.", 403);
    if (what === "code" && M === "POST") {
      const code = letters(6);
      await db.prepare("UPDATE valleys SET code=? WHERE id=?").bind(code, id).run();
      return json({ code });
    }
    if (what === "open" && M === "POST") {
      const on = !!(await body(req)).on;
      await db.prepare(on ? "INSERT INTO open_valleys(valley) VALUES(?) ON CONFLICT(valley) DO NOTHING" : "DELETE FROM open_valleys WHERE valley=?").bind(id).run();
      if (!on) await tellRoom(env, id, "/shut");
      return json({ open: on });
    }
    if (what === "role" && M === "POST") {
      const b = await body(req), uid = +b.user, role = b.role == null ? null : b.role ? 1 : 0;
      if (!Number.isInteger(uid) || uid === me.id) return fail("Pick somebody else.");
      await (role == null ? db.prepare("DELETE FROM members WHERE valley=? AND user_id=?").bind(id, uid) : db.prepare("UPDATE members SET role=? WHERE valley=? AND user_id=? AND role<2").bind(role, id, uid)).run();
      await tellRoom(env, id, "/role", { uid, role });
      return json({ ok: true });
    }
    if (!what && M === "DELETE") {
      await dropValley(db, env, id);
      return json({ ok: true });
    }
  }
  if (path === "/api/report" && M === "POST") {
    const b = await body(req), who = String(b.who || "").slice(0, 40), text = String(b.text || "").slice(0, 300), now = Date.now();
    if (!who) return fail("Who?");
    const last = await db.prepare("SELECT MAX(at) AS t FROM reports WHERE reporter=?").bind(me.name).first();
    if (last && last.t && now - last.t < 1e4) return fail("One report every 10 seconds, please.", 429);
    await db.prepare("INSERT INTO reports(at,reporter,who,t) VALUES(?,?,?,?)").bind(now, me.name, who, text).run();
    return json({ ok: true });
  }
  if (path.startsWith("/api/admin/")) {
    if (!await isAdmin()) return fail("Not allowed.", 403);
    if (path === "/api/admin/usage") return json({ days: (await db.prepare("SELECT day,k,n FROM usage ORDER BY day DESC LIMIT 60").all()).results, free: { req: 1e5, dor: 1e5, dos: 13e3 }, players: (await db.prepare("SELECT COUNT(*) AS n FROM users").first()).n, valleys: (await db.prepare("SELECT COUNT(*) AS n FROM valleys").first()).n, played: (await db.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM members WHERE seen>?").bind(Date.now() - 864e5).first()).n });
    if (path === "/api/admin/valleys") return json({ valleys: (await db.prepare("SELECT v.id,v.name,o.name AS owner FROM valleys v JOIN users o ON o.id=v.owner WHERE o.name=? ORDER BY v.id").bind(new URL(req.url).searchParams.get("owner") || "").all()).results });
    if (path === "/api/admin/reports") return json({ reports: (await db.prepare("SELECT at,reporter,who,t FROM reports ORDER BY id DESC LIMIT 200").all()).results });
  }
  return fail("Not found.", 404);
}
var worker_default = {
  async fetch(req, env, ctx) {
    const path = new URL(req.url).pathname;
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(req);
    try {
      return await api(req, env, ctx, path);
    } catch (e) {
      console.error(path, e && e.stack || e);
      return fail("Something went wrong on our side. Try again in a moment.", 500);
    }
  }
};
export {
  ValleyRoom,
  worker_default as default
};
