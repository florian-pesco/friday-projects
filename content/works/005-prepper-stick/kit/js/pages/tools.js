/* Tools: things you *do* in a situation – coach, signal, calculate. */
(function () {
  "use strict";
  const { h, X, icon, num, fmt } = P;

  const TOOLS = [
    { id: "cpr", icon: "heart", urgent: true, t: ["CPR coach", "Wiederbelebungs-Coach"], d: ["Metronome at 110/min with 30:2 counter. Keeps the screen on.", "Metronom 110/min mit 30:2-Zähler. Bildschirm bleibt an."] },
    { id: "signal", icon: "bolt", urgent: true, t: ["SOS light & sound", "SOS-Licht & -Ton"], d: ["Screen flashlight, SOS in Morse, alpine distress signal, custom message.", "Bildschirm-Taschenlampe, SOS-Morse, alpines Notsignal, eigene Nachricht."] },
    { id: "triage", icon: "users", t: ["Triage (START)", "Sichtung (START)"], d: ["Sort many injured people quickly: who needs help first.", "Viele Verletzte schnell einteilen: wer braucht zuerst Hilfe."] },
    { id: "water", icon: "drop", t: ["Water disinfection", "Wasser entkeimen"], d: ["Boiling time, bleach drops per litre, SODIS.", "Abkochzeit, Chlorbleiche-Tropfen pro Liter, SODIS."] },
    { id: "supplies", icon: "box", t: ["Supplies planner", "Vorrats-Planer"], d: ["Water, calories and a shopping list for your household.", "Wasser, Kalorien und Einkaufsliste für deinen Haushalt."] },
    { id: "power", icon: "battery", t: ["Power & battery", "Strom & Akku"], d: ["How long will my power bank / car battery last?", "Wie lange reicht Powerbank / Autobatterie?"] },
    { id: "sun", icon: "sun", t: ["Sun, daylight & direction", "Sonne, Tageslicht & Richtung"], d: ["Sunrise/sunset offline, remaining daylight, moon phase, finding north.", "Sonnenauf-/-untergang offline, verbleibendes Tageslicht, Mondphase, Norden finden."] },
    { id: "radio", icon: "radio", t: ["Radio & frequencies", "Funk & Frequenzen"], d: ["PMR446, CB, amateur radio emergency frequencies, broadcasters.", "PMR446, CB, Amateurfunk-Notfrequenzen, Rundfunk."] },
    { id: "radiation", icon: "rad", t: ["Radiation calculator", "Strahlungsrechner"], d: ["Fallout decay (7:10 rule), accumulated dose, shelter factors.", "Fallout-Abklingen (7:10-Regel), aufgenommene Dosis, Schutzfaktoren."] },
    { id: "codes", icon: "signal", t: ["Morse, NATO & signals", "Morse, NATO & Signale"], d: ["Encode/decode Morse, phonetic alphabet, ground-to-air signals.", "Morse ver-/entschlüsseln, Buchstabieralphabet, Boden-Luft-Zeichen."] },
    { id: "units", icon: "calc", t: ["Unit converter", "Einheiten-Umrechner"], d: ["Length, weight, volume, temperature, energy, cooking.", "Länge, Gewicht, Volumen, Temperatur, Energie, Kochen."] },
  ];
  P.TOOLS = TOOLS;

  P.route("tools", (v) => {
    v.append(P.pageHead(X("Tools", "Werkzeuge"), X("Everything here works offline, without the launcher, on any device with a browser.", "Alles hier funktioniert offline, ohne Launcher, auf jedem Gerät mit Browser."), "tool"));
    const g = h("div.grid");
    TOOLS.forEach((t) => g.append(h("a.tile" + (t.urgent ? ".urgent" : ""), { href: "#tool/" + t.id }, icon(t.icon), h("b", X(...t.t)), h("span", X(...t.d)))));
    v.append(g);
  }, { icon: "tool", key: "nav.tools", group: 1 });

  P.route("tool", (v, [id]) => {
    const t = TOOLS.find((x) => x.id === id) || TOOLS[0];
    v.append(h("p.no-print", h("a", { href: "#tools" }, "← " + X("All tools", "Alle Werkzeuge"))));
    v.append(P.pageHead(X(...t.t), X(...t.d), t.icon));
    RENDER[t.id](v);
  });

  // ------------------------------------------------------------- helpers --
  let audio = null;
  function ctx() {
    if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; } }
    if (audio && audio.state === "suspended") audio.resume();
    return audio;
  }
  function beep(freq, ms, vol) {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = freq; o.type = "square";
    g.gain.setValueAtTime(vol || 0.25, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + ms / 1000);
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + ms / 1000 + 0.02);
  }
  let wake = null, wantWake = false;
  /** Keep the screen on (CPR, SOS). Re-acquired when the tab becomes visible
   *  again. Returns false if the browser can't (e.g. phones over plain http in
   *  LAN mode) so the tool can tell the user to touch the screen / raise timeout. */
  async function keepAwake(on) {
    wantWake = on;
    try {
      if (on && "wakeLock" in navigator) { wake = await navigator.wakeLock.request("screen"); return true; }
      if (!on && wake) { await wake.release(); wake = null; }
    } catch (e) { /* denied */ }
    return false;
  }
  document.addEventListener("visibilitychange", () => { if (wantWake && document.visibilityState === "visible") keepAwake(true); });
  const noWakeHint = () => h("div", { style: { color: "#ffb4a8", fontSize: ".95rem", maxWidth: "26rem" } }, X("This browser can't keep the screen on: tap the screen now and then, or set a long screen timeout.", "Dieser Browser kann den Bildschirm nicht anlassen: ab und zu antippen oder eine lange Bildschirm-Zeitsperre einstellen."));
  function field(label, input) { return h("label.field", label, input); }
  function numInput(value, attrs) { return h("input", Object.assign({ type: "number", inputmode: "decimal", value: String(value), step: "any" }, attrs || {})); }
  function select(opts, value) {
    const s = h("select");
    opts.forEach(([v, l]) => s.append(h("option", { value: v, selected: String(v) === String(value) }, l)));
    return s;
  }
  function live(root, fn) { root.addEventListener("input", fn); root.addEventListener("change", fn); fn(); }
  function fullscreen() {
    const el = h("div.fullscreen");
    document.body.append(el);
    try { el.requestFullscreen && el.requestFullscreen().catch(() => {}); } catch (e) {}
    return el;
  }
  function closeFull(el) {
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    el.remove();
  }

  const RENDER = {};

  // ------------------------------------------------------------------ CPR --
  RENDER.cpr = function (v) {
    const R = P.region();
    v.append(
      P.card("danger",
        h("h2", X("1. Call for help first", "1. Zuerst Hilfe rufen")),
        h("p", { html: X(
          `Person does not respond? Call <b>${R.emergency || "112"}</b> right away, put the phone on speaker, and send someone for an <b>AED</b> (defibrillator). Not breathing normally – or unsure? Start compressions immediately.`,
          `Person reagiert nicht? Sofort <b>${R.emergency || "112"}</b> anrufen, Lautsprecher an, jemanden einen <b>AED</b> (Defibrillator) holen lassen. Keine normale Atmung – oder unsicher? Sofort mit der Herzdruckmassage beginnen.`) })
      ),
      P.card("",
        h("h2", X("2. Push hard and fast", "2. Fest und schnell drücken")),
        h("ul",
          h("li", X("Heel of hand in the centre of the chest (lower half of the breastbone), other hand on top.", "Handballen auf die Mitte des Brustkorbs (untere Hälfte des Brustbeins), andere Hand darauf.")),
          h("li", X("Adults: 5–6 cm deep, 100–120 per minute. Let the chest rise fully between pushes.", "Erwachsene: 5–6 cm tief, 100–120 pro Minute. Brustkorb zwischendurch ganz entlasten.")),
          h("li", X("Trained and willing: 30 compressions, then 2 rescue breaths. Otherwise: compressions only, without stopping.", "Ausgebildet und bereit: 30 Kompressionen, dann 2 Beatmungen. Sonst: nur drücken, ohne Pause.")),
          h("li", X("Switch the person compressing every 2 minutes if you can. Don't stop until help takes over, the person breathes normally, or you are exhausted.", "Wenn möglich alle 2 Minuten wechseln. Nicht aufhören, bis Hilfe übernimmt, die Person normal atmet oder du erschöpft bist.")),
          h("li", X("AED arrives: switch it on and do what it says. It will not shock someone who doesn't need it.", "AED da: einschalten und den Anweisungen folgen. Er schockt niemanden, der es nicht braucht."))
        )
      )
    );
    const mode = select([["30", X("30:2 (with breaths)", "30:2 (mit Beatmung)")], ["0", X("Compressions only", "Nur Herzdruckmassage")]], P.store.get("cpr.mode", "0"));
    const rate = select([["100", "100 / min"], ["110", "110 / min"], ["120", "120 / min"]], "110");
    const start = h("button.btn.big.danger", icon("play"), X("Start metronome", "Metronom starten"));
    v.append(P.card("", h("div.row", field(X("Mode", "Modus"), mode), field(X("Rate", "Takt"), rate)), h("p"), start));
    v.append(P.card("info flat", h("p.small", X("Based on the European Resuscitation Council guidelines. For children: depth about one third of the chest, start with 5 rescue breaths if trained. This tool supports you – it does not replace a first-aid course. Take one: it's the best prep there is.", "Basiert auf den Leitlinien des European Resuscitation Council. Kinder: etwa ein Drittel der Brustkorbtiefe, wenn ausgebildet mit 5 Beatmungen beginnen. Dieses Werkzeug unterstützt – es ersetzt keinen Erste-Hilfe-Kurs. Mach einen: es ist die beste Vorsorge überhaupt."))));

    start.onclick = () => {
      P.store.set("cpr.mode", mode.value);
      const bpm = +rate.value, cycle = +mode.value;
      const el = fullscreen();
      const pulse = h("div.pulse", "0");
      const info = h("div", { style: { fontSize: "1.3rem" } }, X("Push with the beat", "Im Takt drücken"));
      const clock = h("div.mono", { style: { fontSize: "1.1rem", opacity: .8 } }, "00:00");
      const stop = h("button.btn.big.plain.close", icon("x"), X("Stop", "Stopp"));
      el.append(stop, pulse, info, clock);
      keepAwake(true).then((okw) => { if (!okw) el.append(noWakeHint()); });
      let count = 0, pause = 0, t0 = Date.now(), lastSwitch = 0;
      const tick = () => {
        const secs = Math.floor((Date.now() - t0) / 1000);
        clock.textContent = String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0");
        if (secs - lastSwitch >= 120) { lastSwitch = secs; beep(440, 600, .3); info.textContent = X("2 minutes – switch helper if possible", "2 Minuten – wenn möglich Helfer wechseln"); }
        if (pause > 0) { pause--; return; }
        count++;
        pulse.textContent = cycle ? count : "";
        pulse.classList.add("beat"); setTimeout(() => pulse.classList.remove("beat"), 90);
        beep(count === cycle ? 1320 : 880, 60);
        if (cycle && count >= cycle) {
          count = 0;
          pause = Math.round((5 * bpm) / 60); // ~5 s for two breaths
          info.textContent = X("Give 2 breaths", "2 × beatmen");
          setTimeout(() => (info.textContent = X("Push with the beat", "Im Takt drücken")), 5000);
        }
      };
      const iv = setInterval(tick, 60000 / bpm);
      const end = () => { clearInterval(iv); keepAwake(false); closeFull(el); };
      stop.onclick = end;
      P.onLeave(end);
    };
  };

  // --------------------------------------------------------------- SIGNAL --
  const MORSE = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
    N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
    0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "/": "-..-.", "=": "-...-", "-": "-....-", "@": ".--.-.", "'": ".----.", "!": "-.-.--", ":": "---...",
    Ä: ".-.-", Ö: "---.", Ü: "..--",
  };
  P.MORSE = MORSE;
  /** Text → list of [on(bool), units]. "SOS" is sent as one prosign (no letter gaps). */
  function morseTimeline(text) {
    const out = [];
    const words = text.toUpperCase().trim().split(/\s+/);
    words.forEach((w, wi) => {
      const code = w === "SOS" ? ["...---..."] : Array.from(w).map((c) => MORSE[c]).filter(Boolean);
      code.forEach((sym, ci) => {
        Array.from(sym).forEach((s, si) => {
          out.push([true, s === "." ? 1 : 3]);
          if (si < sym.length - 1) out.push([false, 1]);
        });
        if (ci < code.length - 1) out.push([false, 3]);
      });
      out.push([false, wi < words.length - 1 ? 7 : 14]);
    });
    return out;
  }
  P.morseTimeline = morseTimeline;

  RENDER.signal = function (v) {
    const modes = [
      ["light", X("Flashlight (steady white)", "Taschenlampe (dauerhaft weiß)")],
      ["sos", X("SOS in Morse  ··· ––– ···", "SOS als Morse  ··· ––– ···")],
      ["alpine", X("Alpine distress: 6 signals/min", "Alpines Notsignal: 6 Zeichen/Min")],
      ["text", X("Custom message in Morse", "Eigene Nachricht als Morse")],
      ["strobe", X("Strobe (attract attention)", "Stroboskop (Aufmerksamkeit)")],
    ];
    const mode = select(modes, "sos");
    const text = h("input", { value: "SOS HELP", maxlength: 60 });
    const speed = select([["400", X("Slow (readable by eye)", "Langsam (mit Auge lesbar)")], ["250", X("Normal", "Normal")], ["120", X("Fast", "Schnell")]], "400");
    const sound = h("input", { type: "checkbox", checked: true });
    const go = h("button.btn.big", icon("play"), X("Start signal", "Signal starten"));
    const textWrap = field(X("Message", "Nachricht"), text);
    v.append(P.card("",
      h("div.fields", field(X("Signal", "Signal"), mode), textWrap, field(X("Speed", "Tempo"), speed)),
      h("p", h("label.row", sound, X("Also beep (a whistle carries further: 3 blasts = help)", "Auch piepen (eine Pfeife trägt weiter: 3 Pfiffe = Hilfe)"))),
      go));
    live(mode, () => textWrap.classList.toggle("hidden", mode.value !== "text"));
    v.append(P.card("info flat",
      h("h3", X("How signals are understood", "Wie Signale verstanden werden")),
      h("ul",
        h("li", { html: X("<b>SOS</b> (··· ––– ···) is understood worldwide. Repeat with a pause.", "<b>SOS</b> (··· ––– ···) wird weltweit verstanden. Mit Pause wiederholen.") }),
        h("li", { html: X("<b>Alpine distress signal</b>: 6 signals per minute (every 10 s), 1 minute pause, repeat. Answer: 3 signals per minute.", "<b>Alpines Notsignal</b>: 6 Zeichen pro Minute (alle 10 s), 1 Minute Pause, wiederholen. Antwort: 3 Zeichen pro Minute.") }),
        h("li", X("At night a phone screen is visible for a long way – turn brightness to maximum. In daylight a mirror or bright cloth works better.", "Nachts ist ein Handybildschirm weit sichtbar – Helligkeit auf Maximum. Bei Tag wirken Spiegel oder helles Tuch besser.")),
        h("li", X("Ground-to-air signals: see Morse, NATO & signals.", "Boden-Luft-Zeichen: siehe Morse, NATO & Signale."))
      )));

    go.onclick = () => {
      const el = fullscreen();
      el.style.transition = "none";
      const close = h("button.btn.plain.close", icon("x"), X("Stop", "Stopp"));
      const label = h("div", { style: { position: "absolute", bottom: "16px", color: "#777", fontSize: ".9rem" } }, X("Tap Stop to end", "Stopp tippen zum Beenden"));
      el.append(close, label);
      keepAwake(true).then((okw) => { if (!okw) label.after(noWakeHint()); });
      const unit = +speed.value;
      let timers = [], stopped = false;
      const set = (on) => {
        el.style.background = on ? "#fff" : "#000";
        if (sound.checked && on !== null) { /* handled per element */ }
      };
      const runTimeline = (tl, loop) => {
        timers = []; // previous loop's timers have all fired – don't accumulate for hours
        let t = 0;
        tl.forEach(([on, u]) => {
          timers.push(setTimeout(() => { if (stopped) return; set(on); if (on && sound.checked) beep(760, u * unit * 0.95, .2); }, t));
          t += u * unit;
        });
        if (loop) timers.push(setTimeout(() => { if (!stopped) runTimeline(tl, loop); }, t));
      };
      const m = mode.value;
      if (m === "light") set(true);
      else if (m === "sos") runTimeline(morseTimeline("SOS"), true);
      else if (m === "text") runTimeline(morseTimeline(text.value || "SOS"), true);
      else if (m === "strobe") {
        let on = false;
        timers.push(setInterval(() => set((on = !on)), 120));
      } else if (m === "alpine") {
        // 6 flashes per minute (1 s on, 9 s off), then one minute pause.
        const tl = [];
        for (let i = 0; i < 6; i++) tl.push([true, 1000 / unit], [false, 9000 / unit]);
        tl.push([false, 60000 / unit]);
        runTimeline(tl, true);
      }
      const end = () => { stopped = true; timers.forEach((x) => { clearTimeout(x); clearInterval(x); }); keepAwake(false); closeFull(el); };
      close.onclick = end;
      P.onLeave(end);
    };
  };

  // -------------------------------------------------------------- TRIAGE --
  RENDER.triage = function (v) {
    const steps = {
      start: { q: X("Can the person walk?", "Kann die Person gehen?"), yes: "green", no: "breath" },
      breath: { q: X("Is the person breathing?", "Atmet die Person?"), yes: "rate", no: "airway" },
      airway: { q: X("Open the airway (tilt head back, lift chin). Breathing now?", "Atemweg freimachen (Kopf überstrecken, Kinn anheben). Atmet die Person jetzt?"), yes: "red", no: "black" },
      rate: { q: X("Breathing faster than 30 per minute?", "Atmung schneller als 30 pro Minute?"), yes: "red", no: "perf" },
      perf: { q: X("Radial pulse absent, OR capillary refill (press nail bed) longer than 2 seconds?", "Kein Puls am Handgelenk ODER Nagelbett-Rekapillarisierung länger als 2 Sekunden?"), yes: "red", no: "mental" },
      mental: { q: X("Can the person follow simple commands (\"squeeze my hand\")?", "Befolgt die Person einfache Aufforderungen („drück meine Hand“)?"), yes: "yellow", no: "red" },
    };
    const res = {
      green: ["ok", X("GREEN – minor. Can wait. Ask them to move to a safe collection point and help others.", "GRÜN – leicht. Kann warten. Zu einer sicheren Sammelstelle schicken, kann mithelfen.")],
      yellow: ["warn", X("YELLOW – delayed. Serious but stable. Re-check regularly.", "GELB – verzögert. Ernst, aber stabil. Regelmäßig neu beurteilen.")],
      red: ["danger", X("RED – immediate. Needs help first. Stop major bleeding, recovery position if unconscious and breathing.", "ROT – sofort. Braucht zuerst Hilfe. Starke Blutung stoppen, stabile Seitenlage wenn bewusstlos und atmend.")],
      black: ["", X("No breathing after opening the airway: in a mass-casualty situation, move on to the next person. (With few casualties and enough helpers: start CPR.)", "Keine Atmung nach Freimachen der Atemwege: bei einem Massenanfall zur nächsten Person gehen. (Bei wenigen Verletzten und genug Helfern: Wiederbelebung beginnen.)")],
    };
    const box = h("div");
    const show = (k, trail) => {
      box.replaceChildren();
      if (res[k]) {
        box.append(P.card(res[k][0], h("h2", res[k][1].split(" – ")[0]), h("p", res[k][1].split(" – ").slice(1).join(" – ")),
          h("button.btn", { onclick: () => show("start", []) }, X("Next person", "Nächste Person"))));
        return;
      }
      const s = steps[k];
      box.append(P.card("", h("p.muted.small", trail.join(" → ")), h("h2", s.q),
        h("div.row", h("button.btn.big", { onclick: () => show(s.yes, trail.concat(X("yes", "ja"))) }, X("Yes", "Ja")),
          h("button.btn.big.plain", { onclick: () => show(s.no, trail.concat(X("no", "nein"))) }, X("No", "Nein")))));
    };
    show("start", []);
    v.append(box, P.card("info flat", h("p.small", X("START (Simple Triage And Rapid Treatment) is for situations with more injured people than helpers. Spend under 60 seconds per person. Only immediate life-saving actions during triage: open the airway, stop major bleeding. For children use JumpSTART if you know it.", "START (Simple Triage And Rapid Treatment) ist für Lagen mit mehr Verletzten als Helfern. Unter 60 Sekunden pro Person. Während der Sichtung nur lebensrettende Sofortmaßnahmen: Atemweg freimachen, starke Blutungen stoppen. Für Kinder JumpSTART nutzen, wenn bekannt."))));
  };

  // --------------------------------------------------------------- WATER --
  RENDER.water = function (v) {
        const liters = numInput(10, { min: 0 });
    const conc = select([["6", "5–9 % (" + X("most household bleach", "übliche Haushaltsbleiche") + ")"], ["1", "1 %"], ["2.5", "2.5–3 %"], ["4", "4 %"], ["10", "10 %"], ["12", "12–13 %"]], "6");
    const cloudy = h("input", { type: "checkbox" });
    const alt = numInput(500, { min: 0 });
    const out = h("div.result");
    v.append(P.card("",
      h("h2", X("Boiling – the most reliable method", "Abkochen – die zuverlässigste Methode")),
      h("p", X("Bring water to a rolling boil. Let it cool naturally, store covered. Boiling kills bacteria, viruses and parasites. It does NOT remove chemicals, fuel or heavy metals.", "Wasser sprudelnd aufkochen. Abkühlen lassen, abgedeckt lagern. Abkochen tötet Bakterien, Viren und Parasiten. Es entfernt KEINE Chemikalien, Treibstoff oder Schwermetalle.")),
      h("div.fields", field(X("Altitude (m)", "Höhe (m)"), alt)),
      h("div.result", { id: "boil" })));
    live(alt, () => {
      const a = num(alt.value, 0);
      P.$("#boil").innerHTML = X(`Rolling boil for <b>${a > 2000 ? 3 : 1} min</b>`, `<b>${a > 2000 ? 3 : 1} Min</b> sprudelnd kochen`) +
        (a > 2000 ? X(" (above 2000 m water boils at a lower temperature)", " (über 2000 m siedet Wasser bei niedrigerer Temperatur)") : "");
    });

    const bleachCard = P.card("",
      h("h2", X("Chlorine bleach (when you cannot boil)", "Chlorbleiche (wenn Abkochen nicht geht)")),
      h("p", { html: X("Only <b>plain, unscented</b> household bleach (sodium hypochlorite) – no colour-safe, scented or thickened products, no added detergents. <b>Check the % on the label</b>: products sold in Germany, Austria and Switzerland are often only 2.5–4.5 % and need about twice the drops. Filter cloudy water through a cloth first.", "Nur <b>reines, unparfümiertes</b> Chlor-Bleichmittel (Natriumhypochlorit) – nichts Farbschonendes, Parfümiertes, Verdicktes, keine Zusätze. <b>% auf dem Etikett prüfen</b>: Produkte in Deutschland, Österreich und der Schweiz haben oft nur 2,5–4,5 % und brauchen etwa doppelt so viele Tropfen. Trübes Wasser vorher durch ein Tuch filtern.") }),
      h("div.fields", field(X("Water (litres)", "Wasser (Liter)"), liters), field(X("Bleach strength", "Bleichmittel-Konzentration"), conc), h("label.row", cloudy, X("Water is cloudy, coloured or very cold", "Wasser ist trüb, gefärbt oder sehr kalt"))),
      out,
      h("p.small.muted", X("Stir, wait 30 minutes. It should smell slightly of chlorine; if not, repeat the dose and wait another 15 minutes. 1 drop ≈ 0.05 ml.", "Umrühren, 30 Minuten warten. Es sollte leicht nach Chlor riechen; wenn nicht, Dosis wiederholen und weitere 15 Minuten warten. 1 Tropfen ≈ 0,05 ml.")));
    v.append(bleachCard);
    live(bleachCard, () => {
      const L = Math.max(0, num(liters.value, 0));
      const c = num(conc.value, 6);
      // CDC (2024+): 5–9 % bleach → 2 drops (0.1 ml) per litre; 1 % → 10 drops (0.5 ml).
      // Other strengths: scaled to the same ~6 mg/l chlorine dose.
      let ml = (c === 6 ? 0.1 : c === 1 ? 0.5 : 6 / (c * 10)) * L;
      if (cloudy.checked) ml *= 2;
      const drops = ml / 0.05;
      out.innerHTML = X(
        `Add <b>${drops < 40 ? Math.max(1, Math.round(drops)) + " drops" : fmt(ml, 1) + " ml"}</b> <span class="muted">(${fmt(ml, 2)} ml)</span> to ${fmt(L)} l`,
        `<b>${drops < 40 ? Math.max(1, Math.round(drops)) + " Tropfen" : fmt(ml, 1) + " ml"}</b> <span class="muted">(${fmt(ml, 2)} ml)</span> auf ${fmt(L)} l`);
    });

    v.append(P.card("",
      h("h2", X("Other methods", "Andere Methoden")),
      h("ul",
        h("li", { html: X("<b>Disinfection tablets</b> (chlorine dioxide / chlorine): follow the pack – often 30 min to 4 h waiting time. Light and cheap – good for the grab bag.", "<b>Entkeimungstabletten</b> (Chlordioxid / Chlor): Packungsangabe beachten – oft 30 Min bis 4 h Wartezeit. Leicht und günstig – gut für das Notgepäck.") }),
        h("li", { html: X("<b>SODIS</b> (solar): clear PET bottles up to 2 l, filled with clear water, lying in full sun for 6 hours (2 days if cloudy). Not in rain.", "<b>SODIS</b> (Sonne): klare PET-Flaschen bis 2 l, mit klarem Wasser gefüllt, 6 Stunden in praller Sonne liegen lassen (bei Bewölkung 2 Tage). Nicht bei Regen.") }),
        h("li", { html: X("<b>Filters</b> (hollow-fibre, ceramic): remove bacteria and parasites, most do <b>not</b> remove viruses. Combine with chlorine or boiling when in doubt.", "<b>Filter</b> (Hohlfaser, Keramik): entfernen Bakterien und Parasiten, die meisten <b>keine</b> Viren. Im Zweifel mit Chlor oder Abkochen kombinieren.") }),
        h("li", { html: X("<b>Hidden water at home</b>: hot-water boiler, cistern of the toilet (not with cleaning blocks), ice cubes, canned vegetables liquid. Fill bathtub and pots early when a supply cut is announced.", "<b>Verstecktes Wasser zu Hause</b>: Warmwasserspeicher/Boiler, Spülkasten (nicht mit WC-Steinen), Eiswürfel, Flüssigkeit aus Gemüsekonserven. Bei angekündigter Unterbrechung früh Badewanne und Töpfe füllen.") })
      )));
  };

  // ------------------------------------------------------------ SUPPLIES --
  RENDER.supplies = function (v) {
    const R = P.region(), REF = window.PREPPER_REF || {};
    const adults = numInput(P.store.get("sup.adults", 2), { min: 0 });
    const kids = numInput(P.store.get("sup.kids", 0), { min: 0 });
    const pets = numInput(P.store.get("sup.pets", 0), { min: 0 });
    const days = numInput(P.store.get("sup.days", (R.stock && R.stock.days) || 10), { min: 1 });
    const out = h("div");
    const card = P.card("",
      h("div.fields", field(X("Adults", "Erwachsene"), adults), field(X("Children", "Kinder"), kids), field(X("Pets (cat/dog)", "Haustiere (Katze/Hund)"), pets), field(X("Days", "Tage"), days)),
      out);
    v.append(card);
    if (R.stock) v.append(P.card("info flat", h("p.small", { html: P.L(R.stock.note) })));
    live(card, () => {
      const a = Math.max(0, num(adults.value, 0)), k = Math.max(0, num(kids.value, 0)), p = Math.max(0, num(pets.value, 0)), d = Math.max(1, num(days.value, 1));
      P.store.set("sup.adults", a); P.store.set("sup.kids", k); P.store.set("sup.pets", p); P.store.set("sup.days", d);
      const people = a + k;
      const wpd = (R.stock && R.stock.water_per_day) || 2;
      const water = (a + k) * d * wpd + p * d * 1;
      const kcal = (a * 2200 + k * 1600) * d;
      const foods = REF.stockFoods || [];
      const tbl = h("table", h("thead", h("tr", h("th", X("Food (example mix)", "Lebensmittel (Beispiel-Mix)")), h("th", X("Share", "Anteil")), h("th", X("Amount", "Menge")))));
      const tb = h("tbody");
      foods.forEach((f) => {
        const kg = (kcal * f.share) / (f.kcal100 * 10);
        tb.append(h("tr", h("td", P.L(f.name)), h("td", Math.round(f.share * 100) + " %"), h("td", h("b", f.unit === "can" ? fmt(Math.ceil(kg / 0.4), 0) + X(" cans (400 g)", " Dosen (400 g)") : fmt(kg, 1) + " kg"))));
      });
      tbl.append(tb);
      out.replaceChildren(
        h("div.grid",
          h("div.result", X("Drinking & cooking water", "Trink- & Kochwasser"), h("br"), h("b", fmt(water, 0) + " l"), h("div.small.muted", X(`${fmt(wpd)} l per person per day${p ? ", ~1 l per pet (dogs: ~50–60 ml per kg)" : ""}`, `${fmt(wpd)} l pro Person und Tag${p ? ", ~1 l pro Tier (Hunde: ~50–60 ml pro kg)" : ""}`))),
          h("div.result", X("Energy", "Energie"), h("br"), h("b", fmt(kcal / 1000, 0) + " Mcal"), h("div.small.muted", X("≈ 2,200 kcal/adult, 1,600/child per day", "≈ 2.200 kcal/Erwachsene, 1.600/Kind pro Tag"))),
          h("div.result", X("Toilet & hygiene", "Toilette & Hygiene"), h("br"), h("b", fmt(Math.ceil((people * d) / 10), 0) + X(" rolls", " Rollen")), h("div.small.muted", X("+ bin bags for an emergency toilet", "+ Müllbeutel für eine Not-Toilette")))
        ),
        h("h3", { style: { marginTop: "1rem" } }, X("Shopping list (one possible mix)", "Einkaufsliste (ein möglicher Mix)")),
        h("div.table-wrap", tbl),
        h("p.small.muted", X("Buy what you actually eat and rotate it (\"store what you eat, eat what you store\"). Keep in mind: some meals must work without cooking.", "Kaufe, was du wirklich isst, und verbrauche es rollierend („lagern, was man isst – essen, was man lagert“). Einige Mahlzeiten müssen ohne Kochen gehen."))
      );
    });
  };

  // --------------------------------------------------------------- POWER --
  RENDER.power = function (v) {
    const srcType = select([["pb", X("Power bank (mAh)", "Powerbank (mAh)")], ["wh", X("Power station / battery (Wh)", "Powerstation / Akku (Wh)")], ["car", X("Car battery (12 V, Ah)", "Autobatterie (12 V, Ah)")], ["aa", X("AA batteries (count)", "AA-Batterien (Anzahl)")]], "pb");
    const cap = numInput(20000);
    const capLabel = h("span", "mAh");
    const devices = [
      ["phone", X("Smartphone charge (≈ 15 Wh)", "Smartphone-Ladung (≈ 15 Wh)"), 15, "charge"],
      ["led", X("LED lamp 3 W", "LED-Lampe 3 W"), 3, "watt"],
      ["radio", X("Radio 2 W", "Radio 2 W"), 2, "watt"],
      ["router", X("Wi-Fi router 10 W", "WLAN-Router 10 W"), 10, "watt"],
      ["laptop", X("Laptop in use 30 W", "Laptop im Betrieb 30 W"), 30, "watt"],
      ["fridge", X("Fridge (avg. 50 W)", "Kühlschrank (Ø 50 W)"), 50, "watt"],
      ["cpap", X("CPAP machine 40 W", "CPAP-Gerät 40 W"), 40, "watt"],
    ];
    const dev = select(devices.map((d) => [d[0], d[1]]), "phone");
    const custom = numInput("", { placeholder: X("or watts…", "oder Watt …") });
    const out = h("div.result");
    const card = P.card("", h("div.fields", field(X("Energy source", "Energiequelle"), srcType), field(h("span", X("Capacity ", "Kapazität "), capLabel), cap), field(X("Device", "Gerät"), dev), field(X("Custom device (W)", "Eigenes Gerät (W)"), custom)), out);
    v.append(card);
    live(card, () => {
      const t = srcType.value, c = Math.max(0, num(cap.value, 0));
      capLabel.textContent = { pb: "mAh", wh: "Wh", car: "Ah", aa: "×" }[t];
      // Usable energy after conversion losses.
      let wh, why;
      if (t === "pb") { wh = (c * 3.7) / 1000 * 0.65; why = X("mAh × 3.7 V, ~65 % reach the device", "mAh × 3,7 V, ~65 % kommen am Gerät an"); }
      else if (t === "wh") { wh = c * 0.85; why = X("~85 % after the inverter / converter", "~85 % nach Wechselrichter / Wandler"); }
      else if (t === "car") { wh = c * 12 * 0.5 * 0.85; why = X("only use 50 % of a lead-acid battery, ~85 % converter", "Blei-Akku nur zu 50 % nutzen, ~85 % Wandler"); }
      else { wh = c * 1.5 * 2.0 * 0.8; why = X("alkaline AA ≈ 3 Wh at low load", "Alkali-AA ≈ 3 Wh bei geringer Last"); }
      const d = devices.find((x) => x[0] === dev.value);
      const w = num(custom.value, 0) > 0 ? num(custom.value) : d[2];
      const isCharge = !(num(custom.value, 0) > 0) && d[3] === "charge";
      out.innerHTML = X("Usable energy ", "Nutzbare Energie ") + `<b>${fmt(wh, 0)} Wh</b> <span class="small muted">(${why})</span><br>` +
        (isCharge ? X(`≈ <b>${fmt(wh / w, 1)}</b> phone charges`, `≈ <b>${fmt(wh / w, 1)}</b> Handy-Ladungen`)
          : X(`≈ <b>${fmt(wh / w, 1)} hours</b> at ${fmt(w)} W`, `≈ <b>${fmt(wh / w, 1)} Stunden</b> bei ${fmt(w)} W`));
    });
    v.append(P.card("",
      h("h2", X("Make your phone last days, not hours", "Damit das Handy Tage statt Stunden hält")),
      P.checklist("tips.phone", [
        { en: "Turn on **battery saver / low power mode** now.", de: "**Energiesparmodus** jetzt einschalten." },
        { en: "Screen brightness down, dark mode on, close video and games.", de: "Helligkeit runter, Dunkelmodus an, Videos und Spiele schließen." },
        { en: "No network? Use **flight mode** – searching for a signal drains the battery fast. Check for messages at fixed times (e.g. every full hour).", de: "Kein Netz? **Flugmodus** – die Netzsuche leert den Akku schnell. Zu festen Zeiten nach Nachrichten schauen (z. B. jede volle Stunde)." },
        { en: "Keep it warm (inside pocket). Cold batteries lose capacity.", de: "Warm halten (Innentasche). Kalte Akkus verlieren Kapazität." },
        { en: "Charge from the car only with the engine running, or the car may not start again.", de: "Im Auto nur bei laufendem Motor laden, sonst springt das Auto evtl. nicht mehr an." },
        { en: "Send texts (SMS) instead of calls – they get through more often on an overloaded network.", de: "SMS statt Anrufe – sie kommen in überlasteten Netzen eher durch." },
      ])));
    if (navigator.getBattery) {
      const bc = P.card("", h("h2", X("This device", "Dieses Gerät")), h("p", "…"));
      v.append(bc);
      navigator.getBattery().then((b) => {
        const mins = isFinite(b.dischargingTime) ? Math.round(b.dischargingTime / 60) : null;
        bc.lastChild.textContent = X("Battery: ", "Akku: ") + Math.round(b.level * 100) + " %" + (b.charging ? X(" (charging)", " (lädt)") : mins ? X(` – about ${Math.floor(mins / 60)} h ${mins % 60} min left`, ` – noch etwa ${Math.floor(mins / 60)} h ${mins % 60} Min`) : "");
      }).catch(() => {});
    }
  };

  // ----------------------------------------------------------------- SUN --
  // Sunrise equation (NOAA-derived, ±1-2 min) – fully offline.
  function sunTimes(date, lat, lon, altDeg) {
    const rad = Math.PI / 180;
    const noonMs = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12);
    const jd = noonMs / 86400000 + 2440587.5;
    const n = Math.round(jd - 2451545.0 + 0.0008);
    const Jstar = n - lon / 360;
    const M = (357.5291 + 0.98560028 * Jstar) % 360;
    const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    const lam = (M + C + 180 + 102.9372) % 360;
    const Jt = 2451545.0 + Jstar + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * lam * rad);
    const decl = Math.asin(Math.sin(lam * rad) * Math.sin(23.4397 * rad));
    const cosw = (Math.sin(altDeg * rad) - Math.sin(lat * rad) * Math.sin(decl)) / (Math.cos(lat * rad) * Math.cos(decl));
    const toDate = (j) => new Date((j - 2440587.5) * 86400000);
    if (cosw > 1) return { noon: toDate(Jt), polar: "night" };
    if (cosw < -1) return { noon: toDate(Jt), polar: "day" };
    const w = Math.acos(cosw) / rad;
    return { rise: toDate(Jt - w / 360), set: toDate(Jt + w / 360), noon: toDate(Jt) };
  }
  P.sunTimes = sunTimes;
  function moonPhase(d) {
    const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
    const age = ((((d - ref) / 86400000) % syn) + syn) % syn;
    const illum = (1 - Math.cos((2 * Math.PI * age) / syn)) / 2;
    const names = [[1.85, X("New moon", "Neumond")], [5.54, X("Waxing crescent", "Zunehmende Sichel")], [9.23, X("First quarter", "Erstes Viertel")], [12.92, X("Waxing gibbous", "Zunehmender Mond")], [16.61, X("Full moon", "Vollmond")], [20.3, X("Waning gibbous", "Abnehmender Mond")], [23.99, X("Last quarter", "Letztes Viertel")], [27.68, X("Waning crescent", "Abnehmende Sichel")], [99, X("New moon", "Neumond")]];
    return { age, illum, name: names.find((x) => age < x[0])[1] };
  }
  RENDER.sun = function (v) {
    const conf = window.PREPPER_CONFIG || {};
    const home = conf.home || P.region().center || { lat: 47.5, lon: 11 };
    const lat = numInput(P.store.get("sun.lat", home.lat));
    const lon = numInput(P.store.get("sun.lon", home.lon));
    const day = h("input", { type: "date", value: new Date().toISOString().slice(0, 10) });
    const gps = h("button.btn.plain", icon("compass"), X("Use GPS", "GPS verwenden"));
    const out = h("div");
    const card = P.card("", h("div.fields", field(X("Latitude", "Breitengrad"), lat), field(X("Longitude", "Längengrad"), lon), field(X("Date", "Datum"), day)), h("p", gps), out);
    v.append(card);
    gps.onclick = () => {
      if (!navigator.geolocation) return P.toast(X("No location available", "Kein Standort verfügbar"));
      navigator.geolocation.getCurrentPosition((p) => { lat.value = p.coords.latitude.toFixed(4); lon.value = p.coords.longitude.toFixed(4); lat.dispatchEvent(new Event("input", { bubbles: true })); },
        () => P.toast(X("Location not available (works offline only with a GPS chip, e.g. phones)", "Standort nicht verfügbar (offline nur mit GPS-Chip, z. B. Handy)")), { enableHighAccuracy: true, timeout: 20000 });
    };
    const tf = (d) => d ? d.toLocaleTimeString(P.lang === "de" ? "de-DE" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : "–";
    live(card, () => {
      const la = num(lat.value, 0), lo = num(lon.value, 0);
      P.store.set("sun.lat", la); P.store.set("sun.lon", lo);
      const d = day.value ? new Date(day.value + "T12:00:00") : new Date();
      const s = sunTimes(d, la, lo, -0.833), c = sunTimes(d, la, lo, -6);
      const m = moonPhase(d);
      const now = new Date();
      let left = "";
      if (s.set && now < s.set && now > s.rise && d.toDateString() === now.toDateString()) {
        const mins = Math.round((s.set - now) / 60000);
        left = X(`Daylight left today: ${Math.floor(mins / 60)} h ${mins % 60} min`, `Heute noch Tageslicht: ${Math.floor(mins / 60)} h ${mins % 60} Min`);
      }
      out.replaceChildren(h("div.grid.tight",
        h("div.result", X("Civil dawn", "Morgendämmerung"), h("br"), h("b", tf(c.rise))),
        h("div.result", X("Sunrise", "Sonnenaufgang"), h("br"), h("b", tf(s.rise))),
        h("div.result", X("Solar noon (sun due south)", "Mittag (Sonne genau im Süden)"), h("br"), h("b", tf(s.noon))),
        h("div.result", X("Sunset", "Sonnenuntergang"), h("br"), h("b", tf(s.set))),
        h("div.result", X("Usable light until", "Brauchbares Licht bis"), h("br"), h("b", tf(c.set))),
        h("div.result", X("Moon", "Mond"), h("br"), h("b", { style: { fontSize: "1.1rem" } }, m.name), h("div.small.muted", Math.round(m.illum * 100) + X("% lit", "% beleuchtet")))),
        s.polar ? h("p", s.polar === "day" ? X("Polar day – the sun does not set.", "Polartag – die Sonne geht nicht unter.") : X("Polar night – the sun does not rise.", "Polarnacht – die Sonne geht nicht auf.")) : null,
        left ? h("p", h("b", left)) : null,
        h("p.small.muted", X("Times in this device's time zone.", "Zeiten in der Zeitzone dieses Geräts.")));
    });
    v.append(P.card("",
      h("h2", X("Find north without a compass", "Norden finden ohne Kompass")),
      h("ul",
        h("li", { html: X("<b>Solar noon</b> (time above): the sun is due south (northern hemisphere). Your shadow points north.", "<b>Sonnenmittag</b> (Zeit oben): Die Sonne steht genau im Süden (Nordhalbkugel). Dein Schatten zeigt nach Norden.") }),
        h("li", { html: X("<b>Shadow-stick</b>: put a stick upright, mark the tip of its shadow. Wait 15–20 min, mark again. The line first→second mark points roughly <b>west → east</b>.", "<b>Schattenstab</b>: Stock senkrecht in den Boden, Schattenspitze markieren. 15–20 Min warten, erneut markieren. Die Linie erste→zweite Markierung zeigt ungefähr <b>West → Ost</b>.") }),
        h("li", { html: X("<b>Analogue watch</b>: point the hour hand at the sun. Halfway between the hour hand and 12 o'clock (1 o'clock in summer time) is south.", "<b>Analoge Uhr</b>: Stundenzeiger auf die Sonne richten. Die Winkelhalbierende zwischen Stundenzeiger und 12 Uhr (Sommerzeit: 1 Uhr) zeigt nach Süden.") }),
        h("li", { html: X("<b>Night</b>: find the Big Dipper, extend the line of its two outer \"pan\" stars about 5× – that's Polaris, the North Star.", "<b>Nachts</b>: Großen Wagen suchen, die Linie der beiden hinteren Kastensterne etwa 5× verlängern – dort steht der Polarstern (Norden).") })
      )));
  };

  // --------------------------------------------------------------- RADIO --
  RENDER.radio = function (v) {
    const REF = window.PREPPER_REF || {}, R = P.region();
    if (R.broadcast) v.append(P.card("info", h("h2", X("Information in a crisis: radio", "Information in der Krise: Radio")), h("p", { html: P.L(R.broadcast) })));
    const pmr = h("table", h("thead", h("tr", h("th", X("Ch.", "Kanal")), h("th", "MHz"), h("th", X("Note", "Hinweis")))));
    const tb = h("tbody");
    for (let i = 1; i <= 16; i++) tb.append(h("tr", h("td", i), h("td.mono", (446.00625 + (i - 1) * 0.0125).toFixed(5)), h("td.small", P.L((REF.pmrNotes || {})[i] || ""))));
    pmr.append(tb);
    v.append(P.card("", h("h2", "PMR446 " + X("(licence-free walkie-talkies, EU)", "(anmeldefreie Funkgeräte, EU)")), h("p.small", { html: P.L(REF.pmrIntro || "") }), h("div.table-wrap", pmr)));
    (REF.radioTables || []).forEach((t) => {
      const tbl = h("table", h("thead", h("tr", ...t.cols.map((c) => h("th", P.L(c))))), h("tbody", ...t.rows.map((r) => h("tr", ...r.map((c, i) => h(i === 1 ? "td.mono" : "td", P.L(c)))))));
      v.append(P.card("", h("h2", P.L(t.title)), t.intro ? h("p.small", { html: P.L(t.intro) }) : null, h("div.table-wrap", tbl)));
    });
  };

  // ----------------------------------------------------------- RADIATION --
  RENDER.radiation = function (v) {
    const REF = window.PREPPER_REF || {};
    v.append(P.card("danger", h("h2", X("If there is a nuclear or radiological warning", "Bei einer Atom- oder Strahlenwarnung")),
      h("p", { html: X("<b>Get inside. Stay inside. Stay tuned.</b> Go to a basement or the middle of a large building, away from windows and outer walls. Close windows, doors and ventilation. Remove outer clothing before entering and put it in a bag; wash with soap and water (shampoo, no conditioner). Take iodine tablets <b>only</b> when the authorities tell you to.", "<b>Rein ins Gebäude. Drinnen bleiben. Radio an.</b> In den Keller oder die Mitte eines großen Gebäudes, weg von Fenstern und Außenwänden. Fenster, Türen und Lüftung schließen. Oberbekleidung vor dem Betreten ausziehen und in einen Beutel; mit Seife und Wasser waschen (Shampoo, keine Spülung). Jodtabletten <b>nur</b> auf Anweisung der Behörden.") })));
    const t1 = numInput(1, { min: 0.1 }), r1 = numInput(10, { min: 0 }), unit = select([["uSv", "µSv/h"], ["mSv", "mSv/h"]], "mSv");
    const ta = numInput(24, { min: 0.1 }), tb = numInput(72, { min: 0.1 });
    const out = h("div");
    const card = P.card("",
      h("h2", X("Fallout decay calculator (after a nuclear explosion)", "Fallout-Abklingrechner (nach einer Kernwaffenexplosion)")),
      h("p.small", X("Fallout from a detonation decays roughly as t^-1.2 (\"7:10 rule\": 7× the time → 1/10 of the dose rate). Enter one measurement from a dosimeter/Geiger counter.", "Fallout einer Explosion klingt etwa mit t^-1,2 ab („7:10-Regel“: 7-fache Zeit → 1/10 der Dosisleistung). Gib eine Messung von Dosimeter/Geigerzähler ein.")),
      h("div.fields", field(X("Hours since explosion", "Stunden seit Explosion"), t1), field(X("Measured dose rate", "Gemessene Dosisleistung"), r1), field(X("Unit", "Einheit"), unit),
        field(X("Stay outside from hour", "Aufenthalt draußen ab Stunde"), ta), field(X("until hour", "bis Stunde"), tb)),
      out);
    v.append(card);
    live(card, () => {
      const T1 = Math.max(0.1, num(t1.value, 1)), R1 = Math.max(0, num(r1.value, 0)), u = unit.value;
      const k = R1 * Math.pow(T1, 1.2); // dose rate at H+1
      const rate = (t) => k * Math.pow(t, -1.2);
      const A = Math.max(0.1, num(ta.value, 1)), B = Math.max(A, num(tb.value, A));
      const dose = 5 * k * (Math.pow(A, -0.2) - Math.pow(B, -0.2));
      const rows = [1, 2, 7, 24, 49, 72, 168, 336, 720].map((t) => h("tr", h("td", t < 24 ? t + " h" : fmt(t / 24, 0) + X(" days", " Tage")), h("td.mono", fmt(rate(t), rate(t) < 1 ? 3 : 1) + " " + (u === "uSv" ? "µSv/h" : "mSv/h"))));
      out.replaceChildren(
        h("div.table-wrap", h("table", h("thead", h("tr", h("th", X("Time after explosion", "Zeit nach Explosion")), h("th", X("Expected dose rate", "Erwartete Dosisleistung")))), h("tbody", ...rows))),
        h("div.result", { html: X(`Dose if outside from hour ${fmt(A)} to ${fmt(B)}: <b>${fmt(dose, 2)} ${u === "uSv" ? "µSv" : "mSv"}</b>`, `Dosis bei Aufenthalt draußen von Stunde ${fmt(A)} bis ${fmt(B)}: <b>${fmt(dose, 2)} ${u === "uSv" ? "µSv" : "mSv"}</b>`) }),
        h("p.small.muted", X("Only valid for fallout from a nuclear explosion. Reactor accidents (e.g. Chernobyl, Fukushima) decay much more slowly – follow official measurements. Shelter divides the dose by its protection factor.", "Nur gültig für Fallout einer Kernwaffenexplosion. Reaktorunfälle (z. B. Tschernobyl, Fukushima) klingen viel langsamer ab – amtlichen Messungen folgen. Ein Schutzraum teilt die Dosis durch seinen Schutzfaktor.")));
    });
    if (REF.radiation) {
      v.append(P.card("", h("h2", X("Protection factor of shelters (approx.)", "Schutzfaktor von Unterkünften (ca.)")),
        h("div.table-wrap", h("table", h("tbody", ...REF.radiation.shelter.map((r) => h("tr", h("td", P.L(r[0])), h("td.mono", r[1])))))),
        h("p.small.muted", P.L(REF.radiation.shelterNote))));
      v.append(P.card("", h("h2", X("Putting numbers in context", "Zahlen einordnen")),
        h("div.table-wrap", h("table", h("tbody", ...REF.radiation.scale.map((r) => h("tr", h("td.mono", r[0]), h("td", P.L(r[1])))))))));
    }
  };

  // --------------------------------------------------------------- CODES --
  RENDER.codes = function (v) {
    const REF = window.PREPPER_REF || {};
    const inp = h("textarea", { placeholder: X("Type text or Morse (. - / space)", "Text oder Morse eingeben (. - / Leerzeichen)") }, "SOS");
    const out = h("div.result.mono");
    const play = h("button.btn.plain", icon("play"), X("Play sound", "Abspielen"));
    v.append(P.card("", h("h2", X("Morse translator", "Morse-Übersetzer")), inp, out, h("p", play)));
    const rev = {}; Object.keys(MORSE).forEach((k) => (rev[MORSE[k]] = k));
    live(inp, () => {
      const s = inp.value.trim();
      if (/^[.\-\s/·–—]+$/.test(s)) out.textContent = s.replace(/·/g, ".").replace(/[–—]/g, "-").split(/\s*\/\s*|\s{2,}/).map((w) => w.split(/\s+/).map((c) => rev[c] || (c === "...---..." ? "SOS" : "?")).join("")).join(" ");
      else out.textContent = s.toUpperCase().split(/\s+/).map((w) => (w === "SOS" ? "...---..." : Array.from(w).map((c) => MORSE[c] || "").join(" "))).join(" / ");
    });
    play.onclick = () => {
      const tl = morseTimeline(/^[.\-\s/]+$/.test(inp.value.trim()) ? out.textContent : inp.value);
      let t = 0; tl.forEach(([on, u]) => { if (on) setTimeout(() => beep(700, u * 90), t); t += u * 90; });
    };
    const mt = h("div.grid.tight", ...Object.keys(MORSE).filter((k) => /[A-Z0-9]/.test(k)).map((k) => h("div.mono", h("b", k + " "), MORSE[k].replace(/\./g, "·").replace(/-/g, "–"))));
    v.append(P.card("", h("h2", X("Morse table", "Morse-Tabelle")), mt, h("p.small.muted", X("Dot = 1 unit, dash = 3, gap inside a letter = 1, between letters = 3, between words = 7.", "Punkt = 1 Einheit, Strich = 3, Pause im Buchstaben = 1, zwischen Buchstaben = 3, zwischen Wörtern = 7."))));
    const nato = (REF.nato || []).map(([l, w]) => h("div", h("b.mono", l + " "), w));
    v.append(P.card("", h("h2", X("Phonetic alphabet (NATO/ICAO)", "Buchstabieralphabet (NATO/ICAO)")), h("div.grid.tight", ...nato)));
    if (REF.groundAir) v.append(P.card("", h("h2", X("Ground-to-air emergency signals (ICAO)", "Boden-Luft-Notsignale (ICAO)")), h("p.small", X("Lay out symbols at least 2.5 m (better 10 m) long, high contrast to the ground (stones, branches, clothes, trampled snow).", "Zeichen mindestens 2,5 m (besser 10 m) lang auslegen, mit starkem Kontrast zum Boden (Steine, Äste, Kleidung, festgetretener Schnee).")),
      h("table", h("tbody", ...REF.groundAir.map(([s, m]) => h("tr", h("td.mono", { style: { fontSize: "1.8rem", width: "4rem" } }, s), h("td", P.L(m))))))));
  };

  // --------------------------------------------------------------- UNITS --
  RENDER.units = function (v) {
    const U = {
      [X("Length", "Länge")]: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, "nmi (sea mile)": 1852 },
      [X("Weight", "Gewicht")]: { kg: 1, g: 0.001, t: 1000, lb: 0.45359237, oz: 0.028349523 },
      [X("Volume", "Volumen")]: { l: 1, ml: 0.001, "m³": 1000, "US gal": 3.785411784, "UK gal": 4.54609, "US cup": 0.2365882, "fl oz (US)": 0.0295735, [X("tbsp (15 ml)", "EL (15 ml)")]: 0.015, [X("tsp (5 ml)", "TL (5 ml)")]: 0.005 },
      [X("Speed", "Geschwindigkeit")]: { "km/h": 1, "m/s": 3.6, mph: 1.609344, kn: 1.852 },
      [X("Energy", "Energie")]: { kcal: 1, kJ: 0.239006, Wh: 0.859845, kWh: 859.845, mAh: 0 },
      [X("Area", "Fläche")]: { "m²": 1, ha: 10000, "km²": 1e6, acre: 4046.856, "ft²": 0.09290304 },
      [X("Pressure", "Druck")]: { bar: 1, kPa: 0.01, psi: 0.0689476, atm: 1.01325, hPa: 0.001 },
    };
    delete U[X("Energy", "Energie")].mAh;
    const cat = select(Object.keys(U).concat([X("Temperature", "Temperatur")]).map((k) => [k, k]), Object.keys(U)[0]);
    const val = numInput(1), from = h("select"), out = h("div.result");
    const card = P.card("", h("div.fields", field(X("Quantity", "Größe"), cat), field(X("Value", "Wert"), val), field(X("From", "Von"), from)), out);
    v.append(card);
    const fill = () => {
      from.replaceChildren();
      const keys = U[cat.value] ? Object.keys(U[cat.value]) : ["°C", "°F", "K"];
      keys.forEach((k) => from.append(h("option", { value: k }, k)));
    };
    cat.addEventListener("change", fill); fill();
    live(card, () => {
      const x = num(val.value, 0);
      if (!U[cat.value]) {
        const c = from.value === "°C" ? x : from.value === "°F" ? ((x - 32) * 5) / 9 : x - 273.15;
        out.innerHTML = `<b>${fmt(c, 1)} °C</b> · ${fmt((c * 9) / 5 + 32, 1)} °F · ${fmt(c + 273.15, 1)} K`;
        return;
      }
      const base = x * U[cat.value][from.value];
      out.innerHTML = Object.keys(U[cat.value]).filter((k) => k !== from.value).map((k) => `<b style="font-size:1.1rem">${fmt(base / U[cat.value][k], 4)}</b> ${k}`).join(" &nbsp;·&nbsp; ");
    });
    v.append(P.card("", h("h2", X("Rules of thumb", "Faustregeln")), h("ul",
      h("li", X("Walking: ~4 km/h on flat ground; uphill ~300 m of ascent per hour, downhill ~500 m per hour (DAV rule). Plan to arrive before dark.", "Gehen: ~4 km/h in der Ebene; bergauf ~300 Höhenmeter pro Stunde, bergab ~500 (DAV-Regel). So planen, dass du vor Dunkelheit ankommst.")),
      h("li", X("Thunder: seconds between flash and thunder ÷ 3 = distance in km. If you can hear thunder you can be struck: 30 s or less (≈ 10 km) → get into a building or car now, and wait 30 min after the last thunder (30-30 rule).", "Gewitter: Sekunden zwischen Blitz und Donner ÷ 3 = Entfernung in km. Wer Donner hört, kann getroffen werden: 30 s oder weniger (≈ 10 km) → sofort in ein Gebäude oder Auto, und 30 Min nach dem letzten Donner warten (30-30-Regel).")),
      h("li", X("A fist at arm's length ≈ 10°; one finger ≈ 2°. The sun moves ~15° (1.5 fists) per hour.", "Eine Faust bei ausgestrecktem Arm ≈ 10°; ein Finger ≈ 2°. Die Sonne wandert ~15° (1,5 Fäuste) pro Stunde.")),
      h("li", X("1 litre of water = 1 kg. A full 10 l canister weighs 10 kg + container.", "1 Liter Wasser = 1 kg. Ein voller 10-l-Kanister wiegt 10 kg + Behälter."))
    )));
  };
})();
