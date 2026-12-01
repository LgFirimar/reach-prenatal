// Remark plugin for the content directives (also :::box{tone}, :::flow and :::cards, see below):
//
//   :todo[proposed text]   a fact not yet confirmed with the clinic
//   :data[clinic.phone]    a value from content/data/*.yaml
//   :icon[phone]           an icon from the REACH set (src/lib/icons.mjs), decorative
//
// Preview builds show the proposed value highlighted with a TODO-VERIFY badge.
// Production builds never show an unconfirmed value: they show "Ask clinic staff".
import { visit } from 'unist-util-visit';
import { buildMode, siteData, dataEntry, uiStrings } from './site.mjs';
import { ICONS, iconSvg } from './icons.mjs';

function langFromFile(file) {
  const m = String(file?.path ?? file?.history?.[0] ?? '').match(/content[\\/]pages[\\/]([^\\/]+)[\\/]/);
  return m ? m[1] : 'en';
}

const text = (value) => ({ type: 'text', value });

function hast(node, tag, props, children) {
  node.data = { ...(node.data ?? {}), hName: tag, hProperties: props };
  node.children = children;
}

function telHref(entry) {
  return 'tel:' + String(entry.dial ?? entry.value).replace(/[^\d+]/g, '');
}

export function renderTodo(node, valueText, { preview, ui }) {
  if (preview) {
    hast(node, 'mark', { className: ['todo'], dataTodo: '' }, [
      text(valueText || '…'),
      { type: 'emphasis', data: { hName: 'small', hProperties: { className: ['todo-badge'] } }, children: [text(ui.todo_badge)] },
    ]);
  } else {
    hast(node, 'span', { className: ['ask-staff'] }, [text(ui.ask_staff)]);
  }
}

export default function remarkReach() {
  const data = siteData();
  return (tree, file) => {
    const preview = buildMode() === 'preview';
    const ui = uiStrings(langFromFile(file));
    visit(tree, (node) => {
      if (node.type !== 'textDirective' && node.type !== 'leafDirective' && node.type !== 'containerDirective') return;
      if (node.name === 'box' && node.type === 'containerDirective') {
        // :::box{tone="red"} ... ::: → coloured card (red / orange / green / blue)
        const tone = ['red', 'orange', 'green', 'blue'].includes(node.attributes?.tone) ? node.attributes.tone : 'blue';
        node.data = { ...(node.data ?? {}), hName: 'section', hProperties: { className: ['box', `box-${tone}`] } };
        return;
      }
      if (node.name === 'flow' && node.type === 'containerDirective') {
        // :::flow  1. step  2. step ... ::: → vertical flowchart (numbered cards joined by arrows)
        node.data = { ...(node.data ?? {}), hName: 'div', hProperties: { className: ['flow'] } };
        return;
      }
      if (node.name === 'cards' && node.type === 'containerDirective') {
        // :::cards  - [:icon[x] Title](link/)  ::: → big tappable cards, one per link
        node.data = { ...(node.data ?? {}), hName: 'div', hProperties: { className: ['cards'] } };
        return;
      }
      const label = (node.children ?? []).map((c) => c.value ?? '').join('');
      if (node.name === 'icon' && node.type === 'textDirective') {
        const name = label.trim();
        if (!ICONS[name]) file.fail(`Unknown icon ":icon[${name}]". Known: ${Object.keys(ICONS).join(', ')}`, node);
        node.type = 'html';
        node.value = iconSvg(name, { className: 'icon icon-inline' });
        delete node.children;
        return;
      }
      if (node.name === 'todo') {
        renderTodo(node, label, { preview, ui });
      } else if (node.name === 'data') {
        const entry = dataEntry(data, label.trim());
        if (!entry) {
          file.fail(`Unknown data key ":data[${label}]". Add it to content/data/*.yaml.`, node);
        }
        if (!entry.verified || !entry.value) {
          renderTodo(node, entry.value, { preview, ui });
          if (preview && entry.tel && entry.value) node.data.hProperties.dataTel = telHref(entry);
        } else if (entry.tel) {
          hast(node, 'a', { href: telHref(entry), className: ['tel'], dir: 'ltr' }, [text(entry.value)]);
        } else if (/^https?:\/\//.test(entry.value)) {
          // :data[clinic.map_url]{text="Directions"}
          hast(node, 'a', { href: entry.value, rel: 'noopener' }, [text(node.attributes?.text || entry.value)]);
        } else if (/^[^@\s]+@[^@\s]+$/.test(entry.value)) {
          hast(node, 'a', { href: 'mailto:' + entry.value, dir: 'ltr' }, [text(entry.value)]);
        } else {
          hast(node, 'span', {}, [text(entry.value)]);
        }
      } else if (node.type === 'textDirective') {
        // Not ours (e.g. "Note:something"): put the original text back.
        node.type = 'text';
        node.value = ':' + node.name + label;
        delete node.children;
      }
    });
  };
}
