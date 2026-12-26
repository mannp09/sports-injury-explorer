// Everything that is not anatomy: tunnels, screws, sutures, braces, arrows.
// Each piece hangs on one bone, so it moves with the leg.

import * as THREE from '../../../vendor/three/three.module.min.js';

const V = (a) => new THREE.Vector3(...a);
const STEEL = () => new THREE.MeshStandardMaterial({ color: 0xc9d2da, metalness: 0.92, roughness: 0.24 });
const THREAD = 0x4f9dff;

export const matrixOf = (m, out = new THREE.Matrix4()) => out.set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1);

/** Lays an object that points along +Y between two points. */
function aim(object, from, to) {
  const a = V(from);
  const b = V(to);
  object.position.copy(a);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return a.distanceTo(b);
}

/** A threaded screw along +Y, head at the bottom. */
export function screw(length, radius, pitch = 0.16) {
  const group = new THREE.Group();
  const steel = STEEL();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.5, radius * 0.72, length, 20), steel);
  core.position.y = length / 2;
  const turns = length / pitch;
  class Helix extends THREE.Curve {
    getPoint(t, out = new THREE.Vector3()) {
      const a = t * turns * 2 * Math.PI;
      const r = radius * (0.82 - 0.2 * t);
      return out.set(Math.cos(a) * r, t * length, Math.sin(a) * r);
    }
  }
  const thread = new THREE.Mesh(new THREE.TubeGeometry(new Helix(), Math.round(turns * 22), radius * 0.17, 5), steel);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 0.95, radius * 0.5, 6), steel);
  head.position.y = -radius * 0.1;
  group.add(core, thread, head);
  return group;
}

/** A drilled hole, shown as a lit tube inside the see-through bone. */
export function tunnel(from, to, radius) {
  const group = new THREE.Group();
  const length = aim(group, from, to);
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 1, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x8a4a34, emissive: 0x5a2412, roughness: 0.8, side: THREE.BackSide }),
  );
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.035, 8, 36), new THREE.MeshBasicMaterial({ color: 0xffb48a }));
  rim.rotation.x = Math.PI / 2;
  const end = rim.clone();
  group.add(wall, rim, end);
  group.userData.grow = (k) => {
    group.visible = k > 0.01;
    wall.scale.y = Math.max(0.001, length * k);
    wall.position.y = (length * k) / 2;
    end.position.y = length * k;
  };
  return group;
}

/** Suture: a tube through points that may move on every frame. */
export class Thread {
  constructor(radius = 0.045, color = THREAD) {
    this.radius = radius;
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: 0.18 }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
  }

  /** @param points world positions, @param drawn 0..1 of the way sewn */
  lay(points, drawn = 1) {
    this.mesh.visible = drawn > 0.01;
    if (!this.mesh.visible) return;
    this.mesh.geometry.dispose();
    const curve = new THREE.CatmullRomCurve3(points.map(V), false, 'centripetal');
    this.mesh.geometry = new THREE.TubeGeometry(curve, points.length * 7, this.radius, 6);
    this.mesh.geometry.setDrawRange(0, Math.floor((this.mesh.geometry.index.count * drawn) / 36) * 36);
  }
}

/** Where a push or a pull goes in. Points along +Y toward its target. */
export function arrow(color = 0xff5a3c) {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.4, transparent: true });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 4.4, 20), material);
  shaft.position.y = -4.6;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.2, 28), material);
  tip.position.y = -1.4;
  group.add(shaft, tip);
  group.renderOrder = 6;
  group.userData.fade = (k) => { group.visible = k > 0.02; material.opacity = k; };
  return group;
}

/** A ring that marks one sore spot, always facing you. */
export function ring(size = 0.8, color = 0xff6a4a) {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false });
  const outer = new THREE.Mesh(new THREE.TorusGeometry(size, size * 0.075, 10, 48), material);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(size * 0.24, 24), material);
  group.add(outer, dot);
  group.renderOrder = 8;
  outer.renderOrder = dot.renderOrder = 8;
  group.userData.fade = (k) => { group.visible = k > 0.02; material.opacity = k; };
  group.userData.beat = (t) => outer.scale.setScalar(1 + 0.14 * Math.sin(t * 5));
  return group;
}

/** The steel of a hinged knee brace. The cuffs are cut from the skin, in cloth.js. */
export function kneeBrace(marks, flank) {
  const thigh = new THREE.Group();
  const shin = new THREE.Group();
  const steel = STEEL();
  const [, cy, cz] = marks.kneeCenter;
  for (const side of [-1, 1]) {
    const hub = [flank(cy, cz, side) + side * 0.15, cy, cz];
    const bar = (parent, from, to) => {
      const group = new THREE.Group();
      const length = aim(group, from, to);
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.34, length, 1.15), steel);
      rod.position.y = length / 2;
      group.add(rod);
      parent.add(group);
    };
    bar(thigh, hub, [flank(18.6, 0.2, side), 19, 0.2]);
    bar(shin, hub, [flank(-17.6, -2.2, side), -18, -2.2]);
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.62, 36), steel);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(...hub);
    thigh.add(hinge);
  }
  return { thigh, shin };
}

/** The camera and a tool, through small openings beside the kneecap tendon. */
export function scopes() {
  const group = new THREE.Group();
  const make = (from, to, radius, lit) => {
    const holder = new THREE.Group();
    const length = aim(holder, from, to);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 20), STEEL());
    rod.position.y = length / 2;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(radius * 3, radius * 2.4, 3.4, 24), new THREE.MeshStandardMaterial({ color: 0x2b2f38, roughness: 0.5 }));
    grip.position.y = -1.2;
    holder.add(rod, grip);
    if (lit) {
      const glow = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.02, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
      glow.position.y = length;
      holder.add(glow);
    }
    group.add(holder);
  };
  make([7.6, 2.4, 12.5], [0.9, 0.7, 2.2], 0.2, true);
  make([-9.6, 2.2, 11.5], [-2.4, 0.5, 2.0], 0.16, false);
  return group;
}

/** A soft pool of light where the foot stands. */
export function floor() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  const fade = pen.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  fade.addColorStop(0, 'rgba(255,255,255,.34)');
  fade.addColorStop(0.35, 'rgba(255,255,255,.13)');
  fade.addColorStop(1, 'rgba(255,255,255,0)');
  pen.fillStyle = fade;
  pen.fillRect(0, 0, size, size);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(74, 74), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, color: 0x9fb2c8 }));
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

export function slab(wide, tall, deep) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(wide, tall, deep), new THREE.MeshStandardMaterial({ color: 0x34363c, roughness: 0.8 }));
  mesh.position.y = -tall / 2;
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

export const button = (radius = 0.42) => {
  const group = new THREE.Group();
  const steel = STEEL();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.14, 32), steel);
  group.add(disc);
  for (const x of [-0.13, 0.13]) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), new THREE.MeshBasicMaterial({ color: 0x15181d }));
    hole.position.x = x;
    group.add(hole);
  }
  return group;
};

export const place = aim;
