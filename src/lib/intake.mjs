// Pre-visit form logic, framework-free. Runs in the browser (form, summary, staff decoder)
// and in Node (unit tests). No DOM access here.
//
// answers: { [fieldId]: value }  yesno → true/false, number → number, date → "YYYY-MM-DD",
//          choice → option code, multichoice → [codes], text/textarea → string.
// meta:    { lang: "vi", updated: 1733000000000 }

const DAY = 86400000;

/** Every field, flattened, with its section id. */
export function allFields(schema) {
  return schema.sections.flatMap((s) => s.fields.map((f) => ({ ...f, section: s.id })));
}

export function isAnswered(v) {
  if (v === undefined || v === null || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}

/** show_if: { key: value } → answers[key] === value; value "*" means "answered". */
export function conditionMet(cond, answers) {
  if (!cond) return true;
  return Object.entries(cond).every(([k, want]) => (want === '*' ? isAnswered(answers[k]) : answers[k] === want));
}

export function visibleSections(schema, answers) {
  return schema.sections
    .filter((s) => conditionMet(s.show_if, answers))
    .map((s) => ({ ...s, fields: s.fields.filter((f) => conditionMet(f.show_if, answers)) }));
}

/** Drop answers to questions that are now hidden (e.g. meds list after "no medicines"). */
export function pruneHidden(schema, answers) {
  const visible = new Set(visibleSections(schema, answers).flatMap((s) => s.fields.map((f) => f.id)));
  return Object.fromEntries(Object.entries(answers).filter(([k, v]) => visible.has(k) && isAnswered(v)));
}

const parseDate = (s) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN;
};
const isoDate = (t) => new Date(t).toISOString().slice(0, 10);
const todayUTC = (now = Date.now()) => {
  const d = new Date(now);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
};

/**
 * Weeks pregnant today and the estimated due date.
 * An ultrasound due date wins over the last period (LMP + 280 days).
 * Returns null when there is no usable date or the result is not plausible (0–45 weeks).
 */
export function pregnancyDates(answers, now = Date.now()) {
  const today = todayUTC(now);
  let edd;
  let source;
  const us = parseDate(answers.edd_us);
  const lmp = parseDate(answers.lmp);
  if (!Number.isNaN(us)) {
    edd = us;
    source = 'ultrasound';
  } else if (!Number.isNaN(lmp)) {
    edd = lmp + 280 * DAY;
    source = 'lmp';
  } else return null;
  const ga = 280 - Math.round((edd - today) / DAY);
  if (ga < 0 || ga > 45 * 7) return null;
  return { weeks: Math.floor(ga / 7), days: ga % 7, edd: isoDate(edd), source };
}

export function formatDate(iso) {
  const t = parseDate(iso);
  if (Number.isNaN(t)) return String(iso ?? '');
  return new Intl.DateTimeFormat('en-CA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(t);
}

export function englishLanguageName(code) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/**
 * English summary for staff, built from option codes, whatever language the patient used.
 * Free text is shown as typed and tagged with the language it was written in.
 * Returns { sections: [{ id, title, rows: [{ label, value, free, highlight }], unanswered: [label] }], computed: [...] }
 */
export function buildSummary(schema, en, answers, meta = {}, now = Date.now()) {
  const lang = meta.lang || 'en';
  const writtenIn = lang.split('-')[0] !== 'en' ? englishLanguageName(lang) : null;
  const sections = visibleSections(schema, answers).map((s) => {
    const rows = [];
    const unanswered = [];
    for (const f of s.fields) {
      if (f.type === 'computed') continue;
      const L = en.fields[f.id] ?? {};
      const label = L.summary ?? f.id;
      const v = answers[f.id];
      if (!isAnswered(v)) {
        unanswered.push(label);
        continue;
      }
      let value;
      let free = false;
      switch (f.type) {
        case 'yesno':
          value = v ? 'Yes' : 'No';
          break;
        case 'choice':
          value = L.options?.[v]?.summary ?? v;
          break;
        case 'multichoice':
          value = v.map((c) => L.options?.[c]?.summary ?? c).join('; ');
          break;
        case 'date':
          value = formatDate(v);
          break;
        case 'number':
          value = String(v);
          break;
        default:
          value = String(v);
          free = true;
      }
      rows.push({ label, value, free: free && !!writtenIn, writtenIn: free ? writtenIn : null, highlight: !!f.highlight && v === true });
    }
    return { id: s.id, title: en.sections[s.id]?.summary ?? s.id, rows, unanswered };
  });

  const computed = [];
  const pd = pregnancyDates(answers, now);
  if (pd) {
    computed.push({ label: en.summary_ui.weeks_today, value: `${pd.weeks}w ${pd.days}d (by ${pd.source === 'ultrasound' ? 'ultrasound due date' : 'LMP'})` });
    if (pd.source === 'lmp') computed.push({ label: en.summary_ui.edd_calc, value: formatDate(pd.edd) });
  }
  computed.push({ label: en.summary_ui.language_used, value: englishLanguageName(lang) });
  return { sections, computed };
}

/** Plain text, for "Copy as text" into the clinic record. */
export function summaryText(summary, en, meta = {}) {
  const out = [`${en.summary_ui.title} — ${en.summary_ui.header_note}`];
  for (const c of summary.computed) out.push(`${c.label}: ${c.value}`);
  for (const s of summary.sections) {
    if (!s.rows.length) continue;
    out.push('', s.title.toUpperCase());
    for (const r of s.rows) out.push(`${r.label}: ${r.value}${r.writtenIn ? ` (written in ${r.writtenIn})` : ''}`);
  }
  if (meta.updated) out.push('', `Last edited by patient: ${isoDate(meta.updated)}`);
  return out.join('\n');
}

// ---------- QR payload ----------
// v1.<base64url(deflate-raw(JSON))>. JSON uses the short 'qr' keys from the schema.
// yesno → 1/0. The payload goes in the URL fragment, which browsers never send to a server.

export function toCompact(schema, answers, meta = {}) {
  const o = { _v: schema.version, _l: meta.lang || 'en' };
  if (meta.updated) o._t = Math.floor(meta.updated / 1000);
  answers = pruneHidden(schema, answers);
  for (const f of allFields(schema)) {
    if (!f.qr || !isAnswered(answers[f.id])) continue;
    const v = answers[f.id];
    o[f.qr] = f.type === 'yesno' ? (v ? 1 : 0) : v;
  }
  return o;
}

export function fromCompact(schema, o) {
  const answers = {};
  for (const f of allFields(schema)) {
    if (!f.qr || !(f.qr in o)) continue;
    const v = o[f.qr];
    answers[f.id] = f.type === 'yesno' ? v === 1 : v;
  }
  return { answers, meta: { lang: o._l || 'en', updated: o._t ? o._t * 1000 : undefined } };
}

const b64url = (bytes) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64url = (s) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
async function pipe(bytes, stream) {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export async function encodePayload(obj) {
  const json = new TextEncoder().encode(JSON.stringify(obj));
  return 'v1.' + b64url(await pipe(json, new CompressionStream('deflate-raw')));
}

export async function decodePayload(s) {
  const m = /^v1\.([A-Za-z0-9_-]+)$/.exec(String(s).trim());
  if (!m) throw new Error('Not a REACH form code');
  const json = await pipe(unb64url(m[1]), new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(json));
}

/** Longest QR URL we show. Longer codes are too dense for cheap phone screens and cameras. */
export const QR_MAX_CHARS = 1200;
