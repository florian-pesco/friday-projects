// Behaviour test in headless Chromium: keyboard shortcuts, language switch, the Friday countdown
// and the idea box (with the form service mocked). Usage: npm run build && node tools/e2e.mjs
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/friday-projects/, '');
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(DIST, p);
  if (!fs.existsSync(file)) { res.writeHead(404, { 'Content-Type': 'text/html' }); fs.createReadStream(path.join(DIST, '404.html')).pipe(res); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/friday-projects/`;
let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`); if (!cond) failures++; };

const browser = await launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

await page.goto(base);
ok((await page.locator('.cards .card').count()) >= 4, 'home lists the projects');
ok(/in \d+ days|today|tomorrow/i.test(await page.locator('[data-next-friday]').innerText()), 'countdown to the next Friday is filled in');
const dt = await page.locator('[data-next-friday]').getAttribute('datetime');
ok(new Date(`${dt}T12:00:00`).getDay() === 5, `countdown date ${dt} is a Friday`);

await page.keyboard.press('r');
await page.waitForURL(/\/works\//);
ok(true, `R opened a project: ${new URL(page.url()).pathname}`);
const before = page.url();
await page.keyboard.press('r');
await page.waitForURL((u) => u.href !== before && /\/works\//.test(u.href));
ok(true, 'R on a project page opens a different project');

await page.keyboard.press('l');
await page.waitForURL(/\/de\/works\//);
ok((await page.locator('html').getAttribute('lang')) === 'de', 'L switches to the German version of the same page');
await page.locator('.pager a').first().click();
await page.waitForURL(/\/de\/works\//);
ok(true, 'pager stays within German');
await page.locator('.brand').click();
await page.waitForURL(/\/de\/$/);
ok(true, 'wordmark leads to the German home');
await page.locator('.days a').first().click();
await page.waitForURL(/\/de\/works\//);
ok(true, 'a Friday dot opens its project');

// Idea box, not connected
await page.goto(base + 'ideas/');
await page.fill('#idea', 'r l test: typing letters must not trigger shortcuts');
ok(/\/ideas\/$/.test(page.url()), 'typing R and L in the form does not navigate');
const connected = !!(await page.locator('.ideabox').getAttribute('action'));
if (!connected) {
  await page.click('.ideabox button');
  ok((await page.locator('.form-status').innerText()).includes('not connected'), 'unconnected idea box says so');
  await page.evaluate(() => document.querySelector('.ideabox').setAttribute('action', 'https://formspree.io/f/test'));
}
// Idea box, connected (mocked)
let posted = null;
await page.route('https://formspree.io/**', async (route) => { posted = route.request().postData(); await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
await page.click('.ideabox button');
await page.waitForSelector('.form-status.ok');
ok(posted && posted.includes('typing letters'), 'idea is posted to the form service');
ok((await page.inputValue('#idea')) === '', 'form is cleared after sending');
await page.unroute('https://formspree.io/**');
await page.route('https://formspree.io/**', (route) => route.fulfill({ status: 500, body: '{}' }));
await page.fill('#idea', 'again');
await page.click('.ideabox button');
await page.waitForFunction(() => document.querySelector('.form-status').textContent.includes('did not go through'));
ok((await page.inputValue('#idea')) === 'again', 'on failure the text is kept and an error is shown');

// 404 at depth
const res = await page.goto(base + 'some/deep/missing/page/');
ok(res.status() === 404 && (await page.locator('h1').innerText()) === 'Not found', '404 page renders');
ok(await page.evaluate(() => getComputedStyle(document.body).fontFamily.includes('Archivo') && document.styleSheets.length > 0), '404 page finds its stylesheet from any depth');
await page.locator('.lost a').first().click();
await page.waitForURL(base);
ok(true, '404 links back home');

// Without JavaScript
const ctx = await browser.newContext({ javaScriptEnabled: false });
const plain = await ctx.newPage();
await plain.goto(base);
ok((await plain.locator('[data-next-friday]').innerText()).length > 3, 'next Friday is shown without JavaScript');

ok(errors.length === 0, `no JavaScript errors ${errors.join(' | ')}`);
await browser.close();
server.close();
console.log(failures ? `\n${failures} failure(s)` : '\nAll passed.');
process.exit(failures ? 1 : 0);
