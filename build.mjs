// Friday Projects static site generator.
// Reads content/ and src/, writes dist/. Usage: node build.mjs [--drafts]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const DRAFTS = process.argv.includes('--drafts');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const SITE_URL = config.url.replace(/\/$/, '');
const LANGS = ['en', 'de'];
const DAY = 86400000;

/* ---------- strings ---------- */

const T = {
  en: {
    langName: 'English',
    projects: 'Projects', ideas: 'Ideas', about: 'About', works: 'All projects',
    headline: 'One project, every&nbsp;Friday.',
    intro: 'A weekly series of finished projects: apps, courses, books and tools. Each one is built in a single Friday session with Claude, then reviewed and tested.',
    stats: (n, since) => `${n} ${n === 1 ? 'project' : 'projects'} since ${since}`,
    fridays: 'Fridays',
    fridaySummary: (n, s, k) => `${n} ${n === 1 ? 'Friday' : 'Fridays'}, ${s} shipped, ${k} skipped.`,
    run: (n) => (n > 1 ? `${n} in a row.` : ''),
    next: 'Next:',
    dotShipped: (d, t) => `${d}: ${t}`,
    dotSkipped: (d) => `${d}: no project`,
    dotPending: (d) => `${d}: not published yet`,
    dotNext: (d) => `${d}: next`,
    no: 'No.', kind: 'Type', status: 'Status', madeWith: 'Made with', friday: 'Friday', get: 'Get it',
    newer: 'Newer', older: 'Older',
    notPublic: 'Not available to try yet.',
    demo: 'Open it', source: 'Source code',
    ideasTitle: 'Idea box',
    ideasIntro: 'Suggestions for future Fridays are welcome. Specific, small and slightly unusual ideas work best: a tool that should exist, a question worth a short book, a skill worth a course.',
    ideasList: 'On the list',
    statusIdea: { maybe: 'Maybe', next: 'Next up', built: 'Built' },
    formIdea: 'Idea', formName: 'Name (optional)', formSend: 'Send idea',
    formPrivacy: 'Sent through Formspree. Only what is typed here is received.',
    formThanks: 'Thanks, the idea has been received.',
    formError: 'That did not go through. Please try again later.',
    formOffline: 'The idea box is not connected yet. Please try again soon.',
    notFoundTitle: 'Not found',
    notFound: 'This page does not exist.',
    home: 'All projects',
    footer: `Friday Projects by ${config.author}.`,
    keys: 'Keys: R random project, L language.',
    skip: 'Skip to content',
  },
  de: {
    langName: 'Deutsch',
    projects: 'Projekte', ideas: 'Ideen', about: 'Über', works: 'Alle Projekte',
    headline: 'Jeden Freitag ein&nbsp;Projekt.',
    intro: 'Eine wöchentliche Reihe fertiger Projekte: Apps, Kurse, Bücher und Werkzeuge. Jedes entsteht in einer einzigen Freitagssitzung mit Claude und wird danach geprüft und getestet.',
    stats: (n, since) => `${n} ${n === 1 ? 'Projekt' : 'Projekte'} seit ${since}`,
    fridays: 'Freitage',
    fridaySummary: (n, s, k) => `${n} ${n === 1 ? 'Freitag' : 'Freitage'}, ${s} veröffentlicht, ${k} ausgelassen.`,
    run: (n) => (n > 1 ? `${n} in Folge.` : ''),
    next: 'Nächster:',
    dotShipped: (d, t) => `${d}: ${t}`,
    dotSkipped: (d) => `${d}: kein Projekt`,
    dotPending: (d) => `${d}: noch nicht veröffentlicht`,
    dotNext: (d) => `${d}: als Nächstes`,
    no: 'Nr.', kind: 'Art', status: 'Stand', madeWith: 'Gebaut mit', friday: 'Freitag', get: 'Verfügbar',
    newer: 'Neuer', older: 'Älter',
    notPublic: 'Noch nicht zum Ausprobieren verfügbar.',
    demo: 'Öffnen', source: 'Quellcode',
    ideasTitle: 'Ideenkiste',
    ideasIntro: 'Vorschläge für kommende Freitage sind willkommen. Am besten funktionieren konkrete, kleine und etwas ungewöhnliche Ideen: ein Werkzeug, das es geben sollte, eine Frage für ein kurzes Buch, eine Fähigkeit für einen Kurs.',
    ideasList: 'Auf der Liste',
    statusIdea: { maybe: 'Vielleicht', next: 'Als Nächstes', built: 'Gebaut' },
    formIdea: 'Idee', formName: 'Name (freiwillig)', formSend: 'Idee senden',
    formPrivacy: 'Wird über Formspree verschickt. Ankommt nur, was hier eingetippt wird.',
    formThanks: 'Danke, die Idee ist angekommen.',
    formError: 'Das hat nicht geklappt. Bitte später noch einmal versuchen.',
    formOffline: 'Die Ideenkiste ist noch nicht angeschlossen. Bitte bald noch einmal versuchen.',
    notFoundTitle: 'Nicht gefunden',
    notFound: 'Diese Seite gibt es nicht.',
    home: 'Alle Projekte',
    footer: `Friday Projects von ${config.author}.`,
    keys: 'Tasten: R zufälliges Projekt, L Sprache.',
    skip: 'Zum Inhalt springen',
  },
};

/* ---------- helpers ---------- */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad3 = (n) => String(n).padStart(3, '0');
const parseDate = (s) => new Date(`${s}T00:00:00Z`);
const isoDate = (d) => d.toISOString().slice(0, 10);
const locale = (lang) => (lang === 'de' ? 'de-DE' : 'en-GB');
const fmtDate = (d, lang, opts = { day: 'numeric', month: 'long', year: 'numeric' }) =>
  new Intl.DateTimeFormat(locale(lang), { ...opts, timeZone: 'UTC' }).format(d);
const fmtShort = (d, lang) => fmtDate(d, lang, { day: 'numeric', month: 'short', year: 'numeric' });

function frontmatter(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: m[2] };
}

// Width and height of a WebP file (lossy, lossless or extended).
function webpSize(file) {
  const b = fs.readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: ((n >> 14) & 0x3fff) + 1 }; }
  if (kind === 'VP8X') return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
  throw new Error(`Cannot read image size: ${file}`);
}

// Curly quotes and apostrophes for English text; German sources already use „…“.
function typography(text) {
  return text
    .replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”')
    .replace(/(\w)'(\w)/g, '$1’$2');
}

function markdown(src, { lang, linkRoot }) {
  const md = new Marked({
    walkTokens(token) {
      if (token.type === 'link' && !/^([a-z]+:|#|\/)/i.test(token.href)) token.href = linkRoot + token.href;
      if (token.type === 'text' && !token.tokens && lang === 'en') token.text = typography(token.text);
    },
  });
  return md.parse(src);
}

/* ---------- content ---------- */

function loadWorks() {
  const dir = path.join(ROOT, 'content/works');
  const works = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const wdir = path.join(dir, name);
    if (!fs.statSync(wdir).isDirectory()) continue;
    const meta = JSON.parse(fs.readFileSync(path.join(wdir, 'meta.json'), 'utf8'));
    if (meta.draft && !DRAFTS) { console.log(`  draft, not published: ${name}`); continue; }
    const work = { ...meta, dir: wdir, date: parseDate(meta.date), text: {} };
    for (const lang of LANGS) {
      const { data, body } = frontmatter(path.join(wdir, `${lang}.md`));
      for (const key of ['title', 'tagline', 'summary']) {
        if (data[key]) continue;
        // An unfinished draft may still have empty fields; a published entry may not.
        if (meta.draft) data[key] = `(${key})`;
        else throw new Error(`${name}/${lang}.md is missing "${key}" in its header`);
      }
      work.text[lang] = { ...data, body };
    }
    // Each image is either one file (name.webp) or a pair for the two themes (name-light/-dark.webp).
    for (const base of Object.keys(meta.shots || {})) {
      const single = path.join(wdir, `${base}.webp`);
      const light = path.join(wdir, `${base}-light.webp`);
      const dark = path.join(wdir, `${base}-dark.webp`);
      if (fs.existsSync(single)) meta.shots[base].files = { light: `${base}.webp` };
      else if (fs.existsSync(light) && fs.existsSync(dark)) meta.shots[base].files = { light: `${base}-light.webp`, dark: `${base}-dark.webp` };
      else throw new Error(`${name}: image "${base}" not found (expected ${base}.webp or ${base}-light.webp and ${base}-dark.webp)`);
      meta.shots[base].size = webpSize(path.join(wdir, meta.shots[base].files.light));
      for (const lang of LANGS) if (!meta.shots[base][lang]) throw new Error(`${name}: image "${base}" needs a description in "${lang}"`);
    }
    for (const f of [meta.links?.download, meta.links?.demo].flat().filter((x) => x?.file)) if (!fs.existsSync(path.join(wdir, f.file))) throw new Error(`${name}: linked file ${f.file} not found`);
    for (const base of meta.cover || []) if (!meta.shots?.[base]) throw new Error(`${name}: cover image "${base}" is not listed under "shots"`);
    if (!meta.draft) {
      for (const key of ['kind', 'status']) for (const lang of LANGS) if (!meta[key]?.[lang]) throw new Error(`${name}: meta.json needs "${key}" in "${lang}"`);
    }
    works.push(work);
  }
  works.sort((a, b) => b.number - a.number);
  const seen = new Set();
  for (const w of works) {
    if (seen.has(w.slug) || seen.has(w.number)) throw new Error(`Duplicate slug or number: ${w.slug} / ${w.number}`);
    seen.add(w.slug); seen.add(w.number);
  }
  return works;
}

// The row of Fridays: one entry per Friday since the first, plus the upcoming one.
function loadFridays(works) {
  const first = parseDate(config.firstFriday);
  if (first.getUTCDay() !== 5) throw new Error('firstFriday in site.config.json is not a Friday');
  const today = parseDate(process.env.SITE_TODAY || isoDate(new Date()));
  const notes = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/weeks.json'), 'utf8'));
  const count = today < first ? 0 : Math.floor((today - first) / (7 * DAY)) + 1;
  const list = [];
  for (let i = 0; i < count; i++) {
    const date = new Date(first.getTime() + i * 7 * DAY);
    const mine = works.filter((w) => Math.round((w.date - first) / (7 * DAY)) === i);
    let state = 'skipped';
    if (mine.length) state = 'shipped';
    else if (i === count - 1 && today - date < 7 * DAY) state = 'pending';
    list.push({ date, works: mine, state, note: notes[isoDate(date)] });
  }
  const next = new Date(first.getTime() + count * 7 * DAY);
  let run = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].state === 'pending') continue;
    if (list[i].state !== 'shipped') break;
    run++;
  }
  return { list, next, run, shipped: list.filter((f) => f.state === 'shipped').length, skipped: list.filter((f) => f.state === 'skipped').length };
}

/* ---------- templates ---------- */

const langPrefix = (lang) => (lang === 'en' ? '' : `${lang}/`);
const depth = (p) => p.split('/').filter(Boolean).length;
const rel = (p) => '../'.repeat(depth(p));

function picture(work, base, lang, assetRoot, { lazy = true, alt = true } = {}) {
  const shot = work.shots[base];
  const src = `${assetRoot}works/${work.slug}/`;
  const dark = shot.files.dark ? `<source media="(prefers-color-scheme: dark)" srcset="${src}${shot.files.dark}">` : '';
  return `<picture>${dark}<img src="${src}${shot.files.light}" alt="${alt ? esc(shot[lang]) : ''}" width="${shot.size.w}" height="${shot.size.h}"${lazy ? ' loading="lazy"' : ''} decoding="async"></picture>`;
}

function shots(work, names, lang, assetRoot) {
  const figs = names.map((base) => {
    const shot = work.shots[base];
    if (!shot) throw new Error(`${work.slug}: "::shots ${base}" is not listed under "shots" in meta.json`);
    const ratio = shot.size.w / shot.size.h;
    return `<figure style="--r:${ratio.toFixed(3)}">${picture(work, base, lang, assetRoot)}</figure>`;
  });
  return `<div class="shots" style="--n:${names.length}">${figs.join('')}</div>`;
}

// The tinted panel with a project's cover images, used on cards and at the top of a project page.
function panel(work, lang, assetRoot, { lazy = true, decorative = false } = {}) {
  const names = work.cover || Object.keys(work.shots || {}).slice(0, 3);
  if (!names.length) return '';
  const imgs = names.map((b) => `<span class="pane-item" style="--r:${(work.shots[b].size.w / work.shots[b].size.h).toFixed(3)}">${picture(work, b, lang, assetRoot, { lazy, alt: !decorative })}</span>`);
  const sum = names.reduce((a, b) => a + work.shots[b].size.w / work.shots[b].size.h, 0);
  return `<div class="pane" style="--n:${names.length};--sum:${sum.toFixed(3)}"${decorative ? ' aria-hidden="true"' : ''}><div class="pane-in">${imgs.join('')}</div></div>`;
}

function workBody(work, lang, assetRoot, linkRoot) {
  const src = work.text[lang].body.replace(/^::shots (.+)$/gm, (_, names) => `\n${shots(work, names.trim().split(/\s+/), lang, assetRoot)}\n`);
  return markdown(src, { lang, linkRoot });
}

const dot = (d) => `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${d.getUTCFullYear()}`;

// Seven squares for the days of the week, Friday filled.
const mark = `<svg class="mark" viewBox="0 0 69 9" width="69" height="9" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((i) => (i === 4 ? `<rect x="${i * 10}" y="0" width="9" height="9"/>` : `<rect class="o" x="${i * 10 + 0.75}" y="0.75" width="7.5" height="7.5"/>`)).join('')}</svg>`;

function layout({ lang, pagePath, title, description, body, accent, root, bodyClass = '', image, works, section = '' }) {
  const t = T[lang];
  const r = root ?? rel(langPrefix(lang) + pagePath);
  const home = r + langPrefix(lang);
  const canonical = `${SITE_URL}/${langPrefix(lang)}${pagePath}`;
  const fullTitle = title ? `${title} · ${config.name}` : `${config.name} · ${config.tagline[lang]}`;
  const accentCss = accent ? `<style>:root{--accent:${accent.light}}@media (prefers-color-scheme: dark){:root{--accent:${accent.dark}}}</style>` : '';
  const randomList = works.map((w) => `${home}works/${w.slug}/`);
  const cur = (name) => (section === name ? ' aria-current="page"' : '');
  const langLinks = LANGS.map((l) => (l === lang
    ? `<span aria-current="true">${l.toUpperCase()}</span>`
    : `<a href="${r}${langPrefix(l)}${pagePath}" lang="${l}" hreflang="${l}" data-lang-switch title="${T[l].langName}">${l.toUpperCase()}</a>`)).join('<span class="sep">/</span>');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}/${langPrefix(l)}${pagePath}">`).join('\n')}
<link rel="alternate" type="application/atom+xml" title="${config.name} (${t.langName})" href="${home}feed.xml">
<meta property="og:title" content="${esc(title || config.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${image ? 'article' : 'website'}">
<meta property="og:url" content="${canonical}">
${image ? `<meta property="og:image" content="${SITE_URL}/${image}">` : ''}
<meta name="color-scheme" content="light dark">
<link rel="icon" href="${r}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${r}assets/fonts/archivo-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/style.css">
${accentCss}
</head>
<body class="${bodyClass}" data-random='${esc(JSON.stringify(randomList))}'>
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
<a class="brand" href="${home}">${mark}<span>${config.name}</span></a>
<nav aria-label="${config.name}">
<a href="${home}"${cur('projects')}>${t.projects}</a>
<a href="${home}ideas/"${cur('ideas')}>${t.ideas}</a>
<a href="${home}about/"${cur('about')}>${t.about}</a>
<span class="langs">${langLinks}</span>
</nav>
</header>
<main id="main">
${body}
</main>
<footer class="bottom">
<p>${t.footer}</p>
<p><a href="${home}feed.xml">RSS</a></p>
<p class="hint">${t.keys}</p>
</footer>
<script src="${r}assets/site.js" defer></script>
</body>
</html>
`;
}

function fridaysSection(fridays, lang, home) {
  const t = T[lang];
  const cells = fridays.list.map((f) => {
    const d = fmtShort(f.date, lang);
    if (f.state === 'shipped') {
      return f.works.map((w) => `<li><a class="day shipped" href="${home}works/${w.slug}/" style="--c:${w.accent.light};--cd:${w.accent.dark}" title="${esc(t.dotShipped(d, w.text[lang].title))}"><span class="vh">${esc(t.dotShipped(d, w.text[lang].title))}</span><span class="n" aria-hidden="true">${pad3(w.number)}</span></a></li>`).join('');
    }
    const label = f.state === 'pending' ? t.dotPending(d) : (f.note?.[lang] ? `${d}: ${f.note[lang]}` : t.dotSkipped(d));
    return `<li><span class="day ${f.state}" title="${esc(label)}"><span class="vh">${esc(label)}</span></span></li>`;
  });
  const nextLabel = t.dotNext(fmtShort(fridays.next, lang));
  cells.push(`<li><span class="day next" title="${esc(nextLabel)}"><span class="vh">${esc(nextLabel)}</span></span></li>`);
  return `<section class="fridays" aria-labelledby="fridays-h">
<h2 id="fridays-h" class="label">${t.fridays}</h2>
<ol class="days">${cells.join('')}</ol>
<p class="meta-line">${t.fridaySummary(fridays.list.length, fridays.shipped, fridays.skipped)} ${t.run(fridays.run)} ${t.next} <time datetime="${isoDate(fridays.next)}" data-next-friday>${dot(fridays.next)}</time></p>
</section>`;
}

function card(w, lang, r) {
  const x = w.text[lang];
  return `<li class="card" style="--c:${w.accent.light};--cd:${w.accent.dark}">
<a href="works/${w.slug}/">
${panel(w, lang, r, { decorative: true })}
<span class="card-meta"><span>${pad3(w.number)}</span><time datetime="${isoDate(w.date)}">${dot(w.date)}</time></span>
<span class="card-title">${esc(x.title)}</span>
<span class="card-tagline">${esc(x.tagline)}</span>
<span class="card-kind">${esc(w.kind[lang])} · ${esc(w.status[lang])}</span>
</a>
</li>`;
}

function homePage(works, fridays, lang) {
  const t = T[lang];
  const r = rel(langPrefix(lang)); // shared images live at the site root
  const since = works.length ? dot(works[works.length - 1].date) : dot(parseDate(config.firstFriday));
  const body = `<section class="hero">
<h1>${t.headline}</h1>
<div class="hero-side">
<p>${t.intro}</p>
<p class="label">${t.stats(works.length, since)}</p>
</div>
</section>
<ol class="cards" reversed>
${works.map((w) => card(w, lang, r)).join('\n')}
</ol>
${fridaysSection(fridays, lang, '')}`;
  return layout({ lang, pagePath: '', title: '', description: `${config.tagline[lang]} ${t.intro}`, body, bodyClass: 'home', works, section: 'projects' });
}

function workPage(work, works, lang) {
  const t = T[lang];
  const x = work.text[lang];
  const pagePath = `works/${work.slug}/`;
  const r = rel(langPrefix(lang) + pagePath);
  const home = r + langPrefix(lang);
  const actions = [];
  const { download, demo, source } = work.links || {};
  const own = (file) => `${r}works/${work.slug}/${file}`; // a file shipped with the entry
  // demo: { url } for an external page or { file } for a page shipped with the entry.
  if (demo) actions.push(`<a class="action" href="${esc(demo.file ? own(demo.file) : demo.url)}">${esc(demo.label?.[lang] || t.demo)} <span aria-hidden="true">${demo.file ? '→' : '↗'}</span></a>${demo.note ? `<span class="note">${esc(demo.note[lang])}</span>` : ''}`);
  // download: one { file, label, note } or a list of them.
  for (const d of [download].flat().filter(Boolean)) actions.push(`<a class="action" href="${own(d.file)}" download><span aria-hidden="true">↓</span> ${esc(d.label[lang])}</a>${d.note ? `<span class="note">${esc(d.note[lang])}</span>` : ''}`);
  if (source) actions.push(`<a class="action quiet" href="${esc(source.url)}">${esc(source.label?.[lang] || t.source)} <span aria-hidden="true">↗</span></a>`);
  const i = works.indexOf(work);
  const newer = works[i - 1];
  const older = works[i + 1];
  const body = `<article class="work">
<header class="work-head">
<p class="label"><span class="accent">${t.no} ${pad3(work.number)}</span> <span class="sep">/</span> <time datetime="${isoDate(work.date)}">${dot(work.date)}</time></p>
<h1>${esc(x.title)}</h1>
<p class="tagline">${esc(x.tagline)}</p>
</header>
${panel(work, lang, r, { lazy: false })}
<div class="work-body">
<aside class="facts">
<dl>
<div><dt>${t.kind}</dt><dd>${esc(work.kind[lang])}</dd></div>
<div><dt>${t.status}</dt><dd>${esc(work.status[lang])}</dd></div>
<div><dt>${t.madeWith}</dt><dd>${esc(work.madeWith)}</dd></div>
<div><dt>${t.friday}</dt><dd>${fmtDate(work.date, lang)}</dd></div>
<div><dt>${t.get}</dt><dd class="actions">${actions.length ? actions.join('') : `<span class="note">${t.notPublic}</span>`}</dd></div>
</dl>
</aside>
<div class="prose">
${workBody(work, lang, r, home)}
</div>
</div>
</article>
<nav class="pager" aria-label="${t.works}">
${older ? `<a class="older" href="${home}works/${older.slug}/"><span class="label">← ${t.older}</span><span class="pt">${esc(older.text[lang].title)}</span></a>` : '<span></span>'}
${newer ? `<a class="newer" href="${home}works/${newer.slug}/"><span class="label">${t.newer} →</span><span class="pt">${esc(newer.text[lang].title)}</span></a>` : '<span></span>'}
</nav>`;
  const first = (work.cover || Object.keys(work.shots || {}))[0];
  return layout({ lang, pagePath, title: x.title, description: x.summary, body, accent: work.accent, works, bodyClass: 'work-page', image: first ? `works/${work.slug}/${work.shots[first].files.light}` : undefined });
}

function ideasPage(works, lang) {
  const t = T[lang];
  const ideas = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/ideas.json'), 'utf8'));
  const order = { next: 0, maybe: 1, built: 2 };
  ideas.sort((a, b) => order[a.status] - order[b.status]);
  const list = ideas.map((i) => `<li class="${i.status}"><span class="idea">${esc(i[lang])}</span> <span class="status label">${t.statusIdea[i.status]}</span></li>`).join('\n');
  const action = config.formspreeId ? `https://formspree.io/f/${config.formspreeId}` : '';
  const body = `<article class="page">
<h1>${t.ideasTitle}</h1>
<p class="lede">${t.ideasIntro}</p>
<form class="ideabox" method="post" action="${action}" data-thanks="${esc(t.formThanks)}" data-error="${esc(t.formError)}" data-offline="${esc(t.formOffline)}">
<label for="idea">${t.formIdea}</label>
<textarea id="idea" name="idea" rows="4" required maxlength="2000"></textarea>
<label for="name">${t.formName}</label>
<input id="name" name="name" type="text" autocomplete="name" maxlength="100">
<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="trap" aria-hidden="true">
<input type="hidden" name="_language" value="${lang}">
<button type="submit">${t.formSend}</button>
<p class="form-status" role="status" aria-live="polite"></p>
<p class="note">${t.formPrivacy}</p>
</form>
${ideas.length ? `<h2 class="label">${t.ideasList}</h2>\n<ul class="ideas">\n${list}\n</ul>` : ''}
</article>`;
  return layout({ lang, pagePath: 'ideas/', title: t.ideasTitle, description: t.ideasIntro, body, works, section: 'ideas' });
}

function aboutPage(works, lang) {
  const { data, body: src } = frontmatter(path.join(ROOT, `content/pages/about.${lang}.md`));
  const r = rel(langPrefix(lang) + 'about/');
  const body = `<article class="page"><h1>${esc(data.title)}</h1><div class="prose">${markdown(src, { lang, linkRoot: r + langPrefix(lang) })}</div></article>`;
  const description = src.trim().split('\n')[0];
  return layout({ lang, pagePath: 'about/', title: data.title, description, body, works, section: 'about' });
}

function notFoundPage(works) {
  const base = new URL(SITE_URL).pathname.replace(/\/$/, '') + '/';
  const body = `<article class="page lost">
<h1>${T.en.notFoundTitle}</h1>
<p class="lede">${T.en.notFound}<br><span lang="de">${T.de.notFound}</span></p>
<p class="label"><a href="${base}">${T.en.home}</a> <span class="sep">/</span> <a href="${base}de/" lang="de">${T.de.home}</a></p>
</article>`;
  return layout({ lang: 'en', pagePath: '', title: T.en.notFoundTitle, description: T.en.notFound, body, works, root: base })
    .replace(/<link rel="(canonical|alternate)" (hreflang|href)[^>]*>\n/g, '');
}

function feed(works, lang) {
  const t = T[lang];
  const base = `${SITE_URL}/${langPrefix(lang)}`;
  const updated = works.length ? works[0].date.toISOString() : new Date(0).toISOString();
  const entries = works.map((w) => {
    const x = w.text[lang];
    const url = `${base}works/${w.slug}/`;
    return `<entry>
<title>${esc(`${pad3(w.number)} ${x.title}`)}</title>
<link href="${url}"/>
<id>${url}</id>
<updated>${w.date.toISOString()}</updated>
<summary>${esc(x.summary)}</summary>
<content type="html">${esc(workBody(w, lang, `${SITE_URL}/`, base))}</content>
</entry>`;
  });
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">
<title>${config.name}</title>
<subtitle>${esc(config.tagline[lang])}</subtitle>
<link href="${base}"/>
<link rel="self" href="${base}feed.xml"/>
<id>${base}</id>
<updated>${updated}</updated>
<author><name>${esc(config.author)}</name></author>
${entries.join('\n')}
</feed>
`;
}

/* ---------- write ---------- */

function write(file, content) {
  const target = path.join(DIST, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  const works = loadWorks();
  const fridays = loadFridays(works);

  for (const lang of LANGS) {
    const p = langPrefix(lang);
    write(`${p}index.html`, homePage(works, fridays, lang));
    for (const w of works) write(`${p}works/${w.slug}/index.html`, workPage(w, works, lang));
    write(`${p}ideas/index.html`, ideasPage(works, lang));
    write(`${p}about/index.html`, aboutPage(works, lang));
    write(`${p}feed.xml`, feed(works, lang));
  }
  write('404.html', notFoundPage(works));

  // Images and downloads live once, under works/<slug>/, and are shared by both languages.
  for (const w of works) {
    for (const f of fs.readdirSync(w.dir)) {
      if (/\.(md|json)$/.test(f)) continue;
      fs.cpSync(path.join(w.dir, f), path.join(DIST, 'works', w.slug, f), { recursive: true });
    }
  }
  fs.cpSync(path.join(ROOT, 'src/fonts'), path.join(DIST, 'assets/fonts'), { recursive: true });
  for (const f of ['style.css', 'site.js', 'favicon.svg']) fs.cpSync(path.join(ROOT, 'src', f), path.join(DIST, 'assets', f));

  const urls = [];
  for (const lang of LANGS) for (const p of ['', 'ideas/', 'about/', ...works.map((w) => `works/${w.slug}/`)]) urls.push(`${SITE_URL}/${langPrefix(lang)}${p}`);
  write('sitemap.xml', `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  write('.nojekyll', '');

  if (!config.formspreeId) console.log('  note: formspreeId is empty in site.config.json, so the idea box will not send anything yet');
  console.log(`Built ${works.length} projects in ${LANGS.length} languages. ${fridays.list.length} Fridays, ${fridays.shipped} shipped, ${fridays.skipped} skipped.`);
}

build();
