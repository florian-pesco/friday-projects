/* Print kit: the paper layer for when every battery is dead. */
(function () {
  "use strict";
  const { h, X, icon, L } = P;

  const CARDS = [
    { id: "ice", t: ["My emergency card", "Meine Notfallkarte"] },
    { id: "numbers", t: ["Emergency numbers & sirens", "Notrufnummern & Sirenen"] },
    { id: "cpr", t: ["CPR, bleeding, choking", "Wiederbelebung, Blutung, Ersticken"] },
    { id: "blackout", t: ["Blackout first steps", "Stromausfall: erste Schritte"] },
    { id: "water", t: ["Safe water", "Sicheres Wasser"] },
    { id: "signals", t: ["Radio & distress signals", "Funk & Notsignale"] },
    { id: "stick", t: ["How to use this stick", "So nutzt du diesen Stick"] },
  ];

  P.route("print", async (v) => {
    v.append(h("div.no-print", P.pageHead(X("Print kit", "Druck-Kit"), X("Credit-card sized cards for wallet, grab bag, fridge door and fuse box. Paper works when every battery is dead.", "Karten im Scheckkartenformat für Geldbörse, Notgepäck, Kühlschranktür und Sicherungskasten. Papier funktioniert, wenn alle Akkus leer sind."), "print")));
    const sel = P.store.get("print.sel", CARDS.map((c) => c.id));
    const boxes = h("div.row.no-print");
    CARDS.forEach((c) => {
      const cb = h("input", { type: "checkbox", checked: sel.includes(c.id) });
      cb.onchange = () => { const s = CARDS.filter((x, i) => boxes.querySelectorAll("input")[i].checked).map((x) => x.id); P.store.set("print.sel", s); P.rerender(); };
      boxes.append(h("label.row", { style: { gap: ".3rem", marginRight: ".8rem" } }, cb, X(...c.t)));
    });
    v.append(P.card("no-print", boxes, h("p.small.muted", X("Print at 100 % (no \"fit to page\"), cut along the dashed lines, fold or laminate with clear tape.", "Mit 100 % drucken (nicht „an Seite anpassen“), an den gestrichelten Linien ausschneiden, falten oder mit Klebefilm laminieren.")),
      h("button.btn", { onclick: () => window.print() }, icon("print"), X("Print", "Drucken"))));
    const sheet = h("div", { style: { background: "#fff", padding: "4mm", borderRadius: "8px" } });
    v.append(sheet);
    const ice = await P.loadIce();
    const R = P.region();
    const make = {
      ice: () => card(X("EMERGENCY CARD", "NOTFALLKARTE") + " / ICE", h("table", h("tbody", ...P.ICE_FIELDS.filter(([k]) => ice[k] || ["name", "blood", "allergies", "ice1"].includes(k)).map(([k, l]) => h("tr", h("th", { style: { width: "34%" } }, X(...l).split(" (")[0]), h("td", ice[k] || "")))))),
      numbers: () => card(X("EMERGENCY ", "NOTRUF ") + (R.flag || ""),
        h("table", h("tbody", ...R.numbers.slice(0, 9).map(([n, l]) => h("tr", h("th", { style: { whiteSpace: "nowrap", fontSize: "8pt" } }, n), h("td", L(l).replace(/ \((others|weitere):.*\)$/, "")))))),
        (R.sirens || []).length ? h("div", { style: { marginTop: "1mm" } }, ...R.sirens.slice(0, 3).map(([s, m]) => h("div", h("b", L(s) + ": "), L(m).split(" – ")[0]))) : null),
      cpr: () => card(X("CPR – ADULT", "WIEDERBELEBUNG – ERWACHSENE"),
        h("ol", { style: { margin: 0, paddingLeft: "4mm" } },
          h("li", X("No response → call 112, speaker on, get AED.", "Keine Reaktion → 112, Lautsprecher, AED holen.")),
          h("li", X("Not breathing normally → push centre of chest 5–6 cm, 100–120/min.", "Keine normale Atmung → Brustmitte 5–6 cm tief, 100–120/min drücken.")),
          h("li", X("Trained: 30 pushes : 2 breaths. Else push non-stop.", "Ausgebildet: 30 Drücken : 2 Beatmen. Sonst durchdrücken.")),
          h("li", X("AED: switch on, follow voice.", "AED: einschalten, Anweisungen folgen."))),
        h("div", h("b", X("Bleeding: ", "Blutung: ")), X("press hard, pack wound, pressure bandage; limb not stopping → tourniquet above wound, note time.", "fest drücken, Wunde ausstopfen, Druckverband; Arm/Bein hört nicht auf → Tourniquet oberhalb, Uhrzeit notieren.")),
        h("div", h("b", X("Choking: ", "Ersticken: ")), X("5 back blows ↔ 5 abdominal thrusts; not cleared → 112.", "5 Rückenschläge ↔ 5 Oberbauchkompressionen; nicht frei → 112."))),
      blackout: () => card(X("POWER CUT", "STROMAUSFALL"),
        h("ol", { style: { margin: 0, paddingLeft: "4mm" } },
          h("li", X("Torch, not candles. Switch off stove/iron/heaters. One lamp on.", "Lampe statt Kerze. Herd/Bügeleisen/Heizer aus. Eine Lampe an.")),
          h("li", X("Battery/car radio: regional station. Phone in power-save.", "Batterie-/Autoradio: Regionalsender. Handy auf Energiesparen.")),
          h("li", X("Fridge closed (4 h), freezer closed (24–48 h).", "Kühlschrank zu (4 h), Truhe zu (24–48 h).")),
          h("li", X("Fill water containers. Check on neighbours.", "Wasser abfüllen. Nach Nachbarn sehen.")),
          h("li", h("b", X("Never grill / generator / gas heater indoors (CO!).", "Nie Grill / Generator / Gasheizer drinnen (CO!)."))),
          h("li", X("Power back: devices on one by one.", "Strom zurück: Geräte nacheinander an.")))),
      water: () => card(X("SAFE WATER", "SICHERES WASSER"),
        h("div", h("b", X("Boil: ", "Abkochen: ")), X("1 min rolling boil (> 2000 m: 3 min).", "1 Min sprudelnd (> 2000 m: 3 Min).")),
        h("div", h("b", X("Unscented bleach: ", "Unparfümiertes Chlor-Bleichmittel: ")), X("5–9 %: 2 drops/l · 2.5–4.5 % (EU shops): 4–5 drops/l. Cloudy: double. Wait 30 min, slight chlorine smell.", "5–9 %: 2 Tropfen/l · 2,5–4,5 % (übliche EU-Produkte): 4–5 Tropfen/l. Trüb: doppelt. 30 Min warten, leichter Chlorgeruch.")),
        h("div", h("b", "SODIS: "), X("clear PET bottle ≤ 2 l, 6 h full sun (cloudy: 2 days).", "klare PET-Flasche ≤ 2 l, 6 h volle Sonne (bewölkt: 2 Tage).")),
        h("div", h("b", X("Need: ", "Bedarf: ")), X(`${(R.stock && R.stock.water_per_day) || 2} l per person per day.`, `${(R.stock && R.stock.water_per_day) || 2} l pro Person und Tag.`)),
        h("div", X("Filters don't stop viruses. Boiling doesn't remove chemicals.", "Filter stoppen keine Viren. Abkochen entfernt keine Chemikalien."))),
      signals: () => card(X("SIGNALS & RADIO", "SIGNALE & FUNK"),
        h("div", h("b", "SOS: "), "··· ––– ···  " + X("(light, sound, knocking)", "(Licht, Ton, Klopfen)")),
        h("div", h("b", X("Alpine distress: ", "Alpines Notsignal: ")), X("6×/min, 1 min pause. Reply 3×/min.", "6×/Min, 1 Min Pause. Antwort 3×/Min.")),
        h("div", h("b", X("Ground–air: ", "Boden–Luft: ")), X("V = need help · X = need medical help · Y yes · N no", "V = Hilfe · X = ärztl. Hilfe · Y ja · N nein")),
        h("div", h("b", "PMR446: "), X("ch 8 / CTCSS 16 calling (convention). ", "K8 / CTCSS 16 Anruf (Konvention). "), X("CB: ch 9 emergency.", "CB: K9 Notruf.")),
        h("div", h("b", X("Radio: ", "Radio: ")), L(R.broadcast).replace(/<[^>]+>/g, "").split(". ")[0] + ".")),
      stick: () => card(X("PREPPER STICK", "PREPPER STICK"),
        h("div", X("Plug into any computer. Open the stick and start:", "In einen Computer stecken. Stick öffnen und starten:")),
        h("div", h("b", "Windows: "), "START-WINDOWS.bat"),
        h("div", h("b", "Mac: "), "START-MAC.command · ", h("b", "Linux: "), "START-LINUX.sh"),
        h("div", X("Keep the black window open. Browser: 127.0.0.1:7737", "Schwarzes Fenster offen lassen. Browser: 127.0.0.1:7737")),
        h("div", X("Help: open HOW-TO-USE.html on the stick.", "Hilfe: HOW-TO-USE.html auf dem Stick öffnen.")),
        h("div", X("Phone: apps/android/Kiwix.apk reads the libraries.", "Handy: apps/android/Kiwix.apk liest die Bibliotheken."))),
    };
    function card(title, ...kids) { return h("div.wallet-card", h("h4", title), ...kids); }
    CARDS.filter((c) => sel.includes(c.id)).forEach((c) => sheet.append(make[c.id]()));
  }, { icon: "print", key: "nav.print", group: 2 });
})();
