// build-standalone.mjs — bundle each suite page into a single double-clickable HTML file.
// Run: node scripts/build-standalone.mjs [outDir]

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const outDir = resolve(process.argv[2] || join(root, 'dist-standalone'));
mkdirSync(outDir, { recursive: true });

const read = (p) => readFileSync(resolve(root, p), 'utf8');
const css = () => ['shared/css/font-data.css', 'shared/css/app.css', 'shared/css/suite.css'].map(read).join('\n');
const endTag = (tag, source) => source.replace(new RegExp(`</${tag}`, 'gi'), (m) => `<\\/${m.slice(2)}`);
const bundle = (entry) => execFileSync('npm', ['exec', '--yes', '--package=esbuild@0.28.2', '--', 'esbuild', entry, '--bundle', '--format=iife', '--target=es2022', '--minify'], { cwd: root, encoding: 'utf8' });

const siblings = {
 'commandforge/': 'CommandForge-Studio.html', 'permforge/': 'PermForge-Lab.html',
 'roleforge/': 'RoleForge-Studio.html', 'widgetforge/': 'WidgetForge-Studio.html',
};
const PAGES = [
 {src:'index.html',entry:'hub.js',out:'Forge-Suite-Hub.html',links:{...siblings,'./':'Forge-Suite-Hub.html'}},
 ...Object.entries(siblings).map(([folder,out])=>({src:folder+'index.html',entry:folder+'js/app.js',out,links:{
  ...Object.fromEntries(Object.entries(siblings).map(([k,v])=>['../'+k,v])),
  '../':'Forge-Suite-Hub.html','./':out,
 }})),
];

for (const page of PAGES) {
  let html = read(page.src);
  let js = endTag('script', bundle(page.entry));
  // Rewrite inter-tool links for the flat standalone folder (longest first).
  const fixLinks = (text) => {
    let out = text;
    for (const [from, to] of Object.entries(page.links).sort((a, b) => b[0].length - a[0].length)) {
      out = out.split(`href="${from}"`).join(`href="${to}"`);
      out = out.split(`href: '${from}'`).join(`href: '${to}'`);
      out = out.split(`'${from}'`).join(`'${to}'`);
      out = out.split(`"${from}"`).join(`"${to}"`);
      out = out.split('`'+from+'?').join('`'+to+'?');
    }
    return out;
  };
  html = fixLinks(html);
  js = fixLinks(js);
  html = html
    .replace(/<link rel="stylesheet" href="[^"]*font-data\.css">/, '')
    .replace(/<link rel="stylesheet" href="[^"]*app\.css">/, '')
    .replace(/<link rel="stylesheet" href="[^"]*suite\.css">/, () => `<style id="offline-style">${endTag('style', css())}</style>`)
    .replace(/<script type="module" src="[^"]*"><\/script>/, () => `<script>${js}</script>`);
  if (!html.includes('offline-style')) throw new Error(`style injection failed for ${page.src}`);
  if (!html.includes('<script>')) throw new Error(`script injection failed for ${page.src}`);
  writeFileSync(join(outDir, page.out), html);
  console.log(join(outDir, page.out));
}
