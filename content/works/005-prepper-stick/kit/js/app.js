/* Boot: navigation, header controls, status polling. */
(function () {
  "use strict";
  const { h, T, icon, $ } = P;

  function buildNav() {
    const nav = $("#nav");
    nav.innerHTML = "";
    const groups = {};
    P.nav.forEach((n) => (groups[n.group || 0] = groups[n.group || 0] || []).push(n));
    Object.keys(groups).sort().forEach((g, gi) => {
      if (gi) nav.appendChild(h("div.sep"));
      groups[g].forEach((n) => {
        nav.appendChild(h("a", { href: "#" + n.route, "data-route": n.route }, icon(n.icon), T(n.key)));
      });
    });
    const conf = window.PREPPER_CONFIG || {};
    nav.appendChild(h("div.foot",
      T("nav.mode") + ": " + (P.served ? T("mode.served") : T("mode.pocket")),
      conf.built ? h("div", T("about.built") + " " + conf.built.slice(0, 10)) : null));
  }

  function buildHeader() {
    $("#menuBtn").replaceChildren(icon("menu"));
    $("#menuBtn").onclick = () => document.body.classList.toggle("nav-open");
    const lb = $("#langBtn");
    lb.textContent = P.lang.toUpperCase();
    lb.onclick = () => {
      P.lang = P.lang === "en" ? "de" : "en";
      P.store.set("lang", P.lang);
      document.documentElement.lang = P.lang;
      lb.textContent = P.lang.toUpperCase();
      $("#brandSub").textContent = T("brand.sub");
      buildNav();
      P.rerender();
    };
    const themes = ["auto", "light", "dark", "night"];
    const tb = $("#themeBtn");
    const paint = () => {
      const t = document.documentElement.dataset.theme || "auto";
      tb.replaceChildren(icon(t === "night" ? "eye" : t === "dark" ? "moon" : "sun"), h("span.hide-sm", T("theme." + t)));
      tb.title = T("theme.hint");
    };
    tb.onclick = () => {
      const cur = document.documentElement.dataset.theme || "auto";
      const next = themes[(themes.indexOf(cur) + 1) % themes.length];
      if (next === "auto") { delete document.documentElement.dataset.theme; P.store.set("theme", null); }
      else P.setTheme(next);
      paint();
      document.dispatchEvent(new CustomEvent("prepper:theme"));
    };
    paint();
    $("#brandSub").textContent = T("brand.sub");
    document.documentElement.lang = P.lang;
  }

  function paintDots() {
    const d = $("#dots");
    if (!d) return;
    d.replaceChildren();
    if (!P.served) {
      d.append(h("span.tag", { title: T("mode.pocket.hint") }, T("mode.pocket")));
      return;
    }
    const s = P.status;
    const cls = (st) => (st === "running" ? "ok" : st === "starting" ? "warn" : st === "stopped" ? "" : "bad");
    if (!s) { d.append(h("span.tag.bad", T("status.offline"))); return; }
    d.append(
      h("span.tag", { title: T("nav.library") }, h("span.dot." + (cls(s.library.state) || "x")), " ", T("nav.library")),
      " ",
      h("span.tag", { title: T("nav.ai") }, h("span.dot." + (cls(s.ai.state) || "x")), " ", T("short.ai"))
    );
    if (s.lan) d.append(" ", h("span.tag.accent", "LAN"));
  }

  let timer = null;
  async function poll() {
    clearTimeout(timer);
    await P.refreshStatus();
    paintDots();
    const busy = P.status && (P.status.ai.state === "starting" || P.status.library.state === "starting");
    timer = setTimeout(poll, busy ? 2000 : 15000);
  }
  P.pollNow = poll;

  document.addEventListener("prepper:status", paintDots);
  window.addEventListener("hashchange", P.render);
  buildHeader();
  buildNav();
  // Served: wait for the first status (max 1.5 s) so pages like "My plan"
  // know they can save to the stick before they render.
  if (P.served) Promise.race([poll(), new Promise((r) => setTimeout(r, 1500))]).then(P.render);
  else { paintDots(); P.render(); }
})();
