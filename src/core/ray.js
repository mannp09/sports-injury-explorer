// Where a straight line leaves a bone. Used to place tunnels and buttons on
// the real surface instead of by eye.

import { add, cross, dot, scale, sub } from './rigid.js';

/** @returns the distances at which a ray crosses the mesh, nearest first */
export function crossings({ position, index }, from, direction) {
  const hits = [];
  const point = (i) => [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]];
  for (let i = 0; i < index.length; i += 3) {
    const a = point(index[i]);
    const e1 = sub(point(index[i + 1]), a);
    const e2 = sub(point(index[i + 2]), a);
    const p = cross(direction, e2);
    const det = dot(e1, p);
    if (Math.abs(det) < 1e-9) continue;
    const t = sub(from, a);
    const u = dot(t, p) / det;
    if (u < 0 || u > 1) continue;
    const q = cross(t, e1);
    const v = dot(direction, q) / det;
    if (v < 0 || u + v > 1) continue;
    const far = dot(e2, q) / det;
    if (far > 1e-4) hits.push(far);
  }
  return hits.sort((a, b) => a - b);
}

/** The last place the ray leaves the mesh. */
export function exit(mesh, from, direction) {
  const hits = crossings(mesh, from, direction);
  return hits.length ? add(from, scale(direction, hits[hits.length - 1])) : null;
}
