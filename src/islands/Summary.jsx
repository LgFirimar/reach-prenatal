// English summary of the pre-visit form.
//  mode "patient": reads the form from this phone; Show to staff / Print / QR / Delete.
//  mode "staff":   decodes a QR link (#v1.…) on the staff device; Copy as text / Clear.
//                  Nothing is stored; the code is removed from the address bar and history.
import { useEffect, useRef, useState } from 'preact/hooks';
import { buildSummary, summaryText, toCompact, encodePayload, decodePayload, fromCompact, QR_MAX_CHARS } from '../lib/intake.mjs';
import { loadForm, clearForm, autoDelete } from '../lib/store.js';

const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
const QR_SECONDS = 120;

export default function Summary({ schema, en, mode = 'patient', formHref, scanUrl }) {
  const ui = en.summary_ui;
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    if (mode === 'staff') {
      const code = location.hash.slice(1);
      // Remove the patient data from the address bar and from this history entry right away.
      if (code) history.replaceState(null, '', location.pathname);
      if (!code) return setState({ empty: true });
      decodePayload(code)
        .then((o) => setState(fromCompact(schema, o)))
        .catch(() => setState({ error: true }));
    } else {
      autoDelete()
        .then(loadForm)
        .then((f) => setState(f && Object.keys(f.answers).length ? { answers: f.answers, meta: { lang: f.lang, updated: f.updated } } : { empty: true }))
        .catch(() => setState({ empty: true }));
    }
  }, []);

  if (state.loading) return <p class="note">…</p>;
  if (state.error) return <p class="banner banner-warn">This code could not be read. Ask the patient to show the screen or a printout instead.</p>;
  if (state.empty) {
    return mode === 'staff' ? (
      <p class="note">No patient code here. Scan the patient's QR code with the phone camera.</p>
    ) : (
      <div>
        <p>{ui.empty}</p>
        <p><a class="btn btn-primary" href={formHref}>{ui.go_form} ›</a></p>
      </div>
    );
  }

  const summary = buildSummary(schema, en, state.answers, state.meta);
  return (
    <div class="summary-wrap">
      <SummaryView summary={summary} ui={ui} meta={state.meta} />
      {mode === 'staff' ? <StaffActions summary={summary} en={en} meta={state.meta} /> : (
        <PatientActions schema={schema} ui={ui} answers={state.answers} meta={state.meta} formHref={formHref} scanUrl={scanUrl}
          onCleared={() => setState({ empty: true, cleared: true })} />
      )}
    </div>
  );
}

function SummaryView({ summary, ui, meta }) {
  const [showMissing, setShowMissing] = useState(false);
  const missing = summary.sections.reduce((n, s) => n + s.unanswered.length, 0);
  const date = new Date().toISOString().slice(0, 10);
  return (
    <section class="summary" lang="en" dir="ltr" aria-label={ui.title}>
      <p class="summary-flag">{ui.header_note}</p>
      <dl class="summary-rows">
        {summary.computed.map((c) => (
          <div class="row"><dt>{c.label}</dt><dd>{c.value}</dd></div>
        ))}
      </dl>
      {summary.sections.map((s) => (
        <div class="summary-section">
          <h2>{s.title}</h2>
          {s.rows.length ? (
            <dl class="summary-rows">
              {s.rows.map((r) => (
                <div class={`row${r.highlight ? ' row-alert' : ''}`}>
                  <dt>{r.label}</dt>
                  <dd>
                    {/* Free text keeps the patient's own direction (e.g. Arabic). */}
                    <span dir="auto">{r.value}</span>
                    {r.writtenIn && <em class="written-in"> (written in {r.writtenIn})</em>}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p class="not-answered">{ui.not_answered}</p>
          )}
          {showMissing && s.unanswered.length > 0 && (
            <p class="not-answered">{ui.not_answered}: {s.unanswered.join(', ')}</p>
          )}
        </div>
      ))}
      {missing > 0 && !showMissing && (
        <p class="no-print"><button type="button" class="link-btn" onClick={() => setShowMissing(true)}>{fill(ui.show_unanswered, { n: missing })}</button></p>
      )}
      <p class="summary-foot">{fill(ui.footer_note, { date })}</p>
    </section>
  );
}

function PatientActions({ schema, ui, answers, meta, formHref, scanUrl, onCleared }) {
  const [staff, setStaff] = useState(false);
  const [qr, setQr] = useState(null); // { svg } | { tooLong: true }
  const [left, setLeft] = useState(0);
  const wake = useRef(null);

  // "Show to staff": big, high contrast, no navigation, screen stays on.
  useEffect(() => {
    document.body.classList.toggle('staff-mode', staff);
    if (staff) {
      window.scrollTo(0, 0);
      navigator.wakeLock?.request('screen').then((w) => (wake.current = w)).catch(() => {});
    } else {
      wake.current?.release().catch(() => {});
      wake.current = null;
    }
  }, [staff]);

  // The QR hides itself after 2 minutes, so a bystander can't photograph it later.
  useEffect(() => {
    if (!qr?.svg) return;
    setLeft(QR_SECONDS);
    const t = setInterval(() => setLeft((n) => (n <= 1 ? (setQr(null), 0) : n - 1)), 1000);
    return () => clearInterval(t);
  }, [qr]);

  const showQr = async () => {
    if (qr) return setQr(null);
    const url = `${scanUrl}#${await encodePayload(toCompact(schema, answers, meta))}`;
    if (url.length > QR_MAX_CHARS) return setQr({ tooLong: true });
    const { default: qrcode } = await import('qrcode-generator');
    const q = qrcode(0, 'L');
    q.addData(url);
    q.make();
    setQr({ url, svg: q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }) });
  };

  const clear = async () => {
    if (!confirm(ui.clear_confirm)) return;
    await clearForm().catch(() => {});
    setStaff(false);
    onCleared();
  };

  return (
    <div class="summary-actions no-print">
      {qr?.svg && (
        <div class="qr-box">
          <div class="qr" role="img" aria-label={ui.show_qr} data-url={qr.url} dangerouslySetInnerHTML={{ __html: qr.svg }} />
          <p class="note">{ui.qr_hint} ({left}s)</p>
        </div>
      )}
      {qr?.tooLong && <p class="banner banner-warn" role="alert">{ui.qr_too_long}</p>}
      <div class="action-grid">
        {staff ? (
          <button type="button" class="btn btn-secondary" onClick={() => setStaff(false)}>✕ {ui.exit_staff}</button>
        ) : (
          <button type="button" class="btn btn-primary" onClick={() => setStaff(true)}>{ui.show_staff}</button>
        )}
        <button type="button" class="btn btn-secondary" aria-pressed={!!qr?.svg} onClick={showQr}>{qr?.svg ? ui.hide_qr : ui.show_qr}</button>
        <button type="button" class="btn btn-secondary" onClick={() => window.print()}>{ui.print}</button>
        {!staff && <a class="btn btn-secondary" href={formHref}>{ui.edit}</a>}
      </div>
      <p class="note">{ui.keep_safe}</p>
      {!staff && <p><button type="button" class="btn btn-danger" onClick={clear}>{ui.clear}</button></p>}
    </div>
  );
}

function StaffActions({ summary, en, meta }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText(summary, en, meta));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div class="summary-actions no-print">
      <div class="action-grid">
        <button type="button" class="btn btn-primary" onClick={copy}>{copied ? '✓ Copied' : 'Copy as text'}</button>
        <button type="button" class="btn btn-secondary" onClick={() => window.print()}>Print</button>
        <button type="button" class="btn btn-danger" onClick={() => { location.replace(location.pathname); }}>Clear</button>
      </div>
      <p class="note">Nothing is saved on this device. Close this page when you are done.</p>
    </div>
  );
}
