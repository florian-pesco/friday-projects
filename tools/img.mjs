// Resize images to WebP using headless Chromium (no native image libraries needed).
// Usage: node tools/img.mjs <width> <outdir> <file...>
import { launch } from './browser.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [width, outDir, ...files] = process.argv.slice(2);
if (!width || !outDir || !files.length) {
  console.error('Usage: node tools/img.mjs <width> <outdir> <file...>');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
for (const file of files) {
  const src = `data:image/${path.extname(file).slice(1)};base64,${fs.readFileSync(file).toString('base64')}`;
  const out = await page.evaluate(async ({ src, width }) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const w = Math.min(width, img.naturalWidth);
    const h = Math.round(img.naturalHeight * (w / img.naturalWidth));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return { data: c.toDataURL('image/webp', 0.86).split(',')[1], w, h };
  }, { src, width: Number(width) });
  const target = path.join(outDir, path.basename(file).replace(/\.\w+$/, '.webp'));
  fs.writeFileSync(target, Buffer.from(out.data, 'base64'));
  console.log(`${target}  ${out.w}x${out.h}  ${(fs.statSync(target).size / 1024).toFixed(0)} kB`);
}
await browser.close();
