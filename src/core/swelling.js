// Where fluid gathers, in rest coordinates: [x, y, z, radius] in centimeters.

import { add } from './rigid.js';

export function swellingSites(marks, ropes) {
  const at = (mark, dx, dy, dz, r) => [...add(marks[mark], [dx, dy, dz]), r];
  const on = (rope, u, dz, r) => {
    const s = Math.round(u * (ropes[rope].slices - 1)) * 3;
    return [ropes[rope].center[s], ropes[rope].center[s + 1], ropes[rope].center[s + 2] + dz, r];
  };
  return {
    none: [],
    knee: [at('patellaTop', 0, 2.6, 0, 4.4), at('patellaCenter', -4.4, -1.2, -1.6, 3.2), at('patellaCenter', 4.2, -1.2, -1.6, 3.2)],
    kneeInner: [at('epicondyleInner', -0.8, -1.2, 0.6, 3.8)],
    kneeOuter: [at('epicondyleOuter', 1, -1.2, 0.4, 3.6)],
    ankleOuter: [at('lateralMalleolus', 0.8, 0.2, 1.8, 3.0), at('lateralMalleolus', 1.2, -1.6, 4.6, 2.6), at('lateralMalleolus', 0.6, 2.6, -0.4, 2.4)],
    ankleHigh: [at('plafond', 1.8, 2.6, 2.6, 3.4)],
    achilles: [on('achilles', 0.7, 0, 3.6)],
    footOuter: [at('fifthBase', 0.6, 0.8, 1.6, 2.8)],
    hamstring: [on('bicepsFemoris', 0.36, -2, 7)],
    quad: [on('rectusFemoris', 0.56, 2, 7)],
    calf: [on('gastrocMedial', 0.68, -2, 5.6)],
  };
}
