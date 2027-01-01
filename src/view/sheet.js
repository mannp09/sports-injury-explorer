// The reading panel beside the two pictures: what to look at and in what order,
// what to measure, how it is written up, and when and how the picture is taken.

import { SOURCES } from '../content/sources.js';
import { cite, say } from './cite.js';
import { make } from './dom.js';

const TABS = [['read', 'Read'], ['measure', 'Measure'], ['report', 'Report'], ['get', 'Get It']];

const block = (title, ...children) => make('section', { className: 'block' }, make('h4', {}, title), ...children);
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const spare = (ids) => cite(make('span', { className: 'refs' }), ids);

/** "Lead: question", with the lead word in bold. */
function led(text) {
  const at = text.indexOf(':');
  return at < 0 || at > 44 ? make('span', {}, text) : make('span', {}, make('b', {}, text.slice(0, at + 1)), text.slice(at + 1));
}

/** A source by its first author and year, as doctors name a paper. */
function named(id) {
  const { by, title, url } = SOURCES[id];
  const paper = /^(\S+?),? .*?\b((?:19|20)\d\d)\b/.exec(by);
  return make('a', { href: url, rel: 'noopener', title }, paper ? `${paper[1]} ${paper[2]}` : by.split(', ')[0]);
}

export class Sheet {
  /** onLook gets the structure of the step that was pressed, or null. */
  constructor(tabs, body, onLook) {
    Object.assign(this, { tabs, body, onLook, tab: 'read', held: null, step: null });
    tabs.append(...TABS.map(([id, name], k) => {
      const button = make('button', { type: 'button', id: `tab-${id}` }, name);
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', body.id);
      button.addEventListener('click', () => this.turn(id));
      button.addEventListener('keydown', ({ key }) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[key];
        if (!by) return;
        const next = (k + by + TABS.length) % TABS.length;
        this.turn(TABS[next][0]);
        tabs.children[next].focus();
      });
      return button;
    }));
  }

  show(view) {
    Object.assign(this, { view, held: null, step: null });
    this.turn(this.tab);
  }

  turn(tab) {
    this.tab = tab;
    TABS.forEach(([id], k) => {
      const button = this.tabs.children[k];
      button.setAttribute('aria-selected', String(id === tab));
      button.tabIndex = id === tab ? 0 : -1;
    });
    this.body.setAttribute('aria-labelledby', `tab-${tab}`);
    this.body.replaceChildren(...this[tab](this.view));
    this.body.scrollTop = 0;
    this.mark(this.held, this.step);
  }

  /** Light up the steps about one structure, or only the step that was pressed. */
  mark(key, step = null) {
    this.held = key;
    this.step = step;
    for (const button of this.body.querySelectorAll('[data-look]')) button.setAttribute('aria-pressed', String(button.dataset.look === key && (step === null || step === button.dataset.step)));
  }

  read({ shows, hook, read, flags }) {
    const steps = make('ol', { className: 'looks' }, ...read.map(({ find, say: [text, ...ids] }, k) => {
      const row = make(find ? 'button' : 'div', { className: 'step' }, make('i', {}, String(k + 1)), led(text));
      if (find) {
        row.type = 'button';
        Object.assign(row.dataset, { look: find, step: k });
        row.addEventListener('click', () => {
          const off = row.getAttribute('aria-pressed') === 'true' && this.step !== null;
          this.onLook(off ? null : find);
          this.mark(off ? null : find, off ? null : row.dataset.step);
          if (!off && matchMedia('(max-width: 1120px)').matches) row.scrollIntoView({ block: 'nearest' }); // clear of the pinned picture
        });
      }
      return make('li', {}, row, spare(ids));
    }));
    const alarm = block('Do Not Miss', ...flags.map((line) => say(line)));
    alarm.classList.add('alarm');
    return [...shows.map((line, k) => say(line, 'p', k ? '' : 'shows')), block('Look In This Order', steps), ...(flags.length ? [alarm] : []), block('Remember', say(hook))];
  }

  measure({ measure, next }) {
    const rows = measure.map(({ name, normal, alarm, from }) => {
      const pair = (kind, title, text) => make('div', { className: kind }, make('dt', {}, title), make('dd', {}, ...capital(text).split('; ').map((part) => make('span', {}, capital(part)))));
      return make('div', { className: 'gauge' }, make('h4', {}, name), make('dl', {}, pair('ok', 'Normal', normal), pair('bad', 'Watch', alarm)), make('p', { className: 'cite' }, ...from.map(named)));
    });
    return [...rows, block('What It Changes', ...next.map((line) => say(line))), make('p', { className: 'fine' }, 'Limits differ between studies and machines. Read a number together with the story, the exam and the other knee or ankle.')];
  }

  report({ write }) {
    const sample = (title, kind, [text, ...ids]) => {
      const copy = make('button', { type: 'button', className: 'pill' }, 'Copy');
      copy.setAttribute('aria-label', `Copy the ${title.toLowerCase()}`);
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(text);
          copy.textContent = 'Copied';
        } catch {
          copy.textContent = 'Not Copied';
        }
        setTimeout(() => { copy.textContent = 'Copy'; }, 1600);
      });
      return make('section', { className: `sample ${kind}` }, make('header', {}, make('h4', {}, title), copy), make('blockquote', {}, text), spare(ids));
    };
    return [
      sample('Normal Study', 'ok', write.normal),
      sample('Example Finding', 'bad', write.finding),
      block('What A Line Needs', make('ul', {}, ...['The side, left or right, and the view.', 'The structure, in full words.', 'What is wrong, where in it, and how big, in mm.', 'What you could not see.'].map((text) => make('li', {}, text)))),
      make('p', { className: 'fine' }, 'Both examples are made up to show the wording. They are not from a patient.'),
    ];
  }

  get({ when, take }) {
    return [block('When To Order It', ...when.map((line) => say(line))), block('How It Is Taken', ...take.map((line) => say(line)))];
  }
}
