// A shadow picture. For every pixel it adds up how much bone lies along the
// straight line from the X-ray tube to the film. The scan holds only the outer
// surface of each bone, so its dense shell is a fixed thickness and its inside
// is even.

import { cross, dot, sub } from './rigid.js';

/** Dense shell in centimeters, and how strongly the inside and the shell stop the beam. */
const SHELL = 0.12;
const INNER = 0.17;
const DENSE = 1.5;
const SOFT = 0.03;

/**
 * @param bodies [{ position, index, soft }] already posed
 * @param crack { body, center, normal, half } a gap in one of the bodies
 * @returns how much of the beam each pixel stops, row by row from the top
 */
export function shadow(bodies, frame, width, height, crack) {
  const { center, normal, right, up, size } = frame;
  const out = new Float32Array(width * height);
  const broken = crack ? new Float32Array(width * height) : null;
  const sx = width / size[0];
  const sy = height / size[1];
  // Along the beam, a gap this wide takes away this much bone.
  const slant = crack ? Math.max(0.12, Math.abs(dot(crack.normal, normal))) : 1;
  bodies.forEach(({ position, index, soft }, number) => {
    const n = position.length / 3;
    const X = new Float32Array(n); const Y = new Float32Array(n); const Z = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const dx = position[i * 3] - center[0]; const dy = position[i * 3 + 1] - center[1]; const dz = position[i * 3 + 2] - center[2];
      X[i] = (dx * right[0] + dy * right[1] + dz * right[2]) * sx + width / 2;
      Y[i] = height / 2 - (dx * up[0] + dy * up[1] + dz * up[2]) * sy;
      Z[i] = dx * normal[0] + dy * normal[1] + dz * normal[2];
    }
    const into = crack?.body === number ? broken : out;
    const mu = soft ? SOFT : INNER;
    const scale = (sx * sy) || 1;
    for (let t = 0; t < index.length; t += 3) {
      const a = index[t]; const b = index[t + 1]; const c = index[t + 2];
      const x0 = Math.max(0, Math.ceil(Math.min(X[a], X[b], X[c]) - 0.5)); const x1 = Math.min(width - 1, Math.floor(Math.max(X[a], X[b], X[c]) - 0.5));
      const y0 = Math.max(0, Math.ceil(Math.min(Y[a], Y[b], Y[c]) - 0.5)); const y1 = Math.min(height - 1, Math.floor(Math.max(Y[a], Y[b], Y[c]) - 0.5));
      if (x0 > x1 || y0 > y1) continue;
      const area = (X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a]);
      if (Math.abs(area) < 1e-9) continue;
      // Facing the reader adds its depth, facing away takes it off: what is left is the thickness.
      const sign = area < 0 ? 1 : -1;
      let wall = 0;
      if (!soft) {
        const e1x = (X[b] - X[a]) / sx; const e1y = (Y[b] - Y[a]) / sy; const e1z = Z[b] - Z[a];
        const e2x = (X[c] - X[a]) / sx; const e2y = (Y[c] - Y[a]) / sy; const e2z = Z[c] - Z[a];
        const nx = e1y * e2z - e1z * e2y; const ny = e1z * e2x - e1x * e2z; const nz = Math.abs(area / scale);
        wall = SHELL * Math.min(5, Math.hypot(nx, ny, nz) / nz) * (DENSE - INNER);
      }
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5; const py = y + 0.5;
          const w1 = ((px - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (py - Y[a])) / area;
          const w2 = ((X[b] - X[a]) * (py - Y[a]) - (px - X[a]) * (Y[b] - Y[a])) / area;
          if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue;
          into[y * width + x] += sign * mu * (Z[a] + w1 * (Z[b] - Z[a]) + w2 * (Z[c] - Z[a])) + wall;
        }
      }
    }
  });
  if (crack) {
    const middle = sub(crack.center, center);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = broken[y * width + x];
        if (value <= 0) continue;
        const px = (x + 0.5 - width / 2) / sx - dot(middle, right);
        const py = (height / 2 - y - 0.5) / sy - dot(middle, up);
        // Where this ray sits against the crack at the depth of its middle.
        const off = Math.abs(px * dot(right, crack.normal) + py * dot(up, crack.normal));
        const near = Math.hypot(px, py) < 1.6 ? 1 : 0;
        const open = near * Math.max(0, 1 - Math.max(0, off - crack.half) / (0.04 + slant * 0.25));
        out[y * width + x] += value * (1 - 0.85 * open);
      }
    }
  }
  return out;
}

/** Which bodies the ray through a picture point meets, nearest to the reader first: [{ number, depth }] */
export function struck(bodies, { center, normal, right, up }, [x, y]) {
  const hits = [];
  const from = [0, 1, 2].map((k) => center[k] + right[k] * x + up[k] * y);
  bodies.forEach(({ position: p, index, soft }, number) => {
    if (soft) return;
    let depth = -Infinity;
    for (let i = 0; i < index.length; i += 3) {
      const a = [p[index[i] * 3], p[index[i] * 3 + 1], p[index[i] * 3 + 2]];
      const b = [p[index[i + 1] * 3], p[index[i + 1] * 3 + 1], p[index[i + 1] * 3 + 2]];
      const c = [p[index[i + 2] * 3], p[index[i + 2] * 3 + 1], p[index[i + 2] * 3 + 2]];
      const t = meet(a, b, c, from, normal);
      if (t !== null && t > depth) depth = t;
    }
    if (depth > -Infinity) hits.push({ number, depth });
  });
  return hits.sort((a, b) => b.depth - a.depth);
}

/** How far along a line it meets a triangle, or null. */
export function meet(a, b, c, from, direction) {
  const e1 = sub(b, a);
  const e2 = sub(c, a);
  const p = cross(direction, e2);
  const det = dot(e1, p);
  if (Math.abs(det) < 1e-9) return null;
  const t = sub(from, a);
  const u = dot(t, p) / det;
  if (u < 0 || u > 1) return null;
  const q = cross(t, e1);
  const v = dot(direction, q) / det;
  return v < 0 || u + v > 1 ? null : dot(e2, q) / det;
}
