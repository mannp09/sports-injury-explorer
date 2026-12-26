// The joints of a LEFT leg. Units are centimeters, origin at the knee.
//
//   +X  outward (lateral)     +Y  up     +Z  forward (anterior)
//
// Every sign in this file is checked in test/pose.test.js by asking where a
// bone ends up, not by trusting the comment beside it.

import { IDENTITY, add, apply, between, chain, invert, move, multiply, partway, rotate, scale, sub } from './rigid.js';

export const SEGMENTS = ['pelvis', 'femur', 'tibia', 'fibula', 'patella', 'talus', 'foot'];

const LATERAL = [1, 0, 0];
const UP = [0, 1, 0];
const FORWARD = [0, 0, 1];

/** Degrees, and centimeters where noted. Zero is the leg as it was scanned. */
export const REST = Object.freeze({
  hip: 0,          // thigh swings forward
  knee: 0,         // flexion
  valgus: 0,       // shin angles outward, so the knee caves inward. Negative is varus.
  shinTurn: 0,     // shin rotates inward under the thigh. Negative is outward.
  shinForward: 0,  // cm, shin slides forward under the thigh. Negative is backward.
  kneecapOut: 0,   // cm, kneecap slides outward
  kneecapUp: 0,    // cm, kneecap rides up once its tendon has let go
  ankle: 0,        // toes up (dorsiflexion). Negative is toes down.
  invert: 0,       // sole turns inward. Negative is eversion.
  footTurn: 0,     // foot turns outward inside the ankle mortise
  talusForward: 0, // cm, talus slides forward out of the mortise
  spread: 0,       // cm, fibula pushed away from the tibia at the ankle
  lean: 0,         // whole leg tips forward
  tip: 0,          // whole leg tips outward
  spin: 0,         // whole leg turns outward
  lift: 0,         // cm off the floor
});

export function mixPose(a, b, k) {
  const out = {};
  for (const key of Object.keys(REST)) {
    const from = a[key] ?? 0;
    out[key] = from + ((b[key] ?? 0) - from) * k;
  }
  return out;
}

/**
 * @param pose partial REST
 * @param marks landmarks measured on the bones (data/leg.json)
 * @param held the segment that stays put: the planted foot, or the femur under a clinician's hand
 * @returns {Record<string, number[]>} one rigid motion per segment, rest to posed
 */
export function solve(pose, marks, held = 'femur') {
  const p = { ...REST, ...pose };
  const pelvis = IDENTITY;
  const femur = rotate(LATERAL, -p.hip, marks.hip);

  const bend = rotate(marks.kneeAxis, p.knee, marks.kneeCenter);
  const cave = rotate(FORWARD, p.valgus, marks.jointLine);
  const twist = rotate(UP, -p.shinTurn, marks.jointLine);
  const tibia = chain(femur, bend, cave, twist, move([0, 0, p.shinForward]));

  const gap = rotate(UP, p.spread * 3, marks.fibulaHead);
  const fibula = chain(tibia, move([p.spread, 0, -p.spread * 0.25]), gap);

  // Turning, sliding and tilting in the ankle happen about the talus; rolling
  // the sole happens mostly in the joint below it.
  const hinge = rotate(marks.ankleAxis, -p.ankle, marks.ankleCenter);
  const out = rotate(UP, p.footTurn, marks.ankleCenter);
  const tilt = rotate(FORWARD, -p.invert * 0.42, marks.ankleCenter);
  const talus = chain(tibia, move([0, 0, p.talusForward]), hinge, out, tilt);
  const foot = multiply(talus, rotate(marks.subtalarAxis, -p.invert * 0.58, marks.subtalarCenter));

  const patella = multiply(femur, kneecap(p, marks, multiply(invert(femur), tibia)));

  const parts = { pelvis, femur, tibia, fibula, patella, talus, foot };
  const root = chain(
    move([0, p.lift, 0]),
    rotate(UP, p.spin, marks[held === 'foot' ? 'sole' : 'jointLine']),
    rotate(LATERAL, p.lean, marks[held === 'foot' ? 'sole' : 'jointLine']),
    rotate(FORWARD, -p.tip, marks[held === 'foot' ? 'sole' : 'jointLine']),
    invert(parts[held]),
  );
  for (const name of SEGMENTS) parts[name] = multiply(root, parts[name]);
  return parts;
}

/** The same pose while the leg is handed from one fixed bone to another. */
export function handover(pose, marks, before, after, k) {
  const now = solve(pose, marks, after);
  if (before === after || k >= 1) return now;
  const back = multiply(solve(pose, marks, before).femur, invert(now.femur));
  const shift = partway(back, 1 - k, apply(now.femur, marks.jointLine));
  for (const name of SEGMENTS) now[name] = multiply(shift, now[name]);
  return now;
}

// The kneecap rides an arc around the end of the femur. How far is set by its
// tendon, which barely stretches: bend the knee and the shin pulls it down.
function kneecap(p, marks, shin) {
  const length = between(marks.patellaTip, marks.tuberosity);
  const anchor = apply(shin, marks.tuberosity);
  const at = (angle) => rotate(LATERAL, angle, marks.grooveCenter);
  const reach = (angle) => between(apply(at(angle), marks.patellaTip), anchor);

  let low = -10;
  let high = Math.max(20, p.knee + 15);
  // More angle brings the tip nearer to the shin until the length matches.
  for (let i = 0; i < 26; i++) {
    const middle = (low + high) / 2;
    if (reach(middle) > length) low = middle; else high = middle;
  }
  const angle = (low + high) / 2;
  const arm = between(marks.patellaCenter, marks.grooveCenter);
  // Let go, it first rides back up the groove, then straight up the front of the femur.
  const groove = Math.min(p.kneecapUp, Math.max(0, angle) * (Math.PI / 180) * arm);
  const above = p.kneecapUp - groove;
  const seat = chain(move([0, above, 0]), at(angle - (groove / arm) * (180 / Math.PI)));
  if (!p.kneecapOut) return seat;

  // Sliding out, it climbs the lateral ridge, drops back behind it and tips.
  const center = apply(seat, marks.patellaCenter);
  const slide = add([p.kneecapOut, 0, 0], scale(FORWARD, 0.34 * p.kneecapOut - 0.029 * p.kneecapOut ** 3));
  return chain(move(slide), rotate(UP, p.kneecapOut * 9, center), seat);
}

/** Angles read back from the posed bones, for the tests and the readouts. */
export function readKnee(parts, marks) {
  const shin = multiply(invert(parts.femur), parts.tibia);
  const down = sub(apply(shin, add(marks.jointLine, [0, -10, 0])), apply(shin, marks.jointLine));
  const front = sub(apply(shin, add(marks.jointLine, [0, 0, 10])), apply(shin, marks.jointLine));
  const deg = 180 / Math.PI;
  return {
    flexion: Math.atan2(-down[2], -down[1]) * deg,
    footSide: down[0],
    toesSide: front[0],
    slide: sub(apply(shin, marks.jointLine), marks.jointLine),
  };
}
