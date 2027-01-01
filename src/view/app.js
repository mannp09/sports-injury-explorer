// State and buttons. The page has one injury open, or none.

import { GROUPS, INJURIES, linesOf } from '../content/injuries.js';
import { LAYERS, STRUCTURES } from '../content/structures.js';
import { VIEWS } from '../content/views.js';
import { TABS, WHOLE_LEG, clipFor, compares, moment, still } from '../core/moments.js';
import { length, marksOf } from '../core/story.js';
import { levelFor } from '../core/layers.js';
import { cite, say, sourceList } from './cite.js';
import { download } from './download.js';
import { KEYS, Scan } from './scan.js';
import { $, make } from './dom.js';

const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => calmQuery.matches;
/** Phones, tablets held upright and phones on their side: everything for an injury fits one screen. */
const small = matchMedia('(max-width: 1000px), (max-height: 500px)');
const byId = (id) => INJURIES.find((injury) => injury.id === id);

const app = { injury: null, tab: 'injury', grade: 0, option: undefined, healthy: false, clip: null, at: 0, playing: false, step: -1, level: 1, own: false, part: null };
let theater = null;
let flat = false; // no 3D here, so the page is only words

const button = (text, props, act) => {
  const node = make('button', { type: 'button', ...props }, text);
  node.addEventListener('click', act);
  return node;
};
/** New buttons in place of old ones, with the keyboard left where it was. */
const refill = (holder, nodes) => {
  const place = [...holder.querySelectorAll('button')].indexOf(document.activeElement);
  holder.replaceChildren(...nodes);
  if (place >= 0) holder.querySelectorAll('button')[place]?.focus({ preventScroll: true });
};
const segment = (holder, items, chosen, act) => {
  refill(holder, items.map(({ id, name }) => {
    const node = button(name, {}, () => act(id));
    node.setAttribute('aria-pressed', String(id === chosen));
    return node;
  }));
};

export function start() {
  sourceList($('source-list'));
  const all = $('all-sources');
  all.textContent = `Show All ${$('source-list').children.length}`;
  const unfold = () => { $('source-list').classList.remove('short'); all.hidden = true; };
  all.addEventListener('click', () => {
    const next = [...$('source-list').children].find((item) => !item.offsetParent);
    unfold();
    next?.focus({ preventScroll: true });
  });
  // A numbered link may point at a source that is still folded away.
  document.addEventListener('click', (e) => { if (e.target.closest('.ref')) unfold(); });
  $('source-count').textContent = String($('source-list').children.length);
  cite($('drawn-refs'), ['golano2010', 'clanton2014', 'williams2015', 'keeling2022', 'laprade2007']);
  menu();
  controls();
  scan = new Scan({ leg: fetchLeg, calm });
  addEventListener('popstate', () => { route(); scan.route(); });
  route(true);
  link();
  // The words are already on the page. The leg follows when it has arrived.
  load();
}

// The leg

let stageCode = null;
let scan = null; // the Standard Views
let leg = null;

/** One download for the leg at the top and for the Standard Views. A failed one is asked for again. */
function fetchLeg() {
  leg ??= download((share) => { $('percent').textContent = `${Math.round(share * 100)}%`; });
  leg.catch(() => { leg = null; });
  return leg;
}

async function load() {
  flat = false;
  $('missing').hidden = true;
  $('loading').hidden = false;
  document.documentElement.classList.remove('flat');
  try {
    if (!document.createElement('canvas').getContext('webgl2')) throw Object.assign(new Error('No WebGL'), { fixed: true });
    const arriving = fetchLeg(); // a failure is reported by makeStage
    stageCode ??= await import('./stage.js');
    theater = await stageCode.makeStage({ scan: arriving, onTap: showPart, onFrame: advance, calm });
    settle();
  } catch (error) {
    flat = true;
    app.playing = false;
    $('missing').hidden = false;
    $('missing-why').textContent = error.fixed ? 'This browser cannot draw the 3D leg.' : 'The leg did not load.';
    $('retry').hidden = Boolean(error.fixed);
    document.documentElement.classList.add('flat');
    console.warn('The 3D view could not start.', error.message);
    draw();
  }
  $('loading').hidden = true;
  document.documentElement.dataset.ready = theater ? 'yes' : 'flat';
}

/** Hands the stage whatever was picked while it was loading. */
function settle() {
  const { injury, part } = app;
  theater.enter(injury, app.option, true);
  app.step = -1;
  present(true);
  if (injury && !app.clip) theater.look(injury.view, true);
  if (!injury) theater.look(WHOLE_LEG, true);
  if (part) { showPart(part, !injury); if (!injury) frame(part, true); }
  draw();
}

// The address holds the injury, the view and the choices, so Back and shared links work.

function wanted() {
  const ask = new URLSearchParams(location.search);
  const injury = byId(ask.get('injury')) ?? null;
  if (!injury) return { injury, tab: 'injury', grade: 0, option: undefined, healthy: false };
  const options = injury.repair.options ?? [];
  const grade = Number(ask.get('grade') ?? NaN) - 1;
  return {
    injury,
    tab: TABS.some((t) => t.id === ask.get('show')) ? ask.get('show') : 'injury',
    grade: injury.grades[grade] ? grade : injury.grade,
    option: (options.find((o) => o.id === ask.get('with')) ?? options[0])?.id,
    healthy: ask.has('healthy'),
  };
}

function route(first = false) {
  const next = wanted();
  if (!first && Object.keys(next).every((key) => app[key] === next[key])) return;
  if (!next.injury) return home(first, false);
  const { tab, ...choices } = next;
  open(next.injury, tab, first, choices);
}

/** @param step true when this is a place to come Back to, not a small change to this one */
function link(step = false) {
  const url = new URL(location.href);
  const { injury, tab, grade, option, healthy } = app;
  const said = new URLSearchParams(injury ? { injury: injury.id } : {});
  if (injury) {
    if (tab !== 'injury') said.set('show', tab);
    if (grade !== injury.grade) said.set('grade', grade + 1);
    if (tab === 'repair' && option !== injury.repair.options?.[0].id) said.set('with', option);
    if (tab === 'test' && healthy) said.set('healthy', '');
  }
  // The Standard Views keep their own part of the address.
  for (const key of KEYS) if (url.searchParams.has(key)) said.set(key, url.searchParams.get(key));
  url.search = said.toString().replace(/healthy=(&|$)/, 'healthy$1');
  if (url.search === location.search) return;
  url.hash = '';
  history[step ? 'pushState' : 'replaceState'](null, '', url);
}

// The list of injuries

function menu() {
  $('groups').replaceChildren(...GROUPS.map((name) => {
    const list = make('div', { className: 'pills' }, ...INJURIES.filter((i) => i.group === name).map((injury) => button(injury.name, { className: 'pill' }, () => visit(injury))));
    return make('div', { className: 'group' }, make('h3', {}, name), list);
  }));
  $('switch').replaceChildren(...GROUPS.map((name) => {
    const group = make('optgroup', { label: name });
    group.append(...INJURIES.filter((i) => i.group === name).map((injury) => new Option(injury.name, injury.id)));
    return group;
  }));
  const kinds = { Bones: [], Ligaments: [], Muscles: [] };
  const seen = new Set();
  for (const [id, { name }] of Object.entries(STRUCTURES)) {
    if (seen.has(name)) continue;
    seen.add(name);
    kinds[kindOf(id) === 'bone' ? 'Bones' : kindOf(id) === 'muscle' ? 'Muscles' : 'Ligaments'].push(new Option(name, id));
  }
  $('find').replaceChildren(new Option('Find A Part', ''), ...Object.entries(kinds).map(([label, options]) => {
    const group = make('optgroup', { label: label === 'Ligaments' ? 'Ligaments And Cartilage' : label });
    group.append(...options.sort((a, b) => a.text.localeCompare(b.text)));
    return group;
  }));
}

const BONES = 'hip femur patella tibia fibula talus calcaneus navicular cuboid cuneiforms metatarsals fifthMetatarsal toes'.split(' ');
const JOINT = 'femoralCartilage medialTibialCartilage lateralTibialCartilage patellarCartilage medialMeniscus lateralMeniscus acl pcl mcl lcl mpfl patellarTendon atfl cfl ptfl deltoidFront deltoidMiddle deltoidBack aitfl pitfl'.split(' ');
const kindOf = (id) => (BONES.includes(id) ? 'bone' : JOINT.includes(id) ? 'joint' : 'muscle');

function home(now, step = true) {
  Object.assign(app, { injury: null, tab: 'injury', grade: 0, option: undefined, healthy: false, clip: null, playing: false, step: -1, level: 1, own: false });
  showPart(null);
  theater?.enter(null, undefined, now);
  present();
  theater?.look(WHOLE_LEG, now || calm());
  if (step) link(true);
  draw();
}

function open(injury, tab = 'injury', now = false, choices = {}) {
  Object.assign(app, { injury, grade: injury.grade, option: injury.repair.options?.[0].id, healthy: false, level: injury.layer, step: -1, ...choices });
  showPart(null);
  if (theater) theater.shown = { ...theater.shown, state: {} };
  go(tab, now, 1.7);
}

/** Opened by hand: a new place in the history, with the keyboard on its title. */
function visit(injury) {
  open(injury);
  link(true);
  $('name').focus({ preventScroll: true });
  face();
}

function show(tab) {
  go(tab);
  link(true);
  face();
}

/** Back to the leg, wherever on the page the choice was made. */
function face() {
  if (app.injury) scrollTo({ top: 0, behavior: 'instant' });
  else if (small.matches) $('bench').scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });
}

function go(tab, now = false, pace = 0.8) {
  const { injury } = app;
  if (tab !== app.tab) app.level = injury.layer;
  Object.assign(app, { tab, step: -1, own: false });
  app.clip = clipFor(injury, app);
  app.at = app.clip && calm() ? landing(0) : 0;
  app.playing = Boolean(app.clip) && !calm() && !flat;
  theater?.enter(injury, app.option, now || calm(), pace);
  present();
  if (!app.clip) theater?.look(injury.view, now || calm());
  draw();
}

// Time

function advance(seconds) {
  if (!app.playing || !app.clip) return;
  app.at = Math.min(1, app.at + seconds / length(app.clip));
  if (app.at >= 1) app.playing = false;
  present();
  scrub();
}

/** Sends the current moment to the stage and flies the camera when a new step begins. */
function present(atOnce = false) {
  const { injury, clip, at, grade } = app;
  let now;
  if (!injury) now = { pose: {}, state: {}, held: 'foot', grade: null };
  else if (!clip) now = still(injury, grade);
  else now = moment(clip, at, app.tab === 'repair' ? null : injury.grades[grade]);
  // A level set by hand lasts until the story moves on.
  if (clip && app.own && now.index !== app.step && app.step >= 0) Object.assign(app, { own: false, level: injury.layer });
  theater?.set({ ...now, level: app.level, own: app.own });
  if (clip && now.index !== app.step) {
    app.step = now.index;
    let view = injury.view;
    for (let i = 0; i <= now.index; i++) view = clip.steps[i].view ?? view;
    if (theater) { theater.compose(); theater.look(view, atOnce || calm()); }
    steps();
  }
  if (!dragging) {
    const level = app.own ? app.level : levelFor(app.level, now.state);
    $('layers').value = level;
    layerName(level);
  }
}

function jump(at, play = false) {
  Object.assign(app, { at: Math.min(1, Math.max(0, at)), playing: play });
  present();
  scrub();
}

/** With reduced motion a step shows its result at once: its end, or the far point of a push and pull. */
const landing = (index) => {
  const ends = marksOf(app.clip);
  const from = index ? ends[index - 1] : 0;
  const [sway] = [].concat(app.clip.steps[index].sway ?? []);
  if (!sway) return ends[index] - 0.001;
  const { times = 2 } = sway;
  return from + (ends[index] - from) * ((times - 0.5) / times);
};

const jumpTo = (index) => {
  if (calm()) return jump(landing(index));
  jump((index ? marksOf(app.clip)[index - 1] : 0) + 0.0005, true);
};

function togglePlay() {
  if (app.at >= 0.999) app.at = 0;
  app.playing = !app.playing;
  present();
  scrub();
}

// The card on the right

function draw() {
  const { injury, tab } = app;
  $('home').hidden = Boolean(injury);
  $('open').hidden = !injury;
  $('facts').hidden = !injury;
  $('bar').hidden = !injury;
  Object.assign(document.documentElement.dataset, { open: injury ? 'yes' : 'no', tab: tab === 'injury' ? 'still' : 'story' });
  $('transport').hidden = !app.clip || flat;
  $('canvas').setAttribute('aria-label', `3D leg. Arrow keys turn it, plus and minus zoom.${injury ? '' : ' Use Find A Part to choose a structure.'}`);
  if (!injury) return;
  $('name').textContent = injury.name;
  $('switch').value = injury.id;
  $('full').textContent = injury.full;
  $('line').replaceChildren(...say(injury.line).childNodes);
  segment($('tabs'), TABS, tab, show);

  const g = injury.grades[app.grade];
  const row = $('control');
  row.hidden = false;
  if (tab === 'repair') {
    $('control-name').textContent = injury.repair.choice;
    row.hidden = !injury.repair.options;
    if (injury.repair.options) segment($('grades'), injury.repair.options, app.option, (id) => { app.option = id; go('repair'); link(); });
  } else if (tab === 'test') {
    $('control-name').textContent = 'Compare';
    row.hidden = !compares(injury);
    segment($('grades'), [{ id: 'hurt', name: 'Injured' }, { id: 'well', name: 'Healthy' }], app.healthy ? 'well' : 'hurt', (id) => { app.healthy = id === 'well'; again(); });
  } else {
    $('control-name').textContent = injury.control ?? 'Grade';
    segment($('grades'), injury.grades.map((grade, id) => ({ id, name: grade.name })), app.grade, (id) => { app.grade = id; again(); });
  }

  const title = { injury: g.title, happens: 'How It Happens', test: injury.test.name, repair: injury.repair.title }[tab];
  $('panel-title').textContent = title;
  $('grade-text').replaceChildren(...(tab === 'injury' ? say(g.say).childNodes : []));
  for (const id of ['about', 'grade-text', 'watch']) $(id).hidden = tab !== 'injury';
  $('help').hidden = tab !== 'injury' || !injury.facts.urgent;
  for (const id of ['steps', 'caption']) $(id).hidden = tab === 'injury';
  // Every step takes the room of the longest one, so the buttons under it stay put.
  $('caption').replaceChildren($('said'), ...(app.clip && !flat ? app.clip.steps.map((step, i) => { const copy = make('div', { className: 'room' }, ...told(step, i)); copy.setAttribute('aria-hidden', 'true'); return copy; }) : []));
  steps();
  facts();
  scrub();
}

/** The same place in the clip, with a new grade or with the healthy knee. */
function again() {
  const { at, playing, step } = app;
  const over = at >= 0.999;
  app.clip = clipFor(app.injury, app);
  theater?.enter(app.injury, app.option, calm(), app.clip ? 0.5 : 0.9);
  if (app.clip) {
    // Paused stays paused. A clip that was running, or had ended, starts over.
    const again = !flat && !calm() && (playing || over);
    app.at = again ? 0 : calm() ? landing(Math.max(0, step)) : at;
    app.playing = again;
    app.step = -1;
  }
  present();
  link();
  draw();
}

const told = (step, i) => [make('p', { className: 'step-name' }, make('span', { className: 'dot' }, String(i + 1)), ' ', step.title), say(step.say)];

function steps() {
  if (!app.clip) return $('steps').replaceChildren();
  const last = app.clip.steps.length - 1;
  const step = app.clip.steps[app.step];
  $('said').replaceChildren(...(step && !flat ? told(step, app.step) : []));
  $('after').setAttribute('aria-disabled', String(app.step >= last));
  refill($('steps'), app.clip.steps.map((each, i) => {
    const node = button('', { className: 'step' }, () => jumpTo(i));
    node.append(make('span', { className: 'dot' }, String(i + 1)), make('span', {}, each.title));
    const item = make('li', { className: i === app.step ? 'now' : '' }, node);
    if (i === app.step && !flat) node.setAttribute('aria-current', 'step');
    if (flat) item.append(say(each.say));
    return item;
  }));
  $('ticks').replaceChildren(...marksOf(app.clip).slice(0, -1).map((at) => {
    const tick = make('i');
    tick.style.left = `${at * 100}%`;
    return tick;
  }));
}

const FACTS = [['feels', 'What It Feels Like'], ['recovery', 'Recovery'], ['surgery', 'When Surgery Is Used'], ['prevent', 'Prevention'], ['also', 'What Else Gets Hurt'], ['risk', 'What Raises The Risk'], ['court', 'On The Court']];
function facts() {
  const { injury } = app;
  $('facts-title').textContent = `${injury.name} In Short`;
  const told = FACTS.filter(([key]) => injury.facts[key]);
  $('fact-cards').classList.toggle('even', told.length % 2 === 0);
  $('fact-cards').replaceChildren(...told.map(([key, name]) => make('article', { className: 'card' }, make('h3', {}, injury.titles?.[key] ?? name), ...linesOf(injury.facts[key]).map((line) => say(line)), ...(key === 'court' && injury.facts.more ? [say(injury.facts.more)] : []))));
  const pictures = VIEWS.filter((view) => view.injuries.includes(injury.id));
  $('on-scan-views').replaceChildren(...pictures.map((view) => button(view.name, { className: 'pill' }, () => scan.visit(view.id, injury.id))));
  $('urgent').hidden = !injury.facts.urgent;
  $('urgent-lines').replaceChildren(...(injury.facts.urgent ? linesOf(injury.facts.urgent) : []).map((line) => say(line)));
}

function scrub() {
  if (!app.clip) return;
  const bar = $('scrub');
  bar.value = Math.round(app.at * 1000);
  bar.style.setProperty('--at', `${app.at * 100}%`);
  bar.setAttribute('aria-valuetext', `Step ${app.step + 1} of ${app.clip.steps.length}, ${app.clip.steps[app.step]?.title ?? ''}`);
  // A tick would show through the round handle, so the one beneath it steps aside.
  marksOf(app.clip).slice(0, -1).forEach((at, i) => $('ticks').children[i]?.classList.toggle('under', Math.abs(at - app.at) < 13 / (bar.clientWidth || 400)));
  const over = app.at >= 0.999;
  const label = app.playing ? 'Pause' : over ? 'Play again' : 'Play';
  $('play').dataset.state = app.playing ? 'pause' : over ? 'again' : 'play';
  if ($('play').getAttribute('aria-label') !== label) $('play').setAttribute('aria-label', label);
}

// Tapping a structure

/** @param clearly whether whatever covers the part should turn to glass */
function showPart(id, clearly = false) {
  app.part = id === 'skin' ? null : id;
  const tip = $('tip');
  const known = STRUCTURES[id];
  if (theater) { theater.picked = known ? id : null; theater.finding = Boolean(known) && clearly; theater.compose(); }
  tip.hidden = !known;
  if (!known) { $('find').value = ''; return; }
  $('tip-name').textContent = known.name;
  $('tip-job').replaceChildren(...say(known.job).childNodes);
  const made = theater?.data.ropes[id]?.source;
  $('tip-drawn').hidden = !made || made === 'scan';
  $('tip-drawn').textContent = made === 'part' ? 'Lower Part Drawn, Not Scanned' : 'Drawn, Not Scanned';
  const injury = INJURIES.find((i) => (i.part === id || i.also?.includes(id)) && i !== app.injury);
  const same = app.injury && (app.injury.part === id || app.injury.also?.includes(id));
  $('tip-open').hidden = !injury || Boolean(same);
  if (injury) { $('tip-open').textContent = injury.name; $('tip-open').onclick = () => visit(injury); }
}

function find(id) {
  if (!id) return showPart(null);
  if (app.injury) home();
  const kind = kindOf(id);
  app.level = kind === 'bone' ? 3 : kind === 'joint' ? 2 : 1;
  app.own = false;
  present();
  theater?.compose();
  showPart(id, true);
  $('find').value = id;
  face();
  if (theater) frame(id, calm());
}

function frame(id, now) {
  const front = theater.middle(id);
  theater.look({ part: id, size: Math.min(110, Math.max(16, theater.span(id) * 1.5)), turn: TURN[id] ?? (front[2] < -1.5 ? 150 : 24), tilt: 5 }, now);
}
const TURN = { aitfl: 24, acl: 20, mcl: -60, medialMeniscus: -60, deltoidFront: -70, deltoidMiddle: -80, deltoidBack: -110, mpfl: -50, adductors: -50, gracilis: -70, sartorius: -40, pcl: 168, iliotibialBand: 80, lcl: 74, atfl: 60, cfl: 90, ptfl: 140, pitfl: 150, glutes: 140, tibialisPosterior: -120, popliteus: 175, femoralCartilage: 10, semitendinosus: 190, semimembranosus: 200, gastrocMedial: 196, fibula: 70, calcaneus: 110, talus: 40 };

// Controls

let dragging = false;

function layerName(level) {
  const name = LAYERS[Math.round(level)];
  $('layers').setAttribute('aria-valuetext', name);
  for (const node of $('layer-names').children) node.setAttribute('aria-pressed', String(node.textContent === name));
}

function controls() {
  $('layer-names').replaceChildren(...LAYERS.map((name, i) => button(name, { tabIndex: -1 }, () => slide(i))));
  // Where there is no room for the slider, its names are the buttons.
  const reach = () => { for (const node of $('layer-names').children) node.tabIndex = small.matches ? 0 : -1; };
  small.addEventListener('change', reach);
  reach();
  const slide = (level) => {
    app.level = level;
    app.own = true;
    $('layers').value = level;
    present();
    layerName(level);
  };
  $('layers').addEventListener('pointerdown', () => { dragging = true; });
  for (const done of ['pointerup', 'pointercancel', 'change', 'blur']) $('layers').addEventListener(done, () => { dragging = false; });
  $('layers').addEventListener('input', (e) => slide(Number(e.target.value)));
  $('layers').addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    slide(Math.min(3, Math.max(0, Math.round(Number($('layers').value)) + by)));
  });
  $('find').addEventListener('change', (e) => find(e.target.value));
  $('back').addEventListener('click', () => { home(); scrollTo({ top: 0, behavior: 'instant' }); $('menu-title').focus({ preventScroll: true }); });
  // The same view of another injury. The page stays where it is, so the facts can be compared too.
  $('switch').addEventListener('change', (e) => { open(byId(e.target.value), app.tab); link(true); });
  $('watch').addEventListener('click', () => { show('happens'); $('panel-title').focus({ preventScroll: true }); });
  $('retry').addEventListener('click', async () => {
    if (stageCode) return load();
    // Safari remembers a file that failed, even across a reload, until it is asked for afresh.
    const files = [...document.querySelectorAll('link[rel="modulepreload"]')].map((link) => fetch(link.href, { cache: 'reload' }));
    await Promise.allSettled(files);
    location.reload();
  });
  $('play').addEventListener('click', togglePlay);
  $('scrub').addEventListener('input', (e) => jump(Number(e.target.value) / 1000));
  const turnTo = (by) => jumpTo(Math.min(app.clip.steps.length - 1, Math.max(0, app.step + by)));
  $('before').addEventListener('click', () => turnTo(-1));
  $('after').addEventListener('click', () => { if (app.step < app.clip.steps.length - 1) turnTo(1); });
  $('scrub').addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    turnTo(by);
  });
  const shut = () => { showPart(null); $(app.injury ? 'canvas' : 'find').focus({ preventScroll: true }); };
  $('tip-close').addEventListener('click', shut);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('tip').hidden) shut(); });
  $('closer').addEventListener('click', () => { theater?.eye.zoom(0.75); });
  $('farther').addEventListener('click', () => { theater?.eye.zoom(1.33); });
  $('recenter').addEventListener('click', () => {
    if (!theater) return;
    theater.look(app.injury || app.part ? theater.view : WHOLE_LEG, calm());
  });
}
