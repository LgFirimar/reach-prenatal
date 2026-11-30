// Pre-visit form: one part per screen, saved on the phone after every change.
// Every part can be skipped. Nothing leaves the phone.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { visibleSections, pregnancyDates, formatDate } from '../lib/intake.mjs';
import { loadForm, saveForm, autoDelete } from '../lib/store.js';

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const today = () => new Date().toISOString().slice(0, 10);

export default function IntakeForm({ schema, labels, lang, summaryHref }) {
  const ui = labels.ui;
  const [answers, setAnswers] = useState(null); // null = still loading
  const [step, setStep] = useState(0);
  const [savedAt, setSavedAt] = useState(0);
  const timer = useRef();
  const head = useRef();

  useEffect(() => {
    autoDelete()
      .then(loadForm)
      .then((f) => setAnswers(f?.answers ?? {}))
      .catch(() => setAnswers({}));
  }, []);

  const sections = useMemo(() => (answers ? visibleSections(schema, answers) : []), [answers]);
  const cur = Math.min(step, Math.max(0, sections.length - 1));
  const last = cur === sections.length - 1;

  const set = (id, v) => {
    setAnswers((a) => {
      const next = { ...a };
      if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) delete next[id];
      else next[id] = v;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => saveForm(next, lang).then(() => setSavedAt(Date.now())).catch(() => {}), 300);
      return next;
    });
  };

  const go = (n) => {
    setStep(n);
    // Move focus to the new part's heading, for screen readers and so the page starts at the top.
    requestAnimationFrame(() => head.current?.focus());
  };

  if (!answers) return <p class="note">{ui.loading}</p>;
  const s = sections[cur];

  return (
    <div class="intake">
      <p class="step-count" aria-live="polite">{fill(ui.step, { n: cur + 1, total: sections.length })}</p>
      <progress class="step-bar" max={sections.length} value={cur + 1} aria-hidden="true" />
      <h2 tabIndex={-1} ref={head}>{labels.sections[s.id]?.label}</h2>
      {s.fields.map((f) => (
        <Field key={f.id} f={f} L={labels.fields[f.id] ?? {}} ui={ui} value={answers[f.id]} answers={answers} set={set} />
      ))}

      <p class="saved-note" role="status">{savedAt ? `✓ ${ui.saved}` : ''}</p>
      <div class="step-nav">
        {cur > 0 && (
          <button type="button" class="btn btn-secondary" onClick={() => go(cur - 1)}>‹ {ui.prev}</button>
        )}
        {last ? (
          <a class="btn btn-primary" href={summaryHref}>{ui.done} ›</a>
        ) : (
          <button type="button" class="btn btn-primary" onClick={() => go(cur + 1)}>{ui.next} ›</button>
        )}
      </div>
      {!last && (
        <p><button type="button" class="link-btn" onClick={() => go(cur + 1)}>{ui.skip}</button></p>
      )}
    </div>
  );
}

function Why({ L, ui }) {
  if (!L.why) return null;
  return (
    <details class="why">
      <summary>{ui.why_title}</summary>
      <p>{L.why}</p>
    </details>
  );
}

function Field({ f, L, ui, value, answers, set }) {
  const id = `q-${f.id}`;
  const hintId = L.hint ? `${id}-hint` : undefined;
  const cls = `field${f.highlight ? ' field-highlight' : ''}`;

  if (f.type === 'computed') {
    const pd = pregnancyDates(answers);
    return (
      <div class="field computed" aria-live="polite">
        {pd ? (
          <p>
            <strong>
              {fill(pd.source === 'lmp' ? ui.weeks_from_lmp : ui.weeks_from_us, { w: pd.weeks, d: pd.days, edd: formatDate(pd.edd) })}
            </strong>
            <br />
            {ui.weeks_estimate}
          </p>
        ) : (
          <p class="note">{ui.weeks_none}</p>
        )}
      </div>
    );
  }

  if (f.type === 'yesno' || f.type === 'choice') {
    const opts = f.type === 'yesno'
      ? [{ code: true, label: ui.yes }, { code: false, label: ui.no }]
      : f.options.map((c) => ({ code: c, label: L.options?.[c]?.label ?? c }));
    return (
      <fieldset class={cls} aria-describedby={hintId}>
        <legend>{L.label}</legend>
        {L.hint && <p class="hint" id={hintId}>{L.hint}</p>}
        <div class={f.type === 'yesno' ? 'opts opts-row' : 'opts'}>
          {opts.map((o) => (
            <label class="opt">
              <input type="radio" name={id} checked={value === o.code} onChange={() => set(f.id, o.code)} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
        {value !== undefined && (
          <button type="button" class="link-btn small" onClick={() => set(f.id, undefined)}>{ui.clear_answer}</button>
        )}
        <Why L={L} ui={ui} />
      </fieldset>
    );
  }

  if (f.type === 'multichoice') {
    const cur = value ?? [];
    const toggle = (c, on) => {
      let next = on ? [...cur.filter((x) => x !== c), c] : cur.filter((x) => x !== c);
      // "None of these" can't be combined with anything else.
      if (on && c === 'none') next = ['none'];
      else if (on) next = next.filter((x) => x !== 'none');
      set(f.id, next);
    };
    return (
      <fieldset class={cls} aria-describedby={hintId}>
        <legend>{L.label}</legend>
        {L.hint && <p class="hint" id={hintId}>{L.hint}</p>}
        <div class="opts">
          {f.options.map((c) => (
            <label class="opt">
              <input type="checkbox" checked={cur.includes(c)} onChange={(e) => toggle(c, e.currentTarget.checked)} />
              <span>{L.options?.[c]?.label ?? c}</span>
            </label>
          ))}
        </div>
        <Why L={L} ui={ui} />
      </fieldset>
    );
  }

  // text, textarea, date, number
  const common = {
    id,
    'aria-describedby': hintId,
    dir: f.type === 'text' || f.type === 'textarea' ? 'auto' : undefined,
    value: value ?? '',
  };
  let input;
  if (f.type === 'textarea') {
    input = <textarea {...common} rows={3} maxLength={f.max} onInput={(e) => set(f.id, e.currentTarget.value)} />;
  } else if (f.type === 'date') {
    input = (
      <input {...common} type="date" max={f.past ? today() : undefined} onChange={(e) => set(f.id, e.currentTarget.value || undefined)} />
    );
  } else if (f.type === 'number') {
    input = (
      <input
        {...common}
        type="number"
        inputMode="numeric"
        min={f.min}
        max={f.maxn}
        class="num"
        onInput={(e) => {
          const n = e.currentTarget.valueAsNumber;
          set(f.id, Number.isFinite(n) ? Math.max(f.min ?? 0, Math.min(f.maxn ?? 99, Math.round(n))) : undefined);
        }}
      />
    );
  } else {
    input = (
      <input
        {...common}
        type="text"
        maxLength={f.max}
        inputMode={f.inputmode}
        autoComplete={f.autocomplete ?? 'off'}
        onInput={(e) => set(f.id, e.currentTarget.value)}
      />
    );
  }
  return (
    <div class={cls}>
      <label for={id}>{L.label}</label>
      {L.hint && <p class="hint" id={hintId}>{L.hint}</p>}
      {input}
      <Why L={L} ui={ui} />
    </div>
  );
}
