// Local preview: builds (including drafts), serves dist/ and rebuilds when content or src change.
// Usage: npm run dev [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.argv[2]) || 4321;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.json': 'application/json', '.apk': 'application/vnd.android.package-archive', '.txt': 'text/plain' };

function rebuild() {
  try { execFileSync(process.execPath, ['build.mjs', '--drafts'], { cwd: ROOT, stdio: 'inherit' }); }
  catch { console.error('Build failed. Fix the error above; the last good build is still being served.'); }
}
rebuild();

let timer;
for (const dir of ['content', 'src']) {
  fs.watch(path.join(ROOT, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 150); });
}
fs.watch(ROOT, (_, f) => { if (f === 'build.mjs' || f === 'site.config.json') { clearTimeout(timer); timer = setTimeout(rebuild, 150); } });

http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  let file = path.join(DIST, p);
  if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) { res.writeHead(301, { Location: p + '/' }).end(); return; }
  let status = 200;
  if (!fs.existsSync(file)) { file = path.join(DIST, '404.html'); status = 404; }
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`\nFriday Projects preview: http://localhost:${PORT}/\n`));
