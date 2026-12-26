// A ligament is a rope. This lays strands inside its real outline, then
// stretches, frays and snaps them one by one.

/** Repeatable 0..1 noise, so a tear looks the same every time you come back. */
export function noise(i, salt = 0) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * @param rope { slices, spokes, center[], u[], v[], radius[], weights[] } from data/leg.json:
 *   cross-sections along the ligament, each with an outline and the bones it follows
 */
export function strands(rope, count) {
  const { slices, spokes } = rope;
  const list = [];
  for (let i = 0; i < count; i++) {
    const out = Math.sqrt((i + 0.5) / count) * 0.94;
    const angle = i * 2.399963;
    const points = new Float32Array(slices * 3);
    for (let s = 0; s < slices; s++) {
      const spoke = ((angle / (2 * Math.PI)) % 1) * spokes;
      const a = Math.floor(spoke) % spokes;
      const b = (a + 1) % spokes;
      const mix = spoke - Math.floor(spoke);
      const r = out * (rope.radius[s * spokes + a] * (1 - mix) + rope.radius[s * spokes + b] * mix);
      const cos = Math.cos(angle) * r;
      const sin = Math.sin(angle) * r;
      for (let k = 0; k < 3; k++) points[s * 3 + k] = rope.center[s * 3 + k] + rope.u[s * 3 + k] * cos + rope.v[s * 3 + k] * sin;
    }
    list.push({ points, out, angle, seed: i });
  }
  return list;
}

/**
 * Which strands have snapped, and where. A tear starts on one side and works
 * across, with some scatter, so grade 2 leaves a real bridge of tissue.
 *
 * @param torn 0..1 share of the strands that are broken
 * @param site 0..1 where along the ligament the tear sits
 */
export function snap(list, torn, site = 0.5, scatter = 0.09, side = 0.6) {
  const order = list.map((s) => ({ s, rank: Math.cos(s.angle - side) * s.out * 0.5 + noise(s.seed, 1) * 0.42 }));
  order.sort((a, b) => a.rank - b.rank);
  const share = torn * list.length;
  const result = new Array(list.length);
  order.forEach(({ s }, i) => {
    // The strand that is breaking right now opens gradually.
    const broken = Math.min(1, Math.max(0, share - i));
    result[s.seed] = { broken, at: Math.min(0.94, Math.max(0.06, site + (noise(s.seed, 2) - 0.5) * 2 * scatter)) };
  });
  return result;
}

/**
 * One half of a snapped strand, as positions along the posed strand. The stump
 * recoils toward its bone.
 */
export function stump(at, broken, recoil, half, t) {
  const pull = recoil * broken * 0.5;
  return half === 0 ? t * Math.max(0.02, at - pull) : 1 - (1 - t) * Math.max(0.02, 1 - at - pull);
}

/** How much a frayed end spreads sideways, 0 at the bone and 1 at the tip. */
export const fray = (t, half, broken) => broken * smooth(0.45, 1, half === 0 ? t : 1 - t);

/** Rest length against posed length: 0.1 is ten percent longer. */
export function strain(rest, posed) {
  const run = (p) => {
    let sum = 0;
    for (let i = 3; i < p.length; i += 3) sum += Math.hypot(p[i] - p[i - 3], p[i + 1] - p[i - 2], p[i + 2] - p[i - 1]);
    return sum;
  };
  return run(posed) / run(rest) - 1;
}

/**
 * A ligament under load runs straight between its two bones. Following each
 * bone by weight alone would let it sag, so this finds how far every
 * cross-section has to move to sit back on that line. Any natural curve stays.
 */
export function taut(center, weights, segments, motions, out = new Float32Array(center.length)) {
  const last = center.length - 3;
  const line = new Float32Array(center.length);
  for (let i = 0; i <= last; i++) line[i] = center[i % 3] + (center[last + (i % 3)] - center[i % 3]) * (Math.floor(i / 3) / (last / 3));
  for (let k = 0; k < 3; k++) line[last + k] = center[last + k];
  carry(line, weights, segments, motions, out);
  const from = [out[0], out[1], out[2]];
  const to = [out[last], out[last + 1], out[last + 2]];
  for (let i = 0; i < center.length; i++) out[i] = from[i % 3] + (to[i % 3] - from[i % 3]) * (Math.floor(i / 3) / (last / 3)) - out[i];
  return out;
}

/** Carries rest points along with the bones they belong to. */
export function carry(points, weights, segments, motions, out = new Float32Array(points.length)) {
  const n = segments.length;
  for (let i = 0, p = 0; p < points.length; i++, p += 3) {
    let x = 0; let y = 0; let z = 0;
    for (let b = 0; b < n; b++) {
      const w = weights[i * n + b];
      if (!w) continue;
      const m = motions[segments[b]];
      const px = points[p]; const py = points[p + 1]; const pz = points[p + 2];
      x += w * (m[0] * px + m[1] * py + m[2] * pz + m[3]);
      y += w * (m[4] * px + m[5] * py + m[6] * pz + m[7]);
      z += w * (m[8] * px + m[9] * py + m[10] * pz + m[11]);
    }
    out[p] = x; out[p + 1] = y; out[p + 2] = z;
  }
  return out;
}
