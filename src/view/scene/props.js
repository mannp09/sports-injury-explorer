// The hardware for each repair and the cues for each test, in rest
// coordinates of the bone they are fixed to. Every builder returns
// update(state, motions, seconds), with each state value 0..1.

import * as THREE from '../../../vendor/three/three.module.min.js';
import { add, apply, scale, sub, unit } from '../../core/rigid.js';
import { exit } from '../../core/ray.js';
import { SEGMENTS } from '../../core/pose.js';
import { Rope } from './rope.js';
import { cloth } from './cloth.js';
import { Thread, arrow, button, kneeBrace, matrixOf, place, ring, scopes, screw, slab, tunnel } from './kit.js';

const part = (k, from, to) => Math.min(1, Math.max(0, (k - from) / (to - from)));
const lerp = (a, b, k) => add(a, scale(sub(b, a), k));

/** Where each injury sits, in rest coordinates. */
export function sites(marks, ropes) {
  const on = (name, u) => ropes[name].center.slice(Math.round(u * (ropes[name].slices - 1)) * 3).slice(0, 3);
  return {
    jones: add(lerp(marks.fifthBase, marks.fifthTip, 0.32), [0.05, 0.4, 0.1]),
    shin: marks.shinEdge,
    hamstring: on('bicepsFemoris', 0.36),
    quad: on('rectusFemoris', 0.52),
    calf: on('gastrocMedial', 0.7),
    achilles: on('achilles', 0.68),
    achillesMiddle: on('achilles', 0.75),
    achillesHeel: on('achilles', 0.88),
  };
}

export class Props {
  constructor(leg, ropes, data) {
    Object.assign(this, { leg, ropes, data, marks: data.marks, spots: sites(data.marks, data.ropes) });
    this.group = new THREE.Group();
    this.cache = {};
    this.parts = [];
  }

  /** Hardware is built the first time an injury needs it, then kept. */
  use(id, option) {
    const key = `${id}/${option ?? ''}`;
    for (const entry of Object.values(this.cache)) entry.group.visible = false;
    if (!this.cache[key]) {
      const entry = { group: new THREE.Group(), updates: [] };
      this.entry = entry;
      this.cache[key] = entry;
      this.group.add(entry.group);
      this.build(id, option);
    }
    this.entry = this.cache[key];
    this.entry.group.visible = true;
  }

  update(state, motions, seconds) {
    for (const step of this.entry?.updates ?? []) step(state, motions, seconds);
  }

  // Helpers for the builders below.
  add(update) { this.entry.updates.push(update); }

  hang(object, segment, amount) {
    const holder = new THREE.Group();
    holder.matrixAutoUpdate = false;
    holder.add(object);
    this.entry.group.add(holder);
    this.add((s, motions, seconds) => {
      const k = amount(s, seconds);
      holder.visible = k > 0.01;
      if (!holder.visible) return;
      matrixOf(motions[segment], holder.matrix);
      object.userData.grow?.(k);
      object.userData.fade?.(k);
      object.userData.beat?.(seconds);
    });
    return holder;
  }

  shape(id) {
    const { geometry } = this.leg.parts[id];
    return { position: geometry.attributes.position.array, index: geometry.index.array };
  }

  /** A screw that turns as it is driven along its line. */
  drive(from, to, radius, segment, amount) {
    const spin = new THREE.Group();
    const line = new THREE.Group();
    const length = place(line, from, to);
    spin.add(screw(length, radius));
    line.add(spin);
    line.userData.grow = (k) => { spin.position.y = -(1 - k) * length * 1.5; spin.rotation.y = -(1 - k) * 22; };
    return this.hang(line, segment, amount);
  }

  thread(points, amount, options = {}) {
    const thread = new Thread(options.radius, options.color);
    this.entry.group.add(thread.mesh);
    this.add((s, motions) => {
      const k = amount(s);
      thread.mesh.visible = k > 0.01;
      if (k > 0.01) thread.lay(points(motions, s), k);
    });
  }

  ring(spot, segment, amount, size, color) {
    const mark = ring(size, color);
    mark.userData.spot = spot;
    const holder = this.hang(mark, segment, amount);
    mark.position.set(...spot);
    // Turn the ring to face the camera, whatever the bone under it does.
    mark.userData.beat = (t) => {
      const inverse = new THREE.Quaternion().setFromRotationMatrix(holder.matrix).invert();
      mark.quaternion.copy(inverse).multiply(this.facing ?? inverse);
      mark.children[0].scale.setScalar(1 + 0.12 * Math.sin(t * 5));
    };
  }

  push(spot, direction, segment, amount, color) {
    const mark = arrow(color);
    mark.position.set(...spot);
    mark.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...unit(direction)));
    const home = mark.position.clone();
    const along = new THREE.Vector3(...unit(direction));
    mark.userData.beat = (t) => mark.position.copy(home).addScaledVector(along, -0.8 * (0.5 + 0.5 * Math.cos(t * 5.2)));
    this.hang(mark, segment, amount);
  }

  wear(cut, amount) {
    const mesh = cloth(this.leg, cut);
    this.entry.group.add(mesh);
    this.add((s) => mesh.userData.fade(amount(s)));
  }

  /** A graft is a rope of its own along `points`, each tied to one bone. */
  graft(points, follow, radius, amount) {
    const spokes = 12;
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
    const slices = 19;
    const rope = { slices, spokes, from: 'femur', to: 'tibia', center: [], u: [], v: [], radius: [], weights: [] };
    const side = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < slices; i++) {
      const t = i / (slices - 1);
      const p = curve.getPoint(t);
      const along = curve.getTangent(t);
      const u = side.clone().addScaledVector(along, -side.dot(along)).normalize();
      const v = along.clone().cross(u);
      rope.center.push(...p.toArray());
      rope.u.push(...u.toArray());
      rope.v.push(...v.toArray());
      for (let s = 0; s < spokes; s++) rope.radius.push(radius);
      const f = t * (points.length - 1);
      const a = Math.min(points.length - 2, Math.floor(f));
      for (const name of SEGMENTS) rope.weights.push((follow[a] === name ? 1 - (f - a) : 0) + (follow[a + 1] === name ? f - a : 0));
    }
    const strand = new Rope('graft', rope, { kind: 'graft', count: 80 });
    this.entry.group.add(strand.mesh);
    this.add((s, motions) => {
      const k = amount(s);
      strand.show(k > 0.01 ? 1 : 0);
      if (k > 0.01) strand.update(motions, { reveal: k });
    });
    return strand;
  }

  build(id, option) {
    BUILD[id]?.call(this, option);
  }
}

const BRACE = (s) => s.brace ?? 0;

const BUILD = {
  acl(option) {
    const { ropes } = this.data;
    const top = ropes.acl.center.slice(0, 3);
    const low = ropes.acl.center.slice(-3);
    const out = exit(this.shape('femur'), top, unit([0.72, 0.55, 0.55]));
    const down = exit(this.shape('tibia'), low, unit([-0.1, -1, 0.12]));
    const drill = (s) => Math.max(s.tunnel ?? 0, 0);
    this.hang(tunnel(down, low, 0.46), 'tibia', (s) => part(drill(s), 0, 0.5));
    this.hang(tunnel(top, out, 0.46), 'femur', (s) => part(drill(s), 0.5, 1));

    const pull = (s) => s.graft ?? 0;
    const graft = this.graft([lerp(top, out, 0.82), lerp(top, out, 0.4), top, lerp(top, low, 0.5), low, lerp(low, down, 0.5), lerp(low, down, 1.0)],
      ['femur', 'femur', 'femur', 'tibia', 'tibia', 'tibia', 'tibia'], option === 'hamstring' ? 0.36 : 0.33, pull);

    if (option === 'hamstring') {
      const cap = button(0.5);
      const seat = new THREE.Group();
      place(seat, out, add(out, unit(sub(out, top))));
      cap.position.y = 0.12;
      seat.add(cap);
      this.hang(seat, 'femur', (s) => part(s.fix ?? 0, 0, 0.4));
      this.thread((m) => [apply(m.femur, lerp(top, out, 0.8)), apply(m.femur, out), apply(m.femur, add(out, scale(unit(sub(out, top)), 0.2)))], (s) => part(s.fix ?? 0, 0, 0.4), { radius: 0.07 });
      this.drive(add(down, [0.24, 0, 0.12]), add(lerp(down, low, 0.86), [0.24, 0, 0.12]), 0.3, 'tibia', (s) => part(s.fix ?? 0, 0.4, 1));
      // The donor tendon lights up on the inner side of the knee.
      this.add((s) => { this.donor = { semitendinosus: s.harvest ?? 0 }; });
    } else {
      const bone = () => new THREE.MeshStandardMaterial({ color: 0xead9b6, roughness: 0.7 });
      const plug = (u) => {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.5, 20), bone());
        this.entry.group.add(mesh);
        this.add((s, motions) => {
          const k = pull(s);
          mesh.visible = k > 0.01;
          if (!mesh.visible) return;
          const at = 1 - (1 - u) * k;
          place(mesh, graft.point(motions, at + 0.03), graft.point(motions, at - 0.03));
        });
      };
      plug(0.13);
      plug(0.9);
      const aside = (from, to, by) => [add(lerp(from, to, 0.95), by), add(lerp(from, to, 0.25), by)];
      const upper = aside(out, top, [0, 0.26, -0.26]);
      this.drive(upper[0], upper[1], 0.24, 'femur', (s) => part(s.fix ?? 0, 0, 0.5));
      this.drive(...aside(low, down, [0.3, 0, 0.12]), 0.24, 'tibia', (s) => part(s.fix ?? 0, 0.5, 1));
      harvestStrip.call(this);
      this.add(() => { this.donor = null; });
    }
  },

  pcl() {
    const { tuberosity } = this.marks;
    this.push(add(tuberosity, [0, 0.6, 0.3]), [0, 0, -1], 'tibia', (s) => s.hit ?? 0);
    hinged.call(this);
    // One tunnel through the inner end of the thigh bone, one from the back of the shin to its front.
    const { pcl } = this.data.ropes;
    const top = pcl.center.slice(0, 3);
    const low = pcl.center.slice(-3);
    const out = exit(this.shape('femur'), top, unit([-0.8, 0.35, 0.5]));
    const down = exit(this.shape('tibia'), low, unit([-0.12, -0.72, 0.7]));
    this.hang(tunnel(top, out, 0.48), 'femur', (s) => part(s.tunnel ?? 0, 0, 0.35));
    this.hang(tunnel(down, low, 0.48), 'tibia', (s) => part(s.tunnel ?? 0, 0.1, 0.45));
    this.graft([lerp(top, out, 0.85), lerp(top, out, 0.4), top, lerp(top, low, 0.5), low, lerp(low, down, 0.5), down],
      ['femur', 'femur', 'femur', 'tibia', 'tibia', 'tibia', 'tibia'], 0.38, (s) => part(s.graft ?? 0, 0.3, 0.8));
    this.drive(add(out, [0, 0.24, 0]), add(lerp(out, top, 0.8), [0, 0.24, 0]), 0.27, 'femur', (s) => part(s.fix ?? 0, 0.7, 1));
    this.drive(add(down, [0.26, 0, 0]), add(lerp(down, low, 0.5), [0.26, 0, 0]), 0.27, 'tibia', (s) => part(s.fix ?? 0, 0.7, 1));
  },

  mcl() {
    this.push(add(this.marks.epicondyleOuter, [1.6, -1.6, 0]), [-1, 0, 0], 'tibia', (s) => s.hit ?? 0);
    hinged.call(this);
  },

  lcl() {
    this.push(add(this.marks.epicondyleInner, [-1.6, -1.6, 0]), [1, 0, 0], 'tibia', (s) => s.hit ?? 0);
    hinged.call(this);
  },

  meniscus() {
    const tools = scopes();
    tools.userData.fade = (k) => { tools.position.set(0, 0, (1 - k) * 9); };
    this.hang(tools, 'tibia', (s) => s.scope ?? 0);
    // Stitches cross the tear on the real top surface of the meniscus.
    const top = surfaceOf(this.leg.parts.medialMeniscus.geometry);
    [0.5, 0.56, 0.62, 0.68, 0.74, 0.8].forEach((u, i) => {
      const rest = [[0.5, -0.06], [0.58, 0.05], [0.72, 0.11], [0.86, 0.05], [0.93, -0.06]].map(([v, up]) => add(top(u, v), [0, up, 0]));
      this.thread((m) => rest.map((p) => apply(m.tibia, p)), (s) => part(s.stitch ?? 0, i / 7, (i + 2) / 7), { radius: 0.042 });
    });
  },

  kneecap() {
    hinged.call(this);
    const { mpfl } = this.data.ropes;
    const inner = mpfl.center.slice(0, 3);
    const cap = mpfl.center.slice(-3);
    const deep = add(inner, scale(unit([1, 0.25, 0.12]), 3.4));
    this.hang(tunnel(inner, deep, 0.36), 'femur', (s) => s.tunnel ?? 0);
    const graft = new Rope('newMpfl', mpfl, { kind: 'graft', count: 90 });
    this.entry.group.add(graft.mesh);
    this.add((s, motions) => {
      const k = s.graft ?? 0;
      graft.show(k > 0.01 ? 1 : 0);
      if (k > 0.01) graft.update(motions, { reveal: k });
    });
    for (const dy of [-0.55, 0.55]) this.drive(add(cap, [-0.3, dy, 0]), add(cap, [1.2, dy * 0.8, -0.1]), 0.17, 'patella', (s) => part(s.fix ?? 0, 0, 0.5));
    this.drive(add(inner, [-0.1, 0.14, 0]), add(lerp(inner, deep, 0.72), [0, 0.14, 0]), 0.3, 'femur', (s) => part(s.fix ?? 0, 0.5, 1));
  },

  jumpers() {
    const { patellaTip } = this.marks;
    this.ring(add(patellaTip, [-0.3, -0.5, 0.5]), 'patella', (s) => s.point ?? 0, 0.75);
    this.hang(wedge(this.marks), 'foot', (s) => s.wedge ?? 0);
  },

  patellar() {
    const { patellaLow, patellaTop } = this.marks;
    const tendon = this.ropes.patellarTendon;
    const holes = [-0.62, 0.05, 0.72].map((x) => [[patellaLow[0] + x, patellaLow[1] + 0.12, 4.32], [patellaTop[0] - 0.4 + x, patellaTop[1] - 0.12, 4.28]]);
    for (const [low, high] of holes) this.hang(tunnel(low, high, 0.13), 'patella', (s) => s.tunnel ?? 0);
    // Locking stitches zigzag up each half of the tendon, then through the bone.
    [0, 1].forEach((side) => {
      this.thread((m) => {
        const points = [];
        for (let i = 0; i <= 8; i++) points.push(tendon.point(m, 0.62 - i * 0.055, tendon.angleTo([side ? 1 : -1, 0, i % 2 ? 0.7 : 3], 0.4), 1.16));
        const [low, high] = holes[side ? 2 : 0];
        points.push(apply(m.patella, low), apply(m.patella, high), apply(m.patella, add(high, [side ? -0.3 : 0.3, 0.22, 0])), apply(m.patella, add(holes[1][1], [0, 0.26, 0.05])));
        return points;
      }, (s) => (s.stitch ?? 0) * (0.86 + 0.14 * (s.fix ?? 0)), { radius: 0.055 });
    });
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshStandardMaterial({ color: 0x4f9dff, roughness: 0.5 }));
    const seat = new THREE.Group();
    seat.add(knot);
    seat.position.set(...add(holes[1][1], [0, 0.3, 0.05]));
    seat.userData.grow = (k) => knot.scale.setScalar(k);
    this.hang(seat, 'patella', (s) => s.fix ?? 0);
  },

  ankle() {
    this.wear('ankle', BRACE);
    const { lateralMalleolus, medialMalleolus, fifthBase } = this.marks;
    const box = this.data.parts.find((p) => p.id === 'navicular');
    const navicular = [box.low[0] + 0.5, box.high[1] - 0.5, (box.low[2] + box.high[2]) / 2];
    const mark = (spot, segment) => this.ring(spot, segment, (s) => s.ottawa ?? 0, 0.85);
    mark(add(lateralMalleolus, [0.4, 0.3, -0.3]), 'fibula');
    mark(add(medialMalleolus, [-0.5, 0.2, -0.3]), 'tibia');
    mark(navicular, 'foot');
    mark(add(fifthBase, [0.2, 0, 0]), 'foot');
  },

  high() {
    const center = add(this.marks.plafond, [0, 2, 0]);
    const line = unit([1, 0, -0.45]);
    const outside = exit(this.shape('fibula'), center, line);
    const inside = exit(this.shape('tibia'), center, scale(line, -1));
    this.hang(tunnel(outside, inside, 0.2), 'tibia', (s) => s.tunnel ?? 0);
    const cap = (at, away, segment) => {
      const seat = new THREE.Group();
      place(seat, at, add(at, away));
      const disc = button(0.42);
      disc.position.y = 0.1;
      seat.add(disc);
      seat.userData.grow = (k) => { disc.position.y = 0.1 + (1 - k) * 3; };
      this.hang(seat, segment, (s) => part(s.fix ?? 0, 0.3, 0.8));
    };
    cap(outside, line, 'fibula');
    cap(inside, scale(line, -1), 'tibia');
    for (const dy of [-0.07, 0.07]) {
      this.thread((m) => [apply(m.fibula, add(outside, [0, dy, 0])), apply(m.tibia, lerp(outside, inside, 0.5)), apply(m.tibia, add(inside, [0, dy, 0]))], (s) => part(s.fix ?? 0, 0, 0.5), { radius: 0.07 });
    }
    press.call(this, -17);
  },

  achilles(option) {
    press.call(this, -13);
    this.wear('boot', (s) => s.boot ?? 0);
    if (option === 'boot') return;
    const tendon = this.ropes.achilles;
    const SITE = 0.68;
    const gap = (s) => 0.15 * (1 - (s.mend ?? 0));
    // Two rows on the back of the tendon, where the camera is.
    for (const side of [-0.8, 0.8]) {
      const lane = tendon.angleTo([side, 0, -1], SITE);
      const zig = (m, from, to) => Array.from({ length: 9 }, (_, i) => tendon.point(m, from + ((to - from) * i) / 8, lane + (i % 2 ? 0.42 : -0.42), 1.14));
      this.thread((m, s) => zig(m, 0.38, SITE - 0.02 - gap(s)), (s) => part(s.stitch ?? 0, 0, 0.6), { radius: 0.075 });
      this.thread((m, s) => zig(m, 0.94, SITE + 0.02 + gap(s)), (s) => part(s.stitch ?? 0, 0.4, 1), { radius: 0.075 });
      this.thread((m, s) => [tendon.point(m, SITE - 0.02 - gap(s), lane - 0.42, 1.14), tendon.point(m, SITE, lane, 1.1), tendon.point(m, SITE + 0.02 + gap(s), lane - 0.42, 1.14)], (s) => Math.min(1, (s.mend ?? 0) * 2) * (s.stitch ?? 0), { radius: 0.075 });
    }
  },

  'achilles-sore'() {
    const heel = () => (this.site ?? 0) > 0.8;
    this.ring(add(this.spots.achillesMiddle, [0, 0, -1.1]), 'tibia', (s) => (heel() ? 0 : s.point ?? 0), 1.1);
    this.ring(add(this.spots.achillesHeel, [0, 0, -1.1]), 'foot', (s) => (heel() ? s.point ?? 0 : 0), 1.1);
    const block = slab(14, 6, 12);
    block.position.set(...add(this.marks.sole, [1.2, 0, 8.6]));
    const holder = new THREE.Group();
    holder.add(block);
    this.entry.group.add(holder);
    this.add((s) => { holder.visible = (s.step ?? 0) > 0.02; block.scale.setScalar(Math.max(0.01, s.step ?? 0)); });
  },

  jones() {
    this.ring(add(this.spots.jones, [0.4, 0.2, 0]), 'foot', (s) => s.point ?? 0, 0.8);
    const base = [1.42, -42.66, -1.98];
    const deep = [3.5, -43.6, 2.3];
    this.hang(tunnel(base, deep, 0.2), 'foot', (s) => s.tunnel ?? 0);
    this.drive(base, deep, 0.27, 'foot', (s) => s.fix ?? 0);
  },

  hamstring() { this.ring(add(this.spots.hamstring, [0, 0, -2.4]), 'femur', (s) => s.point ?? 0, 2); },
  calf() { this.ring(add(this.spots.calf, [0, 0, -2.2]), 'tibia', (s) => s.point ?? 0, 1.7); },
  quad() {
    this.ring(add(this.spots.quad, [0, 0, 2]), 'femur', (s) => s.point ?? 0, 2);
    this.wear('thigh', (s) => s.wrap ?? 0);
  },
  shin() {
    for (const dy of [-3, 0, 3]) this.ring(add(this.marks.shinEdge, [-0.2, dy, 0.1]), 'tibia', (s) => s.point ?? 0, 0.8);
  },
};

function hinged() {
  this.wear('knee', BRACE);
  const skin = this.leg.parts.skin.geometry.attributes.position.array;
  // How far out the skin is on one side at a height, so the bars lie against it.
  const flank = (y, z, side) => {
    let far = -99;
    for (let i = 0; i < skin.length; i += 3) if (Math.abs(skin[i + 1] - y) < 0.7 && Math.abs(skin[i + 2] - z) < 1.6) far = Math.max(far, skin[i] * side);
    return side * (far + 0.55);
  };
  const { thigh, shin } = kneeBrace(this.marks, flank);
  for (const [group, segment] of [[thigh, 'femur'], [shin, 'tibia']]) {
    group.userData.grow = (k) => { group.scale.setScalar(1 + (1 - k) * 0.5); };
    this.hang(group, segment, BRACE);
  }
}

// Two hands, drawn as arrows, squeezing the leg from both sides.
function press(y) {
  this.push([5.6, y, -3.4], [-1, 0, 0], 'tibia', (s) => s.squeeze ?? 0, 0xf5f5f7);
  this.push([-6.6, y, -3.4], [1, 0, 0], 'tibia', (s) => s.squeeze ?? 0, 0xf5f5f7);
}

// The middle strip of the patellar tendon, lifted out with a bit of bone at each end.
function harvestStrip() {
  const source = this.data.ropes.patellarTendon;
  const rope = { ...source, radius: source.radius.map((r) => Math.min(r, 0.5) * 0.62) };
  const strip = new Rope('strip', rope, { kind: 'graft', count: 60 });
  const holder = new THREE.Group();
  holder.add(strip.mesh);
  const bone = new THREE.MeshStandardMaterial({ color: 0xead9b6, roughness: 0.7 });
  const ends = [0.02, 0.98].map(() => new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.5, 0.5), bone));
  holder.add(...ends);
  this.entry.group.add(holder);
  this.add((s, motions) => {
    const k = s.harvest ?? 0;
    holder.visible = k > 0.01;
    if (!holder.visible) return;
    strip.show(1);
    strip.update(motions);
    const front = [motions.tibia[2], motions.tibia[6], motions.tibia[10]];
    holder.position.set(...scale(front, 0.35 + 2.6 * k));
    [0, 1].forEach((u, i) => {
      const near = strip.point(motions, u);
      const inner = strip.point(motions, i ? 0.9 : 0.1);
      place(ends[i], add(near, scale(unit(sub(near, inner)), 0.6)), add(near, scale(unit(sub(near, inner)), 1.6)));
    });
  });
}

// A board that slopes toes down, shaped to sit under the sole.
function wedge(marks) {
  const [x, y, z] = marks.sole;
  const shape = new THREE.Shape();
  const run = 17;
  const angle = (25 * Math.PI) / 180;
  // Drawn from the side: toes at the low end.
  shape.moveTo(run, 0);
  shape.lineTo(-run * 0.72, 0);
  shape.lineTo(-run * 0.72 + run * 1.72 * Math.sin(angle) * Math.sin(angle), -run * 1.72 * Math.sin(angle) * Math.cos(angle));
  shape.lineTo(run, 0);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 15, bevelEnabled: false });
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x34363c, roughness: 0.8 }));
  mesh.rotation.y = -Math.PI / 2;
  mesh.position.set(x + 8, y - 0.15, z);
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

/** Looks up a point on top of the meniscus: u runs around the C, v from its inner edge out. */
function surfaceOf(geometry) {
  const { position, normal, extra } = geometry.attributes;
  return (u, v) => {
    // Average the few points of the top face that lie closest.
    const sum = [0, 0, 0];
    let total = 0;
    for (let i = 0; i < position.count; i++) {
      if (normal.getY(i) < 0.15) continue;
      const gap = Math.hypot((extra.getX(i) - u) * 5, extra.getY(i) - v);
      const w = Math.exp(-((gap / 0.05) ** 2));
      sum[0] += position.getX(i) * w; sum[1] += position.getY(i) * w; sum[2] += position.getZ(i) * w;
      total += w;
    }
    return sum.map((n) => n / total);
  };
}
