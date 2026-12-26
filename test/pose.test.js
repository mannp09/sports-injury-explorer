// Directions are the easiest thing to get wrong in anatomy, so each one is
// checked by asking where a bone went. +X is lateral, +Y up, +Z anterior.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply, between, dot, multiply, invert, size, sub, turn } from '../src/core/rigid.js';
import { SEGMENTS, handover, mixPose, readKnee, solve } from '../src/core/pose.js';
import { carry, strain, taut } from '../src/core/fibers.js';
import { marks, mesh, ropes } from './setup.js';

const ANKLE = [-2.5, -38, -3.6];
const TOE = [1.5, -44.5, 8];
const at = (pose, segment, point, held = 'femur') => apply(solve(pose, marks, held)[segment], point);
const moved = (pose, segment, point, held) => sub(at(pose, segment, point, held), at({}, segment, point, held));

/** How much a ligament lengthens in a pose. */
function stretch(name, pose) {
  const rope = ropes[name];
  const motions = solve(pose, marks);
  const path = carry(rope.center, rope.weights, SEGMENTS, motions);
  const fix = taut(rope.center, rope.weights, SEGMENTS, motions);
  return strain(rope.center, path.map((v, i) => v + fix[i]));
}

test('at rest nothing moves', () => {
  for (const [name, m] of Object.entries(solve({}, marks))) {
    if (name === 'patella') continue;
    assert.ok(size(sub(apply(m, [1, 2, 3]), [1, 2, 3])) < 1e-9, name);
  }
  assert.ok(size(moved({}, 'patella', marks.patellaCenter)) < 1e-9);
});

test('bending the knee swings the foot backward', () => {
  assert.ok(moved({ knee: 60 }, 'tibia', ANKLE)[2] < -25);
  for (const knee of [0, 30, 90, 120]) assert.ok(Math.abs(readKnee(solve({ knee }, marks), marks).flexion - knee) < 2.5, `${knee}`);
});

test('flexing the hip lifts the thigh forward', () => {
  const p = moved({ hip: 50 }, 'femur', [0, 0, 0], 'pelvis');
  assert.ok(p[2] > 25 && p[1] > 5);
});

test('valgus sends the foot outward, varus inward', () => {
  assert.ok(moved({ valgus: 10 }, 'tibia', ANKLE)[0] > 5);
  assert.ok(moved({ valgus: -10 }, 'tibia', ANKLE)[0] < -5);
});

test('with the foot planted, valgus sends the knee inward', () => {
  assert.ok(moved({ valgus: 12, invert: 7 }, 'femur', [0, 0, 0], 'foot')[0] < -3);
});

test('inward shin turn points the toes inward', () => {
  assert.ok(moved({ shinTurn: 20 }, 'tibia', [0, -30, 10])[0] < -2);
});

test('ankle: positive lifts the toes, negative points them down', () => {
  assert.ok(moved({ ankle: 20 }, 'foot', TOE)[1] > 2);
  assert.ok(moved({ ankle: -30 }, 'foot', TOE)[1] < -4);
});

test('inversion turns the sole to face the other leg', () => {
  const down = turn(solve({ invert: 30 }, marks).foot, [0, -1, 0]);
  assert.ok(down[0] < -0.35, `sole faces ${down}`);
});

test('turning the foot out points the toes outward', () => {
  assert.ok(moved({ footTurn: 20 }, 'foot', TOE)[0] > 2);
});

test('a slide moves only the bone it names', () => {
  assert.ok(Math.abs(moved({ shinForward: 1 }, 'tibia', [0, -5, 0])[2] - 1) < 1e-9);
  assert.ok(moved({ talusForward: 0.8 }, 'talus', marks.ankleCenter)[2] > 0.79);
  assert.ok(moved({ spread: 0.4 }, 'fibula', marks.lateralMalleolus)[0] > 0.3);
  assert.ok(moved({ kneecapOut: 3 }, 'patella', marks.patellaCenter)[0] > 2.5);
  assert.ok(moved({ kneecapUp: 2 }, 'patella', marks.patellaCenter)[1] > 1.2);
});

test('the patellar tendon barely stretches as the knee bends', () => {
  const rest = between(marks.patellaTip, marks.tuberosity);
  for (const knee of [10, 45, 90]) {
    const m = solve({ knee }, marks);
    assert.ok(Math.abs(between(apply(m.patella, marks.patellaTip), apply(m.tibia, marks.tuberosity)) - rest) < 0.07 * rest, `${knee}`);
  }
});

test('the kneecap rides down as the knee bends', () => {
  assert.ok(at({ knee: 80 }, 'patella', marks.patellaCenter)[1] < marks.patellaCenter[1] - 2);
});

test('each ligament lengthens in the motion it resists, and not in the opposite one', () => {
  const pairs = [
    ['acl', { knee: 24, shinForward: 1 }, { knee: 24, shinForward: -1 }],
    ['pcl', { knee: 88, shinForward: -1 }, { knee: 88, shinForward: 1 }],
    ['mcl', { knee: 20, valgus: 8 }, { knee: 20, valgus: -8 }],
    ['lcl', { knee: 20, valgus: -8 }, { knee: 20, valgus: 8 }],
    ['atfl', { ankle: -30, invert: 25 }, { ankle: -30, invert: -20 }],
    ['cfl', { invert: 25 }, { invert: -20 }],
    ['deltoidMiddle', { invert: -20 }, { invert: 20 }],
    ['aitfl', { spread: 0.4 }, { spread: -0.1 }],
    ['pitfl', { spread: 0.4 }, { spread: -0.1 }],
    ['mpfl', { knee: 20, kneecapOut: 2 }, { knee: 20, kneecapOut: 0 }],
    ['achilles', { ankle: 25 }, { ankle: -25 }],
    ['bicepsFemoris', { hip: 60, knee: 10 }, { hip: 0, knee: 60 }],
    ['rectusFemoris', { hip: -15, knee: 80 }, { hip: 30, knee: 10 }],
  ];
  for (const [name, tight, slack] of pairs) {
    const a = stretch(name, tight);
    const b = stretch(name, slack);
    assert.ok(a > 0.01, `${name} should stretch, got ${a.toFixed(3)}`);
    assert.ok(a > b + 0.01, `${name}: ${a.toFixed(3)} against ${b.toFixed(3)}`);
  }
});

test('pointing the toes down loads the front ankle ligament', () => {
  assert.ok(stretch('atfl', { ankle: -25 }) > stretch('atfl', { ankle: 15 }));
});

test('the kneecap rides up or slides out without sinking into the femur', () => {
  // The front of the thigh bone, as the highest Z over each small square.
  const front = new Map();
  const key = (x, y) => `${Math.round(x * 4)},${Math.round(y * 4)}`;
  for (const id of ['femur', 'femoralCartilage']) {
    const { position: p, index } = mesh(id);
    for (let i = 0; i < index.length; i += 3) {
      for (let u = 0; u <= 5; u++) {
        for (let v = 0; v <= 5 - u; v++) {
          const share = [u / 5, v / 5, (5 - u - v) / 5];
          const at = [0, 1, 2].map((c) => share.reduce((sum, s, k) => sum + s * p[index[i + k] * 3 + c], 0));
          if (at[1] > -4 && at[1] < 16 && !(front.get(key(at[0], at[1])) > at[2])) front.set(key(at[0], at[1]), at[2]);
        }
      }
    }
  }
  const { position } = mesh('patella');
  const sunk = (pose) => {
    const m = solve(pose, marks).patella;
    let worst = 0;
    for (let i = 0; i < position.length; i += 3) {
      const [x, y, z] = apply(m, [position[i], position[i + 1], position[i + 2]]);
      worst = Math.max(worst, (front.get(key(x, y)) ?? -99) - z);
    }
    return worst;
  };
  for (const knee of [2, 12, 20]) for (const kneecapUp of [0.8, 1.8, 3.2]) assert.ok(sunk({ knee, kneecapUp }) < 0.2, `up ${kneecapUp} at ${knee}: ${sunk({ knee, kneecapUp })}`);
  for (const knee of [4, 16, 30]) for (const kneecapOut of [0.5, 1.5, 2.5, 3.5, 4.4]) assert.ok(sunk({ knee, kneecapOut }) < 0.2, `out ${kneecapOut} at ${knee}: ${sunk({ knee, kneecapOut })}`);
});

test('every motion is rigid', () => {
  const m = solve({ hip: 20, knee: 70, valgus: 8, shinTurn: 9, ankle: -20, invert: 24, footTurn: 6, kneecapOut: 2, lean: 10 }, marks, 'foot');
  for (const name of SEGMENTS) {
    const x = turn(m[name], [1, 0, 0]);
    const y = turn(m[name], [0, 1, 0]);
    assert.ok(Math.abs(size(x) - 1) < 1e-9 && Math.abs(dot(x, y)) < 1e-9, name);
  }
});

test('the held bone stays put, and a handover is smooth at both ends', () => {
  const pose = { knee: 60, hip: 20 };
  const foot = solve(pose, marks, 'foot').foot;
  assert.ok(size(sub(apply(foot, TOE), TOE)) < 1e-6);
  const near = (a, b) => size(sub(apply(a.femur, [1, 9, 2]), apply(b.femur, [1, 9, 2]))) < 1e-4;
  assert.ok(near(handover(pose, marks, 'pelvis', 'tibia', 0), solve(pose, marks, 'pelvis')));
  assert.ok(near(handover(pose, marks, 'pelvis', 'tibia', 1), solve(pose, marks, 'tibia')));
});

test('mixing two poses lands halfway', () => {
  assert.equal(mixPose({ knee: 10 }, { knee: 50, valgus: 4 }, 0.5).knee, 30);
  assert.equal(mixPose({ knee: 10 }, { knee: 50, valgus: 4 }, 0.5).valgus, 2);
  const m = solve({ knee: 33 }, marks);
  assert.ok(size(sub(apply(multiply(m.tibia, invert(m.tibia)), [1, 2, 3]), [1, 2, 3])) < 1e-9);
});
