// Takes a picture of the leg: a slice for an MRI, a shadow for an X-ray. No
// page and no canvas, so the tests can take the same pictures.

import { apply } from './rigid.js';
import { SEGMENTS, solve } from './pose.js';
import { PLANES, posedLeg } from './planes.js';
import { ROPES, weave, within } from './threads.js';
import { cut, heart, inside, posed, slide, toPicture } from './section.js';
import { shadow, struck } from './xray.js';
import { unpack } from './scan.js';
import { carry } from './fibers.js';

/** Half the thickness of a slice, in centimeters. Real knee slices are 4 mm or less. */
export const HALF = 0.2;
// Drawn from the scan while they are whole, and strand by strand once they are torn.
const BELLIES = ['bicepsFemoris', 'rectusFemoris', 'gastrocMedial', 'achilles'];
// The two scans overlap by a fifth of a millimeter where they were joined, at these heights.
// Too little to see on the leg, but an X-ray would count that bone twice and show a line.
const SEAMS = { femur: 7.48, tibia: -4.76, fibula: -4.86 };
const close = (position, seam) => position.map((v, i) => (i % 3 === 1 && Math.abs(v - seam) < 0.018 ? seam : v));
const HOLDS = { hip: 'pelvis', femur: 'femur', tibia: 'tibia', fibula: 'fibula', patella: 'patella', talus: 'talus' };
export const holder = (bone) => HOLDS[bone] ?? 'foot';

export class Scanner {
  constructor(data, buffer) {
    this.data = data;
    this.buffer = buffer;
    this.meshes = {};
    this.layer = Object.fromEntries(data.parts.map((p) => [p.id, p.layer]));
  }

  mesh(id) {
    if (!this.meshes[id]) {
      this.meshes[id] = unpack(this.data.parts.find((p) => p.id === id), this.buffer);
      if (SEAMS[id]) this.meshes[id].position = close(this.meshes[id].position, SEAMS[id]);
    }
    return this.meshes[id];
  }

  /** Where the picture is taken. The leg is healthy here, so an injury never moves the plane. */
  frame(view) {
    const { marks, ropes } = this.data;
    return PLANES[view.id](posedLeg(solve(view.pose ?? {}, marks, 'femur'), marks, ropes));
  }

  /**
   * @param shot { pose, torn, sore, crack, meniscus, bruises } on top of the pose the view asks for
   * @param by centimeters the slice is moved toward the reader
   */
  take(view, shot = {}, by = 0) {
    const { marks } = this.data;
    const motions = solve({ ...view.pose, ...shot.pose }, marks, 'femur');
    const matrices = SEGMENTS.map((name) => motions[name]);
    const frame = slide(this.frame(view), by);
    const picture = { view, shot, frame, motions, kind: view.kind };
    return view.kind === 'X-ray' ? { ...picture, ...this.film(view, shot, matrices, motions) } : { ...picture, ...this.slice(view, shot, frame, matrices, motions) };
  }

  slice(view, { torn = {}, sore }, frame, matrices, motions) {
    const parts = [];
    for (const { id, layer } of this.data.parts) {
      const mesh = this.mesh(id);
      const loops = cut(posed(mesh, matrices), mesh.index, frame, mesh.extra);
      if (loops.length) parts.push({ id, layer, loops });
    }
    const ropes = [];
    for (const [id, rope] of Object.entries(this.data.ropes)) {
      const amount = torn[id] ?? 0;
      if (BELLIES.includes(id) && !amount && sore?.rope !== id) continue;
      const woven = weave(id, rope, motions, { torn: amount });
      const lines = within(woven, frame, HALF);
      if (!lines.length) continue;
      const path = carry(rope.center, rope.weights, SEGMENTS, motions);
      const flat = [];
      for (let i = 0; i < path.length; i += 3) flat.push(...toPicture(frame, [path[i], path[i + 1], path[i + 2]]));
      ropes.push({ id, lines, path: flat, thick: woven.thick, width: woven.width, kind: ROPES[id].kind ?? 'ligament', torn: amount, gaps: woven.gaps.map((gap) => toPicture(frame, gap)) });
    }
    return { parts, ropes };
  }

  film(view, { crack }, matrices, motions) {
    const bodies = this.data.parts.filter(({ id, layer }) => (layer === 'bone' || layer === 'skin') && !view.beyond?.includes(id)).map(({ id, layer }) => {
      const mesh = this.mesh(id);
      return { id, position: posed(mesh, matrices), index: mesh.index, soft: layer === 'skin' };
    });
    const gap = crack && { body: bodies.findIndex((b) => b.id === crack.bone), center: apply(motions[holder(crack.bone)], crack.at), normal: crack.across, half: crack.half };
    return { bodies, gap };
  }
}

/** The brightness of an X-ray, row by row from the top. */
export const expose = ({ bodies, gap, frame }, width, height) => shadow(bodies, frame, width, height, gap);

/** What lies under a point of the picture, by id. */
export function under(picture, [x, y]) {
  if (picture.kind === 'X-ray') return struck(picture.bodies, picture.frame, [x, y]).map(({ number, depth }) => ({ id: picture.bodies[number].id, depth }));
  const found = [];
  for (const { id, lines, thick } of picture.ropes) {
    for (let i = 0; i < lines.length; i += 4) {
      if (away(lines, i, x, y) < Math.max(0.12, thick * 1.6)) { found.push({ id, depth: 0 }); break; }
    }
  }
  const order = { joint: 0, bone: 1, muscle: 2, skin: 3 };
  return [...found, ...picture.parts.filter(({ loops }) => inside(loops, x, y)).sort((a, b) => order[a.layer] - order[b.layer]).map(({ id }) => ({ id, depth: 0 }))];
}

function away(l, i, x, y) {
  const [dx, dy] = [l[i + 2] - l[i], l[i + 3] - l[i + 1]];
  const t = Math.min(1, Math.max(0, ((x - l[i]) * dx + (y - l[i + 1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(l[i] + dx * t - x, l[i + 1] + dy * t - y);
}

/** Where a label for this part should point, or null when the part is not in the picture. */
export function spotOf(picture, id) {
  const { frame } = picture;
  const [w, h] = [frame.size[0] * 0.94, frame.size[1] * 0.94];
  if (picture.kind === 'X-ray') {
    const body = picture.bodies.find((b) => b.id === id);
    if (!body) return null;
    const points = [];
    for (let i = 0; i < body.position.length; i += 3) {
      const [x, y] = toPicture(frame, [body.position[i], body.position[i + 1], body.position[i + 2]]);
      if (Math.abs(x) < w / 2 && Math.abs(y) < h / 2) points.push([x, y]);
    }
    if (!points.length) return null;
    const mean = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    // The middle of a row of bones can fall between two of them. Then take the nearest point with bone all around it.
    const hits = ([x, y]) => [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]].every(([dx, dy]) => struck([body], frame, [x + dx, y + dy]).length);
    if (hits(mean)) return mean;
    const far = (p) => Math.hypot(p[0] - mean[0], p[1] - mean[1]);
    return points.sort((a, b) => far(a) - far(b)).filter((p, i) => i % 12 === 0).slice(0, 60).find(hits) ?? mean;
  }
  const rope = picture.ropes.find((r) => r.id === id);
  if (rope) {
    // The middle of the piece that lies in the slice.
    let [sum, sx, sy] = [0, 0, 0];
    for (let i = 0; i < rope.lines.length; i += 4) {
      const [x, y] = [(rope.lines[i] + rope.lines[i + 2]) / 2, (rope.lines[i + 1] + rope.lines[i + 3]) / 2];
      if (Math.abs(x) > w / 2 || Math.abs(y) > h / 2) continue;
      const long = Math.hypot(rope.lines[i + 2] - rope.lines[i], rope.lines[i + 3] - rope.lines[i + 1]);
      sum += long; sx += x * long; sy += y * long;
    }
    if (sum) return [sx / sum, sy / sum];
  }
  const part = picture.parts.find((p) => p.id === id);
  return part ? heart(part.loops, [w, h]) : null;
}

/** A spot on a bone, given on the leg as scanned. */
export const spotAt = (picture, bone, point) => toPicture(picture.frame, apply(picture.motions[holder(bone)], point));
