---
title: Prepper Stick
tagline: Ein Notfallkit für Lagen, in denen Internet, Strom oder Computer nicht verlässlich sind.
summary: Ein 32-GB-USB-Stick mit Checklisten, Werkzeugen, Offline-Bibliotheken, Karten, einem lokalen KI-Modell und einem verschlüsselten Dokumententresor. Ein Skript baut ihn aus offiziellen Quellen, und er funktioniert ohne Internet.
---

Prepper Stick bringt ein Notfallkit auf einen USB-Stick. Er enthält Informationen und Werkzeuge für Lagen, in denen das Internet ausfällt, ein Computer gesperrt ist oder der Strom fehlt. Manche dieser Lagen gehören zum Alltag, etwa ein Stromausfall, ein Abkochgebot oder ein verlorener Pass im Ausland. Andere sind selten: ein regionaler Blackout über Tage, eine Strahlenwarnung oder Wochen ohne Infrastruktur.

## Was drauf ist

- **Lagen:** 13 kurze Checklisten in Phasen, von den ersten Minuten bis zu den Folgetagen. Sie behandeln Blackout, medizinischen Notfall, Evakuierung, Wasser, Sturm, Hitze, Kälte, Netzausfall, verlorene Dokumente, Strahlung und Langzeitkrisen.
- **Werkzeuge:** ein Metronom für die Wiederbelebung, ein SOS-Licht, START-Triage sowie Rechner für Wasserentkeimung, Vorrat, Akkulaufzeit, Sonnenaufgang und den Zerfall von Fallout.
- **Bibliothek:** rund 16 GB Offline-Wissen über Kiwix. Dazu gehören Wikipedia auf Englisch und Deutsch, eine Medizinsammlung, Reparaturanleitungen, eine Sammlung für die Zeit nach einer Katastrophe und offizielle Vorsorge-Ratgeber als PDF.
- **Karte:** eine Vektorkarte von Deutschland, Österreich, der Schweiz und Südtirol bis auf Straßenebene. Krankenhäuser, Apotheken und Trinkwasserstellen sind markiert.
- **KI-Modell:** Qwen3.5 mit 4 Milliarden Parametern, lokal ausgeführt über llama.cpp. Vor jeder Antwort durchsucht es die Bibliothek und nennt die Artikel, auf die es sich stützt.
- **Tresor:** verschlüsselte Kopien von Dokumenten und ein Familienplan. Verschlüsselt wird im Browser.
- **Druckkarten** für den Fall, dass gar kein Strom mehr da ist.

::shots 2-blackout 3-water 6-print

## Wie es funktioniert

Ein kleiner Launcher für Windows, macOS und Linux stellt den Hub bereit und startet die Server für Bibliothek und KI. Ohne ihn lassen sich Checklisten und Werkzeuge trotzdem öffnen, über eine einzelne HTML-Datei. Ist ein Computer kaputt oder gesperrt, startet vom Stick auch Ubuntu.

Ein Python-Skript baut den Stick aus einer Konfigurationsdatei. Es wählt die Inhalte nach Größe, Sprache, Region und Betriebssystem aus. Jeder Download wird mit der Prüfsumme des Herausgebers abgeglichen. Dateien über 4 GB werden geteilt, damit der Stick FAT32 und bootfähig bleiben kann.

## Prüfung und Korrekturen

Auf die erste Fassung folgten zwei unabhängige Prüfungen.

Die Software-Prüfung fand drei schwere Fehler, die alle behoben sind:
- Skripte in Bibliotheksseiten konnten auf den Tresor zugreifen.
- Ein Lesefehler konnte den Tresor leeren.
- Der KI-Prozess konnte im Hintergrund weiterlaufen.

Ein Faktencheck mit ERC 2025, CDC, NOAA und weiteren Quellen korrigierte die Gewitterregel und die Triage-Logik. Außerdem kam der Notruf bei Anaphylaxie dazu.

Unter Windows 11 zeigte sich, dass die intelligente App-Steuerung den unsignierten Launcher blockiert. Das Startskript wechselt dann in einen Lite-Modus, der den signierten Bibliotheksserver direkt nutzt.

## Grenzen

- macOS, das Booten vom Stick und Android wurden nicht auf echten Geräten getestet.
- Ein kleines lokales Modell macht Fehler. Das Kit ist keine medizinische Beratung.
- Inhalte veralten. Vorgesehen ist, den Stick alle sechs Monate neu zu bauen.
