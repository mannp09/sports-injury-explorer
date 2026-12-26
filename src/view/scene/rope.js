// A ligament you can fray. Each strand is drawn as two halves that meet at its
// own weak point, so snapping it only means letting them part.

import * as THREE from '../../../vendor/three/three.module.min.js';
import { carry, fray, noise, snap, strain, strands, stump, taut } from '../../core/fibers.js';
import { SEGMENTS } from '../../core/pose.js';
import { FADES } from './tissue.js';

const SIDES = 5;
const RINGS = 10; // per half

const COLORS = {
  ligament: [new THREE.Color(0xf0e2c8), new THREE.Color(0xd8bd96)],
  tendon: [new THREE.Color(0xf4ecdc), new THREE.Color(0xd9ccb2)],
  muscle: [new THREE.Color(0xa83a2e), new THREE.Color(0x7c241d)],
  graft: [new THREE.Color(0xfaf4e6), new THREE.Color(0xdfd2b6)],
};
const HURT = new THREE.Color(0xd8261a);
const RAW = new THREE.Color(0xffa184); // torn muscle, lighter than the muscle around it
const LOAD = new THREE.Color(0xff7a2e);

export class Rope {
  constructor(name, rope, { kind = 'ligament', count = 90, site = 0.5, scatter = 0.09, recoil = 0.24, straight = kind === 'ligament' } = {}) {
    Object.assign(this, { name, rope, kind, site, scatter, recoil, count });
    this.list = strands(rope, count);
    this.perNode = rope.weights;
    this.posed = new Float32Array(rope.slices * 3);
    this.path = new Float32Array(rope.slices * 3);
    this.pull = new Float32Array(rope.slices * 3);
    this.straight = straight;

    let width = 0;
    for (const r of rope.radius) width += r;
    width /= rope.radius.length;
    // Loose ends spread about as far as the ligament is wide, never more.
    this.fringe = width * (kind === 'muscle' ? 0.55 : 0.95);
    this.thick = (width / Math.sqrt(count)) * (kind === 'muscle' ? 2.5 : 1.75);

    const vertices = count * 2 * RINGS * SIDES;
    const geometry = new THREE.BufferGeometry();
    this.position = new THREE.BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.normal = new THREE.BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.color = new THREE.BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('normal', this.normal);
    geometry.setAttribute('color', this.color);
    const index = [];
    for (let h = 0; h < count * 2; h++) {
      const base = h * RINGS * SIDES;
      for (let r = 0; r < RINGS - 1; r++) {
        for (let s = 0; s < SIDES; s++) {
          const a = base + r * SIDES + s;
          const b = base + r * SIDES + ((s + 1) % SIDES);
          index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
        }
      }
    }
    geometry.setIndex(index);
    this.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: kind === 'muscle' ? 0.5 : 0.36, clearcoat: 0.5, clearcoatRoughness: 0.35, side: THREE.DoubleSide, ...FADES });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.name = name;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.key = '';
  }

  show(amount) {
    this.mesh.visible = amount > 0.01;
    const solid = amount > 0.995;
    this.material.opacity = amount;
    if (this.material.transparent === solid) {
      this.material.transparent = !solid;
    }
  }

  /**
   * @param state { torn, load, mend, worn, heal } each 0..1
   * @returns how much longer the ligament is than at rest
   */
  update(motions, state = {}) {
    const { torn = 0, load = 0, mend = 0, worn = 0, heal = 0, reveal = 1, side = 0.6 } = state;
    const key = JSON.stringify([torn, load, mend, worn, heal, reveal, side, this.site, motions[this.rope.from], motions[this.rope.to]].flat().map((v) => Math.round(v * 2000)));
    if (key === this.key || !this.mesh.visible) return this.stretch ?? 0;
    this.key = key;

    const { slices } = this.rope;
    const breaks = snap(this.list, torn, this.site, this.scatter, side);
    const P = this.position.array;
    const N = this.normal.array;
    const C = this.color.array;
    const [light, dark] = COLORS[this.kind];
    const tone = new THREE.Color();
    const recoil = this.recoil * (1 - mend);
    carry(this.rope.center, this.perNode, SEGMENTS, motions, this.path);
    if (this.straight) taut(this.rope.center, this.perNode, SEGMENTS, motions, this.pull);
    for (let i = 0; i < this.path.length; i++) this.path[i] += this.pull[i];
    this.stretch = strain(this.rope.center, this.path);
    let v = 0;
    for (const strand of this.list) {
      const { broken, at } = breaks[strand.seed];
      const open = broken * (1 - mend);
      const pose = carry(strand.points, this.perNode, SEGMENTS, motions, this.posed);
      for (let i = 0; i < pose.length; i++) pose[i] += this.pull[i];
      const shade = noise(strand.seed, 3);
      const spin = noise(strand.seed, 4) * 6.283;
      const reach = (0.35 + noise(strand.seed, 5)) * this.fringe;
      const gone = recoil * (0.7 + 0.6 * noise(strand.seed, 6));
      for (let half = 0; half < 2; half++) {
        let bx = 0; let by = 0; let bz = 0;
        for (let r = 0; r < RINGS; r++) {
          const t = r / (RINGS - 1);
          const u = stump(at, broken, gone, half, t);
          // A graft is pulled in from its lower end.
          const f = Math.min(slices - 1.0001, Math.max(0, (1 - (1 - u) * reveal) * (slices - 1)));
          const i = Math.floor(f) * 3;
          const k = f - Math.floor(f);
          let x = pose[i] + (pose[i + 3] - pose[i]) * k;
          let y = pose[i + 1] + (pose[i + 4] - pose[i + 1]) * k;
          let z = pose[i + 2] + (pose[i + 5] - pose[i + 2]) * k;
          const dx = pose[i + 3] - pose[i]; const dy = pose[i + 4] - pose[i + 1]; const dz = pose[i + 5] - pose[i + 2];
          const size = Math.hypot(dx, dy, dz) || 1;
          const tx = dx / size; const ty = dy / size; const tz = dz / size;
          // Any two directions across the strand will do.
          let ux = tz; let uy = 0; let uz = -tx;
          let ul = Math.hypot(ux, uz);
          if (ul < 0.2) { ux = 0; uy = -tz; uz = ty; ul = Math.hypot(uy, uz) || 1; }
          ux /= ul; uy /= ul; uz /= ul;
          const wx = ty * uz - tz * uy; const wy = tz * ux - tx * uz; const wz = tx * uy - ty * ux;
          const loose = fray(t, half, open);
          if (loose) {
            const a = Math.cos(spin) * reach * loose; const b = Math.sin(spin) * reach * loose;
            x += ux * a + wx * b; y += uy * a + wy * b - loose * loose * reach * 0.35; z += uz * a + wz * b;
          }
          if (worn) {
            const bump = worn * Math.exp(-(((u - this.site) / 0.14) ** 2)) * 0.35 * (this.thick * Math.sqrt(this.count)) * strand.out;
            x += (ux * Math.cos(strand.angle) + wx * Math.sin(strand.angle)) * bump;
            y += (uy * Math.cos(strand.angle) + wy * Math.sin(strand.angle)) * bump;
            z += (uz * Math.cos(strand.angle) + wz * Math.sin(strand.angle)) * bump;
          }
          bx = x; by = y; bz = z;
          const tip = half === 0 ? t : 1 - t;
          const girth = this.thick * (1 - 0.55 * loose);
          const near = Math.exp(-(((u - at) / 0.1) ** 2));
          tone.copy(light).lerp(dark, shade * 0.8);
          tone.lerp(LOAD, load * 0.5 * (0.5 + 0.5 * shade));
          tone.lerp(this.kind === 'muscle' ? RAW : HURT, (1 - heal) * Math.min(1, broken * (1 - mend * 0.55) * (0.25 + 0.6 * tip * tip) * (near * 0.75 + 0.25) + worn * 0.45 * Math.exp(-(((u - this.site) / 0.13) ** 2))));
          for (let s = 0; s < SIDES; s++) {
            const a = (s / SIDES) * 6.28319;
            const c = Math.cos(a); const q = Math.sin(a);
            const nx = ux * c + wx * q; const ny = uy * c + wy * q; const nz = uz * c + wz * q;
            P[v] = bx + nx * girth; P[v + 1] = by + ny * girth; P[v + 2] = bz + nz * girth;
            N[v] = nx; N[v + 1] = ny; N[v + 2] = nz;
            C[v] = tone.r; C[v + 1] = tone.g; C[v + 2] = tone.b;
            v += 3;
          }
        }
      }
    }
    this.position.needsUpdate = true;
    this.normal.needsUpdate = true;
    this.color.needsUpdate = true;
    return this.stretch;
  }

  /** The outline angle that looks toward a direction at rest, so stitches can face the camera side. */
  angleTo([x, y, z], u) {
    const s = Math.round(u * (this.rope.slices - 1)) * 3;
    const { u: a, v: b } = this.rope;
    return Math.atan2(b[s] * x + b[s + 1] * y + b[s + 2] * z, a[s] * x + a[s + 1] * y + a[s + 2] * z);
  }

  /** A posed point: u along the ligament, and how far out toward an outline angle. */
  point(motions, u, angle = 0, out = 0) {
    const { rope } = this;
    const f = Math.min(rope.slices - 1.0001, Math.max(0, u * (rope.slices - 1)));
    const s = Math.round(f);
    const spoke = ((Math.round((angle / 6.28319) * rope.spokes) % rope.spokes) + rope.spokes) % rope.spokes;
    const r = rope.radius[s * rope.spokes + spoke] * out;
    const i = Math.floor(f) * 3;
    const k = f - Math.floor(f);
    const rest = [0, 1, 2].map((c) => rope.center[i + c] * (1 - k) + rope.center[i + 3 + c] * k + (rope.u[s * 3 + c] * Math.cos(angle) + rope.v[s * 3 + c] * Math.sin(angle)) * r);
    const n = SEGMENTS.length;
    const at = carry(rest, rope.weights.slice(s * n, s * n + n), SEGMENTS, motions, [0, 0, 0]);
    if (this.straight) taut(rope.center, this.perNode, SEGMENTS, motions, this.pull);
    return [at[0] + this.pull[s * 3], at[1] + this.pull[s * 3 + 1], at[2] + this.pull[s * 3 + 2]];
  }
}
