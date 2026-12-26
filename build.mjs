// Packs src/ into one file, dist/index.html, which is what players get. Run: node build.mjs   (--test makes dist-test/ for the tests)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = path.dirname(new URL(import.meta.url).pathname);
const tools = [path.join(root, 'package.json'), '/opt/npm-tools/package.json'].map(p => createRequire(p));
const find = (name) => { for (const r of tools) { try { return r.resolve(name); } catch (_) {} } throw new Error(`Missing ${name}: run npm install`); };
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const test = process.argv.includes('--test');
const esbuild = await import(pathToFileURL(find('esbuild')).href).then(m => m.default || m);
const js = (await esbuild.build({ entryPoints: [path.join(root, 'src/js/main.js')], bundle: true, write: false, format: 'iife', target: 'es2020', minify: !process.argv.includes('--readable'), legalComments: 'none', define: { __TEST__: String(test) } })).outputFiles[0].text;

// Tailwind only includes the classes that appear in the page and the game code
const twDir = path.dirname(find('tailwindcss/package.json'));
const tw = await import(pathToFileURL(path.join(twDir, 'dist/lib.mjs')).href);
const names = [...new Set((read('src/index.html') + read('src/js/main.js')).split(/[\s"'`<>=${}?]+/))].filter(n => n && n.length < 80);
const css = (await tw.compile(fs.readFileSync(path.join(twDir, 'index.css'), 'utf8'), { base: twDir })).build(names).replace(/\n\s*/g, ' ');

const page = read('src/index.html')
  .replace('<!-- STYLES -->', () => `<style>${css}</style>\n  <style>\n${read('src/css/game.css')}  </style>`)
  .replace('<!-- SCRIPT -->', () => `<script>${js.replace(/<\/script/g, '<\\/script')}</script>`);
const out = test ? 'dist-test/index.html' : 'dist/index.html';
fs.mkdirSync(path.join(root, path.dirname(out)), { recursive: true });
fs.writeFileSync(path.join(root, out), page);
console.log(`${out} ${(page.length / 1024).toFixed(0)} KB`);
