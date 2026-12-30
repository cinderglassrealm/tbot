// Packs src/ into one file, dist/index.html, which is what players get. Run: node build.mjs   (--test makes dist-test/ for the tests)
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = path.dirname(new URL(import.meta.url).pathname);
const tools = [path.join(root, 'package.json'), '/opt/npm-tools/package.json'].map(p => createRequire(p));
const find = (name) => { for (const r of tools) { try { return r.resolve(name); } catch (_) {} } throw new Error(`Missing ${name}: run npm install`); };
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const test = process.argv.includes('--test');
const esbuild = await import(pathToFileURL(find('esbuild')).href).then(m => m.default || m);
// A short stamp of the source, so an open game can tell when a newer one is out
const all = createHash('sha256'); for (const f of fs.readdirSync(path.join(root, 'src'), { recursive: true }).sort()) { const p = path.join(root, 'src', String(f)); if (fs.statSync(p).isFile()) all.update(f + '\0').update(fs.readFileSync(p)); }
const stamp = all.digest('hex').slice(0, 10);
const pack = async (entry, more) => (await esbuild.build({ entryPoints: [path.join(root, entry)], bundle: true, write: false, target: 'es2020', legalComments: 'none', define: { __TEST__: String(test), __BUILD__: JSON.stringify(stamp) }, ...more })).outputFiles[0].text;
const js = await pack('src/js/main.js', { format: 'iife', minify: !process.argv.includes('--readable') });
const server = await pack('src/server/worker.js', { format: 'esm', target: 'es2022' });      // the Cloudflare side

// Tailwind only includes the classes that appear in the page and the game code
const twDir = path.dirname(find('tailwindcss/package.json'));
const tw = await import(pathToFileURL(path.join(twDir, 'dist/lib.mjs')).href);
const names = [...new Set((read('src/index.html') + read('src/js/main.js') + read('src/js/online.js') + read('src/js/life.js') + read('src/js/creator.js') + read('src/js/map.js') + read('src/js/settings.js') + read('src/js/news.js') + read('src/js/townhall.js') + read('src/js/guide.js')).split(/[\s"'`<>=${}?]+/))].filter(n => n && n.length < 80);
const css = (await tw.compile(fs.readFileSync(path.join(twDir, 'index.css'), 'utf8'), { base: twDir })).build(names).replace(/\n\s*/g, ' ');

const page = read('src/index.html')
  .replace('<!-- STYLES -->', () => `<style>${css}</style>\n  <style>\n${read('src/css/game.css')}  </style>`)
  .replace('<!-- SCRIPT -->', () => `<script>${js.replace(/<\/script/g, '<\\/script')}</script>`);
const dir = path.join(root, test ? 'dist-test' : 'dist'), put = (name, text) => fs.writeFileSync(path.join(dir, name), text);
fs.mkdirSync(dir, { recursive: true });
put('index.html', page); put('_worker.js', server);
put('.assetsignore', '_worker.js\n.assetsignore\n_headers\n');
put('_headers', '/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Cache-Control: no-cache\n/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n');
for (const f of fs.readdirSync(path.join(root, 'src/public'))) fs.copyFileSync(path.join(root, 'src/public', f), path.join(dir, f));
console.log(`${path.basename(dir)}: page ${(page.length / 1024).toFixed(0)} KB, server ${(server.length / 1024).toFixed(0)} KB, build ${stamp}`);
