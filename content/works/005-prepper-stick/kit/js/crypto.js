/* Vault crypto – WebCrypto only, nothing custom.
 *   key   = PBKDF2-SHA256(passphrase, 16-byte salt, 600 000 iterations) → AES-256-GCM
 *   blob  = "PVLT1" | 12-byte IV | ciphertext+tag
 * Files on the stick (PREPPER/personal/vault/):
 *   vault.json  – salt, iterations, a check value (no secrets)
 *   index.bin   – encrypted JSON: list of items + "my plan"
 *   <id>.bin    – one encrypted file each
 */
(function () {
  "use strict";
  const MAGIC = new TextEncoder().encode("PVLT1");
  const ITER = 600000;
  const b64 = (u8) => btoa(String.fromCharCode.apply(null, Array.from(u8)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));

  const V = (P.vaultCrypto = {});
  V.available = () => !!(window.crypto && crypto.subtle);

  V.deriveKey = async function (pass, salt, iter) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter || ITER }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  };
  V.encrypt = async function (key, data) {
    const iv = rnd(12);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data));
    const out = new Uint8Array(MAGIC.length + 12 + ct.length);
    out.set(MAGIC, 0); out.set(iv, MAGIC.length); out.set(ct, MAGIC.length + 12);
    return out;
  };
  V.decrypt = async function (key, blob) {
    blob = new Uint8Array(blob);
    for (let i = 0; i < MAGIC.length; i++) if (blob[i] !== MAGIC[i]) throw new Error("not a vault file");
    const iv = blob.slice(MAGIC.length, MAGIC.length + 12);
    return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, blob.slice(MAGIC.length + 12)));
  };
  V.encJSON = (key, obj) => V.encrypt(key, new TextEncoder().encode(JSON.stringify(obj)));
  V.decJSON = async (key, blob) => JSON.parse(new TextDecoder().decode(await V.decrypt(key, blob)));

  /** Create a new vault header for a passphrase. */
  V.create = async function (pass) {
    const salt = rnd(16);
    const key = await V.deriveKey(pass, salt, ITER);
    const check = await V.encrypt(key, new TextEncoder().encode("prepper-vault-ok"));
    return { key, header: { v: 1, kdf: "PBKDF2-SHA256", iter: ITER, salt: b64(salt), check: b64(check), created: new Date().toISOString() } };
  };
  /** Unlock: returns key or throws on wrong passphrase. */
  V.unlock = async function (pass, header) {
    const key = await V.deriveKey(pass, unb64(header.salt), header.iter);
    try {
      const t = new TextDecoder().decode(await V.decrypt(key, unb64(header.check)));
      if (t !== "prepper-vault-ok") throw new Error();
    } catch (e) { throw new Error("wrong passphrase"); }
    return key;
  };
  V.newId = () => Array.from(rnd(8), (b) => b.toString(16).padStart(2, "0")).join("");
  V.b64 = b64; V.unb64 = unb64;

  /** Rough passphrase strength estimate in bits (length × charset, word-aware). */
  V.strength = function (p) {
    if (!p) return 0;
    const words = p.trim().split(/[\s\-_.]+/).filter(Boolean);
    let pool = 0;
    if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^a-zA-Z0-9]/.test(p)) pool += 20;
    const charBits = p.length * Math.log2(Math.max(pool, 2)) * 0.6;
    const wordBits = words.length >= 3 ? words.length * 11 : 0; // ~2000-word list per word, conservatively
    return Math.round(Math.max(charBits, wordBits));
  };
})();
