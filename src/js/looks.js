// How a person can look: every choice in the character creator, and the short text a look is saved and sent as.
// Pure code, shared with the server. A look is one letter or digit per part, in the order of PARTS, so new parts go on the END
// and new choices go on the end of their list; then every look ever saved keeps working.
// Before 2026-12-27 a look was one number (shirt, skin, hair color, hat, trousers); readLook still understands those.

const CLOTH = [['Blue', '#478fd6'], ['Red', '#d65a4f'], ['Green', '#58ad5c'], ['Purple', '#9168cf'], ['Orange', '#e8953f'], ['Pink', '#e07fae'], ['Teal', '#3fa9a5'], ['Yellow', '#e2c044'], ['Cream', '#f1e8d6'], ['Charcoal', '#474a57'], ['Navy', '#3a4a78'], ['Cocoa', '#8a6142']];
export const LOOKS = {
  body: { name: 'Body', tab: 'body', list: ['Male', 'Female'] },
  build: { name: 'Build', tab: 'body', list: ['Medium', 'Slim', 'Sturdy', 'Round'], order: [1, 0, 2, 3] },
  height: { name: 'Height', tab: 'body', list: ['Medium', 'Short', 'Tall'], order: [1, 0, 2] },
  skin: { name: 'Skin', tab: 'body', list: [['Peach', '#f7d4b8'], ['Rose', '#f0c0a0'], ['Honey', '#dca878'], ['Amber', '#c08a5c'], ['Chestnut', '#96643f'], ['Umber', '#6f4830'], ['Moss', '#a9c78c'], ['Dusk', '#b3a2d6'], ['Porcelain', '#fbe3d3'], ['Ebony', '#4f3325']], order: [8, 0, 1, 2, 3, 4, 5, 9, 6, 7] },
  eyes: { name: 'Eyes', tab: 'face', list: ['Round', 'Lashes', 'Big', 'Dots', 'Happy', 'Sleepy', 'Fierce', 'Wink'] },
  eyecol: { name: 'Eye color', tab: 'face', list: [['Brown', '#7a4a2a'], ['Dark', '#33272a'], ['Blue', '#3f86cf'], ['Green', '#4a9a58'], ['Hazel', '#a07a34'], ['Violet', '#8a63c4'], ['Gray', '#7d8a99'], ['Rose', '#cf5f7c']] },
  mouth: { name: 'Mouth', tab: 'face', list: ['Smile', 'Grin', 'Cat', 'Calm', 'Smirk', 'Tongue', 'Lips', 'Surprised'] },
  extra: { name: 'Extras', tab: 'face', list: ['None', 'Freckles', 'Rosy cheeks', 'Round glasses', 'Square glasses', 'Sunglasses', 'Plaster', 'Star'] },
  beard: { name: 'Beard', tab: 'face', list: ['None', 'Stubble', 'Mustache', 'Short beard', 'Big beard'] },
  style: { name: 'Hairstyle', tab: 'hair', list: ['Short', 'Messy', 'Swept', 'Buzz cut', 'Bald', 'Curls', 'Afro', 'Mohawk', 'Bob', 'Long', 'Waves', 'Ponytail', 'Pigtails', 'Braids', 'Bun', 'Two buns'] },
  hair: { name: 'Hair color', tab: 'hair', list: [['Brown', '#5c3824'], ['Black', '#2a2226'], ['Gold', '#e0ae48'], ['Copper', '#b8552c'], ['Silver', '#c9ccd4'], ['Rose', '#e08aa8'], ['Sea', '#4a98a8'], ['Plum', '#6d4a8c'], ['Chestnut', '#84502c'], ['Sand', '#cfae7c'], ['Mint', '#86c9a4'], ['Scarlet', '#c23a34']] },
  hat: { name: 'On your head', tab: 'hair', list: ['Sun hat', 'Nothing', 'Bandana', 'Cap', 'Flowers', 'Beanie', 'Bow', 'Turnip', 'Cat ears', 'Sprout'], order: [1, 0, 2, 3, 5, 6, 4, 8, 9, 7] },
  hatcol: { name: 'Its color', tab: 'hair', list: [['Straw', '#f5d680'], ...CLOTH.slice(0, 10)] },
  outfit: { name: 'Outfit', tab: 'clothes', list: ['T-shirt', 'Dungarees', 'Dress', 'Skirt', 'Shorts', 'Jacket', 'Jumper', 'Apron', 'Waistcoat'] },
  shirt: { name: 'Main color', tab: 'clothes', list: CLOTH },
  pants: { name: 'Bottoms', tab: 'clothes', list: [['Navy', '#3d4761'], ['Brown', '#6b5238'], ['Moss', '#5c7f57'], ['Plum', '#6d4a68'], ['Sand', '#c3a677'], ['Slate', '#6f7884'], ['Berry', '#9b3d52'], ['Cream', '#e6dcc6'], ['Denim', '#5279ab'], ['Black', '#35343c'], ['Rose', '#d58aa6'], ['Gold', '#d2a441']] },
  trim: { name: 'Second color', tab: 'clothes', list: [...CLOTH], order: [8, 0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11] },
  shoes: { name: 'Shoes', tab: 'clothes', list: [['Leather', '#6b4630'], ['Black', '#34313a'], ['Red', '#b8453d'], ['Blue', '#3f6fa8'], ['Green', '#4d8a55'], ['Yellow', '#dcb13c'], ['Pink', '#d9799f'], ['White', '#ece6da']] },
  bag: { name: 'Bag', tab: 'clothes', list: ['Backpack', 'None', 'Satchel', 'Basket'], order: [1, 0, 2, 3] }
};
export const LOOK_TABS = { body: ['🧍', 'Body'], face: ['😊', 'Face'], hair: ['💇', 'Hair'], clothes: ['👕', 'Clothes'] };
export const PARTS = ['body', 'build', 'height', 'skin', 'eyes', 'eyecol', 'mouth', 'extra', 'beard', 'style', 'hair', 'hat', 'hatcol', 'outfit', 'shirt', 'pants', 'trim', 'shoes', 'bag'];
const OLD = ['shirt', 'skin', 'hair', 'hat', 'pants'], PLAIN = { ...Object.fromEntries(PARTS.map(p => [p, 0])), trim: 8 };
const HAT_USUAL = [0, 0, 2, 1, 6, 2, 6, 4, 0, 3];      // the color each hat had, or suits, before you pick one

export function readLook(look) {
  if (typeof look === 'string') return Object.fromEntries(PARTS.map((p, i) => { const n = parseInt(look[i], 36); return [p, n >= 0 && n < LOOKS[p].list.length ? n : PLAIN[p]]; }));
  const o = { ...PLAIN }, n = look >>> 0; OLD.forEach((p, i) => { o[p] = (n >> (i * 3)) & 7; });
  if (o.hat === 6) { o.hat = 1; o.style = 14; }        // "Bun" used to be a hat
  o.hatcol = HAT_USUAL[o.hat]; return o;
}
export const writeLook = (o) => PARTS.map(p => (o[p] | 0).toString(36)).join('');
export const NEW_LOOK = writeLook({ ...PLAIN, hat: 1 });      // where somebody new starts
// A look from somebody else's device: keep it only if it's the right sort of thing
export const cleanLook = (l) => typeof l === 'string' && /^[0-9a-z]{1,32}$/.test(l) ? l : Number.isFinite(+l) && typeof l !== 'string' ? Math.max(0, Math.min(32767, Math.trunc(+l))) : 0;
export const isMade = (look) => typeof look === 'string';      // has this person been through the character creator?

const pick = (a) => a[Math.floor(Math.random() * a.length)], all = (p) => LOOKS[p].list.map((_, i) => i);
const HIS = [0, 1, 2, 3, 5, 6, 7, 11], HERS = [5, 6, 8, 9, 10, 11, 12, 13, 14, 15];
// Changing between male and female also swaps the starting hair and eyes, unless you've already picked your own
export function withBody(o, body) {
  const n = { ...o, body }; if (body === 1 && o.style === 0) n.style = 9; if (body === 0 && o.style === 9) n.style = 0;
  if (body === 1 && o.eyes === 0) n.eyes = 1; if (body === 0 && o.eyes === 1) n.eyes = 0; if (body === 1) n.beard = 0; return n;
}
export function randomLook(body) {
  const o = Object.fromEntries(PARTS.map(p => [p, pick(all(p))])); o.body = body ?? o.body; o.skin = pick([0, 1, 2, 3, 4, 5, 8, 9]); o.style = pick(o.body ? HERS : HIS);
  o.beard = o.body ? 0 : pick([0, 0, 0, 1, 2, 3, 4]); if (Math.random() < 0.5) o.hat = 1; if (Math.random() < 0.5) o.extra = 0; if (o.eyes === 7) o.eyes = 0; if (!o.body && (o.outfit === 2 || o.outfit === 3)) o.outfit = 1; if (o.trim === o.shirt) o.trim = 8; return o;
}

const rgb = (h) => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255), made = new Map();
// Turns a look into what person.js draws
export function personFor(look) {
  let f = made.get(look); if (f) return f; const o = readLook(look), c = (p) => rgb(LOOKS[p].list[o[p]][1]); f = { ...o };
  for (const p of PARTS) if (Array.isArray(LOOKS[p].list[0])) f[p] = c(p);
  if (made.size > 60) made.clear(); made.set(look, f); return f;
}
