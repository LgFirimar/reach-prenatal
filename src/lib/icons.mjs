// REACH icon set, in the style of reachmidwives.ca (the logo hands):
// a dark-blue outline with a flat mint or light-blue fill, shifted slightly down and to the side.
// Each icon: { tint, base: [shape…], lines: [shape…] }
//   base  = the main closed shape: drawn once as the offset fill, once as the outline.
//   lines = extra outline details.
// Shapes are [tag, attrs]. Used by Icon.astro (pages) and the :icon[name] Markdown directive.

export const ICON_COLORS = { line: '#386d9c', mint: '#c0e9db', sky: '#b9d9ef' };

const r = (x, y, w, h, rx = 3) => ['rect', { x, y, width: w, height: h, rx }];
const c = (cx, cy, rr) => ['circle', { cx, cy, r: rr }];
const p = (d) => ['path', { d }];

export const ICONS = {
  form: { tint: 'mint', base: [r(9, 7, 28, 35)], lines: [r(16, 4, 14, 7, 2), p('M15 20h16M15 27h16M15 34h9')] },
  path: { tint: 'sky', base: [c(24, 24, 17)], lines: [p('M24 11 29 24 24 37 19 24Z'), c(24, 24, 1.5)] },
  pin: { tint: 'mint', base: [p('M24 43S10 29 10 19a14 14 0 0 1 28 0c0 10-14 24-14 24Z')], lines: [c(24, 19, 5)] },
  bag: { tint: 'sky', base: [r(7, 16, 34, 25, 4)], lines: [p('M17 16v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M7 26h34M21 26v4h6v-4')] },
  coin: { tint: 'mint', base: [c(24, 24, 17)], lines: [p('M29.5 18.5c-1-2-3-3-5.5-3-3 0-5 1.8-5 4 0 5.5 11 3 11 9 0 2.4-2.3 4.2-5.5 4.2-2.6 0-4.6-1.2-5.6-3.2M24.5 12v3.5M24.5 32.7V36')] },
  card: { tint: 'sky', base: [r(5, 11, 38, 27)], lines: [c(16, 22, 4), p('M9.5 33c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5M27 20h11M27 26h11M27 32h7')] },
  book: { tint: 'mint', base: [p('M24 12c-4.5-3-10.5-4-17-3v28c6.5-1 12.5 0 17 3 4.5-3 10.5-4 17-3V9c-6.5-1-12.5 0-17 3Z')], lines: [p('M24 12v28')] },
  lock: { tint: 'sky', base: [r(10, 21, 28, 21)], lines: [p('M16 21v-5a8 8 0 0 1 16 0v5M24 29v5')] },
  share: { tint: 'mint', base: [r(13, 4, 22, 40, 4)], lines: [p('M20 39h8'), r(18, 12, 5, 5, 1), r(25, 12, 5, 5, 1), r(18, 19, 5, 5, 1), p('M26 20h3v3h-3z')] },
  phone: { tint: 'mint', base: [p('M15 7h5.5l3 8.5-4.5 3.5c2.2 4.8 5.2 7.8 10 10l3.5-4.5 8.5 3V33c0 2.5-2 4.5-4.5 4.5C21 37.5 10.5 27 10.5 11.5 10.5 9 12.5 7 15 7Z')], lines: [] },
  stethoscope: { tint: 'sky', base: [c(37, 25, 4.5)], lines: [p('M12 6v11a8 8 0 0 0 16 0V6M20 25v5a8.5 8.5 0 0 0 17 0v-.5M10 6h4M26 6h4')] },
  tube: { tint: 'mint', base: [p('M19 6h10v29a5 5 0 0 1-10 0Z')], lines: [p('M16 6h16M19 23h10')] },
  calendar: { tint: 'sky', base: [r(6, 10, 36, 31)], lines: [p('M6 18h36M15 6v8M33 6v8M16 29.5l5.5 5L32 24')] },
  refer: { tint: 'mint', base: [c(24, 24, 17)], lines: [p('M14 24h19M26 17l7 7-7 7')] },
  hand: { tint: 'mint', base: [p('M17 43V31l-6-7.5a2.6 2.6 0 0 1 4-3.3L19 24V10.5a2.5 2.5 0 0 1 5 0V22V8a2.5 2.5 0 0 1 5 0v14V10.5a2.5 2.5 0 0 1 5 0V27c0 7-2.5 11.5-5.5 16')], lines: [] },
  baby: { tint: 'sky', base: [p('M13 43c0-10 4.5-17 11-17s11 7 11 17Z')], lines: [c(24, 15, 7.5), p('M21.5 15h.01M26.5 15h.01M22 18.5c1.3 1 2.7 1 4 0')] },
  heart: { tint: 'mint', base: [p('M24 40S7 30 7 18.5A8.5 8.5 0 0 1 24 15a8.5 8.5 0 0 1 17 3.5C41 30 24 40 24 40Z')], lines: [] },
  clock: { tint: 'sky', base: [c(24, 24, 17)], lines: [p('M24 14v10l6.5 4')] },
  mail: { tint: 'mint', base: [r(5, 11, 38, 27)], lines: [p('M6.5 13.5 24 27l17.5-13.5')] },
  alert: { tint: 'sky', base: [p('M24 6 43 39H5Z')], lines: [p('M24 18v10M24 33.5v.5')] },
  info: { tint: 'sky', base: [c(24, 24, 17)], lines: [p('M24 22v11M24 15.5v.5')] },
  hospital: { tint: 'sky', base: [r(8, 12, 32, 30, 2)], lines: [p('M24 18v10M19 23h10M20 42v-7h8v7M8 12l16-7 16 7')] },
  chat: { tint: 'mint', base: [p('M8 10h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H21l-9 8v-8H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3Z')], lines: [p('M14 19h20M14 25h13')] },
  next: { tint: 'mint', base: [], lines: [p('M18 12l12 12-12 12')] },
};

const attrs = (a) => Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
const shape = ([tag, a]) => `<${tag} ${attrs(a)}/>`;

/** SVG markup for an icon (decorative: aria-hidden). */
export function iconSvg(name, size = 48) {
  const i = ICONS[name];
  if (!i) throw new Error(`Unknown icon "${name}". Known: ${Object.keys(ICONS).join(', ')}`);
  const fill = i.base.length
    ? `<g transform="translate(3 3)" fill="${ICON_COLORS[i.tint]}" stroke="none">${i.base.map(shape).join('')}</g>`
    : '';
  const line = `<g fill="none" stroke="${ICON_COLORS.line}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${[...i.base, ...i.lines].map(shape).join('')}</g>`;
  return `<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 48 48" width="${size}" height="${size}">${fill}${line}</svg>`;
}

/** The same icon as a hast tree, for the Markdown directive. */
export function iconHast(name) {
  const i = ICONS[name];
  if (!i) return null;
  const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
  const shapes = (list) => list.map(([tag, a]) => el(tag, { ...a }));
  return el('svg', { className: ['icon', 'icon-inline'], ariaHidden: 'true', focusable: 'false', viewBox: '0 0 48 48', width: 28, height: 28 }, [
    ...(i.base.length ? [el('g', { transform: 'translate(3 3)', fill: ICON_COLORS[i.tint], stroke: 'none' }, shapes(i.base))] : []),
    el('g', { fill: 'none', stroke: ICON_COLORS.line, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' }, shapes([...i.base, ...i.lines])),
  ]);
}
