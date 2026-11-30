/* Situation playbooks. Each phase is a checklist whose ticks are stored on
 * this device. Facts are from BBK, BABS/BWL, AT Zivilschutz, ERC 2025,
 * CDC/USDA, BfS – see docs/SOURCES.md. Keep entries short and actionable. */
window.PREPPER_SCENARIOS = [
  // ===================================================================== MEDICAL
  {
    id: "medical", icon: "heart", urgent: true, kind: "acute",
    title: { en: "Medical emergency", de: "Medizinischer Notfall" },
    summary: { en: "Someone collapsed, is bleeding, choking or has stroke signs.", de: "Jemand ist zusammengebrochen, blutet, erstickt oder zeigt Schlaganfall-Zeichen." },
    tools: ["cpr", "triage"],
    phases: [
      { key: "now", title: { en: "First 60 seconds", de: "Erste 60 Sekunden" }, items: [
        { en: "**Make it safe** for you: traffic, fire, electricity, gas. You cannot help if you get hurt.", de: "**Eigenschutz**: Verkehr, Feuer, Strom, Gas. Wenn du verletzt wirst, kannst du nicht helfen." },
        { en: "Person does not respond → **call 112** (speaker on), shout for help, send someone for an AED.", de: "Person reagiert nicht → **112 anrufen** (Lautsprecher an), laut um Hilfe rufen, jemanden einen AED holen lassen." },
        { en: "Not breathing normally, or unsure → **start chest compressions** ([CPR coach](#tool/cpr)).", de: "Keine normale Atmung oder unsicher → **Herzdruckmassage beginnen** ([Wiederbelebungs-Coach](#tool/cpr))." },
        { en: "Breathing but unresponsive (no injury) → **recovery position**, keep checking breathing.", de: "Atmet, aber reagiert nicht (keine Verletzung) → **stabile Seitenlage**, Atmung weiter prüfen." },
      ] },
      { key: "bleed", title: { en: "Severe bleeding", de: "Starke Blutung" }, items: [
        { en: "**Press hard** directly on the wound with a cloth (gloves or a plastic bag over your hand if available).", de: "**Fest direkt auf die Wunde drücken** mit einem Tuch (Handschuhe oder Plastiktüte über die Hand, wenn vorhanden)." },
        { en: "Deep wound: **pack** cloth into it and keep pressing. Then a firm pressure bandage.", de: "Tiefe Wunde: Tuch **hineinstopfen** und weiter drücken. Dann fester Druckverband." },
        { en: "Life-threatening limb bleeding that pressure does not stop: **tourniquet** 5–7 cm above the wound (not on a joint), tighten until bleeding stops. **Write down the time.** Never loosen it yourself.", de: "Lebensbedrohliche Blutung an Arm/Bein, die Druck nicht stoppt: **Tourniquet** 5–7 cm oberhalb der Wunde (nicht auf Gelenk), zudrehen bis die Blutung steht. **Uhrzeit notieren.** Nie selbst wieder lösen." },
        { en: "Lay the person down, keep them warm (shock).", de: "Person hinlegen, warm halten (Schock)." },
      ] },
      { key: "choke", title: { en: "Choking (adult)", de: "Ersticken (Erwachsene)" }, items: [
        { en: "Encourage **coughing**.", de: "Zum **Husten** auffordern." },
        { en: "Not working → up to **5 firm back blows** between the shoulder blades, leaning them forward.", de: "Hilft nicht → bis zu **5 kräftige Schläge zwischen die Schulterblätter**, Oberkörper nach vorn gebeugt." },
        { en: "Still blocked → up to **5 abdominal thrusts** (fist above the navel, pull in and up). Still blocked → **call 112** and keep alternating 5 + 5.", de: "Weiter blockiert → bis zu **5 Oberbauchkompressionen** (Faust über dem Nabel, ruckartig nach innen-oben). Weiter blockiert → **112 anrufen** und weiter 5 + 5 abwechseln." },
        { en: "Becomes unresponsive → 112 and CPR. Anyone who had abdominal thrusts must see a doctor. Babies: back blows + chest thrusts, **never** abdominal thrusts.", de: "Wird bewusstlos → 112 und Wiederbelebung. Nach Oberbauchkompressionen immer zum Arzt. Säuglinge: Rückenschläge + Brustkorbkompressionen, **niemals** Oberbauch." },
      ] },
      { key: "stroke", title: { en: "Stroke, heart attack, other", de: "Schlaganfall, Herzinfarkt, Sonstiges" }, items: [
        { en: "**FAST**: Face drooping, Arm weak, Speech slurred → **Time**: call 112 now, note when it started.", de: "**FAST**: Gesicht hängt, Arm schwach, Sprache verwaschen → **Zeit**: sofort 112, Beginn notieren." },
        { en: "Chest pain that may be the heart: call 112, sit them comfortably; adults may chew **300 mg aspirin** unless allergic / told not to.", de: "Brustschmerz, evtl. Herz: 112, bequem hinsetzen; Erwachsene dürfen **300 mg Aspirin** kauen, außer bei Allergie / ärztlichem Verbot." },
        { en: "Severe allergy (swelling, breathing trouble, collapse): **call 112**, their **adrenaline pen** into the outer thigh; second dose after 5 min if no better. Lie them down (sit up if breathing is hard).", de: "Schwere Allergie (Schwellung, Atemnot, Kollaps): **112 anrufen**, eigenen **Adrenalin-Pen** in den Oberschenkel außen; nach 5 Min zweite Dosis, wenn keine Besserung. Hinlegen (bei Atemnot aufsetzen)." },
        { en: "Known diabetic, confused but can swallow: **15–20 g sugar** (juice, sugar cubes), repeat after 15 min.", de: "Bekannter Diabetes, verwirrt, kann schlucken: **15–20 g Zucker** (Saft, Würfelzucker), nach 15 Min wiederholen." },
        { en: "Burns: **cool with running water for 20 minutes** (not ice), cover loosely with cling film. Large burns: avoid hypothermia.", de: "Verbrennung: **20 Minuten mit fließendem Wasser kühlen** (kein Eis), locker mit Frischhaltefolie abdecken. Großflächig: Unterkühlung vermeiden." },
      ] },
    ],
    callouts: [{ type: "tip", text: { en: "No phone network? 112 calls use any available network, even without your provider. If calls fail, move to higher ground or another spot and retry. SMS reaches family more often than calls – but 112 generally can't be texted (Germany: only via the nora app, registered in advance). In a long crisis, look up conditions in the medical library and ask the offline AI – but treat both as a second opinion.", de: "Kein Netz? 112 nutzt jedes verfügbare Netz, auch fremde. Wenn Anrufe scheitern: an einen höheren oder anderen Ort gehen und erneut versuchen. SMS erreichen Familie eher als Anrufe – an 112 kann man aber meist keine SMS schicken (Deutschland: nur per nora-App, vorher registriert). In einer langen Krise in der Medizin-Bibliothek nachlesen und die Offline-KI fragen – beides nur als zweite Meinung." } }],
    library: ["first aid", "Erste Hilfe", "wound", "fracture"],
  },
  // ===================================================================== POWER
  {
    id: "power", icon: "bolt", kind: "realistic",
    title: { en: "Power outage / blackout", de: "Stromausfall / Blackout" },
    summary: { en: "From a 2-hour outage to a regional blackout lasting days.", de: "Vom 2-Stunden-Ausfall bis zum regionalen Blackout über Tage." },
    tools: ["power", "sun", "radio"],
    phases: [
      { key: "now", title: { en: "First 15 minutes", de: "Erste 15 Minuten" }, items: [
        { en: "Check: only your home (fuse box, neighbours' lights) or the whole area?", de: "Prüfen: nur deine Wohnung (Sicherungskasten, Licht bei Nachbarn) oder das ganze Gebiet?" },
        { en: "Torch/headlamp instead of candles. Put this device's screen into **night mode** to save battery.", de: "Taschen-/Stirnlampe statt Kerzen. Dieses Gerät in den **Nachtmodus** stellen, um Akku zu sparen." },
        { en: "**Switch off** stove, oven, iron, heaters and machines that were running. Leave **one lamp on** to notice when power returns.", de: "Herd, Ofen, Bügeleisen, Heizgeräte und laufende Maschinen **ausschalten**. **Eine Lampe an** lassen, um die Rückkehr des Stroms zu bemerken." },
        { en: "Turn on a **battery/crank/car radio** (regional public broadcaster). Mobile networks often last only 30 min to a few hours on backup.", de: "**Batterie-/Kurbel-/Autoradio** an (regionaler öffentlich-rechtlicher Sender). Mobilfunk hält auf Notstrom oft nur 30 Min bis wenige Stunden." },
        { en: "Phone: **power saving / flight mode**, check messages at fixed times. Tell family you are OK while the network still works.", de: "Handy: **Energiesparmodus / Flugmodus**, zu festen Zeiten Nachrichten prüfen. Familie Bescheid geben, solange das Netz noch geht." },
      ] },
      { key: "hour", title: { en: "Hours", de: "Stunden" }, items: [
        { en: "Keep **fridge and freezer closed**: fridge safe ~4 h, full freezer ~48 h, half full ~24 h.", de: "**Kühlschrank und Gefriertruhe geschlossen** halten: Kühlschrank ~4 h sicher, volle Truhe ~48 h, halbvolle ~24 h." },
        { en: "Fill bottles, pots and the bathtub with water in case pumps stop.", de: "Flaschen, Töpfe und Badewanne mit Wasser füllen, falls Pumpen ausfallen." },
        { en: "Check on **neighbours** who are old, ill or depend on medical devices (oxygen, home dialysis, ventilation).", de: "Nach **Nachbarn** sehen, die alt, krank oder auf medizinische Geräte angewiesen sind (Sauerstoff, Heimdialyse, Beatmung)." },
        { en: "Lifts can trap people – use stairs. Garage doors and electric gates may need manual release.", de: "Aufzüge können steckenbleiben – Treppe nehmen. Garagentore und elektrische Tore ggf. manuell entriegeln." },
        { en: "Cash: ATMs and card terminals don't work.", de: "Bargeld: Geldautomaten und Kartenterminals funktionieren nicht." },
      ] },
      { key: "day", title: { en: "Day 1–3", de: "Tag 1–3" }, items: [
        { en: "**Never** use gas/charcoal grills, generators or camping heaters indoors or in the garage – **carbon monoxide** is invisible, odourless and kills. Generators ≥ 6 m from windows.", de: "Gas-/Holzkohlegrill, Generator oder Campingheizer **niemals** drinnen oder in der Garage – **Kohlenmonoxid** ist unsichtbar, geruchlos und tödlich. Generator ≥ 6 m von Fenstern." },
        { en: "Heat **one room**, close its doors, layers and blankets, hats. Ventilate briefly when using candles.", de: "**Einen Raum** heizen, Türen zu, Kleidung in Schichten, Decken, Mütze. Bei Kerzen regelmäßig kurz lüften." },
        { en: "Eat perishable food first, then the stock. Food that was above 4 °C for more than 2 h (meat, fish, dairy, leftovers): **throw away**. Never taste to test.", de: "Zuerst Verderbliches essen, dann Vorrat. Lebensmittel, die über 2 h wärmer als 4 °C waren (Fleisch, Fisch, Milchprodukte, Reste): **wegwerfen**. Nie durch Probieren testen." },
        { en: "Water from the tap may stop or become unsafe – follow announcements, see [Water](#situation/water).", de: "Leitungswasser kann ausfallen oder unsicher werden – Durchsagen beachten, siehe [Wasser](#situation/water)." },
        { en: "Toilet without water: bucket + bin bags + a little cat litter/sawdust. Don't flush if the sewage pumps are down.", de: "Toilette ohne Wasser: Eimer + Müllbeutel + etwas Katzenstreu/Sägespäne. Nicht spülen, wenn Abwasserpumpen ausgefallen sind." },
        { en: "Find out where **emergency points** are (Germany: many towns set up \"Katastrophenschutz-Leuchttürme\"; Austria: police stations stay staffed, municipal help points).", de: "Herausfinden, wo **Anlaufstellen** sind (Deutschland: viele Gemeinden richten Katastrophenschutz-Leuchttürme ein; Österreich: Polizeiinspektionen bleiben besetzt, Selbsthilfe-Stützpunkte der Gemeinden)." },
      ] },
      { key: "after", title: { en: "When power returns", de: "Wenn der Strom zurückkommt" }, items: [
        { en: "Switch devices on **one at a time**. Watch for sparks or a burning smell.", de: "Geräte **nacheinander** einschalten. Auf Funken oder Brandgeruch achten." },
        { en: "Check freezer contents (ice crystals or ≤ 4 °C: OK to refreeze).", de: "Gefriergut prüfen (Eiskristalle oder ≤ 4 °C: darf wieder eingefroren werden)." },
        { en: "Recharge everything; restock batteries, water and food you used. Note what you missed – that's your next prep project.", de: "Alles aufladen; Batterien, Wasser und Vorräte auffüllen. Notieren, was gefehlt hat – das ist dein nächstes Vorsorge-Projekt." },
      ] },
    ],
    library: ["blackout", "Stromausfall", "generator", "carbon monoxide"],
  },
  // ===================================================================== WATER
  {
    id: "water", icon: "drop", kind: "realistic",
    title: { en: "No water / boil-water notice", de: "Kein Wasser / Abkochgebot" },
    summary: { en: "Tap water stops, or the utility says it is unsafe.", de: "Leitungswasser fällt aus oder der Versorger meldet es als unsicher." },
    tools: ["water", "supplies"],
    phases: [
      { key: "now", title: { en: "Right away", de: "Sofort" }, items: [
        { en: "Supply still running but a cut is announced: **fill** bathtub, buckets, pots, bottles.", de: "Wasser läuft noch, Ausfall angekündigt: Badewanne, Eimer, Töpfe, Flaschen **füllen**." },
        { en: "Boil-water notice: use only boiled or bottled water for **drinking, cooking, brushing teeth, baby food, washing vegetables**, ice cubes.", de: "Abkochgebot: nur abgekochtes oder Flaschenwasser zum **Trinken, Kochen, Zähneputzen, für Babynahrung, Gemüsewaschen**, Eiswürfel." },
        { en: "Rolling boil **1 minute** (above 2,000 m: 3 minutes). Let it cool covered.", de: "**1 Minute** sprudelnd kochen (über 2.000 m: 3 Minuten). Abgedeckt abkühlen lassen." },
        { en: "Ration: **drinking comes first** (≥ 1.5 l per person per day, more in heat or when sick, for babies and nursing mothers).", de: "Einteilen: **Trinken hat Vorrang** (≥ 1,5 l pro Person und Tag, mehr bei Hitze, Krankheit, für Babys und Stillende)." },
      ] },
      { key: "day", title: { en: "Days", de: "Tage" }, items: [
        { en: "Hidden reserves: hot-water boiler, toilet cistern (not with cleaning blocks), canned vegetables' liquid.", de: "Versteckte Reserven: Warmwasserspeicher, Spülkasten (nicht mit WC-Steinen), Flüssigkeit aus Gemüsekonserven." },
        { en: "Can't boil? **Unscented chlorine bleach**: 2 drops per litre at 5–9 % (US products); typical German/Austrian/Swiss products are 2.5–4.5 % → about 4–5 drops. Or tablets – see [calculator](#tool/water).", de: "Abkochen unmöglich? **Unparfümiertes Chlor-Bleichmittel**: 2 Tropfen pro Liter bei 5–9 % (US-Produkte); übliche Produkte in DE/AT/CH haben 2,5–4,5 % → etwa 4–5 Tropfen. Oder Tabletten – siehe [Rechner](#tool/water)." },
        { en: "Hygiene with minimal water: hand sanitiser, wet wipes, wash in a bowl, then use that water to flush.", de: "Hygiene mit wenig Wasser: Desinfektionsmittel, Feuchttücher, in einer Schüssel waschen, das Wasser danach zum Spülen nutzen." },
        { en: "Collect rainwater from roofs in clean containers – disinfect before drinking.", de: "Regenwasser vom Dach in saubere Behälter – vor dem Trinken entkeimen." },
        { en: "Chemical contamination (fuel, industrial accident): boiling does **not** help. Use only bottled/officially supplied water.", de: "Chemische Verunreinigung (Treibstoff, Industrieunfall): Abkochen hilft **nicht**. Nur Flaschen- oder offiziell verteiltes Wasser." },
      ] },
    ],
    library: ["water purification", "Trinkwasser", "well", "cistern"],
  },
  // ===================================================================== EVACUATE
  {
    id: "evacuate", icon: "run", urgent: true, kind: "acute",
    title: { en: "Evacuate / leave now", de: "Evakuierung / sofort weg" },
    summary: { en: "Fire, flood, gas leak, official evacuation order.", de: "Feuer, Hochwasser, Gasaustritt, behördliche Räumung." },
    tools: ["signal", "sun"],
    phases: [
      { key: "now", title: { en: "If you have 5 minutes", de: "Wenn du 5 Minuten hast" }, items: [
        { en: "**People and pets first.** Things can be replaced.", de: "**Menschen und Tiere zuerst.** Dinge lassen sich ersetzen." },
        { en: "Grab: **grab bag**, phone + charger, **medication**, glasses, documents folder, keys, cash, **this stick**.", de: "Mitnehmen: **Notgepäck**, Handy + Ladegerät, **Medikamente**, Brille, Dokumentenmappe, Schlüssel, Bargeld, **diesen Stick**." },
        { en: "Sturdy shoes, weather-proof clothes, hat. Close windows and doors. Switch off gas and electricity only if the authorities say so or you smell gas (gas must be turned back on by a professional).", de: "Feste Schuhe, wetterfeste Kleidung, Mütze. Fenster und Türen schließen. Gas und Strom nur abstellen, wenn die Behörden es sagen oder es nach Gas riecht (Gas muss ein Fachbetrieb wieder öffnen)." },
        { en: "Follow the **official routes**, not shortcuts. Never drive or walk through flood water (30 cm of moving water can float a car).", de: "Den **offiziellen Routen** folgen, keine Abkürzungen. Nie durch Hochwasser fahren oder gehen (30 cm fließendes Wasser können ein Auto wegtragen)." },
        { en: "Tell your family where you are going (SMS, note on the door if you like).", de: "Familie Bescheid geben, wohin du gehst (SMS, ggf. Zettel an der Tür)." },
      ] },
      { key: "prep", title: { en: "Grab bag contents (per person)", de: "Notgepäck (pro Person)" }, items: [
        { en: "Rucksack (hands free), personal medication + first-aid kit", de: "Rucksack (Hände frei), persönliche Medikamente + Erste-Hilfe-Set" },
        { en: "Battery radio, torch/headlamp, spare batteries, power bank", de: "Batterieradio, Taschen-/Stirnlampe, Ersatzbatterien, Powerbank" },
        { en: "Food for 2 days, water bottle, cutlery, can opener, pocket knife", de: "Verpflegung für 2 Tage, Trinkflasche, Besteck, Dosenöffner, Taschenmesser" },
        { en: "Sleeping bag or blanket, clothes for a few days, rain gear, hat, work gloves", de: "Schlafsack oder Decke, Kleidung für einige Tage, Regenschutz, Mütze, Arbeitshandschuhe" },
        { en: "Hygiene items, FFP2 masks, toilet paper", de: "Hygieneartikel, FFP2-Masken, Toilettenpapier" },
        { en: "Document folder (copies), cash in small notes, ID, health insurance card, vaccination record", de: "Dokumentenmappe (Kopien), Bargeld in kleinen Scheinen, Ausweis, Krankenkassenkarte, Impfpass" },
        { en: "Children: card in their pocket with name, date of birth, address, a parent's number", de: "Kinder: Karte in der Tasche mit Name, Geburtsdatum, Adresse, Telefonnummer eines Elternteils" },
      ] },
    ],
    library: ["evacuation", "Evakuierung", "flood", "wildfire"],
  },
  // ===================================================================== STORM / FLOOD
  {
    id: "storm", icon: "wave", kind: "realistic",
    title: { en: "Storm, flood, heavy rain", de: "Sturm, Hochwasser, Starkregen" },
    summary: { en: "Severe weather warning or water rising.", de: "Unwetterwarnung oder steigendes Wasser." },
    tools: ["radio", "signal"],
    phases: [
      { key: "before", title: { en: "Warning received", de: "Warnung erhalten" }, items: [
        { en: "Bring in or tie down loose objects (balcony, garden). Close shutters. Car away from trees and out of underground garages.", de: "Lose Gegenstände reinholen oder sichern (Balkon, Garten). Rollläden schließen. Auto weg von Bäumen und raus aus Tiefgaragen." },
        { en: "Flood risk: valuables, documents and chemicals upstairs. Know how to switch off power and heating.", de: "Hochwassergefahr: Wertsachen, Dokumente und Chemikalien nach oben. Wissen, wie man Strom und Heizung abschaltet." },
        { en: "Charge phones and power banks, have water and food for a few days.", de: "Handys und Powerbanks laden, Wasser und Essen für einige Tage bereit." },
      ] },
      { key: "now", title: { en: "During", de: "Währenddessen" }, items: [
        { en: "Stay indoors, away from windows. Don't go into the forest or under trees.", de: "Drinnen bleiben, weg von Fenstern. Nicht in den Wald oder unter Bäume." },
        { en: "**Never** go into basements, underground garages or underpasses when water is rising – they fill within minutes and doors can't be opened against the pressure.", de: "Bei steigendem Wasser **niemals** in Keller, Tiefgaragen oder Unterführungen – sie laufen in Minuten voll und Türen lassen sich gegen den Wasserdruck nicht öffnen." },
        { en: "Water entering the house: switch off electricity **only if you can reach the fuse box dry**. Move to upper floors.", de: "Wasser dringt ein: Strom **nur abschalten, wenn der Sicherungskasten trocken erreichbar ist**. In obere Stockwerke." },
        { en: "Trapped: go up, make yourself visible (light, cloth), use the [SOS light](#tool/signal).", de: "Eingeschlossen: nach oben, sichtbar machen (Licht, Tuch), [SOS-Licht](#tool/signal) nutzen." },
      ] },
      { key: "after", title: { en: "After", de: "Danach" }, items: [
        { en: "Flood water is dirty (sewage, fuel): gloves, boots, wash hands. Don't eat food it touched.", de: "Hochwasser ist verschmutzt (Abwasser, Öl): Handschuhe, Stiefel, Hände waschen. Nichts essen, was damit in Kontakt kam." },
        { en: "Photograph all damage before cleaning up (insurance).", de: "Alle Schäden vor dem Aufräumen fotografieren (Versicherung)." },
        { en: "Wet electrical installations: have them checked before switching back on.", de: "Nasse Elektroinstallation vor dem Wiedereinschalten prüfen lassen." },
      ] },
    ],
    library: ["flood", "Hochwasser", "storm", "Sturm"],
  },
  // ===================================================================== HEAT
  {
    id: "heat", icon: "sun", kind: "realistic",
    title: { en: "Heat wave", de: "Hitzewelle" },
    summary: { en: "Days above 30 °C, nights that don't cool down.", de: "Tage über 30 °C, Nächte ohne Abkühlung." },
    tools: ["water"],
    phases: [
      { key: "now", title: { en: "Every day", de: "Jeden Tag" }, items: [
        { en: "Drink regularly before you're thirsty (water, tea). Light meals.", de: "Regelmäßig trinken, bevor Durst kommt (Wasser, Tee). Leichte Mahlzeiten." },
        { en: "Close windows and blinds during the day; air out in the early morning.", de: "Tagsüber Fenster und Rollos zu; frühmorgens lüften." },
        { en: "Avoid effort 11–18 h. Never leave children or animals in a parked car.", de: "Anstrengung von 11–18 Uhr vermeiden. Nie Kinder oder Tiere im geparkten Auto lassen." },
        { en: "Check on elderly neighbours – they often don't feel thirst.", de: "Nach älteren Nachbarn sehen – sie spüren Durst oft nicht." },
      ] },
      { key: "ill", title: { en: "When someone feels ill", de: "Wenn es jemandem schlecht geht" }, items: [
        { en: "**Heat exhaustion**: heavy sweating, pale clammy skin, weak pulse, nausea, cramps → shade, cool down, sip water. Worse or > 1 h: get help.", de: "**Hitzeerschöpfung**: starkes Schwitzen, blasse feuchte Haut, schwacher Puls, Übelkeit, Krämpfe → Schatten, kühlen, schluckweise trinken. Schlimmer oder > 1 h: Hilfe holen." },
        { en: "**Heat stroke** (emergency): confusion, hot red skin, collapse, ≥ 39.4 °C → **112**, then **cool immediately**: cold water immersion/shower, wet cloths + fan. Nothing to drink if confused.", de: "**Hitzschlag** (Notfall): Verwirrtheit, heiße rote Haut, Kollaps, ≥ 39,4 °C → **112**, dann **sofort kühlen**: kaltes Wasser/Dusche, nasse Tücher + Ventilator. Bei Verwirrtheit nichts zu trinken geben." },
      ] },
    ],
    library: ["heat stroke", "Hitzschlag", "dehydration"],
  },
  // ===================================================================== COLD
  {
    id: "cold", icon: "snow", kind: "realistic",
    title: { en: "Cold / heating failure", de: "Kälte / Heizungsausfall" },
    summary: { en: "Heating down in winter, stuck outside or in a car.", de: "Heizung fällt im Winter aus, draußen oder im Auto festsitzen." },
    tools: ["power"],
    phases: [
      { key: "home", title: { en: "At home", de: "Zu Hause" }, items: [
        { en: "Most heating (also gas/oil) needs electricity. Pick **one small room**, close doors, hang blankets over windows.", de: "Die meisten Heizungen (auch Gas/Öl) brauchen Strom. **Einen kleinen Raum** wählen, Türen zu, Decken vor die Fenster." },
        { en: "Layers, hat, socks; sleep together under several blankets; warm drinks. Move and eat – the body makes heat.", de: "Schichten, Mütze, Socken; gemeinsam unter mehreren Decken schlafen; warme Getränke. Bewegen und essen – der Körper erzeugt Wärme." },
        { en: "Only heaters approved for indoor use (with oxygen-depletion safety) + CO detector. Never grills, gas stoves or ovens for heating.", de: "Nur für Innenräume zugelassene Heizgeräte (mit Sauerstoffmangelsicherung) + CO-Melder. Niemals Grill, Gaskocher oder Backofen zum Heizen." },
        { en: "Frost: let a tap drip, open cupboard doors under sinks, know where the main water valve is.", de: "Frost: einen Hahn tropfen lassen, Schranktüren unter Spülen öffnen, Hauptwasserhahn kennen." },
      ] },
      { key: "hypo", title: { en: "Hypothermia", de: "Unterkühlung" }, items: [
        { en: "Shivering, awake → shelter, remove **wet** clothes, insulate from ground and wind, warm sweet drinks.", de: "Zittern, wach → Schutz suchen, **nasse** Kleidung ausziehen, gegen Boden und Wind isolieren, warme süße Getränke." },
        { en: "Drowsy, shivering stops, confused → **emergency (112)**. Handle gently, keep horizontal, insulate, no rubbing, no alcohol.", de: "Schläfrig, Zittern hört auf, verwirrt → **Notfall (112)**. Vorsichtig bewegen, flach lagern, isolieren, nicht reiben, kein Alkohol." },
        { en: "Stuck in a car in snow: stay in the car, exhaust pipe free of snow, run the engine only ~10 min per hour with a window slightly open.", de: "Im Auto im Schnee festsitzen: im Auto bleiben, Auspuff schneefrei halten, Motor nur ~10 Min pro Stunde laufen lassen, Fenster einen Spalt offen." },
      ] },
    ],
    library: ["hypothermia", "Unterkühlung", "frostbite"],
  },
  // ===================================================================== COMMS
  {
    id: "comms", icon: "wifi", kind: "realistic",
    title: { en: "Internet & phone network down", de: "Internet & Mobilfunk weg" },
    summary: { en: "No data, no calls – how to stay informed and reach people.", de: "Keine Daten, keine Anrufe – wie du informiert bleibst und Leute erreichst." },
    tools: ["radio", "codes", "signal"],
    phases: [
      { key: "now", title: { en: "Right away", de: "Sofort" }, items: [
        { en: "**Radio** is the backup information channel of the authorities. Battery, crank or car radio.", de: "**Radio** ist der Rückfallkanal der Behörden. Batterie-, Kurbel- oder Autoradio." },
        { en: "Try **SMS** – it often gets through when calls and data don't. Keep messages short.", de: "**SMS** versuchen – kommen oft durch, wenn Anrufe und Daten nicht gehen. Kurz halten." },
        { en: "112 works on any network that is still up, even without your own provider.", de: "112 funktioniert über jedes noch laufende Netz, auch ohne eigenen Anbieter." },
        { en: "This stick still works: maps, library, AI, tools. Started from the folder **PREPPER/share-over-wifi**, phones nearby can use it over Wi-Fi.", de: "Dieser Stick funktioniert weiter: Karte, Bibliothek, KI, Werkzeuge. Aus dem Ordner **PREPPER/share-over-wifi** gestartet, können Handys in der Nähe ihn per WLAN nutzen." },
      ] },
      { key: "day", title: { en: "Longer outage", de: "Längerer Ausfall" }, items: [
        { en: "Use your **family plan**: agreed meeting point and times (see [My plan](#personal)).", de: "Den **Familienplan** nutzen: vereinbarter Treffpunkt und Zeiten (siehe [Mein Plan](#personal))." },
        { en: "Walkie-talkies (PMR446): agree a channel beforehand; convention: channel 8 / CTCSS 16 for calling. See [frequencies](#tool/radio).", de: "Funkgeräte (PMR446): vorher Kanal vereinbaren; Konvention: Kanal 8 / CTCSS 16 zum Rufen. Siehe [Frequenzen](#tool/radio)." },
        { en: "Notes on doors / community boards. Fire stations and town halls become information points.", de: "Zettel an Türen / Aushänge. Feuerwehrhäuser und Rathäuser werden Infopunkte." },
        { en: "Offline messengers (Bluetooth/Wi-Fi mesh apps) only work if installed **before** – consider it for your phone.", de: "Offline-Messenger (Bluetooth/WLAN-Mesh-Apps) funktionieren nur, wenn **vorher** installiert – fürs eigene Handy überlegen." },
      ] },
    ],
    library: ["amateur radio", "Amateurfunk", "PMR446"],
  },
  // ===================================================================== LOST DOCS
  {
    id: "lost", icon: "id", kind: "everyday",
    title: { en: "Lost wallet, phone or passport", de: "Geldbörse, Handy oder Pass verloren" },
    summary: { en: "Abroad or at home – block, report, replace. This is where the vault shines.", de: "Im Ausland oder zu Hause – sperren, melden, ersetzen. Hier glänzt der Tresor." },
    tools: [],
    phases: [
      { key: "now", title: { en: "First hour", de: "Erste Stunde" }, items: [
        { en: "**Block cards**: Germany central blocking line **116 116** (from abroad +49 116 116) covers many banks; otherwise your bank's number (keep it in the [vault](#personal)).", de: "**Karten sperren**: Sperr-Notruf **116 116** (aus dem Ausland +49 116 116) für viele Banken; sonst die Nummer deiner Bank (im [Tresor](#personal) ablegen)." },
        { en: "Phone lost: lock/erase it remotely (Find My / Find My Device) from any computer; ask your provider to block the SIM.", de: "Handy weg: per Fernzugriff sperren/löschen (Wo ist? / Mein Gerät finden) von jedem Computer; SIM beim Anbieter sperren lassen." },
        { en: "Change passwords of email and banking if the phone was unlocked. Your password database on this stick (KeePassXC) helps.", de: "Passwörter von E-Mail und Banking ändern, falls das Handy entsperrt war. Die Passwort-Datenbank auf diesem Stick (KeePassXC) hilft." },
      ] },
      { key: "day", title: { en: "Same day", de: "Am selben Tag" }, items: [
        { en: "Report to the police (needed for insurance and new documents).", de: "Bei der Polizei anzeigen (nötig für Versicherung und neue Dokumente)." },
        { en: "Abroad without passport: go to your **embassy/consulate** with a copy of your passport (vault) and a police report – they issue an emergency travel document.", de: "Im Ausland ohne Pass: mit Passkopie (Tresor) und Polizeibericht zur **Botschaft/Konsulat** – dort gibt es einen Notreiseausweis." },
        { en: "Open the vault on any computer: copies of ID, insurance numbers, emergency contacts.", de: "Tresor an einem beliebigen Computer öffnen: Ausweiskopien, Versicherungsnummern, Notfallkontakte." },
      ] },
    ],
    library: ["embassy", "Botschaft", "passport"],
  },
  // ===================================================================== CHEMICAL / SMOKE
  {
    id: "hazmat", icon: "flame", kind: "realistic",
    title: { en: "Large fire, smoke, chemical release", de: "Großbrand, Rauch, Gefahrstoffe" },
    summary: { en: "Warning to close windows and doors.", de: "Warnung: Fenster und Türen schließen." },
    tools: ["radio"],
    phases: [
      { key: "now", title: { en: "Right away", de: "Sofort" }, items: [
        { en: "Go **inside**, close windows and doors, switch off ventilation and air conditioning.", de: "**Rein ins Gebäude**, Fenster und Türen schließen, Lüftung und Klimaanlage aus." },
        { en: "Bring in people from outside, pets too. Move to a room away from the source, upper floors for heavy gases.", de: "Menschen von draußen hereinholen, Tiere auch. In einen Raum abseits der Quelle; bei schweren Gasen nach oben." },
        { en: "Follow radio / warning app. Don't use the phone unless it's an emergency – keep lines free.", de: "Radio / Warn-App folgen. Nur im Notfall telefonieren – Leitungen freihalten." },
        { en: "Caught outside: move **crosswind**, away from the smoke, breathe through a damp cloth.", de: "Draußen erwischt: **quer zum Wind** weg vom Rauch, durch ein feuchtes Tuch atmen." },
      ] },
    ],
    library: ["chemical spill", "Gefahrstoff"],
  },
  // ===================================================================== RADIATION
  {
    id: "radiation", icon: "rad", kind: "rare",
    title: { en: "Nuclear / radiological incident", de: "Atom- / Strahlenunfall" },
    summary: { en: "Reactor accident, dirty bomb or nuclear explosion.", de: "Reaktorunfall, schmutzige Bombe oder Kernwaffenexplosion." },
    tools: ["radiation", "radio"],
    phases: [
      { key: "now", title: { en: "Get inside – stay inside – stay tuned", de: "Rein – drinnen bleiben – Radio an" }, items: [
        { en: "Go into the **nearest solid building**: basement or the middle of the building, away from windows and roof.", de: "Ins **nächste massive Gebäude**: Keller oder Gebäudemitte, weg von Fenstern und Dach." },
        { en: "Close windows and doors, **switch off ventilation**. Bring pets inside.", de: "Fenster und Türen schließen, **Lüftung aus**. Haustiere hereinholen." },
        { en: "Were you outside? Take off **outer clothing** before entering (removes up to 90 % of contamination), bag it. Shower or wipe skin and hair.", de: "Warst du draußen? **Oberbekleidung** vor dem Betreten ausziehen (entfernt bis zu 90 % der Kontamination), in einen Beutel. Duschen oder Haut und Haare abwischen." },
        { en: "Stay inside **at least 24 hours** unless told otherwise. Use sealed food and bottled water.", de: "**Mindestens 24 Stunden** drinnen bleiben, sofern nichts anderes angesagt wird. Verpackte Lebensmittel und Flaschenwasser." },
        { en: "**Iodine tablets only when the authorities say so** – they only protect the thyroid from radioactive iodine (reactor accidents), and have age limits.", de: "**Jodtabletten nur auf Anweisung der Behörden** – sie schützen nur die Schilddrüse vor radioaktivem Jod (Reaktorunfall) und haben Altersgrenzen." },
      ] },
      { key: "later", title: { en: "Following days", de: "Folgetage" }, items: [
        { en: "Fallout from a **nuclear explosion** loses most of its intensity in the first hours and days (7:10 rule) – staying sheltered early saves the most dose. Use the [calculator](#tool/radiation).", de: "Fallout einer **Kernwaffenexplosion** verliert in den ersten Stunden und Tagen den Großteil seiner Intensität (7:10-Regel) – frühes Schutzsuchen spart die meiste Dosis. [Rechner](#tool/radiation) nutzen." },
        { en: "With a dosimeter/Geiger counter: normal is about 0.05–0.3 µSv/h. Measure in different rooms to find the best spot.", de: "Mit Dosimeter/Geigerzähler: normal sind etwa 0,05–0,3 µSv/h. In verschiedenen Räumen messen, um den besten Platz zu finden." },
        { en: "Leave only when told; evacuation routes are announced by radio.", de: "Nur auf Anweisung hinaus; Evakuierungsrouten werden über Radio bekanntgegeben." },
      ] },
    ],
    library: ["radiation sickness", "fallout", "Strahlenschutz"],
  },
  // ===================================================================== PANDEMIC
  {
    id: "quarantine", icon: "users", kind: "realistic",
    title: { en: "Epidemic / quarantine", de: "Epidemie / Quarantäne" },
    summary: { en: "Staying home for days to weeks; caring for sick people.", de: "Tage bis Wochen zu Hause bleiben; Kranke pflegen." },
    tools: ["supplies"],
    phases: [
      { key: "now", title: { en: "Staying home", de: "Zu Hause bleiben" }, items: [
        { en: "Stock for 2 weeks: food, drinks, regular medication, fever reducers, thermometer, masks, soap, disinfectant.", de: "Vorrat für 2 Wochen: Essen, Getränke, Dauermedikation, Fiebermittel, Thermometer, Masken, Seife, Desinfektionsmittel." },
        { en: "Care for a sick person in a separate room if possible; ventilate; wash hands often; masks when close.", de: "Kranke möglichst in einem eigenen Raum pflegen; lüften; oft Hände waschen; Maske bei Nähe." },
        { en: "Watch for warning signs: breathing difficulty, confusion, not drinking, bluish lips → call a doctor / 112.", de: "Warnzeichen beachten: Atemnot, Verwirrtheit, trinkt nicht, bläuliche Lippen → Arzt / 112." },
        { en: "Keep a simple log: temperature, drinking, medication times (paper or the vault).", de: "Einfaches Protokoll: Temperatur, Trinkmenge, Medikamentenzeiten (Papier oder Tresor)." },
      ] },
    ],
    library: ["epidemic", "infection control", "dehydration"],
  },
  // ===================================================================== LONG-TERM
  {
    id: "longterm", icon: "leaf", kind: "rare",
    title: { en: "Long-term crisis (weeks without infrastructure)", de: "Langzeitkrise (Wochen ohne Infrastruktur)" },
    summary: { en: "The rare worst case: no grid, no supply chains, little outside help. Where the library and AI matter most.", de: "Der seltene Ernstfall: kein Netz, keine Lieferketten, kaum Hilfe von außen. Hier zählen Bibliothek und KI am meisten." },
    tools: ["water", "supplies", "power", "sun", "radio"],
    phases: [
      { key: "w1", title: { en: "Week 1: stabilise", de: "Woche 1: stabilisieren" }, items: [
        { en: "Priorities by survival time: **shelter & warmth** (hours in cold), **water** (~3–4 days), **food** (~3 weeks).", de: "Prioritäten nach Überlebenszeit: **Schutz & Wärme** (Stunden bei Kälte), **Wasser** (~3–4 Tage), **Nahrung** (~3 Wochen)." },
        { en: "Inventory everything: water, food (kcal), medication (days left), fuel, batteries. Plan rations.", de: "Alles erfassen: Wasser, Essen (kcal), Medikamente (Tage übrig), Brennstoff, Batterien. Rationen planen." },
        { en: "**Sanitation** prevents most deaths in long crises: separate toilet area far from water sources, cover waste, wash hands with soap.", de: "**Hygiene** verhindert die meisten Todesfälle in langen Krisen: Toilettenbereich weit weg vom Wasser, Abfälle abdecken, Hände mit Seife waschen." },
        { en: "Get together with neighbours: share skills, tools, watch shifts. Communities survive better than individuals.", de: "Mit Nachbarn zusammentun: Fähigkeiten, Werkzeug, Wachschichten teilen. Gemeinschaften überstehen Krisen besser als Einzelne." },
      ] },
      { key: "w2", title: { en: "Weeks 2+: sustain", de: "Ab Woche 2: durchhalten" }, items: [
        { en: "Water source: rain, springs, wells – always disinfect. Library: **Water**, **Appropedia**, **Post-Disaster**.", de: "Wasserquelle: Regen, Quellen, Brunnen – immer entkeimen. Bibliothek: **Water**, **Appropedia**, **Post-Disaster**." },
        { en: "Food: preserve what you have (drying, canning – see the USDA guide), forage only what you identify 100 %.", de: "Essen: Vorhandenes haltbar machen (Trocknen, Einkochen – siehe USDA-Leitfaden), nur zu 100 % sicher bestimmte Pflanzen sammeln." },
        { en: "Energy: small solar panel + power bank keeps phones, radio, lights and this stick going.", de: "Energie: kleines Solarpanel + Powerbank halten Handys, Radio, Licht und diesen Stick am Laufen." },
        { en: "Run this stick in **LAN mode** on one laptop: the whole street gets the library, maps and AI over Wi-Fi.", de: "Diesen Stick im **LAN-Modus** auf einem Laptop laufen lassen: die ganze Straße bekommt Bibliothek, Karten und KI per WLAN." },
        { en: "Keep routines, sleep and tasks – morale matters. Teach children what you know.", de: "Routinen, Schlaf und Aufgaben beibehalten – Moral zählt. Kindern beibringen, was du weißt." },
      ] },
    ],
    library: ["sanitation", "latrine", "solar", "Notbrunnen"],
  },
  // ===================================================================== PREPARE
  {
    id: "prepare", icon: "check", kind: "prep",
    title: { en: "Calm-day prep list", de: "Vorsorge an ruhigen Tagen" },
    summary: { en: "The hobby part: small steps that pay off in every situation above.", de: "Der Hobby-Teil: kleine Schritte, die sich in jeder Lage oben auszahlen." },
    tools: ["supplies"],
    phases: [
      { key: "home", title: { en: "Home", de: "Zuhause" }, items: [
        { en: "Water and food for at least 3 days, ideally 10 ([planner](#tool/supplies)). Rotate it.", de: "Wasser und Essen für mindestens 3, besser 10 Tage ([Planer](#tool/supplies)). Rollierend verbrauchen." },
        { en: "Battery/crank radio, torches, headlamp, spare batteries, power bank (charged).", de: "Batterie-/Kurbelradio, Taschenlampen, Stirnlampe, Ersatzbatterien, Powerbank (geladen)." },
        { en: "Camping stove + fuel (for outdoor/ventilated use), matches/lighter.", de: "Campingkocher + Brennstoff (für draußen/gut belüftet), Streichhölzer/Feuerzeug." },
        { en: "First-aid kit, regular medication for 2 weeks, thermometer.", de: "Erste-Hilfe-Kasten, Dauermedikamente für 2 Wochen, Thermometer." },
        { en: "Smoke detectors and a CO detector; fire extinguisher or fire blanket.", de: "Rauchmelder und CO-Melder; Feuerlöscher oder Löschdecke." },
        { en: "Some cash in small notes.", de: "Etwas Bargeld in kleinen Scheinen." },
      ] },
      { key: "plan", title: { en: "Plan & documents", de: "Plan & Dokumente" }, items: [
        { en: "Fill in [My plan](#personal): contacts, meeting points, medical info. Print the [wallet card](#print).", de: "[Mein Plan](#personal) ausfüllen: Kontakte, Treffpunkte, medizinische Infos. [Brieftaschenkarte](#print) drucken." },
        { en: "Put copies of ID, insurance, prescriptions into the encrypted **vault** on this stick.", de: "Kopien von Ausweis, Versicherung, Rezepten in den verschlüsselten **Tresor** auf diesem Stick." },
        { en: "Pack a grab bag per person ([list](#situation/evacuate)).", de: "Notgepäck pro Person packen ([Liste](#situation/evacuate))." },
        { en: "Agree a walkie-talkie channel and an out-of-area contact with your family.", de: "Mit der Familie einen Funkkanal und eine Kontaktperson außerhalb der Region vereinbaren." },
      ] },
      { key: "skills", title: { en: "Skills (the best prep weighs nothing)", de: "Fähigkeiten (die beste Vorsorge wiegt nichts)" }, items: [
        { en: "First-aid course – refresh every 2 years.", de: "Erste-Hilfe-Kurs – alle 2 Jahre auffrischen." },
        { en: "Practise: cook one meal on the camping stove; one evening without power; read a paper map.", de: "Üben: eine Mahlzeit auf dem Campingkocher; einen Abend ohne Strom; eine Papierkarte lesen." },
        { en: "Boot this stick once on another computer and run the AI – know it works before you need it.", de: "Diesen Stick einmal an einem anderen Computer starten und die KI ausprobieren – wissen, dass es geht, bevor man es braucht." },
      ] },
      { key: "maintain", title: { en: "Every 6 months", de: "Alle 6 Monate" }, items: [
        { en: "Check expiry dates (food, water, medication, batteries) – eat and replace.", de: "Haltbarkeiten prüfen (Essen, Wasser, Medikamente, Batterien) – aufbrauchen und ersetzen." },
        { en: "Charge power banks and this device; test torches and radio.", de: "Powerbanks und Geräte laden; Lampen und Radio testen." },
        { en: "Update the stick: `python3 build.py --out <stick>/PREPPER` (downloads only what changed), then **verify** it.", de: "Stick aktualisieren: `python3 build.py --out <stick>/PREPPER` (lädt nur Änderungen), dann **prüfen**." },
      ] },
    ],
    library: ["emergency preparedness", "Katastrophenschutz"],
  },
];
