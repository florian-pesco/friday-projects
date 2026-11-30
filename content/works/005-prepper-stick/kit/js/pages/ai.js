/* Offline AI: local llama.cpp server + retrieval from the offline library. */
(function () {
  "use strict";
  const { h, X, icon } = P;

  const MODES = [
    { id: "help", icon: "chat", t: ["Practical help", "Praktische Hilfe"], ground: true,
      sys: "Give practical, step-by-step help for everyday problems and emergencies." },
    { id: "med", icon: "heart", t: ["Medical question", "Medizinische Frage"], ground: true, shelves: ["wiki-en-medicine", "wiki-en-medicine-mini", "wiki-de-medicine", "zimgit-medicine", "post-disaster"],
      sys: "Answer medical questions like a careful paramedic. Start with red-flag signs that need emergency help (call 112 if phones work). Then give first-aid steps. Never invent drug doses; if a dose matters, quote it only from the excerpts and say to check the package insert." },
    { id: "fix", icon: "wrench", t: ["Repair & build", "Reparieren & bauen"], ground: true, shelves: ["ifixit", "appropedia", "cd3wd", "post-disaster", "diy-se"],
      sys: "Help repair, improvise and build things with simple tools and available materials. Mention safety risks (electricity, gas, fire, fumes)." },
    { id: "translate", icon: "globe", t: ["Translate", "Übersetzen"], ground: false,
      sys: "Translate the user's text. If no target language is given: German → English, any other language → German. Output ONLY the translation, nothing else." },
    { id: "explain", icon: "info", t: ["Explain simply", "Einfach erklären"], ground: true,
      sys: "Explain the topic simply and clearly, as for a smart 14-year-old, with one concrete example." },
  ];
  const SYSTEM_BASE =
    "You are the offline assistant on an emergency USB stick (Prepper Stick). The internet may be down and the user may be stressed. " +
    "Be calm, practical and concise: short paragraphs or numbered steps, no filler. Answer in the language of the user's question. " +
    "If something could be life-threatening, say so first and tell them to call the emergency number if phones work. " +
    "Admit uncertainty instead of guessing. When numbered library excerpts are given, rely on them and cite them like [1]. ";

  /** Verified facts from this kit (docs/SOURCES.md) – small models get these wrong otherwise. */
  function kitFacts() {
    const R = P.region();
    const nums = (R.numbers || []).slice(0, 5).map(([n, l]) => `${n} = ${P.L(l)}`).join("; ");
    return "\n\nVerified facts (prefer these over your own memory):\n" +
      `- Region: ${P.L(R.name)}. Emergency numbers: ${nums}.\n` +
      "- Water: boiling 1 minute at a rolling boil (3 min above 2000 m) is the most reliable method. Without boiling: plain unscented household bleach (sodium hypochlorite, no additives): 2 drops (0.1 ml) per litre at 5–9 %, about 4–5 drops per litre at the 2.5–4.5 % typical in German/Austrian/Swiss shops – check the label; double if cloudy, wait 30 min, slight chlorine smell; or chlorine dioxide tablets per pack; SODIS: clear PET bottle ≤2 l, 6 h full sun (2 days if overcast). Most filters do not remove viruses. Boiling does not remove chemicals.\n" +
      `- Stock: ${P.L((R.stock || {}).note || "").replace(/<[^>]+>/g, "")}\n` +
      "- CPR (ERC 2025): call emergency number for anyone unresponsive; if not breathing normally push centre of chest 5–6 cm deep, 100–120/min; 30:2 only if trained, otherwise compressions only; use an AED as soon as available.\n" +
      "- Severe bleeding: direct firm pressure, pack the wound, pressure bandage; tourniquet 5–7 cm above a limb wound if pressure fails, note the time, never loosen it.\n" +
      "- Choking adult: 5 back blows alternating with 5 abdominal thrusts; if not cleared call the emergency number and continue. Severe allergic reaction: call emergency number, adrenaline auto-injector into outer thigh. Lightning: if you hear thunder you are in range – go indoors; 30 s or less between flash and thunder = shelter now. Burns: cool 20 min with running water.\n" +
      "- Power cut: never use grills, generators or gas heaters indoors (carbon monoxide). Fridge stays safe ~4 h closed, full freezer ~48 h.\n" +
      "- Radiation: get inside, stay inside (≥24 h), stay tuned; remove outer clothing (up to 90 % of contamination); iodine tablets only when authorities say so.\n" +
      "- This kit has tools the user can open: CPR coach, SOS light, water calculator, supplies planner, power calculator, radio frequencies, radiation calculator, offline map, library.";
  }

  const STOP_EN = new Set("a an the and or of to in on for with is are was were be how what why when where which who do does can could should would i my me you your it this that there have has had from at by as not no yes please help about into get".split(" "));
  const STOP_DE = new Set("der die das ein eine einen und oder von zu im in am an auf für mit ist sind war wie was warum wann wo welche welcher wer ich mein mir du dein es dies das gibt habe hat bei als nicht kein ja bitte hilfe über kann können soll sollte muss".split(" "));
  function keywords(q) {
    const words = q.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP_EN.has(w) && !STOP_DE.has(w));
    return Array.from(new Set(words)).slice(0, 6);
  }

  /** Fetch an article from kiwix-serve and return its readable text. */
  async function articleText(link, kw, max) {
    try {
      const r = await fetch(link);
      if (!r.ok) return "";
      const doc = new DOMParser().parseFromString(await r.text(), "text/html");
      doc.querySelectorAll("script,style,table,nav,header,footer,sup,.navbox,.infobox,.reference,.mw-editsection,figure").forEach((n) => n.remove());
      const paras = Array.from(doc.querySelectorAll("p,li,h2,h3")).map((p) => p.textContent.replace(/\s+/g, " ").trim()).filter((t) => t.length > 30);
      // Lead paragraphs + paragraphs that mention the keywords.
      const scored = paras.map((t, i) => ({ t, i, s: (i < 3 ? 3 : 0) + kw.reduce((a, k) => a + (t.toLowerCase().includes(k) ? 1 : 0), 0) }));
      const pick = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i);
      let out = "";
      for (const p of pick.sort((a, b) => a.i - b.i)) { if (out.length + p.t.length > max) break; out += p.t + "\n"; }
      return out || paras.slice(0, 3).join("\n").slice(0, max);
    } catch (e) { return ""; }
  }

  async function retrieve(q, mode, onStep) {
    const kw = keywords(q);
    if (!kw.length || !P.libraryUp()) return [];
    onStep(X("Searching the library for: ", "Suche in der Bibliothek nach: ") + kw.join(", "));
    let res = await P.kiwixSearch(kw.join(" "), { limit: 8, ids: mode.shelves });
    if (res.length < 2 && kw.length > 2) res = res.concat(await P.kiwixSearch(kw.slice(0, 2).join(" "), { limit: 6, ids: mode.shelves }));
    const seen = new Set(), top = [];
    for (const r of res) { if (!seen.has(r.link)) { seen.add(r.link); top.push(r); } if (top.length >= 3) break; }
    onStep(X("Reading ", "Lese ") + top.map((t) => t.title).join(" · "));
    const texts = await Promise.all(top.map((t) => articleText(t.link, kw, 1400)));
    return top.map((t, i) => Object.assign({}, t, { text: texts[i] })).filter((t) => t.text);
  }

  let history = P.store.get("ai.history", []);
  let modeId = P.store.get("ai.mode", "help");
  let useLib = P.store.get("ai.lib", true);
  let aborter = null;

  P.route("ai", (v, args) => {
    v.append(P.pageHead(X("Ask – offline AI", "Fragen – Offline-KI"), X("A language model running on this computer. No internet, nothing leaves the machine.", "Ein Sprachmodell, das auf diesem Computer läuft. Kein Internet, nichts verlässt das Gerät."), "chat"));
    if (!P.served) {
      v.append(P.card("info", h("p", { html: X("The AI needs the launcher. Start <code>START-WINDOWS.bat</code>, <code>START-MAC.command</code> or <code>START-LINUX.sh</code> on the stick.", "Die KI braucht den Launcher. <code>START-WINDOWS.bat</code>, <code>START-MAC.command</code> oder <code>START-LINUX.sh</code> auf dem Stick starten.") })));
      return;
    }
    const statusBox = h("div");
    v.append(statusBox);

    const modeRow = h("div.tabs");
    MODES.forEach((m) => modeRow.append(h("button" + (m.id === modeId ? ".on" : ""), { onclick: () => { modeId = m.id; P.store.set("ai.mode", m.id); P.rerender(); } }, X(...m.t))));
    const mode = MODES.find((m) => m.id === modeId) || MODES[0];
    const libToggle = h("input", { type: "checkbox", checked: useLib && mode.ground, disabled: !mode.ground });
    libToggle.onchange = () => { useLib = libToggle.checked; P.store.set("ai.lib", useLib); };
    v.append(modeRow, h("label.row.small", { style: { marginBottom: ".8rem" } }, libToggle, X("Look things up in the offline library first (slower, more reliable, with sources)", "Zuerst in der Offline-Bibliothek nachschlagen (langsamer, verlässlicher, mit Quellen)")));

    const chat = h("div.chat");
    v.append(chat);
    const ta = h("textarea", { placeholder: X("Ask anything… e.g. 'How do I make a pressure bandage?', 'Translate: where is the hospital?' ", "Frag etwas … z. B. „Wie lege ich einen Druckverband an?“, „Übersetze: Wo ist das Krankenhaus?“") });
    if (args[0]) ta.value = args.join("/");
    const send = h("button.btn", icon("play"), X("Ask", "Fragen"));
    const stop = h("button.btn.plain.hidden", icon("stop"), X("Stop", "Stopp"));
    const clear = h("button.btn.ghost", { title: X("New conversation", "Neues Gespräch") }, icon("trash"));
    v.append(h("div.composer", ta, send, stop, clear));
    v.append(h("p.small.muted", X("Small offline models make mistakes. For medical and safety questions, check against the library and official guides. It knows nothing after its training date.", "Kleine Offline-Modelle machen Fehler. Bei Medizin- und Sicherheitsfragen mit Bibliothek und offiziellen Ratgebern abgleichen. Es weiß nichts nach seinem Trainingsdatum.")));

    const renderHistory = () => {
      chat.replaceChildren();
      history.forEach((m) => chat.append(bubble(m)));
    };
    renderHistory();

    const paintStatus = () => {
      const s = P.status;
      statusBox.replaceChildren();
      if (!s) return;
      const st = s.ai.state;
      if (st === "running") { statusBox.append(h("p.small.muted", icon("check"), " ", X("Model: ", "Modell: ") + (s.ai.model_title || s.ai.model))); return; }
      const sel = h("select", { style: { width: "auto" } });
      (s.models || []).forEach((m) => sel.append(h("option", { value: m.id, selected: m.id === (s.ai.model || s.recommended_model) }, m.title + (m.fits ? "" : X(" (needs more RAM)", " (braucht mehr RAM)")))));
      const start = h("button.btn", icon("play"), X("Wake up the AI", "KI aufwecken"));
      start.onclick = async () => { start.disabled = true; try { await P.api("/api/ai/start", { method: "POST", body: JSON.stringify({ model: sel.value }), headers: { "Content-Type": "application/json" } }); } catch (e) { P.toast(e.message); } P.pollNow(); };
      if (st === "starting") statusBox.append(P.card("warn", h("p", icon("clock"), " ", X("Loading the model into memory … this takes 10–60 seconds (longer from a slow stick).", "Lade das Modell in den Speicher … das dauert 10–60 Sekunden (bei langsamem Stick länger)."))));
      else if (st === "failed" || st === "unavailable") statusBox.append(P.card("danger", h("p", X("The AI could not start: ", "Die KI konnte nicht starten: ") + (s.ai.error || st)), s.ai.log ? h("pre.small", { style: { whiteSpace: "pre-wrap", maxHeight: "160px", overflow: "auto" } }, s.ai.log) : null, (s.models || []).length ? h("div.row", sel, start) : null,
        /blocked/.test(s.ai.error || "") ? h("p.small", X("The library, map, checklists and tools do not need the AI. They all work on this PC.", "Bibliothek, Karte, Checklisten und Werkzeuge brauchen die KI nicht. Sie funktionieren alle auf diesem PC.")) : h("p.small", X("Tip: pick a smaller model, close other programs, or try another computer.", "Tipp: kleineres Modell wählen, andere Programme schließen oder einen anderen Computer probieren."))));
      else statusBox.append(P.card("flat", h("p", X("The AI sleeps to save memory and battery. It wakes up automatically with your first question, or now:", "Die KI schläft, um Speicher und Akku zu sparen. Sie wacht mit deiner ersten Frage automatisch auf, oder jetzt:")), h("div.row", sel, start),
        h("p.small.muted", s.ram_gb ? X(`This computer has ${s.ram_gb} GB RAM.`, `Dieser Computer hat ${s.ram_gb} GB RAM.`) : "")));
    };
    paintStatus();
    document.addEventListener("prepper:status", paintStatus);
    P.onLeave(() => { document.removeEventListener("prepper:status", paintStatus); if (aborter) aborter.abort(); });

    clear.onclick = () => { history = []; P.store.set("ai.history", history); renderHistory(); };
    stop.onclick = () => aborter && aborter.abort();
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send.click(); } });

    send.onclick = async () => {
      const q = ta.value.trim();
      if (!q || aborter) return;
      ta.value = "";
      history.push({ role: "user", content: q });
      chat.append(bubble(history[history.length - 1]));
      const botMsg = { role: "assistant", content: "", sources: [] };
      const b = bubble(botMsg);
      const text = b.querySelector(".txt");
      const step = (s) => { text.textContent = "⏳ " + s; };
      chat.append(b);
      b.scrollIntoView({ block: "end" });
      send.disabled = true; stop.classList.remove("hidden");
      aborter = new AbortController();
      try {
        if (P.aiState() !== "running") {
          step(X("Waking up the AI …", "KI wird geweckt …"));
          await P.api("/api/ai/start", { method: "POST", body: "{}", headers: { "Content-Type": "application/json" } });
          for (let i = 0; i < 300 && P.aiState() !== "running"; i++) {
            await new Promise((r) => setTimeout(r, 1000));
            await P.refreshStatus();
            if (["failed", "unavailable"].includes(P.aiState())) throw new Error((P.status.ai.error || X("AI failed to start", "KI konnte nicht starten")));
            if (aborter.signal.aborted) throw new Error("aborted");
          }
        }
        let context = "";
        if (mode.ground && useLib) {
          const src = await retrieve(q, mode, step);
          botMsg.sources = src.map((s) => ({ title: s.title, link: s.link, book: s.book }));
          if (src.length) context = "\n\nLibrary excerpts:\n" + src.map((s, i) => `[${i + 1}] ${s.title} (${s.book}):\n${s.text}`).join("\n\n");
        }
        step(X("Thinking …", "Denke nach …"));
        const sys = mode.id === "translate" ? "You are a precise translator. " + mode.sys : SYSTEM_BASE + mode.sys + kitFacts();
        const msgs = [{ role: "system", content: sys }]
          .concat(history.slice(-7, -1).map((m) => ({ role: m.role, content: m.content })))
          .concat([{ role: "user", content: q + context }]);
        await streamChat(msgs, aborter.signal, (tok) => {
          botMsg.content += tok;
          setText(text, botMsg);
          if (Math.random() < 0.15) b.scrollIntoView({ block: "end" });
        });
        if (!botMsg.content) botMsg.content = X("(no answer)", "(keine Antwort)");
      } catch (e) {
        botMsg.content = (botMsg.content ? botMsg.content + "\n\n" : "") + (e.message === "aborted" || e.name === "AbortError" ? X("[stopped]", "[gestoppt]") : "⚠ " + e.message);
      }
      setText(text, botMsg);
      paintSources(b, botMsg);
      history.push(botMsg);
      P.store.set("ai.history", history.slice(-30));
      aborter = null; send.disabled = false; stop.classList.add("hidden");
      P.refreshStatus();
    };
  }, { icon: "chat", key: "nav.ai", group: 1 });

  /** Escape first, then a tiny Markdown subset (bold, headings, code). */
  function mdLite(t) {
    return P.esc(t || "")
      .replace(/^#{1,4}\s+(.*)$/gm, "<b>$1</b>")
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/^(\s*)[*-] /gm, "$1• ");
  }
  function setText(el, m) { if (m.role === "user") el.textContent = m.content; else el.innerHTML = mdLite(m.content); }

  function bubble(m) {
    const b = h("div.msg." + (m.role === "user" ? "user" : "bot"), h("div.txt"));
    setText(b.firstChild, m);
    if (m.sources) paintSources(b, m);
    return b;
  }
  function paintSources(b, m) {
    const old = b.querySelector(".src");
    if (old) old.remove();
    if (!m.sources || !m.sources.length) return;
    b.append(h("div.src", X("Sources: ", "Quellen: "), ...m.sources.map((s, i) => h("span", i ? " · " : "", h("a", { href: s.link, target: "_blank", rel: "noopener" }, `[${i + 1}] ${s.title}`), s.book ? ` (${s.book})` : ""))));
  }

  /** OpenAI-compatible streaming chat against the local llama.cpp server. */
  async function streamChat(messages, signal, onToken) {
    const r = await fetch(P.llmURL("/v1/chat/completions"), {
      method: "POST", signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, stream: true, temperature: 0.4, top_p: 0.9, max_tokens: 900, chat_template_kwargs: { enable_thinking: false } }),
    });
    if (!r.ok || !r.body) throw new Error("AI: HTTP " + r.status + " " + (await r.text().catch(() => "")).slice(0, 200));
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") return;
        try {
          const j = JSON.parse(data);
          const d = j.choices && j.choices[0] && j.choices[0].delta;
          if (d && d.content) onToken(d.content);
        } catch (e) { /* partial line */ }
      }
    }
  }
  P.streamChat = streamChat;
})();
