/* Reference tables used by the tools. Sources: see docs/SOURCES.md. */
window.PREPPER_REF = {
  // Shares of total calories; kcal per 100 g (USDA / BLS typical values).
  stockFoods: [
    { name: { en: "Rice, pasta (dry)", de: "Reis, Nudeln (trocken)" }, share: 0.30, kcal100: 365 },
    { name: { en: "Rolled oats / muesli", de: "Haferflocken / Müsli" }, share: 0.15, kcal100: 375 },
    { name: { en: "Lentils, dried beans", de: "Linsen, getrocknete Bohnen" }, share: 0.10, kcal100: 350 },
    { name: { en: "Canned vegetables & beans", de: "Gemüse- & Bohnenkonserven" }, share: 0.08, kcal100: 80, unit: "can" },
    { name: { en: "Canned fish / meat", de: "Fisch- / Fleischkonserven" }, share: 0.07, kcal100: 200, unit: "can" },
    { name: { en: "Cooking oil", de: "Speiseöl" }, share: 0.07, kcal100: 884 },
    { name: { en: "Peanut butter, nuts", de: "Erdnussbutter, Nüsse" }, share: 0.08, kcal100: 590 },
    { name: { en: "Crispbread / rusks", de: "Knäckebrot / Zwieback" }, share: 0.07, kcal100: 350 },
    { name: { en: "Honey, jam, sugar", de: "Honig, Marmelade, Zucker" }, share: 0.03, kcal100: 300 },
    { name: { en: "Chocolate", de: "Schokolade" }, share: 0.05, kcal100: 535 },
  ],
  pmrIntro: {
    en: "Licence-free in the EU: 0.5 W, fixed antenna, range typically 0.5–3 km in towns, up to 10 km+ with line of sight (hilltop to valley). There is <b>no official emergency channel</b>. Widely used community conventions: <b>channel 8 with CTCSS 16</b> as calling/distress channel, channel 1 for general traffic. Agree a channel with your family/neighbours <i>before</i> you need it. US FRS radios are illegal in the EU.",
    de: "In der EU anmeldefrei: 0,5 W, fest verbaute Antenne, Reichweite meist 0,5–3 km in der Stadt, mit Sichtverbindung (Berg–Tal) 10 km und mehr. Es gibt <b>keinen offiziellen Notrufkanal</b>. Verbreitete Konventionen: <b>Kanal 8 mit CTCSS 16</b> als Anruf-/Notkanal, Kanal 1 allgemein. Vereinbare einen Kanal mit Familie/Nachbarn, <i>bevor</i> du ihn brauchst. US-FRS-Geräte sind in der EU verboten.",
  },
  pmrNotes: {
    1: { en: "common general channel", de: "üblicher Allgemein-Kanal" },
    8: { en: "convention: calling / distress (CTCSS 16)", de: "Konvention: Anruf / Notruf (CTCSS 16)" },
    9: { en: "channels 9–16 only on radios made since 2016", de: "Kanäle 9–16 nur bei Geräten ab 2016" },
  },
  radioTables: [
    {
      title: { en: "CB radio (27 MHz, licence-free)", de: "CB-Funk (27 MHz, anmeldefrei)" },
      intro: { en: "40 channels EU-wide (80 in Germany), FM 4 W. Range 5–15 km, much further with a good antenna.", de: "40 Kanäle EU-weit (80 in Deutschland), FM 4 W. Reichweite 5–15 km, mit guter Antenne viel weiter." },
      cols: [{ en: "Channel", de: "Kanal" }, "MHz", { en: "Use", de: "Nutzung" }],
      rows: [
        ["9", "27.065", { en: "Traditional emergency channel (no legal status)", de: "Traditioneller Notrufkanal (ohne rechtlichen Status)" }],
        ["19", "27.185", { en: "Truckers / road traffic", de: "Fernfahrer / Straßenverkehr" }],
      ],
    },
    {
      title: { en: "Amateur radio emergency centres of activity (IARU)", de: "Amateurfunk-Notfunk-Aktivitätszentren (IARU)" },
      intro: { en: "Focal points for emergency traffic (±20 kHz), not reserved frequencies. Transmitting needs a licence – listening is legal for everyone with a shortwave receiver (SSB).", de: "Treffpunkte für Notfunkverkehr (±20 kHz), keine reservierten Frequenzen. Senden braucht eine Lizenz – mithören darf jeder mit einem Kurzwellenempfänger (SSB)." },
      cols: [{ en: "Band", de: "Band" }, "MHz", { en: "Scope", de: "Bereich" }],
      rows: [["80 m", "3.760", "IARU Region 1"], ["40 m", "7.110", "IARU Region 1"], ["20 m", "14.300", { en: "worldwide", de: "weltweit" }], ["17 m", "18.160", { en: "worldwide", de: "weltweit" }], ["15 m", "21.360", { en: "worldwide", de: "weltweit" }]],
    },
    {
      title: { en: "US: FRS (licence-free) / GMRS (licence)", de: "USA: FRS (anmeldefrei) / GMRS (Lizenz)" },
      cols: [{ en: "Channels", de: "Kanäle" }, "MHz", { en: "Max. power (FRS)", de: "Max. Leistung (FRS)" }],
      rows: [["1–7", "462.5625–462.7125", "2 W"], ["8–14", "467.5625–467.7125", "0.5 W"], ["15–22", "462.550–462.725", "2 W"]],
    },
  ],
  radiation: {
    shelter: [
      [{ en: "Outdoors", de: "Im Freien" }, "1"],
      [{ en: "Car", de: "Auto" }, "~1.5–2"],
      [{ en: "Wooden house, ground floor", de: "Holzhaus, Erdgeschoss" }, "~2–3"],
      [{ en: "Brick/concrete house, ground floor, interior room", de: "Massivhaus, Erdgeschoss, Innenraum" }, "~5–10"],
      [{ en: "Basement of a house", de: "Keller eines Hauses" }, "~10–20"],
      [{ en: "Large concrete building, centre of middle floors", de: "Großes Betongebäude, Mitte der mittleren Stockwerke" }, "~20–50"],
      [{ en: "Large building basement, underground car park, subway", de: "Keller eines Großgebäudes, Tiefgarage, U-Bahn" }, "~50–200+"],
      [{ en: "Purpose-built shelter (e.g. Swiss Schutzraum)", de: "Schutzraum (z. B. Schweizer Schutzraum)" }, "> 200"],
    ],
    shelterNote: { en: "Approximate values (FEMA nuclear detonation planning guidance and civil-defence literature). Thicker walls, more mass overhead and more distance from the outside are better. Example: factor 20 = you receive 1/20 of the outdoor dose.", de: "Ungefähre Werte (FEMA-Planungsleitfaden, Zivilschutzliteratur). Dickere Wände, mehr Masse darüber und mehr Abstand nach außen sind besser. Beispiel: Faktor 20 = du erhältst 1/20 der Dosis im Freien." },
    scale: [
      ["0.05–0.18 µSv/h", { en: "Normal outdoor dose rate in Germany (up to ~0.3 in granite / alpine areas)", de: "Normale Ortsdosisleistung in Deutschland (in Granit-/Alpengebieten bis ~0,3)" }],
      ["~2 mSv / " + "a", { en: "Natural radiation per year in Germany (Switzerland incl. radon & medical: ~6)", de: "Natürliche Strahlung pro Jahr in Deutschland (Schweiz inkl. Radon & Medizin: ~6)" }],
      ["~0.05–0.1 mSv", { en: "Transatlantic flight", de: "Transatlantikflug" }],
      ["10 mSv / 7 d", { en: "Germany: authorities order sheltering indoors", de: "Deutschland: Behörden ordnen Aufenthalt in Gebäuden an" }],
      ["100 mSv / 7 d", { en: "Germany: evacuation", de: "Deutschland: Evakuierung" }],
      ["100 mSv / 1st year", { en: "Germany: emergency reference level", de: "Deutschland: Notfall-Referenzwert" }],
      ["~1,000 mSv", { en: "Acute radiation sickness becomes likely (nausea within hours)", de: "Akute Strahlenkrankheit wird wahrscheinlich (Übelkeit innerhalb von Stunden)" }],
      ["~4,000–5,000 mSv", { en: "Lethal for about half of people without medical treatment", de: "Ohne Behandlung für etwa die Hälfte tödlich" }],
    ],
  },
  nato: [["A", "Alfa"], ["B", "Bravo"], ["C", "Charlie"], ["D", "Delta"], ["E", "Echo"], ["F", "Foxtrot"], ["G", "Golf"], ["H", "Hotel"], ["I", "India"], ["J", "Juliett"], ["K", "Kilo"], ["L", "Lima"], ["M", "Mike"], ["N", "November"], ["O", "Oscar"], ["P", "Papa"], ["Q", "Quebec"], ["R", "Romeo"], ["S", "Sierra"], ["T", "Tango"], ["U", "Uniform"], ["V", "Victor"], ["W", "Whiskey"], ["X", "X-ray"], ["Y", "Yankee"], ["Z", "Zulu"], ["0", "Zero"], ["1", "One (Wun)"], ["2", "Two"], ["3", "Three (Tree)"], ["4", "Four (Fower)"], ["5", "Five (Fife)"], ["6", "Six"], ["7", "Seven"], ["8", "Eight (Ait)"], ["9", "Nine (Niner)"]],
  groundAir: [
    ["V", { en: "Require assistance", de: "Benötigen Hilfe" }],
    ["X", { en: "Require medical assistance", de: "Benötigen ärztliche Hilfe" }],
    ["N", { en: "No / negative", de: "Nein" }],
    ["Y", { en: "Yes / affirmative", de: "Ja" }],
    ["↑", { en: "Proceeding in this direction", de: "Wir gehen in diese Richtung" }],
  ],
};
