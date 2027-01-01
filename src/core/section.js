// A flat cut through the posed leg. This is what an MRI picture shows: the
// outline of every part the slice passes through, in picture coordinates.
//
// A frame is { center, right, up, normal, size }. `normal` points at the reader,
// so `right` is the right side of the screen. Units are centimeters.

import { add, cross, dot, scale, sub, unit } from './rigid.js';

/** @param normal toward the reader. @param up roughly up, squared off here. */
export function frameOf(center, normal, up, size) {
  const n = unit(normal);
  const u = unit(sub(up, scale(n, dot(up, n))));
  return { center, normal: n, up: u, right: cross(u, n), size };
}

export const toPicture = ({ center, right, up }, point) => {
  const d = sub(point, center);
  return [dot(d, right), dot(d, up)];
};
export const fromPicture = ({ center, right, up }, [x, y]) => add(center, add(scale(right, x), scale(up, y)));
export const depthOf = ({ center, normal }, point) => dot(sub(point, center), normal);

/** The same slice moved along the line of sight. */
export const slide = (frame, by) => ({ ...frame, center: add(frame.center, scale(frame.normal, by)) });

const NAMES = [['Inner', 'Outer'], ['Foot', 'Head'], ['Back', 'Front']];
const LATIN = [['medial', 'lateral'], ['inferior', 'superior'], ['posterior', 'anterior']];

/** Which way is which on the screen, read from the frame itself. This is a left leg: +X is lateral. */
export function sidesOf({ right, up }) {
  const name = (v) => {
    const axis = v.map(Math.abs).indexOf(Math.max(...v.map(Math.abs)));
    const plus = v[axis] > 0 ? 1 : 0;
    return { name: NAMES[axis][plus], latin: LATIN[axis][plus] };
  };
  return { left: name(scale(right, -1)), right: name(right), top: name(up), bottom: name(scale(up, -1)) };
}

/** Vertices carried along by the bones, the same way the graphics card does it. */
export function posed({ position, bone, weight }, matrices, out = new Float32Array(position.length)) {
  for (let i = 0, p = 0, w = 0; p < position.length; i++, p += 3, w += 4) {
    const px = position[p]; const py = position[p + 1]; const pz = position[p + 2];
    let x = 0; let y = 0; let z = 0; let sum = 0;
    for (let k = 0; k < 4; k++) {
      const share = weight[w + k];
      if (!share) continue;
      const m = matrices[bone[w + k]];
      sum += share;
      x += share * (m[0] * px + m[1] * py + m[2] * pz + m[3]);
      y += share * (m[4] * px + m[5] * py + m[6] * pz + m[7]);
      z += share * (m[8] * px + m[9] * py + m[10] * pz + m[11]);
    }
    out[p] = x / sum; out[p + 1] = y / sum; out[p + 2] = z / sum;
  }
  return out;
}

/**
 * Where a surface crosses the frame.
 * @param extra two bytes per vertex, carried along to the outline
 * @returns loops { points: [x, y, ...], extra: [u, v, ...] }
 */
export function cut(position, index, frame, extra) {
  const { center, normal, right, up } = frame;
  const base = dot(center, normal);
  const n = position.length / 3;
  const height = new Float32Array(n);
  for (let i = 0; i < n; i++) height[i] = position[i * 3] * normal[0] + position[i * 3 + 1] * normal[1] + position[i * 3 + 2] * normal[2] - base || 1e-7;

  // Every crossing is a point on an edge of the mesh. Points in the same place are one point.
  const seen = new Map();
  const spots = [];
  const cross2 = (a, b) => {
    const t = height[a] / (height[a] - height[b]);
    const mix = (k) => position[a * 3 + k] + (position[b * 3 + k] - position[a * 3 + k]) * t - center[k];
    const [dx, dy, dz] = [mix(0), mix(1), mix(2)];
    const x = dx * right[0] + dy * right[1] + dz * right[2];
    const y = dx * up[0] + dy * up[1] + dz * up[2];
    const key = `${Math.round(x * 2000)},${Math.round(y * 2000)}`;
    let id = seen.get(key);
    if (id === undefined) {
      id = spots.length;
      seen.set(key, id);
      const e = (k) => (extra ? (extra[a * 2 + k] + (extra[b * 2 + k] - extra[a * 2 + k]) * t) / 255 : 0);
      spots.push({ x, y, u: e(0), v: e(1), links: [] });
    }
    return id;
  };
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i], index[i + 1], index[i + 2]];
    const [pa, pb, pc] = [height[a] > 0, height[b] > 0, height[c] > 0];
    if (pa === pb && pb === pc) continue;
    const ends = [];
    if (pa !== pb) ends.push(cross2(a, b));
    if (pb !== pc) ends.push(cross2(b, c));
    if (pc !== pa) ends.push(cross2(c, a));
    if (ends[0] === ends[1]) continue;
    spots[ends[0]].links.push(ends[1]);
    spots[ends[1]].links.push(ends[0]);
  }

  // Walk from point to point. Loose ends come first, so an open run is walked from end to end.
  const runs = [];
  const used = new Set();
  const free = (at) => spots[at].links.findIndex((next) => !used.has(at < next ? at * 1e6 + next : next * 1e6 + at));
  const order = [...spots.keys()].sort((a, b) => (spots[b].links.length % 2) - (spots[a].links.length % 2));
  for (const start of order) {
    while (free(start) >= 0) {
      const run = [start];
      for (let at = start, k = free(at); k >= 0; k = free(at)) {
        const next = spots[at].links[k];
        used.add(at < next ? at * 1e6 + next : next * 1e6 + at);
        run.push(next);
        at = next;
        if (at === start) break;
      }
      runs.push(run);
    }
  }
  const loops = [];
  const open = [];
  for (const run of runs) (run[0] === run.at(-1) ? loops : open).push(run);
  // A scan has seams and an open top. Each loose end is joined to the nearest other one.
  const gap = (a, b) => Math.hypot(spots[a].x - spots[b].x, spots[a].y - spots[b].y);
  while (open.length) {
    let run = open.pop();
    for (;;) {
      let best = { far: gap(run[0], run.at(-1)), i: -1 };
      open.forEach((other, i) => {
        for (const flip of [false, true]) {
          const far = gap(run.at(-1), flip ? other.at(-1) : other[0]);
          if (far < best.far) best = { far, i, flip };
        }
      });
      if (best.i < 0) break;
      const [other] = open.splice(best.i, 1);
      run = run.concat(best.flip ? other.reverse() : other);
    }
    loops.push(run);
  }
  return loops.filter((run) => run.length > 3).map((run) => ({ points: run.flatMap((i) => [spots[i].x, spots[i].y]), extra: run.flatMap((i) => [spots[i].u, spots[i].v]) }));
}

export function areaOf({ points }) {
  let sum = 0;
  for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) sum += points[j] * points[i + 1] - points[i] * points[j + 1];
  return Math.abs(sum / 2);
}

/** Even-odd, so a hole is not inside. */
export function inside(loops, x, y) {
  let odd = false;
  for (const { points: p } of loops) {
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) odd = !odd;
    }
  }
  return odd;
}

/** A point well inside the biggest outline that lies in the picture, for a label to point at. */
export function heart(loops, [w, h]) {
  const near = loops.filter(({ points: p }) => p.some((v, i) => i % 2 === 0 && Math.abs(v) < w / 2 && Math.abs(p[i + 1]) < h / 2));
  if (!near.length) return null;
  const big = near.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a));
  const box = [w / 2, -w / 2, h / 2, -h / 2];
  for (let i = 0; i < big.points.length; i += 2) {
    const x = Math.min(w / 2, Math.max(-w / 2, big.points[i]));
    const y = Math.min(h / 2, Math.max(-h / 2, big.points[i + 1]));
    box[0] = Math.min(box[0], x); box[1] = Math.max(box[1], x); box[2] = Math.min(box[2], y); box[3] = Math.max(box[3], y);
  }
  let best = null;
  for (let i = 1; i < 12; i++) {
    for (let j = 1; j < 12; j++) {
      const x = box[0] + ((box[1] - box[0]) * i) / 12;
      const y = box[2] + ((box[3] - box[2]) * j) / 12;
      if (!inside([big], x, y)) continue;
      let room = Math.min(w / 2 - Math.abs(x), h / 2 - Math.abs(y)) + 0.2;
      for (let k = 0; k < big.points.length; k += 2) room = Math.min(room, Math.hypot(big.points[k] - x, big.points[k + 1] - y));
      if (!best || room > best.room) best = { room, at: [x, y] };
    }
  }
  return best?.at ?? [big.points[0], big.points[1]];
}
