/* Prepper Stick hub – core: i18n, router, storage, server detection.
 * Plain classic scripts on purpose: the hub must also work when opened
 * directly from the stick as file:// (no server, no ES modules). */
(function () {
  "use strict";
  const P = (window.P = window.P || {});

  // ------------------------------------------------------------ storage ---
  // localStorage can be missing or throw (private windows, file:// in some
  // browsers). Everything must still work without it.
  const mem = {};
  P.store = {
    get(k, d) {
      try { const v = localStorage.getItem("prepper." + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set(k, v) {
      try { localStorage.setItem("prepper." + k, JSON.stringify(v)); }
      catch (e) { mem[k] = v; }
    },
  };

  // --------------------------------------------------------------- i18n ---
  P.langs = ["en", "de"];
  P.lang = P.store.get("lang", (navigator.language || "en").slice(0, 2) === "de" ? "de" : "en");
  P.dict = P.dict || { en: {}, de: {} };
  /** T("key") → string in current language (falls back to English, then key). */
  P.T = function (key, vars) {
    let s = (P.dict[P.lang] && P.dict[P.lang][key]) || P.dict.en[key] || key;
    if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  };
  /** L({en:"..", de:".."}) → localized value; plain strings pass through. */
  P.L = function (v) {
    if (v == null) return "";
    if (typeof v === "string" || typeof v === "number" || Array.isArray(v)) return v;
    return v[P.lang] != null ? v[P.lang] : v.en;
  };

  /** X("English", "Deutsch") – inline bilingual text for content. */
  P.X = function (en, de) { return P.lang === "de" && de != null ? de : en; };

  // ------------------------------------------------------------- region ---
  P.regionId = function () {
    const conf = (window.PREPPER_CONFIG || {}).region || "de";
    return P.store.get("region", conf);
  };
  P.region = function () {
    const all = window.PREPPER_REGIONS || {};
    return all[P.regionId()] || all.eu || {};
  };

  // ---------------------------------------------------------------- DOM ---
  /** h("div.card#id", {attrs}, children…) – tiny hyperscript helper. */
  P.h = function (sel, attrs, ...kids) {
    const m = /^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i.exec(sel) || [];
    const el = document.createElement(m[1] || "div");
    (m[2] || "").replace(/([.#])([\w-]+)/g, (_, t, n) => (t === "." ? el.classList.add(n) : (el.id = n)));
    if (attrs && (typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k in el && typeof v !== "string") el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    const add = (c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) return c.forEach(add);
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return el;
  };
  P.$ = (s, r) => (r || document).querySelector(s);
  P.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  P.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  P.fmtBytes = function (b) {
    if (!b && b !== 0) return "";
    const u = ["B", "KB", "MB", "GB", "TB"]; let i = 0;
    while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; }
    return (b >= 100 || i === 0 ? Math.round(b) : b.toFixed(1)) + " " + u[i];
  };
  P.num = (v, d) => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : d; };
  P.fmt = (n, dig) => (isFinite(n) ? Number(n).toLocaleString(P.lang === "de" ? "de-DE" : "en-GB", { maximumFractionDigits: dig == null ? 1 : dig }) : "–");

  // -------------------------------------------------------------- icons ---
  // A handful of 24px stroke icons, drawn for this hub (no icon font needed).
  const I = {
    home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
    alert: "M12 3l10 18H2zM12 10v5M12 18v.5",
    tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
    book: "M4 4h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v15h-6a2 2 0 0 0-2 2 2 2 0 0 0-2-2H4zM12 5v16",
    map: "M9 4l6 2 6-2v15l-6 2-6-2-6 2V6zM9 4v15M15 6v15",
    chat: "M4 5h16v11H9l-5 4z M8 10h8",
    lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
    print: "M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z",
    info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.5v.5",
    help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 16.5v.5",
    bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
    heart: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
    drop: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
    run: "M13 4a1.5 1.5 0 1 0 0 .1M9 21l2-6 3 2v5M6 12l3-4 4 1 2 4 3 1M11 15l-1-5",
    wave: "M2 12c3-4 5 4 8 0s5-4 8 0 3 2 4 0M2 18c3-4 5 4 8 0s5-4 8 0 3 2 4 0",
    sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1",
    snow: "M12 2v20M3 7l18 10M3 17L21 7M9 4l3 2 3-2M9 20l3-2 3 2",
    rad: "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10L8 3a9 9 0 0 1 8 0zM13.7 13L21.5 13a9 9 0 0 1-4 7zM10.3 13L6.5 20a9 9 0 0 1-4-7z",
    id: "M3 5h18v14H3zM7 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 16c1-2 5-2 6 0M14 9h4M14 13h4",
    radio: "M4 9h16v11H4zM8 9l9-5M8 14a1 1 0 1 0 0 .1M13 13h4M13 16h4",
    signal: "M2 20h3v-4H2zM7 20h3v-8H7zM12 20h3V8h-3zM17 20h3V4h-3z",
    wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5v.5",
    flame: "M12 22a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-3 5-3 8a6 6 0 0 0 6 6z",
    compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z",
    calc: "M5 3h14v18H5zM8 7h8M8 11h2M12 11h2M16 11v.1M8 15h2M12 15h2M8 18.5h2M12 18.5h2M16 15v4",
    box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    battery: "M3 8h15v8H3zM20 11v2M6 10v4M9 10v4",
    search: "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l6 6",
    check: "M4 12l5 5L20 6",
    globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
    users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6",
    phone: "M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z",
    clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3",
    moon: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",
    menu: "M3 6h18M3 12h18M3 18h18",
    x: "M5 5l14 14M19 5L5 19",
    dl: "M12 3v12M7 10l5 5 5-5M4 20h16",
    play: "M7 4l13 8-13 8z",
    stop: "M6 6h12v12H6z",
    plus: "M12 5v14M5 12h14",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
    leaf: "M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7",
    wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z",
  };
  P.icon = function (name, cls) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "ic" + (cls ? " " + cls : ""));
    s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", I[name] || I.info);
    s.appendChild(p);
    return s;
  };

  // ------------------------------------------------------------- server ---
  // file:// → offline "pocket mode" (everything that needs no server).
  // http(s) → the launcher is running: library, AI, maps, vault saving.
  // The public web demo always runs in pocket mode: there is no launcher behind it.
  P.served = !window.PREPPER_DEMO && (location.protocol === "http:" || location.protocol === "https:");
  P.status = null;
  P.api = async function (path, opts) {
    opts = opts || {};
    const headers = Object.assign({ "X-Prepper": "1" }, opts.headers || {});
    const r = await fetch(path, Object.assign({}, opts, { headers }));
    if (!r.ok) throw new Error((await r.text().catch(() => "")) || r.status + "");
    const ct = r.headers.get("content-type") || "";
    return ct.includes("json") ? r.json() : r;
  };
  P.refreshStatus = async function () {
    if (!P.served) return null;
    try {
      const r = await fetch("/api/status", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      P.status = await r.json();
    } catch (e) {
      P.status = null; // launcher window was closed
    }
    document.dispatchEvent(new CustomEvent("prepper:status"));
    return P.status;
  };
  /** The library lives on its own origin (port+1) so ZIM scripts can't reach /api. */
  P.libBase = () => (P.status && P.status.library_port ? location.protocol + "//" + location.hostname + ":" + P.status.library_port : "");
  P.llmURL = (p) => "/llm" + p;
  P.libraryUp = () => !!(P.status && P.status.library && P.status.library.state === "running");
  P.aiState = () => (P.status && P.status.ai ? P.status.ai.state : "unavailable");
  P.manifest = () => window.PREPPER_MANIFEST || { items: [] };
  /** Localized catalog title / description (German texts come from catalog.toml). */
  P.tt = (i) => (P.lang === "de" && i.title_de) || i.title;
  P.tu = (i) => (P.lang === "de" && i.use_for_de) || i.use_for || "";
  P.items = (cat) => P.manifest().items.filter((i) => !cat || i.category === cat);

  // ------------------------------------------------------------- router ---
  P.routes = {};
  P.nav = []; // [{route, icon, key}]
  P.route = function (name, render, navEntry) {
    P.routes[name] = render;
    if (navEntry) P.nav.push(Object.assign({ route: name }, navEntry));
  };
  P.go = (hash) => { location.hash = hash; };
  let cleanup = null;
  P.onLeave = (fn) => { cleanup = fn; };
  P.render = function () {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    const raw = location.hash.replace(/^#\/?/, "") || "home";
    const [name, ...rest] = raw.split("/");
    const fn = P.routes[name] || P.routes.home;
    const view = P.$("#view");
    view.innerHTML = "";
    view.className = "view view-" + name;
    try {
      fn(view, rest.map(decodeURIComponent));
    } catch (e) {
      view.appendChild(P.h("div.card.warn", P.h("b", P.X("Error: ", "Fehler: ")), String(e && e.message)));
      console.error(e);
    }
    P.$$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === name));
    document.body.classList.remove("nav-open");
    if (!P._keepScroll) window.scrollTo(0, 0);
    P._keepScroll = false;
  };
  P.rerender = () => { P._keepScroll = true; P.render(); };

  // ------------------------------------------------------------- theme ---
  P.setTheme = function (t) {
    document.documentElement.dataset.theme = t;
    P.store.set("theme", t);
  };

  P.pageHead = function (title, sub, icon) {
    return P.h("header.page-head",
      icon ? P.icon(icon, "big") : null,
      P.h("div", P.h("h1", title), sub ? P.h("p.sub", sub) : null));
  };
  P.card = (cls, ...kids) => P.h("section.card" + (cls ? "." + cls.split(" ").join(".") : ""), ...kids);
  P.toast = function (msg, ms) {
    const t = P.h("div.toast", msg);
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("show"), 10);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, ms || 2500);
  };

  /** Checklist with persistent ticks (key → localStorage). */
  P.checklist = function (key, items) {
    const state = P.store.get("chk." + key, {});
    const ul = P.h("ul.checklist");
    items.forEach((it, i) => {
      const id = key + "." + i;
      const li = P.h("li" + (state[i] ? ".done" : ""));
      const cb = P.h("input", { type: "checkbox", id: "c_" + id.replace(/\W/g, "_"), checked: !!state[i] });
      cb.addEventListener("change", () => {
        state[i] = cb.checked;
        li.classList.toggle("done", cb.checked);
        P.store.set("chk." + key, state);
      });
      const txt = P.L(it);
      li.append(cb, P.h("label", { for: cb.id, html: P.md(txt) }));
      ul.appendChild(li);
    });
    return ul;
  };
  /** Minimal inline markdown: **bold**, _em_, `code`, [text](#route). */
  P.md = function (s) {
    return P.esc(P.L(s))
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|\W)_(.+?)_(?=\W|$)/g, "$1<i>$2</i>")
      .replace(/`(.+?)`/g, "<code>$1</code>")
      .replace(/\[(.+?)\]\((#[^)]+|https?:[^)]+)\)/g, '<a href="$2">$1</a>');
  };
})();
