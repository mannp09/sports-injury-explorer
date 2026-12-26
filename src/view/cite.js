// Every medical sentence carries its sources. They are numbered in the order
// of the Sources list at the end of the page.

import { SOURCES } from '../content/sources.js';
import { make } from './dom.js';

const ORDER = Object.keys(SOURCES);

/** @param line ['A sentence.', 'sourceId', ...] */
export function say([text, ...ids], tag = 'p', className = '') {
  const node = make(tag, { className }, text);
  if (ids.length) node.append('\u00a0', cite(make('span', { className: 'refs' }), ids));
  return node;
}

export function cite(holder, ids) {
  ids.forEach((id, i) => {
    const link = make('a', { href: `#source-${id}`, className: 'ref', title: SOURCES[id].title }, String(ORDER.indexOf(id) + 1));
    link.setAttribute('aria-label', `Source ${ORDER.indexOf(id) + 1}, ${SOURCES[id].title}`);
    holder.append(...(i ? [' '] : []), link);
  });
  return holder;
}

export function sourceList(holder) {
  holder.append(...ORDER.map((id) => {
    const { title, by, url, read } = SOURCES[id];
    const link = make('a', { href: url, rel: 'noopener' }, title);
    const item = make('li', { id: `source-${id}` }, link, make('span', {}, `${by}. ${read === 'abstract' ? 'Abstract read.' : read === 'full text' ? 'Full text read.' : 'Page read.'}`));
    item.tabIndex = -1;
    return item;
  }));
}
