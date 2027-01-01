// Where each standard picture is taken. Every plane is found from bones and
// ligaments of this leg, the way a technologist lines it up on a patient.
//
// The planes follow the usual reading rules. Front views are seen from the
// front, side views have the front of the body on the left, and crosswise
// slices are seen from the foot end. This is a left leg, so in front views and
// crosswise slices its outer side is on the right of the screen.

import { apply, add, cross, dot, scale, sub, unit } from './rigid.js';
import { SEGMENTS } from './pose.js';
import { carry } from './fibers.js';
import { frameOf, fromPicture } from './section.js';

const UP = [0, 1, 0];
const FRONT = [0, 0, 1];
const OUTER = [1, 0, 0];
const FROM_FOOT = [0, -1, 0];
// Between the second and third toes, on the foot as scanned: where a foot points.
const FOREFOOT = [2, -43, 6];
/** The same plane with the picture moved along it, so what matters sits in the middle. */
const pan = (frame, x, y) => ({ ...frame, center: fromPicture(frame, [x, y]) });
const middle = (a, b) => scale(add(a, b), 0.5);
const flat = ([x, , z]) => unit([x, 0, z]);

/** The leg as posed: bone landmarks and points along a ligament. */
export function posedLeg(motions, marks, ropes) {
  const paths = {};
  const path = (name) => (paths[name] ??= carry(ropes[name].center, ropes[name].weights, SEGMENTS, motions));
  return {
    on: (bone, mark) => apply(motions[bone], typeof mark === 'string' ? marks[mark] : mark),
    /** @param u 0 at the first end of the ligament, 1 at the other */
    along(name, u) {
      const line = path(name);
      const i = Math.round(u * (line.length / 3 - 1)) * 3;
      return [line[i], line[i + 1], line[i + 2]];
    },
  };
}

/** From the side, tipped by as little as possible so that a line lies in the picture. */
function side(center, line, size) {
  const along = unit(line);
  return frameOf(center, sub(OUTER, scale(along, dot(OUTER, along))), UP, size);
}

/** From the foot end, tipped part of the way toward the plane that holds two short ligaments. */
function crosswise(center, [a, b], size, share) {
  const both = unit(cross(a, b));
  return frameOf(center, add(scale(both, both[1] > 0 ? -share : share), scale(FROM_FOOT, 1 - share)), FRONT, size);
}

// A cruciate bows a little. Halfway between its middle and the straight line from end to end, all of it is near the slice.
const bow = (leg, name) => middle(leg.along(name, 0.5), middle(leg.along(name, 0), leg.along(name, 1)));
const span = (leg, name, from = 0, to = 1) => sub(leg.along(name, from), leg.along(name, to));
/** The line through the two ankle bumps, inner to outer. */
const bumps = (leg) => sub(leg.on('fibula', 'lateralMalleolus'), leg.on('tibia', 'medialMalleolus'));
const pointing = (leg) => flat(sub(leg.on('foot', FOREFOOT), leg.on('foot', 'heelBack')));
// A true mortise view opens the side gaps of the ankle evenly. On this leg that is
// 12 degrees short of square to the line between the two bumps. The plain front view
// is 18 degrees back from there, and the beam rises 4 degrees to follow the joint line.
const facing = (leg, back) => {
  const [x, , z] = cross(flat(bumps(leg)), UP);
  const [turn, rise] = [Math.atan2(x, z) - (back * Math.PI) / 180, (-4 * Math.PI) / 180];
  return [Math.sin(turn) * Math.cos(rise), Math.sin(rise), Math.cos(turn) * Math.cos(rise)];
};
const joint = (leg, by) => add(leg.on('femur', 'jointLine'), by);
const ankle = (leg, by) => add(leg.on('talus', 'ankleCenter'), by);

// How far the foot is rolled for the oblique film. Picked to open up the base of the fifth metatarsal.
const ROLL = (40 * Math.PI) / 180;

/** @type {Record<string, (leg: ReturnType<typeof posedLeg>) => object>} */
export const PLANES = {
  // X-rays of the knee. The normal points at the reader, not always at the tube.
  'knee-front': (leg) => frameOf(joint(leg, [0.2, 1, 0]), FRONT, UP, [22, 16.5]),
  'knee-side': (leg) => frameOf(joint(leg, [0, 0.6, 1]), OUTER, UP, [22, 16.5]),
  // Knee bent 45 degrees. The beam comes from the head end, 30 degrees below level, and the reader looks back up it.
  'knee-cap': (leg) => {
    const beam = [0, -Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6)];
    return frameOf(add(leg.on('patella', 'patellaCenter'), [-0.2, 0, -2.6]), beam, FRONT, [16, 12]);
  },

  // MRI of the knee
  'knee-acl': (leg) => pan(side(bow(leg, 'acl'), span(leg, 'acl'), [20, 15]), 0.2, 0.4),
  'knee-pcl': (leg) => pan(side(bow(leg, 'pcl'), span(leg, 'pcl'), [20, 15]), -0.8, 0.4),
  'knee-tendon': (leg) => pan(side(leg.along('patellarTendon', 0.4), span(leg, 'patellarTendon'), [20, 15]), 4.4, 0.8),
  'knee-meniscus': (leg) => frameOf(joint(leg, [-3, 0.6, 0]), OUTER, UP, [20, 15]),
  // Turned about the long axis so the straps on both sides fit in one picture.
  'knee-coronal': (leg) => {
    const [inner, outer] = [leg.along('mcl', 0.45), leg.along('lcl', 0.5)];
    return frameOf(add(middle(inner, outer), [0, 0.9, 0]), cross(flat(sub(outer, inner)), UP), UP, [20, 15]);
  },
  'knee-axial': (leg) => frameOf(add(leg.on('patella', 'patellaCenter'), [0.4, -0.4, -4.6]), FROM_FOOT, FRONT, [20, 15]),

  // X-rays of the ankle and foot
  'ankle-front': (leg) => frameOf(ankle(leg, [0.6, 1, 0]), facing(leg, 30), UP, [18, 13.5]),
  'ankle-mortise': (leg) => frameOf(ankle(leg, [0.6, 1, 0]), facing(leg, 12), UP, [18, 13.5]),
  'ankle-side': (leg) => frameOf(ankle(leg, [0, 0, 2]), flat(bumps(leg)), UP, [22, 16.5]),
  'foot-oblique': (leg) => frameOf(leg.on('foot', [0.6, -42.4, 0.8]), [Math.sin(ROLL), Math.cos(ROLL), 0], pointing(leg), [22, 16.5]),

  // MRI of the ankle
  'ankle-lateral': (leg) => pan(crosswise(middle(leg.along('atfl', 0.5), leg.along('ptfl', 0.5)), [span(leg, 'atfl'), span(leg, 'ptfl')], [16, 12], 1), -1.2, 0.4),
  'ankle-high': (leg) => pan(crosswise(middle(leg.along('aitfl', 0.5), leg.along('pitfl', 0.5)), [span(leg, 'aitfl'), span(leg, 'pitfl')], [16, 12], 0.3), -1.6, -0.3),
  // Along the tendon and along the foot, so the heel and the ankle bone come into the same slice.
  'ankle-achilles': (leg) => pan(frameOf(leg.along('achilles', 0.74), cross(span(leg, 'achilles', 0.4, 0.9), pointing(leg)), UP, [24, 18]), -4.6, 0.6),

  // MRI of the thigh and calf
  'thigh-axial': (leg) => frameOf(add(leg.along('bicepsFemoris', 0.36), [-1.8, 0, 4.6]), FROM_FOOT, FRONT, [26, 19.5]),
  'calf-axial': (leg) => frameOf(add(leg.along('gastrocMedial', 0.7), [2.6, 0, 1.6]), FROM_FOOT, FRONT, [20, 15]),
};
