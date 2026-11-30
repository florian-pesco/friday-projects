/* About: what is on this stick, how to keep it alive, credits. */
(function () {
  "use strict";
  const { h, X, icon } = P;

  P.route("about", (v) => {
    const conf = window.PREPPER_CONFIG || {};
    const man = P.manifest();
    v.append(P.pageHead(X("About this stick", "Über diesen Stick"), X("What is on it, how to use it on different devices, and how to keep it fresh.", "Was drauf ist, wie man ihn auf verschiedenen Geräten nutzt und wie man ihn aktuell hält."), "info"));

    v.append(P.card("",
      h("h2", X("Three layers – something always works", "Drei Ebenen – irgendwas geht immer")),
      h("ol",
        h("li", { html: X("<b>Paper</b> – print the cards (Print kit) for wallet, grab bag, fuse box. Works with no power at all.", "<b>Papier</b> – Karten drucken (Druck-Kit) für Geldbörse, Notgepäck, Sicherungskasten. Geht ganz ohne Strom.") }),
        h("li", { html: X("<b>Any browser</b> – open <code>HOW-TO-USE.html</code>: situations, tools, CPR coach, SOS light, your plan, and this help.", "<b>Jeder Browser</b> – <code>HOW-TO-USE.html</code> öffnen: Lagen, Werkzeuge, Wiederbelebungs-Coach, SOS-Licht, dein Plan und diese Anleitung.") }),
        h("li", { html: X("<b>Start it</b> – <code>START-WINDOWS.bat</code> / <code>START-MAC.command</code> / <code>START-LINUX.sh</code>: adds library, map, offline AI and saving to the stick. The files in <code>PREPPER/share-over-wifi</code> share it with phones on the same Wi-Fi.", "<b>Starten</b> – <code>START-WINDOWS.bat</code> / <code>START-MAC.command</code> / <code>START-LINUX.sh</code>: dazu Bibliothek, Karte, Offline-KI und Speichern auf dem Stick. Die Dateien in <code>PREPPER/share-over-wifi</code> teilen alles mit Handys im selben WLAN.") })
      ),
      h("p", h("a.btn.plain", { href: "#help" }, icon("help"), X("Step-by-step help and troubleshooting", "Schritt-für-Schritt-Anleitung und Problemlösung"))),
      h("p.small.muted", X("Phones: Android can read the libraries with the Kiwix app and navigate with Organic Maps (both in apps/android). Or connect to a laptop that shares the kit over Wi-Fi (see How to use).", "Handys: Android liest die Bibliotheken mit der Kiwix-App und navigiert mit Organic Maps (beide in apps/android). Oder per WLAN mit einem Laptop verbinden, der das Kit teilt (siehe Anleitung)."))));

    // Inventory
    const groups = {};
    (man.items || []).forEach((i) => (groups[i.category] = groups[i.category] || []).push(i));
    const names = { library: X("Libraries", "Bibliotheken"), maps: X("Maps", "Karten"), ai: X("AI models", "KI-Modelle"), docs: X("Documents", "Dokumente"), apps: X("Apps", "Apps"), engine: X("AI engine", "KI-Engine"), kiwix: X("Library server", "Bibliotheks-Server") };
    let total = 0;
    const tb = h("tbody");
    Object.keys(names).forEach((c) => (groups[c] || []).forEach((i) => { total += i.size || 0; tb.append(h("tr", h("td", h("span.tag", names[c])), h("td", P.tt(i)), h("td.small.mono", i.version || ""), h("td.small", P.fmtBytes(i.size)))); }));
    v.append(P.card("", h("h2", X("Contents", "Inhalt")),
      h("p.small.muted", X("Built ", "Erstellt ") + (conf.built || "?").slice(0, 16).replace("T", " ") + " · " + X("profile ", "Profil ") + (conf.profile || "?") + " · " + P.fmtBytes(total)),
      h("div.table-wrap", h("table", h("thead", h("tr", h("th", ""), h("th", X("Item", "Inhalt")), h("th", X("Version", "Version")), h("th", X("Size", "Größe")))), tb))));

    // Integrity check
    const vbox = h("div");
    const vbtn = h("button.btn.plain", icon("check"), X("Check stick integrity", "Stick-Integrität prüfen"));
    v.append(P.card("", h("h2", X("Is the stick still OK?", "Ist der Stick noch in Ordnung?")),
      h("p", X("Flash memory can decay over years. This reads every file and compares it with the checksums written when the stick was built (takes a few minutes).", "Flash-Speicher kann über Jahre altern. Dies liest jede Datei und vergleicht sie mit den Prüfsummen vom Erstellen (dauert einige Minuten).")), vbtn, vbox));
    vbtn.disabled = !(P.served && P.status && P.status.local);
    const pollVerify = async (start) => {
      try {
        const r = await P.api("/api/verify", { method: start ? "POST" : "GET" });
        vbox.replaceChildren(h("p", r.running ? X(`Checking … ${r.done}/${r.total} files`, `Prüfe … ${r.done}/${r.total} Dateien`) : r.total ? (r.bad.length ? h("b", { style: { color: "var(--danger)" } }, X(`${r.bad.length} problems: `, `${r.bad.length} Probleme: `) + r.bad.slice(0, 10).join(", ")) : h("b", { style: { color: "var(--ok)" } }, X(`All ${r.total} files OK.`, `Alle ${r.total} Dateien OK.`))) : ""));
        if (r.running) setTimeout(() => pollVerify(false), 1500);
      } catch (e) { vbox.replaceChildren(h("p", "⚠ " + e.message)); }
    };
    vbtn.onclick = () => pollVerify(true);

    v.append(P.card("",
      h("h2", X("Keep it alive (every 6 months)", "Am Leben halten (alle 6 Monate)")),
      h("ol",
        h("li", X("Plug it in, start it, run the integrity check above.", "Einstecken, starten, Integritätsprüfung oben ausführen.")),
        h("li", { html: X("Update content on a computer with internet: <code>python3 build.py --out &lt;stick&gt;/PREPPER</code> – only new versions are downloaded; your <code>personal/</code> folder is never touched.", "Inhalte an einem Computer mit Internet aktualisieren: <code>python3 build.py --out &lt;Stick&gt;/PREPPER</code> – nur neue Versionen werden geladen; dein <code>personal/</code>-Ordner bleibt unberührt.") }),
        h("li", X("Copy personal/ to a second stick or drive once in a while (it's encrypted).", "personal/ ab und zu auf einen zweiten Stick oder eine Platte kopieren (ist verschlüsselt).")),
        h("li", X("Go through the calm-day prep list.", "Die Vorsorge-Liste durchgehen.")))));

    v.append(P.card("flat",
      h("h2", X("Privacy & credits", "Datenschutz & Danksagung")),
      h("p.small", X("Nothing on this stick phones home. The hub, the AI and the libraries run only on the computer the stick is plugged into. The vault is encrypted in your browser (AES-256-GCM, PBKDF2 600k).", "Nichts auf diesem Stick telefoniert nach Hause. Hub, KI und Bibliotheken laufen nur auf dem Computer, in dem der Stick steckt. Der Tresor wird im Browser verschlüsselt (AES-256-GCM, PBKDF2 600k).")),
      h("p.small.muted", "Kiwix & openZIM · Wikipedia, Wikivoyage, Wikibooks contributors (CC BY-SA) · iFixit (CC BY-NC-SA) · Appropedia · CD3WD · zimgit collections · OpenStreetMap contributors (ODbL) · Protomaps · MapLibre · llama.cpp (MIT) · Qwen (Apache-2.0) · BBK, BWL, Zivilschutz Österreich, FEMA, WHO, US Army (public guides) · KeePassXC · Organic Maps.")));
  }, { icon: "info", key: "nav.about", group: 2 });
})();
