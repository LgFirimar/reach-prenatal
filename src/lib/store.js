// On-phone storage for the pre-visit form (browser only).
// IndexedDB, one database, neutral names: nothing here says "pregnancy" or "form".
// Nothing is ever sent anywhere.

const DB = 'reach-app';
const STORE = 'kv';
const FORM_KEY = 'f1';
export const KEEP_KEY = 'ui.keep'; // auto-delete setting in localStorage: "30" | "90" | "never"
export const DEFAULT_KEEP_DAYS = 90;

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(mode, fn) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const t = db.transaction(STORE, mode);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req?.result);
      t.onerror = t.onabort = () => reject(t.error);
    });
  } finally {
    db.close();
  }
}

/** { answers, lang, updated } or null */
export const loadForm = () => tx('readonly', (s) => s.get(FORM_KEY)).then((v) => v ?? null);
export const saveForm = (answers, lang) => tx('readwrite', (s) => s.put({ answers, lang, updated: Date.now() }, FORM_KEY));
export const clearForm = () => tx('readwrite', (s) => s.delete(FORM_KEY));

export function keepDays() {
  try {
    const v = localStorage.getItem(KEEP_KEY);
    if (v === 'never') return Infinity;
    const n = Number(v);
    return n > 0 ? n : DEFAULT_KEEP_DAYS;
  } catch {
    return DEFAULT_KEEP_DAYS;
  }
}

/** Delete the form if it was last edited longer ago than the auto-delete setting. */
export async function autoDelete(now = Date.now()) {
  try {
    if (!('indexedDB' in window)) return;
    // Don't create the database just to check it.
    const dbs = (await indexedDB.databases?.()) ?? null;
    if (dbs && !dbs.some((d) => d.name === DB)) return;
    const f = await loadForm();
    if (f && now - f.updated > keepDays() * 86400000) await clearForm();
  } catch {}
}
