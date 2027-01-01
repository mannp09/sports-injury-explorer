// The strands of a ligament that lie inside a thin slice. The same strands the
// 3D leg draws, so a tear looks the same in both pictures.

import { SEGMENTS } from './pose.js';
import { carry, fray, noise, snap, strands, stump, taut } from './fibers.js';
import { dot, sub } from './rigid.js';

const RINGS = 12;

/** How each ligament is laid out. Shared by the 3D leg and the flat pictures. */
export const ROPES = {
  acl: { count: 120 }, pcl: { count: 120 }, mcl: { count: 130, site: 0.32, recoil: 0.14 }, lcl: { count: 90, recoil: 0.2 },
  patellarTendon: { kind: 'tendon', straight: true, count: 150, site: 0.12, recoil: 0.12, scatter: 0.05 },
  atfl: { count: 80 }, cfl: { count: 70 }, ptfl: { count: 46 }, aitfl: { count: 80 }, pitfl: { count: 60 },
  deltoidFront: { count: 50 }, deltoidMiddle: { count: 60 }, deltoidBack: { count: 50 },
  mpfl: { count: 90, site: 0.16 },
  achilles: { kind: 'tendon', count: 190, site: 0.68, scatter: 0.05, recoil: 0.16 },
  bicepsFemoris: { kind: 'muscle', count: 460, site: 0.36, scatter: 0.035, recoil: 0.16 },
  rectusFemoris: { kind: 'muscle', count: 460, site: 0.52, scatter: 0.035, recoil: 0.16 },
  gastrocMedial: { kind: 'muscle', count: 460, site: 0.7, scatter: 0.035, recoil: 0.16 },
};

const layouts = new Map();
function layout(name, rope) {
  if (!layouts.has(name)) {
    let width = 0;
    for (const r of rope.radius) width += r;
    width /= rope.radius.length;
    const { count } = ROPES[name];
    layouts.set(name, { list: strands(rope, count), width, thick: (width / Math.sqrt(count)) * 1.75 });
  }
  return layouts.get(name);
}

/**
 * @param state { torn, worn, site } as the 3D leg uses them
 * @returns posed strands: { lines: [x, y, z, ...][], thick, gaps: [x, y, z][] } where gaps are the torn spots
 */
export function weave(name, rope, motions, { torn = 0, worn = 0, site = ROPES[name].site ?? 0.5 } = {}) {
  const { kind = 'ligament', scatter = 0.09, recoil = 0.24, straight = kind === 'ligament' } = ROPES[name];
  const { list, width, thick } = layout(name, rope);
  const breaks = snap(list, torn, site, scatter);
  const pull = straight ? taut(rope.center, rope.weights, SEGMENTS, motions) : new Float32Array(rope.center.length);
  const lines = [];
  const gaps = [];
  for (const strand of list) {
    const { broken, at } = breaks[strand.seed];
    const path = carry(strand.points, rope.weights, SEGMENTS, motions);
    for (let i = 0; i < path.length; i++) path[i] += pull[i];
    const point = (u) => {
      const f = Math.min(rope.slices - 1.0001, Math.max(0, u * (rope.slices - 1)));
      const i = Math.floor(f) * 3;
      const k = f - Math.floor(f);
      return [0, 1, 2].map((c) => path[i + c] + (path[i + 3 + c] - path[i + c]) * k);
    };
    const swell = (u, p) => {
      if (!worn) return p;
      const bump = worn * Math.exp(-(((u - site) / 0.14) ** 2)) * 0.35 * strand.out;
      const c = Math.round(u * (rope.slices - 1)) * 3;
      return p.map((v, k) => v + (rope.u[c + k] * Math.cos(strand.angle) + rope.v[c + k] * Math.sin(strand.angle)) * bump * width * 1.75);
    };
    const gone = recoil * (0.7 + 0.6 * noise(strand.seed, 6));
    const spin = noise(strand.seed, 4) * 6.283;
    const reach = (0.35 + noise(strand.seed, 5)) * width * 0.95;
    for (let half = 0; half < 2; half++) {
      const line = [];
      for (let r = 0; r < RINGS; r++) {
        const t = r / (RINGS - 1);
        const u = broken ? stump(at, broken, gone, half, t) : (half + t) / 2;
        const p = swell(u, point(u));
        const loose = broken ? fray(t, half, broken) * reach : 0;
        line.push(p[0] + Math.cos(spin) * loose, p[1] - loose * 0.2, p[2] + Math.sin(spin) * loose);
      }
      lines.push(line);
    }
    if (broken > 0.5) gaps.push(point(at));
  }
  return { lines, thick, width, gaps };
}

/** The parts of each strand within `half` a slice of the frame, flattened onto it: [x1, y1, x2, y2, ...] */
export function within({ lines }, { center, normal, right, up }, half) {
  const out = [];
  for (const line of lines) {
    for (let i = 3; i < line.length; i += 3) {
      const a = sub([line[i - 3], line[i - 2], line[i - 1]], center);
      const b = sub([line[i], line[i + 1], line[i + 2]], center);
      const [da, db] = [dot(a, normal), dot(b, normal)];
      if ((da > half && db > half) || (da < -half && db < -half)) continue;
      // Trim the piece to the slice.
      const at = (limit) => (limit - da) / (db - da || 1e-9);
      const [t0, t1] = [at(-half), at(half)].sort((x, y) => x - y);
      const from = Math.max(0, t0);
      const to = Math.min(1, t1);
      const p = (t) => a.map((v, k) => v + (b[k] - v) * t);
      const [q, r] = [p(from), p(to)];
      out.push(dot(q, right), dot(q, up), dot(r, right), dot(r, up));
    }
  }
  return out;
}
