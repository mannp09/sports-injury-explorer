// The Standard Views: pick one, see where it cuts the leg, and see what that
// cut looks like. The two pictures share one slice, one pose and one pointer.

import { EXAMS, examPose } from '../content/exams.js';
import { STRUCTURES } from '../content/structures.js';
import { REGIONS, VIEWS } from '../content/views.js';
import { sidesOf } from '../core/section.js';
import { Scanner, spotAt, spotOf, under } from '../core/scanner.js';
import { say } from './cite.js';
import { $, make } from './dom.js';
import { glow, paint } from './picture.js';

/** The part of the address that belongs to this section. */
export const KEYS = ['view', 'seen', 'read'];
const FIRST = 'knee-acl';
const LEVELS = [{ id: 'student', name: 'Student' }, { id: 'practicing', name: 'Practicing' }];
const LOOKS = [{ id: 'fat', name: 'Fat', more: ' Bright' }, { id: 'fluid', name: 'Fluid', more: ' Bright' }, { id: 'color', name: 'Anatomy' }];
const ROUNDS = 3; // how often a test by hand is repeated
const LOOK_AT_WHOLE = 1500; // milliseconds before a new view opens to its cut

const WORDS = {
  student: [['About This View', 'what'], ['Remember It', 'hook'], ['Use It For', 'use'], ['How It Is Taken', 'how']],
  practicing: [['When To Order It', 'order'], ['Check In This Order', 'check'], ['What It Changes', 'change'], ['Red Flags', 'flags'], ['How It Is Taken', 'how']],
};

const nameOf = (id) => STRUCTURES[id]?.name ?? (id === 'skin' ? 'Skin' : '');
const keyOf = (item) => item.id ?? item.short;

/** A row of buttons where one is pressed. */
function choices(holder, items, act) {
  holder.replaceChildren(...items.map(({ id, name, label, more }) => {
    const node = make('button', { type: 'button' }, name);
    node.dataset.id = id;
    if (more) { node.append(make('span', {}, more)); node.setAttribute('aria-label', name + more); }
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('click', () => act(id));
    return node;
  }));
  return (id) => { for (const node of holder.children) node.setAttribute('aria-pressed', String(node.dataset.id === String(id))); };
}

export class Scan {
  constructor({ leg, calm }) {
    Object.assign(this, { leg, calm, level: 'student', labels: true, cut: true, by: 0, at: null, held: null, exam: null, tones: 'fat' });
    this.flat = $('scan-flat');
    this.over = $('scan-over');
    this.solid = $('scan-solid');
    this.cap = make('canvas', { width: 800, height: 600 });
    this.lit = make('canvas', { width: 480, height: 360 });
    this.touch = matchMedia('(pointer: coarse)');

    this.pressGroup = choices($('scan-groups'), REGIONS, (id) => this.pick(VIEWS.find((v) => v.region === id).id));
    this.pressView = choices($('scan-views'), VIEWS.map(({ id, kind, short, name }) => ({ id, name: `${short} ${kind}`, label: name })), (id) => this.pick(id));
    $('scan-pick').replaceChildren(...REGIONS.map((region) => {
      const group = make('optgroup', { label: region.name });
      group.append(...region.views.map(({ id, kind, short }) => new Option(`${short} ${kind}`, id)));
      return group;
    }));
    $('scan-pick').addEventListener('change', (e) => this.pick(e.target.value));
    const step = (by) => this.pick(VIEWS[(VIEWS.indexOf(this.view) + by + VIEWS.length) % VIEWS.length].id);
    $('scan-back').addEventListener('click', () => step(-1));
    $('scan-next').addEventListener('click', () => step(1));
    this.pressLevel = choices($('scan-level'), LEVELS, (id) => { this.level = id; this.words(); this.link(); });
    this.pressLook = choices($('scan-look'), LOOKS, (id) => { this.tones = id; this.pressLook(id); this.shoot(); });
    $('scan-labels').addEventListener('click', () => {
      this.labels = !this.labels;
      $('scan-labels').setAttribute('aria-pressed', String(this.labels));
      this.trace();
    });
    $('scan-by').addEventListener('input', (e) => { this.by = (Number(e.target.value) / 10) * this.view.slab; this.slid(); this.shoot(); });
    this.pointers();
    new ResizeObserver(() => this.fit()).observe($('scan-box'));
    new ResizeObserver(() => this.viewer && this.room()).observe(this.solid);
    new IntersectionObserver((seen) => {
      this.visible = seen.at(-1).isIntersecting;
      if (this.visible) this.wake();
    }, { rootMargin: '500px 0px' }).observe($('views'));
    this.route(true);
    requestAnimationFrame((now) => this.loop(now, now));
  }

  /** The leg is unpacked the first time the section comes near. */
  async wake() {
    if (this.waking) return;
    this.waking = true;
    const note = $('scan-note');
    try {
      const { data, buffer } = await this.leg();
      this.scanner = new Scanner(data, buffer);
      this.shoot();
      try {
        const { Viewer } = await import('./scene/viewer.js');
        this.viewer = new Viewer(this.solid, data, buffer);
        this.solid.addEventListener('webglcontextrestored', () => this.viewer.relight());
        this.room();
        this.show(true);
        note.hidden = true;
      } catch (error) {
        this.viewer = null;
        note.textContent = 'This browser cannot draw the leg in 3D. The flat pictures still work.';
        console.warn('The 3D view could not start.', error.message);
      }
    } catch (error) {
      this.waking = false;
      note.textContent = 'The leg did not load. Scroll back here to try again.';
      console.warn('The leg did not load.', error.message);
    }
    document.documentElement.dataset.scan = this.viewer ? 'yes' : 'flat';
  }

  // Choosing

  route(first = false) {
    const ask = new URLSearchParams(location.search);
    const view = VIEWS.find((v) => v.id === ask.get('view'));
    if (!first && !view) return;
    this.level = ask.get('read') === 'practicing' ? 'practicing' : 'student';
    this.pick(view?.id ?? FIRST, ask.get('seen'), true);
    if (first && view && !location.hash) requestAnimationFrame(() => $('scan-bar').scrollIntoView({ behavior: 'instant' }));
  }

  link() {
    const url = new URL(location.href);
    url.searchParams.set('view', this.view.id);
    for (const [key, value, usual] of [['seen', this.state.id, 'well'], ['read', this.level, 'student']]) {
      if (value === usual) url.searchParams.delete(key); else url.searchParams.set(key, value);
    }
    url.search = url.searchParams.toString().replace(/healthy=(&|$)/, 'healthy$1');
    history.replaceState(null, '', url);
  }

  /** Opened from an injury, with that injury already in the picture. */
  visit(id, injury) {
    const { states } = VIEWS.find((v) => v.id === id);
    this.pick(id, (states.find((s) => s.injury === injury) ?? (states.length === 2 ? states[1] : states[0])).id);
    $('scan-bar').scrollIntoView({ behavior: this.calm() ? 'instant' : 'smooth' });
  }

  pick(id, seen, quiet = false) {
    this.view = VIEWS.find((v) => v.id === id);
    const { kind, region, name, states, slab } = this.view;
    const xray = kind === 'X-ray';
    Object.assign(this, { by: 0, held: null, at: null, exam: null, cut: true });
    this.pressGroup(region);
    this.pressView(id);
    $('scan-pick').value = id;
    [...$('scan-views').children].forEach((node, i) => { node.hidden = VIEWS[i].region !== region; });
    const row = $('scan-row');
    const chip = $('scan-views').children[VIEWS.indexOf(this.view)];
    row.scrollTo({ left: chip.offsetLeft - row.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: this.calm() ? 'instant' : 'smooth' });
    $('scan-name').textContent = name;
    this.pressCut = choices($('scan-cut'), [{ id: false, name: 'Whole' }, { id: true, name: xray ? 'Lined Up' : 'Sliced' }], (cut) => this.setCut(cut));
    this.pressCut(true);
    $('scan-look').hidden = xray;
    $('scan-slide').hidden = !slab;
    $('scan-by').value = 0;
    this.slid();
    this.pressState = choices($('scan-states'), states, (s) => this.become(s));
    this.become(seen && states.some((s) => s.id === seen) ? seen : 'well', true);
    this.chips();
    this.tests();
    this.words();
    this.show();
    if (!quiet) this.link();
  }

  become(id, quiet = false) {
    const state = this.view.states.find((s) => s.id === id);
    const moved = this.state !== state;
    this.state = state;
    this.pressState(id);
    // An injury is easiest to see where fluid shines. Anatomy stays if it was picked.
    if (moved && this.tones !== 'color') this.tones = state.tones ?? 'fat';
    this.pressLook(this.tones);
    this.held = null;
    this.at = null;
    if (this.exam && !this.calm()) this.exam.time = 0;
    this.shoot();
    this.says();
    if (!quiet) this.link();
  }

  slid() {
    const { slab } = this.view;
    const mm = Math.round(Math.abs(this.by) * 10);
    const words = !slab || !mm ? 'Standard' : `${mm} mm ${this.by > 0 ? 'Toward You' : 'Away'}`;
    $('scan-by-out').textContent = words;
    $('scan-by').setAttribute('aria-valuetext', words);
    $('scan-by').style.setProperty('--at', `${Number($('scan-by').value) * 5 + 50}%`);
  }

  // Taking the picture

  get shot() {
    const { shot = {}, loose = 0, side } = this.state;
    if (!this.exam) return shot;
    const exam = EXAMS[this.exam.id];
    const give = exam.side && side && exam.side !== side ? 0 : loose;
    return { ...shot, pose: { ...shot.pose, ...examPose(exam, give, this.exam.k) } };
  }

  shoot(quick = false) {
    if (!this.scanner) return;
    const picture = this.scanner.take(this.view, this.shot, this.by);
    this.picture = picture;
    const sides = sidesOf(picture.frame);
    if (sides.left.name !== this.sides?.left.name || sides.top.name !== this.sides?.top.name || !this.sides) this.orient(sides);
    const { clientWidth } = this.flat;
    const width = quick ? 400 : Math.min(1000, Math.max(480, Math.round((clientWidth || 480) * Math.min(2, devicePixelRatio))));
    if (this.flat.width !== width) Object.assign(this.flat, { width, height: Math.round(width * 0.75) });
    paint(this.flat, picture, this.tones);
    if (picture.kind === 'X-ray') {
      const ctx = this.cap.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.flat, 0, 0, 800, 600);
    } else paint(this.cap, picture, 'color');
    this.spots = new Map(this.view.find.map((item) => [keyOf(item), item.at ? spotAt(picture, item.bone, item.at) : spotOf(picture, item.id)]));
    if (this.held) this.at = this.spots.get(this.held);
    for (const chip of $('scan-see').children) chip.disabled = !this.spots.get(chip.dataset.id);
    this.pose();
    this.trace();
  }

  /** Says which way is which, in words and in the two edge colors. */
  orient(sides) {
    this.sides = sides;
    const { left, right } = sides;
    $('scan-sides').replaceChildren(`${left.name} on the left`, make('i', {}, `, ${right.name.toLowerCase()} on the right`));
    $('scan-key-left').textContent = `${left.name} (${left.latin})`;
    $('scan-key-right').textContent = `${right.name} (${right.latin})`;
    this.flat.setAttribute('aria-label', `${this.view.name}. ${left.name} side on the left, ${right.name.toLowerCase()} side on the right, ${sides.top.name.toLowerCase()} at the top.`);
  }

  pose() {
    if (!this.viewer || !this.picture) return;
    const picked = this.view.find.find((item) => keyOf(item) === this.held)?.id;
    this.viewer.set(this.picture, { open: this.open, surface: this.cap, picked });
    this.viewer.mark(this.at, this.depth());
  }

  /** On an X-ray a point is a whole line through the leg. The mark goes on the first bone it meets. */
  depth() {
    if (!this.at || this.picture.kind !== 'X-ray') return 0;
    return under(this.picture, this.at)[0]?.depth ?? 0;
  }

  // The leg in 3D

  setCut(cut) {
    clearTimeout(this.next);
    this.cut = cut;
    this.pressCut(cut);
    this.aim(cut);
  }

  aim(cut, still = this.calm()) {
    this.open = cut;
    this.pose();
    if (!this.viewer || !this.picture) return;
    if (cut) this.viewer.lineUp(still); else this.viewer.look(this.view.camera, still);
  }

  /** A new view starts with the slice in the whole leg, and then opens there, so you see where the cut came from. */
  show(jump = false) {
    clearTimeout(this.next);
    const tour = !this.calm() && this.cut;
    this.aim(this.cut && !tour, jump || this.calm());
    if (tour && this.viewer) this.next = setTimeout(() => this.setCut(true), LOOK_AT_WHOLE);
  }

  room() {
    const { clientWidth, clientHeight } = this.solid;
    if (clientWidth) this.viewer.resize(clientWidth, clientHeight, Math.min(devicePixelRatio, 2));
  }

  /** The flat picture is always 4 by 3, as large as its box allows. */
  fit() {
    const box = $('scan-box');
    const width = Math.floor(Math.min(box.clientWidth, (box.clientHeight * 4) / 3));
    if (!width) return;
    for (const canvas of [this.flat, this.over]) Object.assign(canvas.style, { width: `${width}px`, height: `${width * 0.75}px` });
    const ratio = Math.min(3, devicePixelRatio);
    Object.assign(this.over, { width: Math.round(width * ratio), height: Math.round(width * 0.75 * ratio) });
    this.shoot();
  }

  // Pointing

  pointers() {
    const onFlat = (e) => {
      const r = this.flat.getBoundingClientRect();
      const { size } = this.picture.frame;
      const at = [((e.clientX - r.left) / r.width - 0.5) * size[0], (0.5 - (e.clientY - r.top) / r.height) * size[1]];
      return Math.abs(at[0]) < size[0] / 2 && Math.abs(at[1]) < size[1] / 2 ? at : null;
    };
    const onSolid = (e) => {
      const r = this.solid.getBoundingClientRect();
      return this.viewer?.point(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2) ?? null;
    };
    for (const [canvas, find] of [[this.flat, onFlat], [this.solid, onSolid]]) {
      const point = (e) => this.picture && this.point(find(e));
      canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' ? !e.buttons : canvas === this.flat && e.buttons) point(e); });
      canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !this.held) this.point(null); });
      if (canvas === this.flat) canvas.addEventListener('pointerdown', point);
    }
    // One finger turns the leg sideways and still lets the page scroll.
    let last = null;
    let moved = 0;
    this.solid.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; moved = 0; this.solid.setPointerCapture(e.pointerId); });
    this.solid.addEventListener('pointermove', (e) => {
      if (!last || !this.viewer) return;
      const [dx, dy] = [e.clientX - last[0], e.clientY - last[1]];
      moved += Math.abs(dx) + Math.abs(dy);
      last = [e.clientX, e.clientY];
      this.viewer.eye.orbit(dx * 0.0085, e.pointerType === 'touch' ? 0 : dy * 0.007);
      if (moved > 7) clearTimeout(this.next);
    });
    for (const type of ['pointerup', 'pointercancel']) {
      this.solid.addEventListener(type, (e) => {
        if (type === 'pointerup' && last && moved < 7 && this.picture) this.point(onSolid(e));
        last = null;
      });
    }
    this.solid.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const turn = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[e.key];
      if (!turn || !this.viewer) return;
      e.preventDefault();
      clearTimeout(this.next);
      this.viewer.eye.orbit(...turn);
    });
  }

  /** Marks one spot in both pictures, and says what it is. */
  point(at, held = null) {
    if (!at && !held && !this.at) return;
    this.at = at;
    const change = held !== this.held;
    this.held = held;
    if (change) {
      for (const chip of $('scan-see').children) chip.setAttribute('aria-pressed', String(chip.dataset.id === held));
      this.pose();
    } else this.viewer?.mark(at, this.depth());
    this.trace();
    this.says();
  }

  says() {
    const holder = $('scan-says');
    const item = this.held && this.view.find.find((f) => keyOf(f) === this.held);
    if (item) return holder.replaceChildren(make('b', {}, `${item.name ?? nameOf(item.id)}. `), ...say(item.say).childNodes);
    if (this.at) {
      const found = [...new Set(under(this.picture, this.at).map(({ id }) => nameOf(id)).filter(Boolean))].filter((name, i) => i === 0 || name !== 'Skin');
      const inside = this.picture.kind === 'X-ray' && found.length > 1 ? `${found[0]}, in line with ${found.slice(1, 3).join(' and ')}` : found[0] === 'Skin' ? 'Fat And Skin' : found[0];
      return holder.replaceChildren(make('b', {}, inside ?? 'Nothing Here'));
    }
    if (this.state.say) return holder.replaceChildren(...say(this.state.say).childNodes);
    holder.replaceChildren(this.touch.matches ? 'Tap the flat picture to mark the same spot on the leg.' : 'Point at either picture. The same spot is marked in both.');
  }

  // What is drawn over the flat picture

  trace() {
    if (!this.picture || !this.over.width) return;
    const ctx = this.over.getContext('2d');
    const ratio = Math.min(3, devicePixelRatio);
    const [w, h] = [this.over.width / ratio, this.over.height / ratio];
    const { size } = this.picture.frame;
    const on = ([x, y]) => [(x / size[0] + 0.5) * w, (0.5 - y / size[1]) * h];
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const item = this.view.find.find((f) => keyOf(f) === this.held);
    if (item?.id) {
      glow(this.lit, this.picture, item.id);
      ctx.drawImage(this.lit, 0, 0, w, h);
    }
    const styles = getComputedStyle(this.over);
    const small = w < 420;
    const font = (px) => `700 ${px}px Manrope, system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ['left', 'right'].forEach((side, i) => {
      const color = styles.getPropertyValue(`--edge-${side}`);
      ctx.fillStyle = color;
      ctx.fillRect(i ? w - 3 : 0, 0, 3, h);
      ctx.font = font(small ? 12 : 14);
      ctx.textAlign = side;
      ctx.fillText(this.sides[side].name, i ? w - 11 : 11, small ? 13 : 18);
    });
    if (this.labels) this.names(ctx, on, w, h, small, font(small ? 11 : 13));
    if (this.at && !(this.labels && this.held)) {
      const [x, y] = on(this.at);
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, 7);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgb(0 0 0 / 0.6)';
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
  }

  /** Names stand in two columns at the sides, each with a line to its part. None is ever left out. */
  names(ctx, on, w, h, small, font) {
    const row = small ? 19 : 25;
    const list = this.view.find.flatMap((item) => {
      const spot = this.spots.get(keyOf(item));
      return spot ? [{ key: keyOf(item), text: item.short ?? nameOf(item.id), at: on(spot) }] : [];
    });
    // The columns are filled from the outside in, and kept about even.
    const byX = [...list].sort((a, b) => a.at[0] - b.at[0]);
    const half = Math.max(Math.floor(list.length / 2), Math.min(Math.ceil(list.length / 2), byX.filter((l) => l.at[0] < w / 2).length));
    ctx.font = font;
    [byX.slice(0, half), byX.slice(half)].forEach((column, right) => {
      column.sort((a, b) => a.at[1] - b.at[1]);
      const [top, end] = [small ? 34 : 46, h - row / 2 - 4];
      column.forEach((label, i) => { label.y = Math.max(top + i * row, label.at[1], i ? column[i - 1].y + row : 0); });
      for (let i = column.length - 1, floor = end; i >= 0; i--, floor -= row) column[i].y = Math.min(column[i].y, floor);
      for (const { key, text, at, y } of column) {
        const wide = ctx.measureText(text).width + (small ? 12 : 18);
        const x = right ? w - 9 - wide : 9;
        const held = key === this.held;
        ctx.beginPath();
        ctx.moveTo(right ? x : x + wide, y);
        ctx.lineTo(...at);
        ctx.strokeStyle = 'rgb(0 0 0 / 0.55)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = held ? '#fff' : 'rgb(255 255 255 / 0.75)';
        ctx.lineWidth = held ? 1.6 : 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(...at, held ? 4 : 2.5, 0, 7);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(x, y - row / 2 + 1.5, wide, row - 3, row / 2);
        ctx.fillStyle = held ? '#fff' : 'rgb(0 0 0 / 0.72)';
        ctx.fill();
        ctx.fillStyle = held ? '#000' : '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(text, x + wide / 2, y + 0.5);
      }
    });
  }

  // Words and buttons under the pictures

  chips() {
    $('scan-see').replaceChildren(...this.view.find.map((item) => {
      const key = keyOf(item);
      const chip = make('button', { type: 'button' }, item.name ?? nameOf(item.id));
      chip.dataset.id = key;
      chip.disabled = this.spots ? !this.spots.get(key) : false;
      chip.setAttribute('aria-pressed', 'false');
      chip.addEventListener('click', () => (this.held === key ? this.point(null) : this.point(this.spots?.get(key) ?? null, key)));
      return chip;
    }));
  }

  tests() {
    const { tests } = this.view;
    $('scan-exam').hidden = !tests.length;
    this.pressTest = choices($('scan-tests'), tests.map((id) => ({ id, name: EXAMS[id].name })), (id) => this.play(id));
    this.pressTest(null);
    $('scan-told').replaceChildren(...(tests.length ? [make('p', {}, 'Pick a test. The leg moves, and the picture is taken again as it goes. Then switch between healthy and injured.')] : []));
  }

  play(id) {
    const again = this.exam?.id === id && this.calm();
    this.exam = again ? null : { id, time: 0, k: this.calm() ? 1 : 0 };
    this.pressTest(again ? null : id);
    const exam = EXAMS[id];
    $('scan-told').replaceChildren(say(exam.how), say(exam.worth));
    if (this.calm()) this.shoot();
    const top = $('scan-box').getBoundingClientRect().top;
    if (top < 90) $('scan-line').scrollIntoView({ behavior: this.calm() ? 'instant' : 'smooth' });
  }

  words() {
    this.pressLevel(this.level);
    const cards = WORDS[this.level].map(([title, key]) => {
      const lines = Array.isArray(this.view[key][0]) ? this.view[key] : [this.view[key]];
      const body = key === 'check' ? [make('ol', {}, ...lines.map((line) => say(line, 'li')))] : lines.map((line) => say(line));
      return make('section', { className: `card${key === 'flags' ? ' alarm' : ''}` }, make('h3', {}, title), ...body);
    });
    $('scan-words').replaceChildren(...cards);
    $('scan-words').classList.toggle('five', cards.length === 5);
  }

  // Time

  loop(now, before) {
    requestAnimationFrame((next) => this.loop(next, now));
    if (!this.visible || document.hidden || !this.picture) return;
    const seconds = Math.min(0.05, (now - before) / 1000);
    const { exam } = this;
    if (exam && !this.calm()) {
      const total = EXAMS[exam.id].seconds * ROUNDS;
      exam.time += seconds;
      if (exam.time < total) {
        exam.k = 0.5 - 0.5 * Math.cos((exam.time / EXAMS[exam.id].seconds) * 2 * Math.PI);
        this.shoot(true);
      } else if (exam.k !== null) {
        this.exam = null;
        this.pressTest(null);
        this.shoot();
      }
    }
    this.viewer?.tick(seconds, this.calm());
  }
}
