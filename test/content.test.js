// Every medical sentence must carry a source, and every clip must play.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, INJURIES, linesOf } from '../src/content/injuries.js';
import { SOURCES } from '../src/content/sources.js';
import { EXAMS } from '../src/content/exams.js';
import { VIEWS, linesOfView } from '../src/content/views.js';
import { STRUCTURES } from '../src/content/structures.js';
import { TABS, clipFor, moment, still } from '../src/core/moments.js';
import { REST, solve } from '../src/core/pose.js';
import { marksOf } from '../src/core/story.js';
import { swellingSites } from '../src/core/swelling.js';
import { apply } from '../src/core/rigid.js';
import { data, marks, read, ropes } from './setup.js';

const STATES = 'torn second worn load swell bruise skin mend heal hit harvest front clear tunnel graft fix stitch scope trim brace boot wrap wedge step point squeeze ottawa xray quads sore crack peel see'.split(' ');
const SPOTS = 'knee notch thigh patella patellarTendon medialMeniscus lateralMalleolus ankleCenter plafond achilles achillesHeel jones hamstring quad calf shin'.split(' ');

/** Every clip an injury can play, with a name for the error message. */
function clips(injury) {
  const list = [];
  injury.grades.forEach((g, grade) => {
    for (const tab of ['happens', 'test']) for (const healthy of tab === 'test' ? [false, true] : [false]) list.push([`${injury.id} ${tab} ${g.name} ${healthy}`, clipFor(injury, { tab, grade, healthy })]);
  });
  for (const option of injury.repair.options ?? [{}]) list.push([`${injury.id} repair ${option.id}`, clipFor(injury, { tab: 'repair', grade: 0, option: option.id })]);
  return list;
}

/** Every [sentence, ...sources] on the page. */
function lines() {
  const list = [];
  for (const injury of INJURIES) {
    list.push([`${injury.id} line`, injury.line]);
    for (const g of injury.grades) list.push([`${injury.id} grade ${g.name}`, g.say]);
    for (const [key, fact] of Object.entries(injury.facts)) for (const line of linesOf(fact)) list.push([`${injury.id} ${key}`, line]);
    for (const [name, clip] of clips(injury)) for (const step of clip.steps) list.push([`${name}: ${step.title}`, step.say]);
  }
  for (const [id, { job }] of Object.entries(STRUCTURES)) list.push([`structure ${id}`, job]);
  for (const view of VIEWS) for (const line of linesOfView(view)) list.push([`view ${view.id}`, line]);
  for (const [id, { how, worth }] of Object.entries(EXAMS)) list.push([`exam ${id}`, how], [`exam ${id} worth`, worth]);
  return list;
}

test('there are 17 injuries in three groups', () => {
  assert.equal(INJURIES.length, 17);
  assert.equal(new Set(INJURIES.map((i) => i.id)).size, 17);
  for (const injury of INJURIES) assert.ok(GROUPS.includes(injury.group), injury.id);
});

test('every medical sentence names at least one real source', () => {
  for (const [name, line] of lines()) {
    assert.ok(Array.isArray(line) && line.length > 1, `${name} has no source`);
    const [text, ...ids] = line;
    assert.ok(text.length > 10 && /[.?]$/.test(text), `${name}: ${text}`);
    for (const id of ids) assert.ok(SOURCES[id], `${name} cites ${id}`);
    assert.equal(new Set(ids).size, ids.length, name);
  }
});

test('every source is used, complete and linked over https', () => {
  const used = new Set(lines().flatMap(([, line]) => line.slice(1)));
  // Attachment points for the drawn ligaments are cited in the Drawn card.
  for (const id of read('src/view/app.js').match(/cite\(\$\('drawn-refs'\), \[(.*?)\]/)[1].match(/\w+/g)) used.add(id);
  for (const [id, s] of Object.entries(SOURCES)) {
    assert.ok(used.has(id), `${id} is never cited`);
    assert.ok(s.title && s.by && /^https:\/\//.test(s.url), id);
    assert.ok(['page', 'abstract', 'full text'].includes(s.read), id);
  }
});

test('captions stay short enough to read while it moves', () => {
  for (const [name, [text]] of lines()) assert.ok(text.length <= 190, `${name} is ${text.length} characters`);
});

test('every clip uses known poses, states, views and bones, and stays finite', () => {
  for (const injury of INJURIES) {
    for (const [name, clip] of clips(injury)) {
      assert.ok(clip.steps.length >= 2, name);
      const ends = marksOf(clip);
      assert.ok(Math.abs(ends.at(-1) - 1) < 1e-9, name);
      for (const s of [clip.start ?? {}, ...clip.steps]) {
        for (const key of Object.keys(s.pose ?? {})) assert.ok(key in REST, `${name} pose ${key}`);
        for (const [key, value] of Object.entries(s.state ?? {})) {
          assert.ok(STATES.includes(key), `${name} state ${key}`);
          assert.ok(value >= 0 && value <= 1, `${name} ${key} ${value}`);
        }
        for (const { key } of [].concat(s.sway ?? [])) assert.ok(key in REST, `${name} sway ${key}`);
        if (s.view) assert.ok(SPOTS.includes(s.view.at) && s.view.size >= 6 && s.view.size <= 130, `${name} view ${s.view.at}`);
      }
      assert.ok(clip.steps[0].view, `${name} opens with a view`);
      for (let i = 0; i <= 24; i++) {
        const m = moment(clip, i / 24);
        for (const matrix of Object.values(solve(m.pose, marks, m.held))) assert.ok(matrix.every(Number.isFinite), name);
      }
    }
  }
});

test('joints stay inside human range', () => {
  const range = { hip: [-25, 125], knee: [0, 135], ankle: [-50, 48], invert: [-25, 40], valgus: [-14, 15], shinTurn: [-15, 15], footTurn: [-5, 22], shinForward: [-1.7, 1.7], kneecapOut: [0, 5] };
  for (const injury of INJURIES) {
    for (const [name, clip] of clips(injury)) {
      for (let i = 0; i <= 60; i++) {
        const { pose } = moment(clip, i / 60);
        for (const [key, [low, high]] of Object.entries(range)) assert.ok((pose[key] ?? 0) >= low - 1e-6 && (pose[key] ?? 0) <= high + 1e-6, `${name} ${key} ${pose[key]}`);
      }
    }
  }
});

test('a higher grade never looks milder', () => {
  for (const injury of INJURIES) {
    if (injury.control && injury.control !== 'Type') continue;
    injury.grades.reduce((a, b) => {
      for (const key of ['torn', 'loose', 'swell']) assert.ok(b[key] >= a[key], `${injury.id} ${key}`);
      return b;
    });
  }
});

test('the numbers taken from studies reach the bones', () => {
  const acl = INJURIES.find((i) => i.id === 'acl');
  const clip = clipFor(acl, { tab: 'happens', grade: 2 });
  assert.equal(clip.steps[0].pose.knee, 23);
  assert.deepEqual([clip.steps[1].pose.knee, clip.steps[1].pose.valgus, clip.steps[1].pose.shinTurn], [23 + 24, 12, 8]);
  assert.equal(clip.steps[2].pose.shinTurn, 8 - 17);
});

test('injuries point at real parts, swelling and glass', () => {
  const known = new Set([...data.parts.map((p) => p.id), ...Object.keys(ropes)]);
  const wet = swellingSites(marks, ropes);
  for (const injury of INJURIES) {
    for (const id of [injury.part, ...(injury.also ?? []), ...injury.ghost, ...(injury.clear ?? [])]) assert.ok(known.has(id), `${injury.id} ${id}`);
    assert.ok(wet[injury.swell], `${injury.id} ${injury.swell}`);
    assert.ok(wet[injury.swell].length <= 4);
    assert.ok(injury.grades[injury.grade]);
    for (const [grade] of injury.grades.entries()) assert.ok(still(injury, grade).state);
    for (const key of ['feels', 'recovery', 'surgery', 'prevent', injury.id === 'achilles-sore' ? 'urgent' : 'court']) assert.ok(injury.facts[key], `${injury.id} ${key}`);
  }
  assert.equal(TABS.length, 4);
});

test('the warnings that matter most are on the page', () => {
  const facts = Object.fromEntries(INJURIES.map((i) => [i.id, i.facts]));
  const warns = (id, words) => assert.ok(linesOf(facts[id].urgent).some(([text]) => words.test(text)), `${id} ${words}`);
  warns('kneecap', /emergency room/);
  for (const id of ['acl', 'calf', 'achilles']) { warns(id, /blood clot/); warns(id, /call 911/); }
  for (const id of ['acl', 'pcl', 'lcl']) warns(id, /artery/);
  for (const id of ['quad', 'calf', 'shin']) warns(id, /compartment syndrome/);
  warns('achilles', /still walk/);
  warns('patellar', /cannot straighten/);
  assert.match(facts.achilles.risk[0], /antibiotics.*steroid/);
  assert.match(facts.patellar.risk[0], /[Ss]teroid/);
  for (const injury of INJURIES) assert.equal(Boolean(injury.repair.options), Boolean(injury.repair.choice), `${injury.id} names its choice`);
});

test('every repair that can be an operation says when to call the surgeon', () => {
  let count = 0;
  for (const injury of INJURIES) {
    const operated = clips(injury).filter(([name]) => name.includes(' repair ')).some(([, clip]) => clip.steps.some((step) => /Surgery/.test(step.title) || ['tunnel', 'fix', 'stitch', 'trim', 'graft'].some((tool) => step.state?.[tool])));
    if (!operated) continue;
    count++;
    assert.ok(linesOf(injury.facts.urgent).some(([text]) => /fever.*call to the surgeon/.test(text)), injury.id);
  }
  assert.ok(count >= 12, String(count));
});

test('the shin sags toward the floor, with the patient face up', () => {
  const pcl = INJURIES.find((i) => i.id === 'pcl');
  const clip = clipFor(pcl, { tab: 'test', grade: 2 });
  const [sag] = clip.steps;
  const at = (pose, part, point) => apply(solve(pose, marks, clip.held)[part], point);
  const flat = { ...clip.start.pose, ...sag.pose, shinForward: 0 };
  const top = marks.jointLine;
  assert.ok(at({ ...flat, shinForward: sag.pose.shinForward }, 'tibia', top)[1] < at(flat, 'tibia', top)[1] - 0.3, 'gravity pulls it down');
  assert.ok(at(flat, 'femur', top)[1] > at(flat, 'femur', marks.hip)[1] + 10, 'the knee is up');
  assert.ok(at(flat, 'tibia', top)[1] > at(flat, 'tibia', marks.ankleCenter)[1] + 10, 'the foot is down');
  const front = [top[0], top[1] + 20, top[2]];
  assert.ok(at(flat, 'femur', [front[0], front[1], front[2] + 5])[1] > at(flat, 'femur', front)[1], 'the front of the thigh faces up');
});

test('the calf squeeze and the foot are both in the picture', () => {
  const achilles = INJURIES.find((i) => i.id === 'achilles');
  const [squeeze] = clipFor(achilles, { tab: 'test', grade: 1 }).steps;
  assert.equal(squeeze.view.at, 'shin');
  const middle = marks.shinEdge[1];
  const [, calf] = read('src/view/scene/props.js').match(/  achilles\(option\) \{\s+press\.call\(this, (-\d+)\)/);
  for (const y of [Number(calf), marks.sole[1]]) assert.ok(Math.abs(y - middle) < squeeze.view.size / 2, `${y} against ${middle}`);
});

test('the sore spot follows the grade', () => {
  const sore = INJURIES.find((i) => i.id === 'achilles-sore');
  const spots = sore.grades.map((_, grade) => clipFor(sore, { tab: 'test', grade }).steps[0].view.at);
  assert.deepEqual(spots, ['achilles', 'achillesHeel']);
});
