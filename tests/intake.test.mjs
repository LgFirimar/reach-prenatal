import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  allFields, visibleSections, pruneHidden, pregnancyDates, buildSummary, summaryText,
  toCompact, fromCompact, encodePayload, decodePayload, QR_MAX_CHARS,
} from '../src/lib/intake.mjs';

const schema = JSON.parse(readFileSync('content/forms/intake.schema.json', 'utf8'));
const en = JSON.parse(readFileSync('content/forms/intake.en.json', 'utf8'));
const NOW = Date.UTC(2026, 11, 1, 12); // 2026-12-01

test('schema: ids and QR keys are unique; every field has English labels', () => {
  const fields = allFields(schema);
  const ids = fields.map((f) => f.id);
  const qr = fields.filter((f) => f.qr).map((f) => f.qr);
  assert.equal(new Set(ids).size, ids.length, 'duplicate field id');
  assert.equal(new Set(qr).size, qr.length, 'duplicate qr key');
  assert.ok(!qr.some((k) => k.startsWith('_')), 'qr keys starting with _ are reserved');
  for (const f of fields) {
    assert.ok(en.fields[f.id], `missing label for ${f.id}`);
    if (f.type !== 'computed') assert.ok(en.fields[f.id].summary, `missing summary label for ${f.id}`);
    for (const o of f.options ?? []) assert.ok(en.fields[f.id].options?.[o]?.summary, `missing option ${f.id}.${o}`);
  }
  for (const s of schema.sections) assert.ok(en.sections[s.id]?.summary, `missing section label ${s.id}`);
});

test('schema: no safety/violence or immigration questions (PLAN.md §4)', () => {
  const text = JSON.stringify(schema.sections) + JSON.stringify(en.fields) + JSON.stringify(en.sections);
  assert.doesNotMatch(text, /violen|abuse|safe at home|hurt you|immigra|status in canada|visa|refugee status/i);
});

test('show_if: previous pregnancies only when "first pregnancy" is No', () => {
  const ids = (a) => visibleSections(schema, a).map((s) => s.id);
  assert.ok(!ids({}).includes('previous'));
  assert.ok(!ids({ first_preg: true }).includes('previous'));
  assert.ok(ids({ first_preg: false }).includes('previous'));
});

test('pruneHidden drops answers to hidden questions', () => {
  const a = pruneHidden(schema, { takes_meds: false, meds_list: 'iron', name: 'A' });
  assert.deepEqual(a, { takes_meds: false, name: 'A' });
});

test('pregnancyDates: from LMP (LMP + 280 days)', () => {
  assert.deepEqual(pregnancyDates({ lmp: '2026-09-22' }, NOW), { weeks: 10, days: 0, edd: '2027-06-29', source: 'lmp' });
});
test('pregnancyDates: ultrasound due date wins', () => {
  const pd = pregnancyDates({ lmp: '2026-09-22', edd_us: '2027-07-06' }, NOW);
  assert.equal(pd.source, 'ultrasound');
  assert.equal(pd.weeks, 9);
});
test('pregnancyDates: implausible dates give null', () => {
  assert.equal(pregnancyDates({ lmp: '2020-01-01' }, NOW), null);
  assert.equal(pregnancyDates({ lmp: '2027-01-01' }, NOW), null);
  assert.equal(pregnancyDates({}, NOW), null);
});

const answers = {
  name: 'Lan Nguyễn', interpreter: true, interp_lang: 'Vietnamese', coverage: 'none',
  lmp: '2026-09-22', first_preg: false, births_cs: 1, prev_problems: ['gdm', 'pph'],
  uterine_surgery: true, uterine_notes: 'fibroids 2022', takes_meds: true, meds_list: 'sắt (iron)',
};

test('summary is English from codes, free text tagged with its language', () => {
  const s = buildSummary(schema, en, answers, { lang: 'vi' }, NOW);
  const rows = Object.fromEntries(s.sections.flatMap((x) => x.rows.map((r) => [r.label, r])));
  assert.equal(rows['Health coverage'].value, 'None');
  assert.equal(rows['Previous complications'].value, 'Gestational diabetes; Postpartum haemorrhage');
  assert.equal(rows['Needs interpreter'].value, 'Yes');
  assert.equal(rows['Medicines'].value, 'sắt (iron)');
  assert.equal(rows['Medicines'].writtenIn, 'Vietnamese');
  assert.equal(rows['Uterine surgery (non-C-section)'].highlight, true);
  assert.ok(s.computed.some((c) => c.value.startsWith('10w 0d')));
  assert.ok(s.computed.some((c) => c.value === 'Vietnamese'));
  const unanswered = s.sections.find((x) => x.id === 'contact').unanswered;
  assert.ok(unanswered.includes('Date of birth'));
});

test('summary: English free text is not tagged', () => {
  const s = buildSummary(schema, en, { name: 'Ana' }, { lang: 'en' }, NOW);
  assert.equal(s.sections[0].rows[0].writtenIn, null);
});

test('summaryText: copyable plain text', () => {
  const s = buildSummary(schema, en, answers, { lang: 'vi' }, NOW);
  const t = summaryText(s, en, { updated: NOW });
  assert.match(t, /Prepared by patient — not verified/);
  assert.match(t, /Medicines: sắt \(iron\) \(written in Vietnamese\)/);
});

test('QR payload: round trip, compact, under the size limit', async () => {
  const meta = { lang: 'vi', updated: NOW };
  const code = await encodePayload(toCompact(schema, answers, meta));
  assert.match(code, /^v1\.[A-Za-z0-9_-]+$/);
  const back = fromCompact(schema, await decodePayload(code));
  assert.deepEqual(back.answers, answers);
  assert.equal(back.meta.lang, 'vi');
  assert.ok(code.length < 400, `payload ${code.length} chars`);
});

test('QR payload: a fully filled form with max-length text still fits', async () => {
  const full = {};
  for (const f of allFields(schema)) {
    if (f.type === 'text' || f.type === 'textarea') full[f.id] = 'ẞ'.repeat(f.max);
    else if (f.type === 'yesno') full[f.id] = f.id === 'first_preg' ? false : true;
    else if (f.type === 'number') full[f.id] = 3;
    else if (f.type === 'date') full[f.id] = '2026-09-22';
    else if (f.type === 'choice') full[f.id] = f.options[0];
    else if (f.type === 'multichoice') full[f.id] = f.options.slice(0, -1);
  }
  const code = await encodePayload(toCompact(schema, full, { lang: 'vi', updated: NOW }));
  const url = `https://lgfirimar.github.io/reach-prenatal/staff/scan/#${code}`;
  // Repeated characters compress well; real text is longer. This guards the structure, not the worst case.
  assert.ok(url.length < QR_MAX_CHARS, `url ${url.length}`);
});

test('decodePayload rejects anything that is not a v1 code', async () => {
  await assert.rejects(decodePayload('hello'));
  await assert.rejects(decodePayload('v1.@@@'));
});
