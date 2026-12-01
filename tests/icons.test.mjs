import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkDirective from 'remark-directive';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import remarkReach from '../src/lib/remark-reach.mjs';
import { ICON_NAMES, iconSvg } from '../src/lib/icons.mjs';

// Astro renders raw HTML in Markdown, so the pipeline here allows it too.
const md = async (src) => String(await unified().use(remarkParse).use(remarkDirective).use(remarkReach)
  .use(remarkRehype, { allowDangerousHtml: true }).use(rehypeStringify, { allowDangerousHtml: true }).process(src));

test('every icon renders a decorative 48×48 SVG', () => {
  for (const name of ICON_NAMES) {
    const svg = iconSvg(name);
    assert.match(svg, /^<svg class="icon" viewBox="0 0 48 48"[^>]*aria-hidden="true"/, name);
    assert.ok(svg.endsWith('</svg>'), name);
  }
});

test('unknown icon name throws', () => {
  assert.throws(() => iconSvg('nope'), /Unknown icon/);
});

test(':icon[name] renders the inline SVG in Markdown', async () => {
  const html = await md('## :icon[phone] Book');
  assert.match(html, /<h2><svg class="icon icon-inline"/);
  assert.match(html, /Book<\/h2>/);
});

test(':icon with an unknown name fails the build', async () => {
  await assert.rejects(() => md('## :icon[nope] Book'), /Unknown icon/);
});
