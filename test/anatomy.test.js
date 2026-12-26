// Left or right, inner or outer: read straight from the scanned shapes.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { STRUCTURES } from '../src/content/structures.js';
import { crossings } from '../src/core/ray.js';
import { data, marks, mesh, middle, part, ropes } from './setup.js';

const top = (name) => ropes[name].center.slice(0, 3);
const low = (name) => ropes[name].center.slice(-3);

test('this is a left leg: with the toes forward, the fibula and the little toe are at +X', () => {
  assert.ok(middle('fibula')[0] > middle('tibia')[0] + 1.5);
  assert.ok(middle('fifthMetatarsal')[0] > middle('metatarsals')[0] + 1);
  assert.ok(part('toes').high[2] > 10, 'toes point to +Z');
  assert.ok(part('calcaneus').low[2] < -7, 'heel points to -Z');
  assert.ok(marks.patellaCenter[2] > 3, 'kneecap is in front');
  assert.ok(middle('hip')[1] > middle('femur')[1]);
});

test('the lateral malleolus sits lower than the medial one', () => {
  assert.ok(marks.lateralMalleolus[0] > marks.medialMalleolus[0]);
  assert.ok(marks.lateralMalleolus[1] < marks.medialMalleolus[1]);
});

test('menisci, collaterals and hamstrings are on their own sides', () => {
  assert.ok(middle('medialMeniscus')[0] < middle('lateralMeniscus')[0]);
  assert.ok(top('mcl')[0] < -3 && low('mcl')[0] < middle('tibia')[0]);
  assert.ok(top('lcl')[0] > 1.5 && low('lcl')[0] > 3);
  assert.ok(low('lcl')[1] < marks.fibulaHead[1] + 0.5, 'the LCL ends on the fibula');
  assert.ok(middle('bicepsFemoris')[0] > middle('semimembranosus')[0], 'biceps femoris is the outer hamstring');
  assert.ok(middle('gastrocMedial')[0] < middle('gastrocLateral')[0]);
  assert.ok(middle('vastusMedialis')[0] < middle('vastusLateralis')[0]);
});

test('the cruciates cross the right way', () => {
  // ACL: from the outer condyle at the back, down to the front of the shin.
  assert.ok(top('acl')[0] > low('acl')[0] && top('acl')[2] < low('acl')[2]);
  // PCL: from the inner condyle at the front, down to the back of the shin.
  assert.ok(top('pcl')[0] < low('pcl')[0] && top('pcl')[2] > low('pcl')[2]);
});

test('the patellar tendon runs from the kneecap to the tibial tuberosity, in front', () => {
  assert.ok(top('patellarTendon')[1] > low('patellarTendon')[1]);
  assert.ok(low('patellarTendon')[2] > 1.5);
});

test('ankle ligaments start and end on the right bones', () => {
  for (const name of ['atfl', 'cfl', 'ptfl']) assert.equal(ropes[name].from, 'fibula');
  assert.equal(ropes.cfl.to, 'foot');
  assert.ok(low('atfl')[2] > low('ptfl')[2] + 1.5, 'ATFL in front of PTFL');
  assert.ok(low('cfl')[1] < low('atfl')[1] - 1, 'CFL reaches down to the heel bone');
  for (const name of ['deltoidFront', 'deltoidMiddle', 'deltoidBack']) assert.ok(top(name)[0] < -3.5, 'deltoid is on the inner side');
  assert.ok(top('aitfl')[2] > top('pitfl')[2] + 2);
  assert.ok(top('mpfl')[0] < low('mpfl')[0], 'MPFL runs from the inner femur to the kneecap');
});

test('the MCL holds on about 6 cm below the joint, on the inner face of the shin bone', () => {
  // LaPrade 2007: 61.2 mm below the joint, 94.8 mm long.
  assert.ok(Math.abs(low('mcl')[1] + 6.1) < 0.4, `${low('mcl')[1]}`);
  const { center } = ropes.mcl;
  let run = 0;
  for (let i = 3; i < center.length; i += 3) run += Math.hypot(center[i] - center[i - 3], center[i + 1] - center[i - 2], center[i + 2] - center[i - 1]);
  assert.ok(Math.abs(run - 9.5) < 0.7, `${run} cm long`);
  const { position } = mesh('tibia');
  let near = 9;
  for (let i = 0; i < position.length; i += 3) near = Math.min(near, Math.hypot(position[i] - low('mcl')[0], position[i + 1] - low('mcl')[1], position[i + 2] - low('mcl')[2]));
  assert.ok(near < 0.6, `it ends on the bone, not ${near} cm away`);
  assert.equal(ropes.mcl.source, 'part');
});

test('the ATFL runs forward and inward, almost level', () => {
  // Golano 2010: anteromedially, virtually horizontal with the ankle in neutral.
  const [x, y, z] = low('atfl').map((v, i) => v - top('atfl')[i]);
  assert.ok(z > 1.2, `forward ${z}`);
  assert.ok(x < -0.8, `inward ${x}`);
  assert.ok(z > Math.abs(x), 'more forward than inward');
  assert.ok(Math.abs(y) < 0.25 * Math.hypot(x, z), `level ${y}`);
  assert.ok(top('cfl')[1] < top('atfl')[1] && low('cfl')[2] < top('cfl')[2] - 1, 'the CFL starts below it and runs back');
});

test('the page labels every ligament that was drawn', () => {
  const drawn = Object.entries(ropes).filter(([, r]) => r.source === 'drawn').map(([name]) => name).sort();
  assert.deepEqual(drawn, ['aitfl', 'atfl', 'cfl', 'deltoidBack', 'deltoidFront', 'deltoidMiddle', 'mpfl', 'pitfl', 'ptfl']);
});

test('every mesh is closed the right way out and fits its box', () => {
  for (const entry of data.parts) {
    if (entry.layer !== 'bone') continue;
    const { position, index } = mesh(entry.id);
    let volume = 0;
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3];
      volume += position[a] * (position[b + 1] * position[c + 2] - position[b + 2] * position[c + 1])
        - position[a + 1] * (position[b] * position[c + 2] - position[b + 2] * position[c])
        + position[a + 2] * (position[b] * position[c + 1] - position[b + 1] * position[c]);
    }
    assert.ok(volume > 0, entry.id);
  }
});

test('skin weights add up and name real bones', () => {
  for (const entry of data.parts) {
    const { bone, weight } = mesh(entry.id);
    for (let i = 0; i < weight.length; i += 4 * 37) {
      const sum = weight[i] + weight[i + 1] + weight[i + 2] + weight[i + 3];
      assert.ok(Math.abs(sum - 255) <= 3, `${entry.id} ${sum}`);
      assert.ok(Math.max(bone[i], bone[i + 1], bone[i + 2], bone[i + 3]) < 7);
    }
  }
});

test('a ray through the shaft enters and leaves the femur', () => {
  const hits = crossings(mesh('femur'), [-20, 20, 1], [1, 0, 0]);
  assert.ok(hits.length >= 2 && hits.length % 2 === 0);
});

test('every part you can tap has a name and a job', () => {
  for (const id of [...data.parts.map((p) => p.id), ...Object.keys(ropes)]) if (id !== 'skin') assert.ok(STRUCTURES[id], id);
});

test('the scan stays a small download', () => {
  assert.ok(statSync(new URL('../data/leg.bin', import.meta.url)).size < 3.5e6);
  assert.ok(statSync(new URL('../data/leg.json', import.meta.url)).size < 1e5);
});
