/* Library: offline encyclopedias & manuals (kiwix-serve), PDFs, apps. */
(function () {
  "use strict";
  const { h, X, icon, L } = P;

  const SHELVES = [
    { key: "med", icon: "heart", t: ["Medicine & first aid", "Medizin & Erste Hilfe"], ids: ["wiki-en-medicine", "wiki-en-medicine-mini", "wiki-de-medicine", "zimgit-medicine"] },
    { key: "surv", icon: "leaf", t: ["Survival & self-reliance", "Überleben & Selbstversorgung"], ids: ["post-disaster", "zimgit-water", "zimgit-knots", "zimgit-food", "usda-canning", "cd3wd", "appropedia", "energypedia", "trueprepper", "outdoors-se", "gardenology"] },
    { key: "know", icon: "globe", t: ["General knowledge", "Allgemeinwissen"], ids: ["wiki-en-top", "wiki-en-top-mini", "wiki-en-all", "wiki-de-mini", "wiki-de-top-mini", "wiki-de-all"] },
    { key: "fix", icon: "wrench", t: ["Repair & build", "Reparieren & bauen"], ids: ["ifixit", "diy-se", "ham-se"] },
    { key: "life", icon: "map", t: ["Travel & daily life", "Reisen & Alltag"], ids: ["wikivoyage-de", "wikivoyage-en-europe", "wikivoyage-en", "kochwiki"] },
  ];

  const books = () => P.items("library");
  const bookUrl = (b) => P.libBase() + "/kiwix/content/" + encodeURIComponent(b.book) + "/";

  /** Full-text search across all libraries (kiwix-serve, one request per language). */
  P.kiwixSearch = async function (q, opt) {
    opt = opt || {};
    const all = books().filter((b) => !opt.ids || opt.ids.includes(b.id));
    const byLang = {};
    all.forEach((b) => (byLang[b.lang || "en"] = byLang[b.lang || "en"] || []).push(b));
    const results = [];
    await Promise.all(Object.keys(byLang).map(async (lang) => {
      const qs = byLang[lang].map((b) => "books.name=" + encodeURIComponent(b.book)).join("&");
      const url = P.libBase() + `/kiwix/search?${qs}&pattern=${encodeURIComponent(q)}&format=xml&pageLength=${opt.limit || 15}`;
      try {
        const r = await fetch(url);
        if (!r.ok) return;
        const doc = new DOMParser().parseFromString(await r.text(), "application/xml");
        P.$$("item", doc).forEach((it, i) => {
          const get = (n) => (it.getElementsByTagName(n)[0] || {}).textContent || "";
          const bt = it.getElementsByTagName("book")[0];
          results.push({ title: get("title"), link: P.libBase() + get("link"), snippet: get("description"), book: bt ? (bt.getElementsByTagName("title")[0] || {}).textContent : "", lang, rank: i, words: +get("wordCount") || 0 });
        });
      } catch (e) { /* library not running */ }
    }));
    // "mini" ZIMs (e.g. all of German Wikipedia as summaries) have no full-text
    // index – kiwix silently skips them. Add title suggestions for them instead,
    // per phrase and per keyword, so they are findable (and usable by the AI).
    const minis = all.filter((b) => /_mini(_|$)/.test(b.book));
    if (minis.length) {
      const words = q.split(/\s+/).filter((w) => w.length > 3);
      const terms = Array.from(new Set([q].concat(words))).slice(0, 4);
      const seen = new Set(results.map((r) => r.link));
      await Promise.all(minis.map(async (b) => {
        for (const term of terms) {
          try {
            const r = await fetch(P.libBase() + `/kiwix/suggest?content=${encodeURIComponent(b.book)}&term=${encodeURIComponent(term)}&count=3`);
            if (!r.ok) continue;
            (await r.json()).filter((x) => x.kind === "path" && x.path).forEach((x, i) => {
              const link = P.libBase() + "/kiwix/content/" + encodeURIComponent(b.book) + "/" + x.path.split("/").map(encodeURIComponent).join("/");
              if (seen.has(link)) return;
              seen.add(link);
              results.push({ title: x.value, link, snippet: "", book: P.tt(b), lang: b.lang || "", rank: i + (term === q ? 0 : 1), words: 0 });
            });
          } catch (e) { /* ignore */ }
        }
      }));
    }
    // Interleave languages by rank, preferred language first.
    results.sort((a, b) => a.rank - b.rank || (a.lang === P.lang ? -1 : 1));
    return results.slice(0, opt.limit || 30);
  };

  function searchBox(initial) {
    const inp = h("input", { type: "search", value: initial || "", placeholder: X("Search all libraries (e.g. 'wound infection', 'Wasser filtern', 'fix bike chain')", "Alle Bibliotheken durchsuchen (z. B. „Wundinfektion“, „water filter“, „Fahrradkette reparieren“)") });
    const go = h("button.btn", icon("search"), X("Search", "Suchen"));
    const f = h("form.row.no-print", { style: { flexWrap: "nowrap" } }, inp, go);
    f.onsubmit = (e) => { e.preventDefault(); if (inp.value.trim()) P.go("library/search/" + encodeURIComponent(inp.value.trim())); };
    return f;
  }

  P.route("library", (v, args) => {
    v.append(P.pageHead(X("Library", "Bibliothek"), X("Encyclopedias, manuals and guides – all offline, searchable.", "Lexika, Handbücher und Ratgeber – alles offline und durchsuchbar."), "book"));
    const up = P.libraryUp();
    if (P.served && !up) v.append(P.card("warn", h("p", X("The library server is not running on this computer (state: ", "Der Bibliotheks-Server läuft auf diesem Computer nicht (Status: ") + (P.status ? P.status.library.state : "?") + ").", P.status && P.status.library.error ? h("br") : null, P.status && P.status.library.error ? h("span.small.mono", P.status.library.error) : null)));
    if (!P.served) v.append(P.card("info", h("p", { html: X("The libraries need the launcher (or the Kiwix app). Start <code>START-WINDOWS.bat</code> / <code>START-MAC.command</code> / <code>START-LINUX.sh</code> on the stick. On Android: install <code>apps/android/Kiwix.apk</code> and open the <code>.zim</code> files in <code>PREPPER/content/zim</code>.", "Die Bibliotheken brauchen den Launcher (oder die Kiwix-App). <code>START-WINDOWS.bat</code> / <code>START-MAC.command</code> / <code>START-LINUX.sh</code> auf dem Stick starten. Auf Android: <code>apps/android/Kiwix.apk</code> installieren und die <code>.zim</code>-Dateien aus <code>PREPPER/content/zim</code> öffnen.") })));

    if (args[0] === "search") return renderSearch(v, args.slice(1).join("/"));
    if (up) v.append(searchBox());

    const have = books();
    const seen = new Set();
    SHELVES.forEach((sh) => {
      const list = sh.ids.map((id) => have.find((b) => b.id === id)).filter(Boolean);
      list.forEach((b) => seen.add(b.id));
      if (list.length) v.append(shelf(sh.icon, X(...sh.t), list, up));
    });
    const rest = have.filter((b) => !seen.has(b.id));
    if (rest.length) v.append(shelf("book", X("More", "Weitere"), rest, up));
    if (!have.length) v.append(P.card("", h("p", X("No libraries on this stick.", "Keine Bibliotheken auf diesem Stick."))));

    // Documents (PDF) – open directly, also in pocket mode.
    const docs = P.items("docs");
    if (docs.length) {
      const base = P.served ? "/" : "../";
      v.append(h("div.section-title", h("h2", X("Official guides (PDF)", "Offizielle Ratgeber (PDF)"))));
      v.append(h("div.grid.wide", ...docs.map((d) => h("a.tile", { href: base + d.file, target: "_blank", rel: "noopener" }, icon("book"), h("b", P.tt(d)), h("span", P.tu(d) || ""), h("span.small", (d.lang || "").toUpperCase() + " · " + P.fmtBytes(d.size))))));
    }
    const apps = P.items("apps");
    if (apps.length) {
      const base = P.served ? "/" : "../";
      v.append(h("div.section-title", h("h2", X("Apps on the stick", "Apps auf dem Stick"))));
      v.append(h("div.grid.wide", ...apps.map((d) => h("a.tile", { href: base + d.file, download: "" }, icon("dl"), h("b", P.tt(d)), h("span", P.tu(d) || ""), h("span.small.mono", d.file)))));
      v.append(h("p.small.muted", X("Android: copy the .apk to the phone (or download it from this hub in LAN mode) and allow installing from unknown sources.", "Android: .apk aufs Handy kopieren (oder im LAN-Modus von diesem Hub herunterladen) und Installation aus unbekannten Quellen erlauben.")));
    }
  }, { icon: "book", key: "nav.library", group: 1 });

  function shelf(ic, title, list, up) {
    return h("div", h("div.section-title", h("h2", h("span", icon(ic), " ", title))),
      h("div.grid.wide", ...list.map((b) => h(up ? "a.tile" : "div.tile.disabled", up ? { href: bookUrl(b), target: "_blank", rel: "noopener" } : {},
        h("b", P.tt(b)), h("span", P.tu(b) || ""), h("span.small", [(b.lang || "").toUpperCase(), b.version, P.fmtBytes(b.size)].filter(Boolean).join(" · "))))));
  }

  /** Snippets come from third-party ZIM content: keep text and <b> only. */
  function safeSnippet(html) {
    const doc = new DOMParser().parseFromString("<div>" + (html || "") + "</div>", "text/html");
    const walk = (n) => Array.from(n.childNodes).map((c) => c.nodeType === 3 ? c.textContent : c.nodeName === "B" ? h("b", walk(c)) : walk(c));
    return walk(doc.body.firstChild);
  }
  P.safeSnippet = safeSnippet;

  async function renderSearch(v, q) {
    v.append(searchBox(q));
    const box = h("div", h("p.muted", X("Searching …", "Suche läuft …")));
    v.append(box);
    if (!P.libraryUp()) { box.replaceChildren(h("p", X("Library not running.", "Bibliothek läuft nicht."))); return; }
    const res = await P.kiwixSearch(q, { limit: 40 });
    box.replaceChildren();
    if (!res.length) { box.append(P.card("", h("p", X("Nothing found. Try fewer or other words (also in English/German).", "Nichts gefunden. Weniger oder andere Wörter versuchen (auch auf Englisch/Deutsch).")))); return; }
    box.append(h("p.small.muted", res.length + X(" results", " Treffer")));
    res.forEach((r) => box.append(h("a.card", { href: r.link, target: "_blank", rel: "noopener", style: { display: "block", textDecoration: "none", color: "inherit" } },
      h("b", { style: { color: "var(--accent)" } }, r.title), " ", h("span.tag", r.book), h("p.small", safeSnippet(r.snippet)))));
    v.append(h("p", h("a.btn.plain", { href: "#ai/" + encodeURIComponent(q) }, icon("chat"), X("Ask the offline AI about this", "Die Offline-KI dazu fragen"))));
  }
})();
