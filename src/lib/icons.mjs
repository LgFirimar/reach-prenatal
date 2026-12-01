// REACH icon set: outline in the accent blue, with a soft mint or blue fill set slightly
// down and to the side (like the hand-drawn shading in the REACH Midwives logo).
// One 48×48 grid. Used by src/components/Icon.astro and by the :icon[name] directive in Markdown.
//
// Each icon has:
//   tone  'mint' | 'blue' | null   fill colour of the offset shading
//   fill  SVG elements that get the shading (filled, moved by OFFSET, no outline)
//   line  SVG elements that are drawn as outlines on top
//
// Framework-free so scripts and tests can use it.

const OFFSET = 2;

const r = (x, y, w, h, rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const c = (cx, cy, rr) => `<circle cx="${cx}" cy="${cy}" r="${rr}"/>`;
const p = (d) => `<path d="${d}"/>`;
const same = (el) => ({ fill: [el], line: [el] });

const heart = 'M24 40C12 32 6 26 6 18.5 6 13 10 9 15 9c4 0 7 2.5 9 5 2-2.5 5-5 9-5 5 0 9 4 9 9.5C42 26 36 32 24 40Z';
const pin = 'M24 43s13-14 13-24a13 13 0 0 0-26 0c0 10 13 24 13 24Z';
const book = 'M24 13C19 9 11 9 6 11v27c5-2 13-2 18 1 5-3 13-3 18-1V11c-5-2-13-2-18 2Z';
const phone = 'M14 7l6 0 4 9-4.5 4c2.5 6 6.5 10 12.5 12.5l4-4.5 9 4v6c0 3-3 5-6 4.5C24 36 12 24 9.5 13 9 10 11 7 14 7Z';
const hand = 'M17 41c-4-4-7-10-9-14-1-2.5 2-4.5 4-2.5l4 4V12a2.5 2.5 0 0 1 5 0v10V9a2.5 2.5 0 0 1 5 0v13V11a2.5 2.5 0 0 1 5 0v12v-7a2.5 2.5 0 0 1 5 0v14c0 6-3 11-8 11Z';
const triangle = 'M24 6.5 43 40H5Z';

export const ICONS = {
  form: { tone: 'mint', ...same(r(10, 8, 28, 34, 4)), extra: [r(18, 5, 12, 6, 2), p('M16 20h16M16 27h16M16 34h10')] },
  path: { tone: 'blue', ...same(c(24, 24, 17)), extra: [p('M24 11l4.5 13L24 37l-4.5-13Z'), c(24, 24, 1.5)] },
  pin: { tone: 'blue', ...same(p(pin)), extra: [c(24, 19, 5)] },
  bag: { tone: 'blue', ...same(r(7, 15, 34, 25, 4)), extra: [p('M18 15v-4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M7 26h34'), r(21, 23, 6, 6, 1)] },
  coin: { tone: 'mint', ...same(c(24, 24, 17)), extra: [p('M29.5 17.5c-2-3-10.5-3.5-10.5 1.5s10.5 4 10.5 9.5-8.5 5-11 2M24 11v26')] },
  card: { tone: 'blue', ...same(r(5, 11, 38, 26, 3)), extra: [c(15, 20, 3.5), p('M9 31c.5-5 11.5-5 12 0M26 20h11M26 25h11M26 30h7')] },
  book: { tone: 'mint', ...same(p(book)), extra: [p('M24 13v26')] },
  lock: { tone: 'blue', ...same(r(10, 21, 28, 21, 4)), extra: [p('M16 21v-6a8 8 0 0 1 16 0v6M24 29v5')] },
  share: { tone: 'blue', ...same(r(14, 5, 20, 38, 4)), extra: [r(19, 11, 4, 4, 1), r(25, 11, 4, 4, 1), r(19, 18, 4, 4, 1), r(25, 18, 4, 4, 1), p('M21 37h6')] },
  phone: { tone: 'mint', ...same(p(phone)) },
  stethoscope: { tone: 'mint', fill: [c(36, 27, 4)], line: [p('M12 6h4M28 6h4M14 6v12a8 8 0 0 0 16 0V6M22 26v7a7 7 0 0 0 14 0v-2'), c(36, 27, 4)] },
  tube: { tone: 'mint', fill: [p('M19 22h10v14a5 5 0 0 1-10 0Z')], line: [p('M16 8h16M19 8v28a5 5 0 0 0 10 0V8')] },
  calendar: { tone: 'blue', ...same(r(6, 10, 36, 32, 4)), extra: [p('M6 19h36M15 6v7M33 6v7M17 30l5 5 9-9')] },
  refer: { tone: 'mint', ...same(c(24, 24, 17)), extra: [p('M15 24h17M26 18l6 6-6 6')] },
  hand: { tone: 'mint', ...same(p(hand)) },
  baby: { tone: 'blue', fill: [p('M12 42c0-10 5-17 12-17s12 7 12 17Z')], line: [p('M12 42c0-10 5-17 12-17s12 7 12 17Z'), c(24, 12.5, 7.5), p('M21 11.5v.5M27 11.5v.5M21.5 15.5c1.5 1.3 3.5 1.3 5 0')] },
  heart: { tone: 'mint', ...same(p(heart)) },
  clock: { tone: 'blue', ...same(c(24, 24, 17)), extra: [p('M24 14v10l7 5')] },
  mail: { tone: 'mint', ...same(r(5, 11, 38, 26, 3)), extra: [p('M6 13l18 14 18-14')] },
  alert: { tone: 'blue', ...same(p(triangle)), extra: [p('M24 18v10M24 34v.5')] },
  info: { tone: 'blue', ...same(c(24, 24, 17)), extra: [p('M24 21v13M24 14v.5')] },
  next: { tone: null, fill: [], line: [p('M18 10l14 14-14 14')] },
};

export const ICON_NAMES = Object.keys(ICONS);

// Colours come from CSS custom properties (see global.css) with fallbacks, so the set
// can be re-coloured in one place (e.g. white outlines on the blue form button).
const TONES = { mint: 'var(--icon-mint, #c0e9db)', blue: 'var(--icon-blue, #b9d8ee)' };

export function iconSvg(name, { className = 'icon' } = {}) {
  const icon = ICONS[name];
  if (!icon) throw new Error(`Unknown icon "${name}". Known: ${ICON_NAMES.join(', ')}`);
  const shade = icon.tone && icon.fill.length
    ? `<g transform="translate(${OFFSET} ${OFFSET})" fill="${TONES[icon.tone]}" stroke="none">${icon.fill.join('')}</g>`
    : '';
  const lines = [...icon.line, ...(icon.extra ?? [])].join('');
  return `<svg class="${className}" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${shade}`
    + `<g fill="none" stroke="var(--icon-line, #386d9c)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${lines}</g></svg>`;
}
