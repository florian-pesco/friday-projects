// Checks the built site: every internal link, image and asset must point at a file that exists,
// both language versions must have the same pages, and feeds must be well-formed enough to parse.
// Usage: npm run build && npm run check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const basePath = new URL(config.url).pathname.replace(/\/$/, '');
let problems = 0;
const fail = (msg) => { console.log(`FAIL ${msg}`); problems++; };

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk(DIST);
// Site pages only. Other HTML files (a project's own app, shipped as a demo) are left alone.
const pages = files.filter((f) => /(^|\/)(index|404)\.html$/.test(f));

function resolves(from, ref) {
  let target = ref.split('#')[0].split('?')[0];
  if (!target) return true;
  if (target.startsWith('/')) {
    if (!target.startsWith(basePath + '/') && target !== basePath) return false;
    target = path.join(DIST, target.slice(basePath.length));
  } else {
    target = path.resolve(path.dirname(from), target);
  }
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  return fs.existsSync(target);
}

let links = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  const name = path.relative(DIST, page);
  const refs = [...html.matchAll(/\s(?:href|src|srcset|action)="([^"]*)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (!ref || /^(https?:|mailto:|data:|#)/.test(ref)) continue;
    links++;
    if (!resolves(page, ref)) fail(`${name}: broken reference "${ref}"`);
  }
  if (!/<html lang="(en|de)">/.test(html)) fail(`${name}: missing lang attribute`);
  if (!/<title>[^<]+<\/title>/.test(html)) fail(`${name}: missing title`);
  if ((html.match(/<h1[\s>]/g) || []).length > 1) fail(`${name}: more than one h1`);
  for (const img of html.matchAll(/<img [^>]*>/g)) if (!/\salt="/.test(img[0])) fail(`${name}: image without alt`);
  if (/undefined|\[object Object\]|NaN/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(`${name}: template leak (undefined / NaN / [object Object])`);
}

const en = pages.map((p) => path.relative(DIST, p)).filter((p) => !p.startsWith('de/') && p !== '404.html').sort();
const de = pages.map((p) => path.relative(DIST, p)).filter((p) => p.startsWith('de/')).map((p) => p.slice(3)).sort();
if (en.join() !== de.join()) fail(`English and German page sets differ:\n  en: ${en.join(', ')}\n  de: ${de.join(', ')}`);

for (const f of ['feed.xml', 'de/feed.xml', 'sitemap.xml']) {
  const xml = fs.readFileSync(path.join(DIST, f), 'utf8');
  const open = (xml.match(/<(entry|url)>/g) || []).length;
  const close = (xml.match(/<\/(entry|url)>/g) || []).length;
  if (!xml.startsWith('<?xml') || open !== close || open === 0) fail(`${f}: looks malformed`);
  if (/&(?!amp;|lt;|gt;|quot;|#\d+;)/.test(xml)) fail(`${f}: unescaped ampersand`);
}

console.log(problems ? `\n${problems} problem(s).` : `OK: ${pages.length} pages, ${links} internal references, feeds and sitemap fine.`);
process.exit(problems ? 1 : 0);
