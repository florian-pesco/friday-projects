# Friday Projects

A showcase for the Friday Projects: one finished project every Friday, in English and German.
It is a static site built by one script, [build.mjs](build.mjs), with no framework.

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Preview at http://localhost:4321/ with drafts included. Rebuilds when you save. |
| `npm run build` | Builds the public site into `dist/` (drafts left out). |
| `npm run check` | Checks the build for broken links, missing images and mismatched languages. |
| `npm test` | Build, link check and browser tests in one go. |
| `npm run new -- <slug> [date]` | Creates an empty draft entry with the next number. |

In Claude Code, `/friday-projects-publish <project folder>` writes a draft entry from a finished Friday Project.

## Adding a project

Each project is a folder in `content/works/`, for example `005-paper-radio/`:

- `meta.json` holds the number, date, accent colour, type, status, links, image descriptions and
  `cover` (the one to three images shown on the card and at the top of the project page).
- `en.md` and `de.md` hold the text. The header needs `title`, `tagline` and `summary`.
- Images are WebP: either one file, `name.webp`, or a pair, `name-light.webp` and `name-dark.webp`,
  of which the site shows the one matching the visitor's theme. Convert PNGs with
  `node tools/img.mjs 780 content/works/005-paper-radio shot-light.png shot-dark.png`.
- A line `::shots name1 name2 name3` in the text places a row of images. Every image needs a
  description in both languages under `shots` in `meta.json`. Don't repeat the cover images.

A new entry starts with `"draft": true` and only appears in `npm run dev`. Set it to `false` to publish.

### What is public, per project

`links` in `meta.json` decides what visitors can do. Anything set to `null` is not shown.

```json
"links": {
  "download": { "file": "Meridian-1.2.apk", "label": { "en": "…", "de": "…" }, "note": { "en": "…", "de": "…" } },
  "demo": { "url": "https://…" },
  "source": { "url": "https://github.com/…" }
}
```

A download file sits next to `meta.json` and becomes public with the repository.
If all three are `null`, the page says the project can't be tried yet.

## The row of Fridays

The home page shows one square per Friday since `firstFriday` in [site.config.json](site.config.json).
A Friday with a project is a filled square in that project's colour, a Friday without one is hatched,
and the next Friday is outlined. To explain a skipped week, add a note to
[content/weeks.json](content/weeks.json). The most recent Friday counts as "not published yet"
for a week before it turns into a skip.

## Idea box

The form on `/ideas/` sends through [Formspree](https://formspree.io). Create a free form there, then
put its ID (the part after `/f/` in the form's address) into `formspreeId` in `site.config.json`.
Until then the form tells visitors it isn't connected. The list below the form is
[content/ideas.json](content/ideas.json); `status` is `maybe`, `next` or `built`.

## Putting it online (GitHub Pages)

1. On GitHub, create a new **public** repository named `friday-projects`. Leave it empty (no README, no licence).
2. In this folder:
   ```
   git remote add origin https://github.com/florian-pesco/friday-projects.git
   git push -u origin main
   ```
3. In the repository on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Open the **Actions** tab. If the first run failed because Pages wasn't switched on yet, open it and
   choose **Re-run all jobs**. About a minute later the site is at https://florian-pesco.github.io/friday-projects/.

From then on every push to `main` builds, checks and publishes the site. It also rebuilds every
Saturday so the row of Fridays stays current. With a different repository name or a custom domain,
change `url` in `site.config.json` first.

## Files

- `build.mjs`: the generator, including all interface text in both languages
- `src/`: styles, the small script, fonts (Archivo and IBM Plex Mono, both SIL Open Font License)
- `content/`: projects, the about page, ideas, week notes
- `tools/`: preview server, checker, browser tests, image converter, screenshot tool
- `.github/workflows/deploy.yml`: the GitHub Pages deployment
- `print/` is ignored by git and holds personal print material.

`tools/img.mjs`, `tools/shoot.mjs` and `tools/e2e.mjs` need headless Chromium through Playwright
(`npx playwright install chromium`). On a machine without Chromium's system libraries they use
a copy in `~/.local/share/chromium-libs`.
