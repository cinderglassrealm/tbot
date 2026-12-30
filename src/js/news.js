// What changed, newest first. Add an entry at the top with every update players will notice (next id, plain words, no code talk).
// Everybody sees it once after updating; it's also in the ☰ menu.
export const NEWS = [
  { id: 4, date: 'Dec 29', title: 'More farm', items: ['Fruit trees! Pip sells saplings for cherries, peaches, apples and frost plums. Plant them in open grass. They need no water and fruit every day in two seasons.', 'Build your own coops and barns, wherever you like. Eight animals can live in each, and one tap on the basket collects everything they made.', 'Fish traps: set them on the river or the pond and empty them in the morning.', 'Iron and golden sprinklers, which water 24 and 48 beds.', 'Three new things to bake with fruit.'] },
  { id: 3, date: 'Dec 29', title: 'A town you build together', items: ['Our town 🏘️ in the ☰ menu: three team goals a week. Each one earns your valley a star, and gold for everyone who helped.', 'Stars unlock six buildings. Everyone chips in, and they go up a bit at a time: Lamp Lane, a market, a bandstand, a bathhouse, a glasshouse and a clock tower.', 'Visit a friend\'s farm from 👥 Friends. Water their beds, leave a present, sign the guest book. Your own farm stays closed until you turn on "Friends can drop by".', 'Red bricks, white plaster and blue roof tiles to build with.'] },
  { id: 2, date: 'Dec 29', title: 'Smoother and tidier', items: ['The game now watches how your phone is doing and keeps itself smooth.', 'New ⚙️ Settings in the ☰ menu: volumes, bigger text, left-handed, picture quality and a battery saver.', 'Fewer buttons on the screen. The shop, sleeping early and your look are in the ☰ menu.', 'Phones that can buzz will, when a fish bites or something bonks you.', 'New players get shown around on their first day.'] },
  { id: 1, date: 'Dec 28', title: 'A much bigger valley', items: ['A map 🗺️ with "Walk there".', 'Go inside your farmhouse, furnish it and make it bigger.', 'Cows, goats, ducks, and a dog or cat of your own.', 'The Burrow: twenty cave floors under the mine, new every night.', 'Wave, dance, sit, swap presents, and pull up giant crops together.', 'A game for every festival, and the ferry to Saltbutton Cove.'] }
];
const KEY = 'tb_news';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function createNews(G) {
  const seen = () => { let n = 0; try { n = +(localStorage.getItem(KEY) || 0); } catch (_) {} return Math.max(n, G.life().news || 0); }, mark = () => { G.life().news = NEWS[0].id; try { localStorage.setItem(KEY, NEWS[0].id); } catch (_) {} };
  function open(only) {
    const list = only ? NEWS.filter(n => n.id > only.from).slice(0, 3) : NEWS; mark();
    G.modal(`<div class="flex items-center justify-between mb-3"><h2 class="text-lg font-bold text-amber-200">📰 What's new</h2><button onclick="window._closeModal()" aria-label="Close" class="text-white/70 hover:text-white text-lg px-2 cursor-pointer">✕</button></div><div class="space-y-2">${list.map(n => `<div class="bg-white/6 rounded-2xl p-3"><div class="flex justify-between text-xs mb-1.5"><b class="text-white text-sm">${esc(n.title)}</b><span class="text-white/60">${n.date}</span></div><ul class="space-y-1 text-xs text-white/85 leading-relaxed">${n.items.map(i => `<li class="flex gap-2"><span class="text-amber-300">•</span><span>${esc(i)}</span></li>`).join('')}</ul></div>`).join('')}</div><button onclick="window._closeModal()" class="w-full mt-3 bg-amber-400 text-slate-950 rounded-xl py-3 text-sm font-bold cursor-pointer">Let's play</button>`);
  }
  // fresh: someone brand new has no old version to compare with
  return { open: () => open(), greet(fresh) { if (fresh) return mark(); const from = seen(); if (from < NEWS[0].id) open({ from }); } };
}
