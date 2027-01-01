// The standard pictures, taken again without a page: does each one really go
// through what it names, and is every side where a doctor expects it?

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VIEWS } from '../src/content/views.js';
import { EXAMS, examPose } from '../src/content/exams.js';
import { INJURIES } from '../src/content/injuries.js';
import { SOURCES } from '../src/content/sources.js';
import { PLANES, posedLeg } from '../src/core/planes.js';
import { REST } from '../src/core/pose.js';
import { HALF, Scanner, expose, spotAt, spotOf, under } from '../src/core/scanner.js';
import { areaOf, cut, depthOf, frameOf, fromPicture, sidesOf, toPicture } from '../src/core/section.js';
import { dot } from '../src/core/rigid.js';
import { buffer, data } from './setup.js';

const scanner = new Scanner(data, buffer);
const view = (id) => VIEWS.find((v) => v.id === id);
const shots = {};
const take = (id, state = 'well') => (shots[`${id} ${state}`] ??= scanner.take(view(id), view(id).states.find((s) => s.id === state)?.shot));
const at = (picture, id) => {
  const spot = spotOf(picture, id);
  assert.ok(spot, `${id} is not in ${picture.view.id}`);
  return spot;
};
const spotFor = (picture, f) => (f.bone ? spotAt(picture, f.bone, f.at) : spotOf(picture, f.id));
const degrees = (a, b) => (Math.acos(Math.min(1, dot(a, b))) * 180) / Math.PI;

test('there are 18 standard views, each with its own plane, and they reach every injury', () => {
  assert.equal(VIEWS.length, 18);
  assert.deepEqual(VIEWS.map((v) => v.id).sort(), Object.keys(PLANES).sort());
  const injuries = INJURIES.map((i) => i.id);
  const reached = new Set();
  for (const v of VIEWS) {
    for (const id of [...v.injuries, ...v.states.flatMap((s) => s.injury ?? [])]) { assert.ok(injuries.includes(id), `${v.id} ${id}`); reached.add(id); }
    for (const id of v.tests) assert.ok(EXAMS[id], `${v.id} ${id}`);
    assert.equal(v.states[0].id, 'well', v.id);
  }
  for (const id of injuries) assert.ok(reached.has(id), `${id} has no view`);
  for (const id of Object.keys(EXAMS)) assert.ok(VIEWS.some((v) => v.tests.includes(id)), `${id} is never offered`);
});

test('every view has one reading, in the same shape', () => {
  const line = (l, name) => assert.ok(Array.isArray(l) && typeof l[0] === 'string' && l.length > 1, name);
  const list = (l, name, most) => { assert.ok(Array.isArray(l) && l.length >= 1 && l.length <= most, name); for (const x of l) line(x, name); };
  for (const v of VIEWS) {
    for (const old of ['what', 'use', 'how', 'order', 'check', 'change']) assert.ok(!(old in v), `${v.id} still has ${old}`);
    list(v.shows, `${v.id} shows`, 2);
    for (const key of ['take', 'when', 'flags', 'next']) list(v[key], `${v.id} ${key}`, 3);
    for (const [name, l] of [['hook', v.hook], ['normal', v.write.normal], ['finding', v.write.finding]]) line(l, `${v.id} ${name}`);
    assert.deepEqual(Object.keys(v.write), ['normal', 'finding'], v.id);
  }
});

test('each reading step asks a question and lights up a real label', () => {
  for (const v of VIEWS) {
    assert.ok(v.read.length >= 3 && v.read.length <= 6, v.id);
    const labels = v.find.map((f) => f.id ?? f.short);
    for (const { find, say } of v.read) {
      assert.ok(find === null || labels.includes(find), `${v.id} points at ${find}`);
      assert.match(say[0], /^[A-Z][^:?.]*: [^?]+\?/, `${v.id} ${say[0]}`);
    }
    assert.ok(v.read.some((r) => r.find), v.id);
  }
});

test('each measurement has a normal value, one that matters, and a source', () => {
  for (const v of VIEWS) {
    assert.ok(v.measure.length >= 1 && v.measure.length <= 4, v.id);
    for (const row of v.measure) {
      assert.deepEqual(Object.keys(row), ['name', 'normal', 'alarm', 'from'], `${v.id} ${row.name}`);
      for (const key of ['name', 'normal', 'alarm']) assert.ok(row[key] && !/\.$/.test(row[key]), `${v.id} ${row.name} ${key}`);
      assert.ok(row.from.length >= 1 && row.from.every((id) => SOURCES[id]), `${v.id} ${row.name}`);
    }
  }
});

test('every part a view lists is really in its picture, and its label points at it', () => {
  for (const v of VIEWS) {
    const picture = take(v.id);
    const [w, h] = picture.frame.size;
    for (const f of v.find) {
      const spot = spotFor(picture, f);
      assert.ok(spot && Math.abs(spot[0]) < w / 2 && Math.abs(spot[1]) < h / 2, `${v.id} ${f.id ?? f.name}`);
      if (f.id) assert.ok(under(picture, spot).some((hit) => hit.id === f.id), `${v.id}: the ${f.id} label misses`);
    }
  }
});

test('a label still has a place in every injured picture', () => {
  for (const v of VIEWS) for (const s of v.states) for (const f of v.find) assert.ok(spotFor(take(v.id, s.id), f), `${v.id} ${s.id} ${f.id ?? f.name}`);
});

test('sides are the right way round: front views have the outer side on the right, side views have the front on the left', () => {
  const edges = (id) => { const s = sidesOf(take(id).frame); return `${s.left.name} ${s.right.name}`; };
  for (const id of ['knee-front', 'knee-cap', 'knee-coronal', 'knee-axial', 'ankle-front', 'ankle-mortise', 'ankle-lateral', 'ankle-high', 'thigh-axial', 'calf-axial']) assert.equal(edges(id), 'Inner Outer', id);
  for (const id of ['knee-side', 'knee-acl', 'knee-pcl', 'knee-meniscus', 'knee-tendon', 'ankle-side', 'ankle-achilles']) assert.equal(edges(id), 'Front Back', id);
  // Looking down on the foot, the little toe side of a left foot is on the left.
  assert.equal(edges('foot-oblique'), 'Outer Inner');
  for (const id of ['knee-cap', 'knee-axial', 'ankle-lateral', 'ankle-high', 'thigh-axial', 'calf-axial']) assert.equal(sidesOf(take(id).frame).top.name, 'Front', id);
});

test('the parts themselves agree with the sides', () => {
  for (const id of ['knee-front', 'ankle-front', 'ankle-mortise', 'ankle-high', 'calf-axial']) assert.ok(at(take(id), 'fibula')[0] > at(take(id), 'tibia')[0], id);
  for (const id of ['knee-side', 'knee-acl', 'knee-tendon']) assert.ok(at(take(id), 'patella')[0] < at(take(id), 'femur')[0], id);
  const coronal = take('knee-coronal');
  // At the height of the joint: below it both straps follow the bone.
  const strap = (id) => { const { lines } = coronal.ropes.find((r) => r.id === id); return [...lines].filter((_, i) => i % 2 === 0); };
  assert.ok(Math.min(...strap('mcl')) < at(coronal, 'medialMeniscus')[0] - 0.5);
  assert.ok(at(coronal, 'medialMeniscus')[0] < at(coronal, 'lateralMeniscus')[0]);
  assert.ok(Math.max(...strap('lcl')) > at(coronal, 'lateralMeniscus')[0] + 0.5);
  const heel = take('ankle-achilles');
  assert.ok(at(heel, 'achilles')[0] > at(heel, 'tibia')[0] && at(heel, 'calcaneus')[1] < at(heel, 'talus')[1]);
  const thigh = take('thigh-axial');
  assert.ok(at(thigh, 'rectusFemoris')[1] > at(thigh, 'femur')[1] && at(thigh, 'bicepsFemoris')[1] < at(thigh, 'femur')[1]);
  assert.ok(at(thigh, 'vastusLateralis')[0] > at(thigh, 'adductors')[0]);
  const ankle = take('ankle-lateral');
  assert.ok(at(ankle, 'atfl')[1] > at(ankle, 'ptfl')[1]);
  const high = take('ankle-high');
  assert.ok(at(high, 'aitfl')[1] > at(high, 'pitfl')[1]);
});

test('each cruciate lies whole in its own slice and runs the right way', () => {
  for (const id of ['acl', 'pcl']) {
    const rope = take(`knee-${id}`).ropes.find((r) => r.id === id);
    const [top, bottom] = [rope.path.slice(0, 2), rope.path.slice(-2)];
    assert.ok(top[1] > bottom[1], `${id} starts on the femur`);
    // Front is on the left. The ACL comes down toward the front, the PCL toward the back.
    assert.ok(id === 'acl' ? bottom[0] < top[0] - 0.5 : bottom[0] > top[0] + 0.5, `${id} ${top} ${bottom}`);
    const { frame, motions } = take(`knee-${id}`);
    for (const u of [0, 1]) {
      const far = Math.abs(depthOf(frame, posedLeg(motions, data.marks, data.ropes).along(id, u)));
      assert.ok(far < HALF, `${id} ends ${far} cm from the slice`);
    }
  }
});

test('the mortise view turns the leg in by 10 to 25 degrees from the front view', () => {
  const [front, mortise] = ['ankle-front', 'ankle-mortise'].map((id) => take(id).frame.normal);
  const turn = degrees(front, mortise);
  assert.ok(turn > 10 && turn < 25, `${turn}`);
  // Turning the leg in brings the outer bump forward, so the reader looks from more to the outer side.
  assert.ok(mortise[0] > front[0]);
});

test('the meniscus is a bow tie near the inner edge and two triangles further in', () => {
  const pieces = (by) => scanner.take(view('knee-meniscus'), {}, by).parts.find((p) => p.id === 'medialMeniscus')?.loops.filter((l) => areaOf(l) > 0.05).length ?? 0;
  const seen = [-1, -0.5, 0, 0.5, 1].map(pieces);
  assert.ok(seen.includes(1) && seen.includes(2), seen.join(' '));
});

test('the outer wall of the groove stands higher than the inner one', () => {
  const femur = take('knee-axial').parts.find((p) => p.id === 'femur').loops.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a));
  const points = femur.points.flatMap((x, i, all) => (i % 2 ? [] : [[x, all[i + 1]]]));
  const middle = (Math.min(...points.map((p) => p[0])) + Math.max(...points.map((p) => p[0]))) / 2;
  const top = (side) => Math.max(...points.filter(([x]) => (x - middle) * side > 0.5).map((p) => p[1]));
  assert.ok(top(1) > top(-1), `${top(1)} ${top(-1)}`);
});

test('an injury changes the picture the way the page says', () => {
  const tibia = (s) => spotAt(take('knee-acl', s), 'tibia', [0, -2, 0])[0];
  assert.ok(tibia('torn') < tibia('well') - 0.3, 'without an ACL the tibia slides forward, to the left');
  assert.ok(at(take('knee-side', 'torn'), 'patella')[1] > at(take('knee-side'), 'patella')[1] + 1, 'the patella rides up');
  assert.ok(at(take('knee-cap', 'out'), 'patella')[0] > at(take('knee-cap'), 'patella')[0] + 1, 'the patella slides outward');
  const gap = (s) => at(take('ankle-mortise', s), 'fibula')[0] - at(take('ankle-mortise', s), 'tibia')[0];
  assert.ok(gap('high') > gap('well') + 0.1, 'the fibula moves away');
  for (const v of VIEWS) {
    for (const s of v.states.filter((x) => x.shot?.torn && v.kind === 'MRI')) {
      for (const [id, amount] of Object.entries(s.shot.torn)) assert.ok(take(v.id, s.id).ropes.some((r) => r.id === id && r.torn === amount), `${v.id} ${s.id} ${id}`);
    }
  }
});

test('the broken bone is darker along the break, and only there', () => {
  const [w, h] = [220, 165];
  const [well, jones] = ['well', 'jones'].map((s) => expose(take('foot-oblique', s), w, h));
  const changed = [...well].filter((v, i) => Math.abs(v - jones[i]) > 1e-4).length;
  assert.ok(changed > 3 && changed < w * h * 0.02, `${changed}`);
});

test('bone is brighter than soft tissue, and air is black', () => {
  const picture = take('knee-front');
  const [w, h] = [200, 150];
  const light = expose(picture, w, h);
  const read = ([x, y]) => light[Math.round((0.5 - y / picture.frame.size[1]) * h) * w + Math.round((x / picture.frame.size[0] + 0.5) * w)];
  assert.ok(read(at(picture, 'femur')) > read(spotAt(picture, 'femur', [-2.7, 6, -3])), 'bone over flesh');
  assert.equal(light[0], Math.min(...light));
});

test('a point goes to the picture and back to the same place on the slice', () => {
  for (const v of VIEWS) {
    const { frame } = take(v.id);
    for (const spot of [[0, 0], [3, -2], [-4.5, 5]]) {
      const back = toPicture(frame, fromPicture(frame, spot));
      assert.ok(Math.hypot(back[0] - spot[0], back[1] - spot[1]) < 1e-9, v.id);
    }
    assert.ok(Math.abs(dot(frame.right, frame.up)) < 1e-9 && Math.abs(dot(frame.up, frame.normal)) < 1e-9, v.id);
    // Right, up and toward the reader: never a mirror image.
    const turn = frame.right[0] * (frame.up[1] * frame.normal[2] - frame.up[2] * frame.normal[1]) - frame.right[1] * (frame.up[0] * frame.normal[2] - frame.up[2] * frame.normal[0]) + frame.right[2] * (frame.up[0] * frame.normal[1] - frame.up[1] * frame.normal[0]);
    assert.ok(Math.abs(turn - 1) < 1e-9, v.id);
  }
});

test('a cut through a box is its own outline', () => {
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [i & 1 ? 1 : -1, i & 2 ? 2 : -2, i & 4 ? 3 : -3]);
  const faces = [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5];
  const loops = cut(new Float32Array(corners), faces, frameOf([0, 0, 0.3], [0, 0, 1], [0, 1, 0], [10, 10]));
  assert.equal(loops.length, 1);
  assert.ok(Math.abs(areaOf(loops[0]) - 8) < 1e-5);
});

test('a slice can be moved to both ends and still cuts the leg', () => {
  for (const v of VIEWS.filter((x) => x.slab)) for (const by of [-v.slab, v.slab]) assert.ok(scanner.take(v, {}, by).parts.some((p) => p.layer === 'bone'), `${v.id} ${by}`);
});

test('the tests done by hand stay in human range, and a torn ligament lets the leg move further', () => {
  const range = { knee: [0, 135], ankle: [-50, 48], invert: [-25, 40], valgus: [-14, 15], shinTurn: [-15, 15], footTurn: [-5, 22], shinForward: [-1.7, 1.7], kneecapOut: [0, 5], kneecapUp: [0, 3], talusForward: [0, 1], spread: [0, 0.4] };
  for (const [id, exam] of Object.entries(EXAMS)) {
    for (const loose of [0, 1]) {
      for (let i = 0; i <= 10; i++) {
        for (const [key, value] of Object.entries(examPose(exam, loose, i / 10))) {
          assert.ok(key in REST && value >= range[key][0] - 1e-9 && value <= range[key][1] + 1e-9, `${id} ${key} ${value}`);
        }
      }
    }
  }
  const far = (id, key, loose) => Math.abs(examPose(EXAMS[id], loose, 1)[key]);
  for (const [id, key] of [['lachman', 'shinForward'], ['drawer', 'shinForward'], ['valgus30', 'valgus'], ['varus30', 'valgus'], ['anterior', 'talusForward'], ['tilt', 'invert'], ['glide', 'kneecapOut'], ['turnout', 'footTurn'], ['squeeze', 'spread']]) assert.ok(far(id, key, 1) > far(id, key, 0), id);
  assert.ok(examPose(EXAMS.lachman, 1, 1).shinForward > 0 && examPose(EXAMS.drawer, 1, 1).shinForward < 0, 'Lachman pulls forward, the posterior drawer pushes back');
  assert.ok(examPose(EXAMS.valgus30, 1, 1).valgus > 0 && examPose(EXAMS.varus30, 1, 1).valgus < 0);
  assert.ok(examPose(EXAMS.thompson, 0, 1).ankle < examPose(EXAMS.thompson, 1, 1).ankle - 15, 'a whole Achilles points the toes');
});
