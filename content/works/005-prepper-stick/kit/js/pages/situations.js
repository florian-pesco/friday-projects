/* Situations: "what's happening?" → a calm, phased checklist. */
(function () {
  "use strict";
  const { h, X, icon, L } = P;
  const KIND = {
    acute: [X("Act now", "Sofort handeln"), "bad"],
    realistic: [X("Happens regularly", "Kommt regelmäßig vor"), "warn"],
    everyday: [X("Everyday", "Alltag"), "ok"],
    rare: [X("Rare, severe", "Selten, schwer"), ""],
    prep: [X("Before", "Vorher"), "accent"],
  };
  const kindTag = (k) => { const v = KIND[k] || ["", ""]; return h("span.tag" + (v[1] ? "." + v[1] : ""), P.lang === "de" ? kindDe(k) : v[0]); };
  function kindDe(k) { return { acute: "Sofort handeln", realistic: "Kommt regelmäßig vor", everyday: "Alltag", rare: "Selten, schwer", prep: "Vorher" }[k] || ""; }
  function kindEn(k) { return { acute: "Act now", realistic: "Happens regularly", everyday: "Everyday", rare: "Rare, severe", prep: "Before" }[k] || ""; }
  P.kindTag = (k) => { const v = KIND[k] || ["", ""]; return h("span.tag" + (v[1] ? "." + v[1] : ""), P.lang === "de" ? kindDe(k) : kindEn(k)); };

  P.situationTile = (s) => h("a.tile" + (s.urgent ? ".urgent" : ""), { href: "#situation/" + s.id }, icon(s.icon), h("b", L(s.title)), h("span", L(s.summary)));

  P.route("situations", (v) => {
    v.append(P.pageHead(X("Situations", "Lagen"), X("Pick what is happening. Each page is a short checklist in the order you need it.", "Wähle, was passiert. Jede Seite ist eine kurze Checkliste in der Reihenfolge, in der du sie brauchst."), "alert"));
    const groups = [["acute"], ["realistic", "everyday"], ["rare"], ["prep"]];
    const names = [X("Emergencies", "Notfälle"), X("Disruptions that happen every few years", "Störungen, die alle paar Jahre vorkommen"), X("Rare but severe", "Selten, aber schwer"), X("Prepare", "Vorsorgen")];
    groups.forEach((g, i) => {
      v.append(h("div.section-title", h("h2", names[i])));
      v.append(h("div.grid", ...window.PREPPER_SCENARIOS.filter((s) => g.includes(s.kind)).map(P.situationTile)));
    });
  }, { icon: "alert", key: "nav.situations", group: 0 });

  P.route("situation", (v, [id]) => {
    const s = window.PREPPER_SCENARIOS.find((x) => x.id === id);
    if (!s) return P.go("situations");
    v.append(h("p.no-print", h("a", { href: "#situations" }, "← " + X("All situations", "Alle Lagen"))));
    v.append(P.pageHead(L(s.title), L(s.summary), s.icon));
    const R = P.region();
    const top = h("div.row.no-print", { style: { marginBottom: "1rem" } }, P.kindTag(s.kind));
    if (s.kind === "acute") top.append(h("a.btn.danger", { href: "tel:" + (R.emergency || "112") }, icon("phone"), X("Call ", "Anrufen ") + (R.emergency || "112")));
    (s.tools || []).forEach((t) => {
      const tool = (P.TOOLS || []).find((x) => x.id === t);
      if (tool) top.append(h("a.btn.plain", { href: "#tool/" + t }, icon(tool.icon), X(...tool.t)));
    });
    top.append(h("button.btn.ghost", { onclick: () => { P.store.set("chk." + s.id + ".reset", 1); s.phases.forEach((p) => P.store.set("chk." + s.id + "." + p.key, {})); P.rerender(); } }, X("Clear ticks", "Haken löschen")));
    top.append(h("button.btn.ghost", { onclick: () => window.print() }, icon("print"), X("Print", "Drucken")));
    v.append(top);
    const cls = ["p0", "p1", "p2", "p3"];
    s.phases.forEach((ph, i) => {
      v.append(h("div.phase." + cls[Math.min(i, 3)], h("h3", L(ph.title)), P.checklist(s.id + "." + ph.key, ph.items)));
    });
    (s.callouts || []).forEach((c) => v.append(h("div.callout." + (c.type || "tip"), { html: P.md(c.text) })));
    // Cross-links into the offline library and AI when available.
    const more = h("div.row.no-print", { style: { marginTop: "1rem" } });
    if (s.library && s.library.length) {
      s.library.forEach((q) => more.append(h("a.btn.plain", { href: "#library/search/" + encodeURIComponent(q) }, icon("search"), q)));
    }
    more.append(h("a.btn.plain", { href: "#ai/" + encodeURIComponent(X("Situation: ", "Lage: ") + L(s.title) + ". ") }, icon("chat"), X("Ask the offline AI", "Offline-KI fragen")));
    v.append(P.card("flat", h("h3", X("Learn more on this stick", "Mehr dazu auf diesem Stick")), more));
    if (s.id === "power" || s.id === "comms" || s.id === "radiation") {
      v.append(P.card("info", h("h3", X("Official information in ", "Offizielle Informationen in ") + L(R.name)), h("p", { html: L(R.broadcast) }), h("p", { html: L(R.warn) })));
    }
  });
})();
