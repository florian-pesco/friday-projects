// Scaffolds a new project entry as a draft.
// Usage: npm run new -- <slug> [YYYY-MM-DD]      e.g. npm run new -- paper-radio 2026-11-20
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORKS = path.join(ROOT, 'content/works');
const [slug, dateArg] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: npm run new -- <slug> [YYYY-MM-DD]   (slug: lowercase letters, digits and hyphens)');
  process.exit(1);
}
const existing = fs.readdirSync(WORKS).filter((d) => /^\d{3}-/.test(d));
if (existing.some((d) => d.slice(4) === slug)) { console.error(`There is already an entry called "${slug}".`); process.exit(1); }
const number = Math.max(0, ...existing.map((d) => Number(d.slice(0, 3)))) + 1;

// Default date: the most recent Friday (today, if today is a Friday).
let date = dateArg;
if (!date) {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() - 5 + 7) % 7));
  date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) { console.error(`Not a date: ${date}`); process.exit(1); }

const dir = path.join(WORKS, `${String(number).padStart(3, '0')}-${slug}`);
fs.mkdirSync(dir);
fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({
  number, slug, date,
  accent: { light: '#555555', dark: '#bbbbbb' },
  draft: true,
  kind: { en: '', de: '' },
  status: { en: '', de: '' },
  madeWith: '',
  cover: [],
  links: { download: null, demo: null, source: null },
  shots: {},
}, null, 2) + '\n');
for (const lang of ['en', 'de']) {
  fs.writeFileSync(path.join(dir, `${lang}.md`), `---\ntitle: \ntagline: \nsummary: \n---\n\n`);
}
console.log(`Created ${path.relative(ROOT, dir)} as a draft (No. ${number}, ${date}).`);
console.log('It stays out of the public build until "draft" is set to false in meta.json. Preview with: npm run dev');
