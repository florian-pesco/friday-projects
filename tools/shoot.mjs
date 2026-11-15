// Takes screenshots of the built site for a visual check.
// Usage: node tools/shoot.mjs <outdir> [path ...]     (run "npm run build" first)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const [out, ...paths] = process.argv.slice(2);
if (!out) { console.error('Usage: node tools/shoot.mjs <outdir> [path ...]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
// Serve under /friday-projects/ to mimic GitHub Pages project hosting.
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!p.startsWith('/friday-projects/')) { res.writeHead(404).end(); return; }
  p = p.slice('/friday-projects'.length);
  if (p.endsWith('/')) p += 'index.html';
  let file = path.join(DIST, p), status = 200;
  if (!fs.existsSync(file)) { file = path.join(DIST, '404.html'); status = 404; }
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/friday-projects/`;
const browser = await launch();
const targets = paths.length ? paths : ['', 'works/meridian/', 'works/frozen-gold/', 'ideas/', 'about/', 'de/', 'de/works/the-city-beyond-the-state/', 'nope/'];
let errors = 0;
for (const [label, viewport, scheme, mobile] of [['phone-light', { width: 390, height: 844 }, 'light', true], ['desk-dark', { width: 1360, height: 900 }, 'dark', false], ['desk-light', { width: 1360, height: 900 }, 'light', false]]) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, colorScheme: scheme, isMobile: mobile, hasTouch: mobile });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.log(`JS error on ${page.url()}: ${e.message}`); errors++; });
  page.on('requestfailed', (r) => { console.log(`failed request: ${r.url()}`); errors++; });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/nope/')) { console.log(`${r.status()} ${r.url()}`); errors++; } });
  for (const p of targets) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (const img of document.images) { img.loading = 'eager'; } await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready; });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (overflow) { console.log(`horizontal overflow: ${label} /${p}`); errors++; }
    await page.screenshot({ path: path.join(out, `${label}-${(p || 'home').replace(/\//g, '_')}.png`), fullPage: true });
  }
  await ctx.close();
}
await browser.close();
server.close();
console.log(errors ? `${errors} problem(s)` : `Screenshots written to ${out}, no errors.`);
process.exit(errors ? 1 : 0);
