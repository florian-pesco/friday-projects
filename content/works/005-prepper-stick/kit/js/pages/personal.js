/* My plan & vault: emergency card (public on purpose) + encrypted vault. */
(function () {
  "use strict";
  const { h, X, icon } = P;
  const VC = P.vaultCrypto;
  const canWrite = () => P.served && P.status && P.status.local;

  // ------------------------------------------------------- emergency card --
  const ICE_FIELDS = [
    ["name", ["Name", "Name"]], ["born", ["Date of birth", "Geburtsdatum"]], ["blood", ["Blood type", "Blutgruppe"]],
    ["allergies", ["Allergies", "Allergien"]], ["conditions", ["Conditions", "Erkrankungen"]], ["meds", ["Regular medication", "Dauermedikation"]],
    ["ice1", ["Emergency contact 1 (name, phone)", "Notfallkontakt 1 (Name, Telefon)"]], ["ice2", ["Emergency contact 2 (name, phone)", "Notfallkontakt 2 (Name, Telefon)"]],
    ["doctor", ["Doctor (name, phone)", "Hausarzt (Name, Telefon)"]], ["notes", ["Other (organ donor, pacemaker, language…)", "Sonstiges (Organspende, Herzschrittmacher, Sprache …)"]],
  ];
  P.ICE_FIELDS = ICE_FIELDS;
  P.loadIce = async function () {
    if (P.served) {
      try { const r = await fetch("/api/personal/ice.json", { cache: "no-store" }); if (r.ok) return await r.json(); } catch (e) {}
    }
    return P.store.get("ice", {});
  };
  async function saveIce(d) {
    P.store.set("ice", d);
    if (canWrite()) await P.api("/api/personal/ice.json", { method: "PUT", body: JSON.stringify(d) });
  }

  // ----------------------------------------------------- vault storage ----
  // Served + local → read/write via the launcher. Pocket mode → read-only,
  // from a folder the user picks (PREPPER/personal/vault).
  let folderFiles = null; // name → File
  const VS = {
    async list() {
      if (folderFiles) return Object.keys(folderFiles).map((n) => ({ name: n, size: folderFiles[n].size }));
      return P.api("/api/personal/vault");
    },
    async get(name) {
      if (folderFiles) { if (!folderFiles[name]) { const e = new Error(X("missing ", "fehlt: ") + name); e.notFound = true; throw e; } return new Uint8Array(await folderFiles[name].arrayBuffer()); }
      const r = await fetch("/api/personal/vault/" + name, { cache: "no-store" });
      if (r.status === 404) { const e = new Error(X("missing ", "fehlt: ") + name); e.notFound = true; throw e; }
      if (!r.ok) throw new Error(await r.text());
      return new Uint8Array(await r.arrayBuffer());
    },
    async put(name, bytes) {
      if (!canWrite()) throw new Error(X("Read-only here: changes need the launcher on this computer.", "Hier nur lesbar: Änderungen brauchen den Launcher auf diesem Computer."));
      await P.api("/api/personal/vault/" + name, { method: "PUT", body: bytes, headers: { "Content-Type": "application/octet-stream" } });
    },
    async del(name) { if (!canWrite()) throw new Error(X("read-only", "nur lesen")); await P.api("/api/personal/vault/" + name, { method: "DELETE" }); },
  };

  // vault session state (memory only)
  const S = (P.vaultSession = P.vaultSession || { key: null, header: null, index: null, timer: null });
  function touch() {
    clearTimeout(S.timer);
    S.timer = setTimeout(() => { lock(); if (location.hash.startsWith("#personal")) P.rerender(); P.toast(X("Vault locked after 10 minutes of inactivity.", "Tresor nach 10 Minuten Inaktivität gesperrt.")); }, 10 * 60 * 1000);
  }
  function lock() { S.key = null; S.index = null; clearTimeout(S.timer); }

  /** index.bin → fallback index.bin.bak (previous version) → only a real "not found" means empty. */
  async function loadIndex() {
    try {
      return await VC.decJSON(S.key, await VS.get("index.bin"));
    } catch (e1) {
      try {
        const idx = await VC.decJSON(S.key, await VS.get("index.bin.bak"));
        P.toast(X("Index restored from the backup copy.", "Verzeichnis aus der Sicherungskopie wiederhergestellt."), 5000);
        return idx;
      } catch (e2) {
        if (e1.notFound && e2.notFound) return { v: 1, items: [], plan: {} };
        throw e1.notFound ? e2 : e1;
      }
    }
  }

  /** Blobs on the stick that the index doesn't know (crash, second tab) are re-attached. */
  async function recoverOrphans() {
    let files;
    try { files = await VS.list(); } catch (e) { return; }
    const known = new Set(S.index.items.map((i) => i.blob));
    let found = 0;
    for (const f of files) {
      if (!/^[0-9a-f]{16}\.bin$/.test(f.name) || known.has(f.name)) continue;
      try {
        await VC.decrypt(S.key, await VS.get(f.name)); // only adopt what this key opens
        S.index.items.push({ id: f.name.slice(0, 16), name: X("recovered-", "wiederhergestellt-") + f.name, mime: "application/octet-stream", size: f.size, added: new Date().toISOString(), blob: f.name });
        found++;
      } catch (e) { /* not ours / damaged */ }
    }
    if (found && canWrite()) { await saveIndex(); P.toast(X(`${found} document(s) re-attached to the vault.`, `${found} Dokument(e) wieder in den Tresor aufgenommen.`), 5000); }
  }
  async function saveIndex() { await VS.put("index.bin", await VC.encJSON(S.key, S.index)); touch(); }

  P.route("personal", (v) => {
    v.append(P.pageHead(X("My plan & vault", "Mein Plan & Tresor"), X("Your emergency card, family plan and encrypted copies of important documents – on the stick, not in a cloud.", "Deine Notfallkarte, dein Familienplan und verschlüsselte Kopien wichtiger Dokumente – auf dem Stick, nicht in einer Cloud."), "lock"));
    if (P.served && P.status && !P.status.local) {
      v.append(P.card("warn", h("p", X("Personal data is only available on the computer the stick is plugged into, not over the network.", "Persönliche Daten sind nur am Computer mit dem Stick verfügbar, nicht über das Netzwerk."))));
      return;
    }
    v.append(iceCard());
    v.append(vaultCard());
  }, { icon: "lock", key: "nav.personal", group: 2 });

  function iceCard() {
    const c = P.card("", h("h2", X("Emergency card (not encrypted)", "Notfallkarte (unverschlüsselt)")),
      h("p.small.muted", X("Readable by anyone who finds the stick – on purpose, like a medical ID. Only enter what helpers should know. It is printed on the wallet card.", "Für jeden lesbar, der den Stick findet – mit Absicht, wie ein Notfallausweis. Nur eintragen, was Helfer wissen sollen. Wird auf die Brieftaschenkarte gedruckt.")));
    const form = h("div.fields");
    const inputs = {};
    ICE_FIELDS.forEach(([k, l]) => { inputs[k] = h("input", { maxlength: 160 }); form.append(h("label.field", X(...l), inputs[k])); });
    const save = h("button.btn", icon("check"), X("Save card", "Karte speichern"));
    const where = h("span.small.muted", canWrite() ? X("Saved to PREPPER/personal/ice.json on the stick.", "Wird in PREPPER/personal/ice.json auf dem Stick gespeichert.") : X("Pocket mode: saved in this browser only. Start the launcher to save it on the stick.", "Taschenmodus: nur in diesem Browser gespeichert. Launcher starten, um es auf dem Stick zu speichern."));
    c.append(form, h("div.row", { style: { marginTop: ".8rem" } }, save, h("a.btn.plain", { href: "#print" }, icon("print"), X("Print wallet card", "Brieftaschenkarte drucken")), where));
    P.loadIce().then((d) => ICE_FIELDS.forEach(([k]) => (inputs[k].value = d[k] || "")));
    save.onclick = async () => {
      const d = {}; ICE_FIELDS.forEach(([k]) => (d[k] = inputs[k].value.trim()));
      try { await saveIce(d); P.toast(X("Saved", "Gespeichert")); } catch (e) { P.toast("⚠ " + e.message); }
    };
    return c;
  }

  function vaultCard() {
    const c = P.card("", h("h2", icon("lock"), " ", X("Encrypted vault", "Verschlüsselter Tresor")));
    const body = h("div");
    c.append(body);
    if (!VC.available()) { body.append(h("p", X("This browser has no WebCrypto. Use a current Firefox, Chrome, Edge or Safari.", "Dieser Browser hat kein WebCrypto. Aktuellen Firefox, Chrome, Edge oder Safari nutzen."))); return c; }
    (async () => {
      if (S.key && S.index) return renderOpen(body);
      if (!P.served && !folderFiles) return renderPick(body);
      try { S.header = JSON.parse(new TextDecoder().decode(await VS.get("vault.json"))); } catch (e) { S.header = null; }
      if (S.header) renderUnlock(body); else renderCreate(body);
    })();
    return c;
  }

  function renderPick(body) {
    const inp = h("input", { type: "file", webkitdirectory: true, multiple: true });
    inp.onchange = () => {
      folderFiles = {};
      Array.from(inp.files).forEach((f) => (folderFiles[f.name] = f));
      P.rerender();
    };
    body.append(h("p", { html: X("Pocket mode: choose the folder <code>PREPPER/personal/vault</code> on the stick to open your vault (read-only).", "Taschenmodus: Ordner <code>PREPPER/personal/vault</code> auf dem Stick wählen, um den Tresor zu öffnen (nur lesen).") }), inp);
  }

  function renderCreate(body) {
    const p1 = h("input", { type: "password", autocomplete: "new-password" }), p2 = h("input", { type: "password", autocomplete: "new-password" });
    const meter = h("div.small");
    p1.oninput = () => {
      const b = VC.strength(p1.value);
      meter.textContent = X("Strength: ", "Stärke: ") + (b < 45 ? X("weak", "schwach") : b < 65 ? X("okay", "okay") : X("strong", "stark")) + ` (~${b} bit)`;
      meter.style.color = b < 45 ? "var(--danger)" : b < 65 ? "var(--warn)" : "var(--ok)";
    };
    const create = h("button.btn", icon("lock"), X("Create vault", "Tresor anlegen"));
    body.append(
      h("p", X("Store copies of your ID, passport, insurance cards, prescriptions, vaccination record, important contacts and your family plan – encrypted with a passphrase only you know.", "Kopien von Ausweis, Pass, Versicherungskarten, Rezepten, Impfpass, wichtigen Kontakten und deinem Familienplan – verschlüsselt mit einer Passphrase, die nur du kennst.")),
      h("div.callout.danger", { html: X("<b>There is no way to recover a forgotten passphrase.</b> Use 4–5 random words you can remember (e.g. <i>lantern orbit cabbage minute pilot</i>) and write it down somewhere safe at home.", "<b>Eine vergessene Passphrase lässt sich nicht wiederherstellen.</b> Nimm 4–5 zufällige Wörter, die du dir merken kannst (z. B. <i>Laterne Umlauf Kohl Minute Pilot</i>), und schreib sie zu Hause sicher auf.") }),
      h("div.fields", h("label.field", X("Passphrase", "Passphrase"), p1), h("label.field", X("Repeat", "Wiederholen"), p2)), meter, h("p"), create);
    if (!canWrite()) { create.disabled = true; body.append(h("p.small.muted", X("Creating a vault needs the launcher on this computer.", "Zum Anlegen wird der Launcher auf diesem Computer gebraucht."))); }
    create.onclick = async () => {
      if (p1.value.length < 8) return P.toast(X("Use at least 8 characters – better 4+ words.", "Mindestens 8 Zeichen – besser 4+ Wörter."));
      if (p1.value !== p2.value) return P.toast(X("Passphrases differ.", "Passphrasen stimmen nicht überein."));
      create.disabled = true; create.textContent = X("Creating …", "Lege an …");
      try {
        const { key, header } = await VC.create(p1.value);
        await VS.put("vault.json", new TextEncoder().encode(JSON.stringify(header, null, 1)));
        S.key = key; S.header = header; S.index = { v: 1, items: [], plan: {} };
        await saveIndex();
        P.rerender();
      } catch (e) { P.toast("⚠ " + e.message); create.disabled = false; }
    };
  }

  function renderUnlock(body) {
    const p = h("input", { type: "password", autocomplete: "current-password" });
    const go = h("button.btn", icon("lock"), X("Unlock", "Entsperren"));
    const f = h("form.row", { style: { flexWrap: "nowrap" } }, p, go);
    body.append(h("p", X("Enter your passphrase. Decryption happens only in this browser.", "Passphrase eingeben. Entschlüsselt wird nur in diesem Browser.")), f);
    setTimeout(() => p.focus(), 50);
    f.onsubmit = async (e) => {
      e.preventDefault();
      go.disabled = true;
      try {
        if (!(S.header.iter >= 600000)) throw new Error(X("Vault header looks tampered with (too few iterations) – not unlocking.", "Tresor-Kopf wirkt manipuliert (zu wenige Iterationen) – wird nicht entsperrt."));
        S.key = await VC.unlock(p.value, S.header);
      } catch (er) {
        P.toast(er.message === "wrong passphrase" ? X("Wrong passphrase", "Falsche Passphrase") : "⚠ " + er.message);
        go.disabled = false; p.select(); return;
      }
      try {
        S.index = await loadIndex();
        await recoverOrphans();
        touch();
        P.rerender();
      } catch (er) {
        // Never continue with an empty index: the next save would hide all documents.
        S.key = null; S.index = null;
        body.replaceChildren(h("div.callout.danger", { html: X("<b>The vault index could not be read</b> (", "<b>Das Tresor-Verzeichnis konnte nicht gelesen werden</b> (") + P.esc(er.message) + X("). Nothing was changed. Try again on this or another computer; your documents are still on the stick in <code>personal/vault</code>.", "). Es wurde nichts verändert. Nochmal versuchen, ggf. an einem anderen Computer; deine Dokumente liegen weiterhin auf dem Stick in <code>personal/vault</code>.") }));
      }
    };
  }

  const PLAN_FIELDS = [
    ["household", ["Household members (name, date of birth, medical notes)", "Haushalt (Name, Geburtsdatum, medizinische Hinweise)"], 4],
    ["meet1", ["Meeting point 1 – near home (e.g. in front of the house)", "Treffpunkt 1 – nahe Zuhause (z. B. vor dem Haus)"], 1],
    ["meet2", ["Meeting point 2 – in the neighbourhood (if home is unsafe)", "Treffpunkt 2 – im Viertel (falls Zuhause unsicher)"], 1],
    ["meet3", ["Meeting point 3 – out of town (relatives, friends)", "Treffpunkt 3 – außerhalb (Verwandte, Freunde)"], 1],
    ["outcontact", ["Out-of-area contact everyone reports to", "Kontaktperson außerhalb, bei der sich alle melden"], 1],
    ["radio", ["Agreed radio channel / check-in times", "Vereinbarter Funkkanal / Meldezeiten"], 1],
    ["numbers", ["Important numbers (card blocking, bank, insurance, doctor, employer, school, landlord)", "Wichtige Nummern (Kartensperre, Bank, Versicherung, Arzt, Arbeit, Schule, Vermieter)"], 5],
    ["accounts", ["Where things are (documents folder, spare keys, main water valve, fuse box)", "Wo was ist (Dokumentenmappe, Ersatzschlüssel, Haupthahn, Sicherungskasten)"], 3],
    ["notes", ["Notes", "Notizen"], 3],
  ];

  function renderOpen(body) {
    touch();
    // Typing counts as activity: never auto-lock away unsaved edits.
    body.addEventListener("input", touch);
    body.addEventListener("keydown", touch);
    const ro = !canWrite();
    const tabs = h("div.tabs");
    const pane = h("div");
    let tab = P.store.get("vault.tab", "files");
    const show = (t) => { tab = t; P.store.set("vault.tab", t); P.$$("button", tabs).forEach((b) => b.classList.toggle("on", b.dataset.t === t)); pane.replaceChildren(t === "plan" ? planPane(ro) : filesPane(ro)); };
    tabs.append(h("button", { "data-t": "files", onclick: () => show("files") }, X("Documents", "Dokumente")), h("button", { "data-t": "plan", onclick: () => show("plan") }, X("Family plan", "Familienplan")));
    const lockBtn = h("button.btn.plain", { onclick: () => { lock(); P.rerender(); } }, icon("lock"), X("Lock", "Sperren"));
    body.append(h("div.row", { style: { justifyContent: "space-between" } }, tabs, lockBtn), ro ? h("p.small.muted", X("Read-only (pocket mode).", "Nur lesen (Taschenmodus).")) : null, pane);
    show(tab);
  }

  function planPane(ro) {
    const wrap = h("div");
    const inputs = {};
    PLAN_FIELDS.forEach(([k, l, rows]) => {
      inputs[k] = rows > 1 ? h("textarea", { rows, readOnly: ro }) : h("input", { readOnly: ro });
      inputs[k].value = (S.index.plan || {})[k] || "";
      wrap.append(h("label.field", { style: { marginBottom: ".6rem" } }, X(...l), inputs[k]));
    });
    const save = h("button.btn", icon("check"), X("Save plan (encrypted)", "Plan speichern (verschlüsselt)"));
    save.disabled = ro;
    save.onclick = async () => {
      S.index.plan = {}; PLAN_FIELDS.forEach(([k]) => (S.index.plan[k] = inputs[k].value));
      try { await saveIndex(); P.toast(X("Plan saved", "Plan gespeichert")); } catch (e) { P.toast("⚠ " + e.message); }
    };
    const print = h("button.btn.plain", { onclick: () => printPlan() }, icon("print"), X("Print plan", "Plan drucken"));
    wrap.append(h("div.row", save, print));
    return wrap;
  }

  function printPlan() {
    const w = window.open("", "_blank");
    if (!w) return P.toast(X("Pop-up blocked", "Pop-up blockiert"));
    const p = S.index.plan || {};
    w.document.write(`<!doctype html><meta charset="utf-8"><title>${X("Family plan", "Familienplan")}</title><style>body{font:11pt system-ui,sans-serif;margin:16mm}h1{font-size:16pt}dt{font-weight:700;margin-top:8px}dd{margin:2px 0 0;white-space:pre-wrap}</style><h1>${X("Family emergency plan", "Familien-Notfallplan")}</h1><dl>` +
      PLAN_FIELDS.map(([k, l]) => `<dt>${P.esc(X(...l))}</dt><dd>${P.esc(p[k] || "—")}</dd>`).join("") + `</dl><script>print()<\/script>`);
    w.document.close();
  }

  function filesPane(ro) {
    const wrap = h("div");
    const list = h("div");
    const add = h("input", { type: "file", multiple: true, class: ro ? "hidden" : "" });
    const drop = h("div.callout", { style: { textAlign: "center", border: "2px dashed var(--line)" } }, X("Drop files here or choose: ", "Dateien hier ablegen oder wählen: "), add,
      h("div.small.muted", X("Ideas: ID/passport scans, insurance cards, prescriptions, vaccination record, will, deeds, photos of your family (for searching), password database export.", "Ideen: Scans von Ausweis/Pass, Versicherungskarten, Rezepte, Impfpass, Testament, Grundbuch, Familienfotos (für Suchmeldungen), Passwort-Datenbank.")));
    if (!ro) wrap.append(drop);
    wrap.append(list);
    const paint = () => {
      list.replaceChildren();
      if (!S.index.items.length) { list.append(h("p.muted", X("No documents yet.", "Noch keine Dokumente."))); return; }
      const tb = h("tbody");
      S.index.items.forEach((it) => {
        const open = h("button.btn.plain", { onclick: () => openItem(it, false) }, icon("eye"));
        const dl = h("button.btn.plain", { onclick: () => openItem(it, true) }, icon("dl"));
        const del = h("button.btn.plain", { onclick: async () => {
          if (!confirm(X("Delete ", "Löschen: ") + it.name + "?")) return;
          try { await VS.del(it.blob); S.index.items = S.index.items.filter((x) => x !== it); await saveIndex(); paint(); } catch (e) { P.toast("⚠ " + e.message); }
        } }, icon("trash"));
        tb.append(h("tr", h("td", it.name), h("td.small.muted", P.fmtBytes(it.size)), h("td.small.muted", (it.added || "").slice(0, 10)), h("td", h("div.row", open, dl, ro ? null : del))));
      });
      list.append(h("div.table-wrap", h("table", h("thead", h("tr", h("th", X("File", "Datei")), h("th", X("Size", "Größe")), h("th", X("Added", "Hinzugefügt")), h("th", ""))), tb)));
    };
    const addFiles = async (files) => {
      for (const f of files) {
        if (f.size > 150e6) { P.toast(f.name + X(": too large (max 150 MB)", ": zu groß (max. 150 MB)")); continue; }
        try {
          P.toast(X("Encrypting ", "Verschlüssele ") + f.name);
          const id = VC.newId();
          const blob = await VC.encrypt(S.key, new Uint8Array(await f.arrayBuffer()));
          await VS.put(id + ".bin", blob);
          S.index.items.push({ id, name: f.name, mime: f.type || "application/octet-stream", size: f.size, added: new Date().toISOString(), blob: id + ".bin" });
          await saveIndex();
        } catch (e) { P.toast("⚠ " + e.message); }
      }
      paint();
    };
    add.onchange = () => addFiles(Array.from(add.files));
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.style.borderColor = "var(--accent)"; });
    drop.addEventListener("dragleave", () => (drop.style.borderColor = "var(--line)"));
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.style.borderColor = "var(--line)"; addFiles(Array.from(e.dataTransfer.files)); });
    paint();
    return wrap;
  }

  async function openItem(it, download) {
    touch();
    try {
      const data = await VC.decrypt(S.key, await VS.get(it.blob));
      const url = URL.createObjectURL(new Blob([data], { type: it.mime }));
      if (download) { const a = h("a", { href: url, download: it.name }); document.body.append(a); a.click(); a.remove(); }
      else window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { P.toast("⚠ " + e.message); }
  }
})();
