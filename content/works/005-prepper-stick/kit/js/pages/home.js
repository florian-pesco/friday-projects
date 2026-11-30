/* Home: the first screen in a stressful moment. Big targets, no reading. */
(function () {
  "use strict";
  const { h, X, icon, L } = P;

  P.route("home", (v) => {
    const R = P.region();
    const S = window.PREPPER_SCENARIOS || [];

    // --- What is happening? -------------------------------------------------
    const pick = ["medical", "power", "evacuate", "water", "storm", "comms", "lost", "radiation"];
    v.append(h("div.section-title", h("h1", { style: { margin: 0 } }, X("What is happening?", "Was ist los?")),
      h("a", { href: "#situations" }, X("All situations →", "Alle Lagen →"))));
    v.append(h("div.grid", ...pick.map((id) => S.find((s) => s.id === id)).filter(Boolean).map(P.situationTile)));

    // --- Emergency numbers + quick tools --------------------------------------
    const regionSel = h("select", { style: { width: "auto", minHeight: "34px", padding: ".2rem .4rem" }, "aria-label": X("Region", "Region") });
    Object.keys(window.PREPPER_REGIONS).forEach((k) => regionSel.append(h("option", { value: k, selected: k === P.regionId() }, L(window.PREPPER_REGIONS[k].name))));
    regionSel.onchange = () => { P.store.set("region", regionSel.value); P.rerender(); };
    const nums = h("div.numbers", ...R.numbers.slice(0, 6).map(([n, label]) => h("a", { href: "tel:" + n.replace(/[^\d+]/g, "") }, h("b", n), h("span", L(label)))));
    const quick = h("div.grid.tight",
      ...["cpr", "signal", "water", "radio", "power", "sun"].map((id) => {
        const t = (P.TOOLS || []).find((x) => x.id === id);
        return h("a.tile" + (t.urgent ? ".urgent" : ""), { href: "#tool/" + id, style: { minHeight: "70px" } }, icon(t.icon), h("b", X(...t.t)));
      }));
    v.append(h("div.hero", { style: { marginTop: "1.2rem" } },
      P.card("sos", h("div.row", { style: { justifyContent: "space-between" } }, h("h2", { style: { margin: 0 } }, X("Emergency numbers", "Notrufnummern")), regionSel), h("p"), nums,
        h("p.small", { style: { marginTop: ".7rem" }, html: L(R.warn) })),
      P.card("", h("h2", X("Quick tools", "Schnelle Werkzeuge")), quick)));

    // --- This stick right now ------------------------------------------------
    const status = P.card("", h("h2", X("This stick right now", "Dieser Stick gerade")));
    const body = h("div");
    status.append(body);
    v.append(status);
    const paint = () => {
      body.replaceChildren();
      if (!P.served) {
        body.append(
          h("p", { html: X("You opened the hub directly as a file (<b>pocket mode</b>). Situations, tools, your plan and printing work. For the <b>library, maps and offline AI</b>, start the launcher on the stick:", "Du hast den Hub direkt als Datei geöffnet (<b>Taschenmodus</b>). Lagen, Werkzeuge, dein Plan und Drucken funktionieren. Für <b>Bibliothek, Karten und Offline-KI</b> den Launcher auf dem Stick starten:") }),
          h("ul", h("li", h("b", "Windows: "), h("code", "START-WINDOWS.bat")), h("li", h("b", "macOS: "), h("code", "START-MAC.command")), h("li", h("b", "Linux: "), h("code", "START-LINUX.sh"))),
          h("p", h("a.btn", { href: "#help" }, icon("help"), X("Step-by-step help", "Schritt-für-Schritt-Anleitung"))),
          h("p.small.muted", X("No computer? On Android, install apps/android/Kiwix.apk from the stick to read the libraries.", "Kein Computer? Auf Android apps/android/Kiwix.apk vom Stick installieren, um die Bibliotheken zu lesen.")));
        return;
      }
      const s = P.status;
      if (!s) { body.append(h("p", X("The launcher is not answering. Is its window still open?", "Der Launcher antwortet nicht. Ist sein Fenster noch offen?"))); return; }
      const st = (x) => ({ running: ["ok", X("ready", "bereit")], starting: ["warn", X("starting…", "startet …")], stopped: ["", X("sleeping – starts on first question", "schläft – startet bei der ersten Frage")], failed: ["bad", X("failed", "Fehler")], unavailable: ["bad", X("not available on this computer", "auf diesem Computer nicht verfügbar")] }[x] || ["", x]);
      const lib = st(s.library.state), ai = st(s.ai.state);
      const books = (s.library.books || []).length;
      body.append(h("div.grid",
        h("div.result", icon("book"), " ", X("Library", "Bibliothek"), h("br"), h("span.tag." + lib[0], lib[1]), books ? h("div.small.muted", books + X(" collections", " Sammlungen")) : null),
        h("div.result", icon("chat"), " ", X("Offline AI", "Offline-KI"), h("br"), h("span.tag." + ai[0], ai[1]), h("div.small.muted", s.ai.model_title || (s.recommended_model ? X("will use: ", "nutzt: ") + s.recommended_model : ""))),
        h("div.result", icon("box"), " ", X("Computer", "Computer"), h("br"), h("b", { style: { fontSize: "1.1rem" } }, s.platform), h("div.small.muted", s.ram_gb + " GB RAM · " + s.cpus + " CPU"))));
      if (s.lan && s.lan_urls && s.lan_urls.length) body.append(P.lanShare(s.lan_urls));
      else if (s.local) body.append(h("p.small.muted", X("Tip: to share this hub with phones over Wi-Fi (e.g. your phone's hotspot), start it from the folder PREPPER/share-over-wifi instead.", "Tipp: Um diesen Hub per WLAN mit Handys zu teilen (z. B. über den Hotspot deines Handys), ihn stattdessen aus dem Ordner PREPPER/share-over-wifi starten.")));
    };
    paint();
    document.addEventListener("prepper:status", paint);
    P.onLeave(() => document.removeEventListener("prepper:status", paint));

    // --- Battery & daylight ----------------------------------------------------
    const today = P.card("flat");
    const conf = window.PREPPER_CONFIG || {};
    const home = conf.home || R.center;
    if (home && P.sunTimes) {
      const lat = P.store.get("sun.lat", home.lat), lon = P.store.get("sun.lon", home.lon);
      const s = P.sunTimes(new Date(), lat, lon, -0.833);
      const tf = (d) => (d ? d.toLocaleTimeString(P.lang === "de" ? "de-DE" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : "–");
      today.append(h("div.row", icon("sun"), h("span", X("Sunrise ", "Sonnenaufgang ") + tf(s.rise) + " · " + X("Sunset ", "Sonnenuntergang ") + tf(s.set)), h("a.small", { href: "#tool/sun" }, X("details", "Details"))));
    }
    if (navigator.getBattery) {
      const b = h("div.row", icon("battery"), h("span", "…"));
      today.append(b);
      navigator.getBattery().then((bat) => {
        b.lastChild.textContent = X("This device: ", "Dieses Gerät: ") + Math.round(bat.level * 100) + " %" + (bat.charging ? X(" (charging)", " (lädt)") : X(" – night mode saves battery", " – Nachtmodus spart Akku"));
      }).catch(() => b.remove());
    }
    v.append(today);
  }, { icon: "home", key: "nav.home", group: 0 });

  /** QR code + URLs so phones can join over Wi-Fi. */
  P.lanShare = function (urls) {
    const box = h("div.card.info.flat", h("h3", X("Shared on the local network", "Im lokalen Netz geteilt")),
      h("p.small", X("Other phones and laptops on the same Wi-Fi can open:", "Andere Handys und Laptops im selben WLAN können öffnen:")));
    const row = h("div.row");
    urls.forEach((u) => {
      const item = h("div", { style: { textAlign: "center" } });
      if (window.qrcode) {
        try {
          const q = window.qrcode(0, "M"); q.addData(u); q.make();
          item.append(h("div", { html: q.createSvgTag({ cellSize: 4, margin: 2, scalable: false }), style: { background: "#fff", display: "inline-block", padding: "4px", borderRadius: "8px" } }));
        } catch (e) {}
      }
      item.append(h("div.mono", u));
      row.append(item);
    });
    box.append(row);
    return box;
  };
})();
