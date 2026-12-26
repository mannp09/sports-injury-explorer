// Rigid motions as 12 numbers: three rows of a rotation, each followed by its
// shift. Small enough to test by hand.

export const IDENTITY = Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);

export function multiply(a, b) {
  const out = new Array(12);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      out[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0);
    }
  }
  return out;
}

export const chain = (...list) => list.reduce(multiply);
export const move = ([x, y, z]) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];

export function apply(m, [x, y, z]) {
  return [
    m[0] * x + m[1] * y + m[2] * z + m[3],
    m[4] * x + m[5] * y + m[6] * z + m[7],
    m[8] * x + m[9] * y + m[10] * z + m[11],
  ];
}

/** The same turn without the shift, for directions. */
export const turn = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z];

export function invert(m) {
  const t = [m[3], m[7], m[11]];
  const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0];
  const s = turn(r, t);
  r[3] = -s[0]; r[7] = -s[1]; r[11] = -s[2];
  return r;
}

/** Right-handed turn of `degrees` about a line through `point`. */
export function rotate(axis, degrees, point = [0, 0, 0]) {
  const [x, y, z] = unit(axis);
  const a = (degrees * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const k = 1 - c;
  const m = [
    c + x * x * k, x * y * k - z * s, x * z * k + y * s, 0,
    y * x * k + z * s, c + y * y * k, y * z * k - x * s, 0,
    z * x * k - y * s, z * y * k + x * s, c + z * z * k, 0,
  ];
  const moved = turn(m, point);
  m[3] = point[0] - moved[0]; m[7] = point[1] - moved[1]; m[11] = point[2] - moved[2];
  return m;
}

/** Part of a rigid motion: 0 is none of it, 1 is all of it. `pivot` takes a straight path. */
export function partway(m, k, pivot) {
  const angle = Math.acos(Math.min(1, Math.max(-1, (m[0] + m[5] + m[10] - 1) / 2))) * (180 / Math.PI);
  const axis = [m[9] - m[6], m[2] - m[8], m[4] - m[1]];
  const spin = angle < 1e-4 ? IDENTITY : rotate(axis, angle * k, pivot);
  return multiply(move(scale(sub(apply(m, pivot), pivot), k)), spin);
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const size = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => scale(a, 1 / (size(a) || 1));
export const between = (a, b) => size(sub(a, b));
