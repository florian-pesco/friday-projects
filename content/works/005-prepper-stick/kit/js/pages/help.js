/* Help: how to start the kit on each device, what each part is for, and
   what to do when something does not work. Opened from HOW-TO-USE.html on
   the stick, so it must work without the launcher (file://). */
(function () {
  "use strict";
  const { h, X, icon } = P;

  const steps = (...items) => h("ol.help-steps", ...items.map((i) => h("li", { html: i })));
  const code = (s) => `<code>${s}</code>`;

  P.route("help", (v) => {
    v.append(P.pageHead(X("How to use this stick", "So benutzt du diesen Stick"),
      X("Start it, find your way around, fix common problems.", "Starten, zurechtfinden, typische Probleme lösen."), "help"));

    // ------------------------------------------------------------- status
    if (P.served) {
      v.append(P.card("ok flat", h("p", icon("check"), " ", h("b", X("The kit is running. ", "Das Kit läuft. ")),
        X("Keep the black window open while you use it. To stop, close that window.", "Lass das schwarze Fenster offen, solange du es benutzt. Zum Beenden das Fenster schließen."))));
    } else {
      v.append(P.card("warn", h("p", { html: X(
        "You are looking at the kit <b>without starting it</b>. Checklists, tools, your plan and printing already work. For the <b>library, map, offline AI and saving to the stick</b>, start it as shown below.",
        "Du siehst das Kit <b>ohne es zu starten</b>. Checklisten, Werkzeuge, dein Plan und Drucken gehen schon. Für <b>Bibliothek, Karte, Offline-KI und Speichern auf dem Stick</b> starte es wie unten beschrieben.") })));
    }

    // -------------------------------------------------------------- start
    v.append(h("h2", X("1 · Start it", "1 · Starten")));
    v.append(h("div.grid.help-os",
      P.card("", h("h3", "Windows"),
        steps(
          X("Open the stick in File Explorer.", "Stick im Datei-Explorer öffnen."),
          X(`Double-click ${code("START-WINDOWS.bat")}.`, `${code("START-WINDOWS.bat")} doppelklicken.`),
          X("A black window opens, then your browser shows the kit (after a few seconds).", "Ein schwarzes Fenster öffnet sich, danach zeigt der Browser das Kit (nach ein paar Sekunden)."),
          X("<b>Keep the black window open.</b> Close it when you are done.", "<b>Schwarzes Fenster offen lassen.</b> Zum Beenden schließen.")),
        h("p.small.muted", { html: X(
          `If Windows says "Windows protected your PC": click <b>More info → Run anyway</b>. Nothing is installed on the PC.`,
          `Wenn Windows „Der Computer wurde durch Windows geschützt“ meldet: <b>Weitere Informationen → Trotzdem ausführen</b>. Auf dem PC wird nichts installiert.`) })),
      P.card("", h("h3", "Mac"),
        steps(
          X("Open the stick in Finder.", "Stick im Finder öffnen."),
          X(`Double-click ${code("START-MAC.command")}.`, `${code("START-MAC.command")} doppelklicken.`),
          X("First time only: if macOS refuses (\"unidentified developer\"), <b>right-click → Open → Open</b>.", "Nur beim ersten Mal: Wenn macOS ablehnt („nicht verifizierter Entwickler“), <b>Rechtsklick → Öffnen → Öffnen</b>."),
          X("<b>Keep the Terminal window open.</b> Close it when you are done.", "<b>Terminal-Fenster offen lassen.</b> Zum Beenden schließen."))),
      P.card("", h("h3", "Linux"),
        steps(
          X("Open a terminal in the stick folder.", "Ein Terminal im Stick-Ordner öffnen."),
          X(`Type ${code("sh START-LINUX.sh")} and press Enter.`, `${code("sh START-LINUX.sh")} eingeben, Enter.`),
          X("<b>Keep the terminal open.</b> Ctrl+C stops it.", "<b>Terminal offen lassen.</b> Strg+C beendet."))),
      P.card("", h("h3", X("Phone / tablet", "Handy / Tablet")),
        steps(
          X(`<b>From a laptop:</b> on the laptop, start the matching file in ${code("PREPPER/share-over-wifi")}. Phones on the same Wi-Fi or hotspot scan the QR code on its home page.`, `<b>Über einen Laptop:</b> am Laptop die passende Datei in ${code("PREPPER/share-over-wifi")} starten. Handys im selben WLAN oder Hotspot scannen den QR-Code auf der Startseite.`),
          X(`<b>Android alone:</b> plug the stick in with a USB-OTG adapter, install ${code("PREPPER/apps/android/Kiwix.apk")}, and open the libraries in ${code("PREPPER/content/zim")}.`, `<b>Android allein:</b> Stick mit USB-OTG-Adapter anstecken, ${code("PREPPER/apps/android/Kiwix.apk")} installieren und die Bibliotheken in ${code("PREPPER/content/zim")} öffnen.`)))));

    // --------------------------------------------------------------- tour
    v.append(h("h2", X("2 · What is where", "2 · Was ist wo")));
    const tour = [
      ["alert", "#situations", X("Situations", "Lagen"), X("Something is happening right now (power cut, injury, flood …): calm checklists, step by step.", "Gerade passiert etwas (Stromausfall, Verletzung, Hochwasser …): ruhige Checklisten, Schritt für Schritt.")],
      ["tool", "#tools", X("Tools", "Werkzeuge"), X("CPR coach with beat, SOS light, water disinfection, battery runtime, sunrise, radio channels, units.", "Wiederbelebungs-Coach mit Takt, SOS-Licht, Wasser entkeimen, Akkulaufzeit, Sonnenaufgang, Funkkanäle, Einheiten.")],
      ["book", "#library", X("Library", "Bibliothek"), X("Search Wikipedia, medicine, repair guides and survival books. Type a word, open a result.", "Wikipedia, Medizin, Reparaturanleitungen und Überlebensbücher durchsuchen. Wort eingeben, Treffer öffnen.")],
      ["map", "#map", X("Map", "Karte"), X("Offline map. Detailed for Germany, Austria, Switzerland and Italy; overview elsewhere. Red/green dots: hospitals, pharmacies, water. Tap for coordinates.", "Offline-Karte. Detailliert für Deutschland, Österreich, Schweiz und Italien, sonst Übersicht. Rote/grüne Punkte: Krankenhäuser, Apotheken, Wasser. Antippen für Koordinaten.")],
      ["chat", "#ai", X("Ask (offline AI)", "Fragen (Offline-KI)"), X("Ask in plain words. It looks things up in the library first and names its sources. The first question wakes it up (10–60 s).", "In normalen Worten fragen. Sie schlägt zuerst in der Bibliothek nach und nennt Quellen. Die erste Frage weckt sie (10–60 s).")],
      ["lock", "#personal", X("My plan & vault", "Mein Plan & Tresor"), X("Your emergency card (readable by helpers) and an encrypted vault for document scans. Write the passphrase down somewhere safe: nobody can recover it.", "Deine Notfallkarte (für Helfer lesbar) und ein verschlüsselter Tresor für Dokument-Scans. Passphrase sicher notieren: niemand kann sie wiederherstellen.")],
      ["print", "#print", X("Print kit", "Druck-Kit"), X("Wallet-sized cards for when there is no power at all. Print at 100 %.", "Karten im Scheckkartenformat für den Fall ganz ohne Strom. Mit 100 % drucken.")],
    ];
    v.append(h("div.grid", ...tour.map(([ic, href, t, d]) => h("a.tile", { href }, icon(ic), h("b", t), h("span.small", d)))));

    // ----------------------------------------------------------- problems
    v.append(h("h2", X("3 · If something does not work", "3 · Wenn etwas nicht geht")));
    const rows = [
      [X("The browser did not open.", "Der Browser ging nicht auf."), X(`Open any browser and type ${code("127.0.0.1:7737")} in the address bar.`, `Einen Browser öffnen und ${code("127.0.0.1:7737")} in die Adresszeile tippen.`)],
      [X(`"This site can't be reached"`, `„Die Website ist nicht erreichbar“`), X("The black window was closed. Start the kit again.", "Das schwarze Fenster wurde geschlossen. Das Kit neu starten.")],
      [X("The black window closes right away.", "Das schwarze Fenster geht sofort wieder zu."), X(`Hold Shift, right-click in the stick folder, choose "Open PowerShell window here" and type ${code(".\\START-WINDOWS.bat")}. The error stays visible.`, `Shift halten, Rechtsklick im Stick-Ordner, „PowerShell-Fenster hier öffnen“ und ${code(".\\START-WINDOWS.bat")} eingeben. Der Fehler bleibt sichtbar.`)],
      [X(`AI: "Windows blocked the AI engine"`, `KI: „Windows blocked the AI engine“`), X("Windows' Smart App Control does not allow the AI program on this PC. Everything else works. The AI runs on a Mac, on Linux, or on a Windows PC without Smart App Control.", "Die Smart App Control von Windows erlaubt das KI-Programm auf diesem PC nicht. Alles andere geht. Die KI läuft auf einem Mac, unter Linux oder auf einem Windows-PC ohne Smart App Control.")],
      [X("The AI is slow or fails to start.", "Die KI ist langsam oder startet nicht."), X("Close other programs. On the AI page choose the small model (0.8B).", "Andere Programme schließen. Auf der KI-Seite das kleine Modell (0.8B) wählen.")],
      [X("The map is grey or blurry.", "Die Karte ist grau oder unscharf."), X("Outside Germany, Austria, Switzerland and Italy there is only an overview map. Zoom out.", "Außerhalb von Deutschland, Österreich, Schweiz und Italien gibt es nur eine Übersichtskarte. Herauszoomen.")],
      [X(`"Pocket mode: saved in this browser only"`, `„Taschenmodus: nur in diesem Browser gespeichert“`), X("You opened the file directly. Start the kit (step 1) to save on the stick.", "Du hast die Datei direkt geöffnet. Das Kit starten (Schritt 1), um auf dem Stick zu speichern.")],
      [X("Everything is slow the first time.", "Beim ersten Mal ist alles langsam."), X("USB sticks are slow to read large files. Give it a minute; it gets faster.", "USB-Sticks lesen große Dateien langsam. Eine Minute Geduld, dann wird es schneller.")],
    ];
    v.append(P.card("", h("div.table-wrap", h("table", h("thead", h("tr", h("th", X("Problem", "Problem")), h("th", X("What to do", "Was tun")))),
      h("tbody", ...rows.map(([a, b]) => h("tr", h("td", h("b", a)), h("td", { html: b }))))))));

    // --------------------------------------------------------------- stop
    v.append(h("h2", X("4 · Stop and unplug", "4 · Beenden und abziehen")));
    v.append(P.card("", steps(
      X("Close the black window (Windows) or the Terminal (Mac/Linux).", "Das schwarze Fenster (Windows) bzw. das Terminal (Mac/Linux) schließen."),
      X("Eject the stick before pulling it out (Windows: <b>Safely Remove Hardware</b>; Mac: <b>Eject</b>). This protects your emergency card and vault.", "Den Stick vor dem Abziehen auswerfen (Windows: <b>Hardware sicher entfernen</b>; Mac: <b>Auswerfen</b>). Das schützt Notfallkarte und Tresor.")),
      h("p.small.muted", { html: X(`Every 6 months: start it once and run the check under <a href="#about">About this stick</a>.`, `Alle 6 Monate: einmal starten und die Prüfung unter <a href="#about">Über diesen Stick</a> ausführen.`) })));
  }, { icon: "help", key: "nav.help", group: 2 });
})();
