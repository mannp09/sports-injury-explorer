// The 3D half of a standard view: the leg, the plane that cuts it or the beam
// that crosses it, and the marker you move from the flat picture.

import * as THREE from '../../../vendor/three/three.module.min.js';
import { add, dot, scale, sub } from '../../core/rigid.js';
import { fromPicture, toPicture } from '../../core/section.js';
import { ROPES } from '../../core/threads.js';
import { makeStudio, softBoxes } from './studio.js';
import { Rig } from './camera.js';
import { Leg } from './leg.js';
import { Rope } from './rope.js';

/** The left and right edges of the picture. The same two colors are in styles/scan.css. */
export const LEFT = 0xff9f0a;
export const RIGHT = 0x64d2ff;
const PICK = new THREE.Color(0x2997ff);
const WARM = new THREE.Color(0xff5a3c);
const FAR = 1e4;
const BELLIES = ['achilles', 'bicepsFemoris', 'rectusFemoris', 'gastrocMedial'];
/** How far the tube and the film stand from the middle of the leg, in centimeters. */
const TUBE = 27;
const FILM = 11;

const bar = (color) => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
const vector = (p) => new THREE.Vector3(...p);

export class Viewer {
  constructor(canvas, data, buffer) {
    Object.assign(this, makeStudio(canvas));
    this.lights = this.rig;
    this.renderer.localClippingEnabled = true;
    this.eye = new Rig();
    this.eye.limits = [-1.55, 1.55];
    this.leg = new Leg(data, buffer);
    this.scene.add(this.leg.group);
    this.ropes = {};
    for (const [name, rope] of Object.entries(data.ropes)) {
      this.ropes[name] = new Rope(name, rope, ROPES[name]);
      this.scene.add(this.ropes[name].mesh);
    }
    // One knife for everything. It is always there, so slicing never builds a new shader.
    this.knife = new THREE.Plane(new THREE.Vector3(0, -1, 0), FAR);
    for (const { material } of [...Object.values(this.leg.parts), ...Object.values(this.ropes).map((r) => r.mesh)]) material.clippingPlanes = [this.knife];

    this.sheet = new THREE.Group();
    this.sheet.matrixAutoUpdate = false;
    this.glass = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2997ff, transparent: true, opacity: 0.17, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    this.glass.renderOrder = 6;
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false }));
    this.edges = [bar(LEFT), bar(RIGHT), bar(0x8e8e93), bar(0x8e8e93)];
    this.sheet.add(this.glass, this.face, ...this.edges);
    this.scene.add(this.sheet);

    this.tube = new THREE.Group();
    const can = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 4, 32), new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.4, metalness: 0.3 }));
    can.rotation.x = Math.PI / 2;
    this.tube.add(can);
    this.rays = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3)), new THREE.LineBasicMaterial({ color: 0xffd60a, transparent: true, opacity: 0.55, toneMapped: false }));
    this.rays.frustumCulled = false;
    this.scene.add(this.tube, this.rays);

    const lit = { color: 0xffffff, depthTest: false, transparent: true, toneMapped: false };
    this.dot = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial(lit));
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 36), new THREE.MeshBasicMaterial({ ...lit, side: THREE.DoubleSide }));
    this.ray = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3)), new THREE.LineBasicMaterial({ ...lit, opacity: 0.8 }));
    this.ray.frustumCulled = false;
    for (const mark of [this.dot, this.ring, this.ray]) { mark.renderOrder = 9; mark.visible = false; this.scene.add(mark); }
    this.caster = new THREE.Raycaster();
    this.dirty = true;
  }

  /** @param surface the canvas painted for the cut face, or for the film */
  set(picture, { open, surface, picked }) {
    const { frame, motions, view, shot } = picture;
    const xray = picture.kind === 'X-ray';
    this.picture = picture;
    this.leg.pose(motions);
    // Everything nearer to the reader than the cut is taken away.
    const cut = open && !xray;
    this.knife.normal.set(...scale(frame.normal, -1));
    this.knife.constant = cut ? dot(frame.normal, frame.center) - 0.03 : FAR;

    const muscles = !xray && (cut || view.muscles);
    for (const [id, mesh] of Object.entries(this.leg.parts)) {
      const { layer } = mesh.userData;
      const strands = BELLIES.includes(id) && shot.torn?.[id];
      let a = layer === 'skin' ? (cut ? 1 : 0.3) : layer === 'muscle' ? (muscles && !strands ? 1 : 0) : layer === 'joint' ? (xray ? 0 : 1) : 1;
      if (layer === 'muscle' && !muscles && view.also?.includes(id) && !strands) a = 1;
      this.leg.show(id, a);
      const own = mesh.material.userData;
      own.uGlow.value = id === picked ? 1.5 : 0;
      own.uGlowColor.value.copy(id === picked ? PICK : WARM);
      own.uCrack.value = 0;
      own.uSpotOn.value = 0;
    }
    this.leg.parts.medialMeniscus.material.userData.uTear.value.set(shot.meniscus ? 1 : 0, 0, 0, 0);
    if (shot.crack) {
      const own = this.leg.parts[shot.crack.bone].material.userData;
      own.uSpot.value.set(...shot.crack.at, 1.3);
      own.uAcross.value.set(...shot.crack.across);
      own.uCrack.value = 1;
      own.uSpotOn.value = 0.6;
    }
    for (const [name, rope] of Object.entries(this.ropes)) {
      const torn = shot.torn?.[name] ?? 0;
      const sore = shot.sore?.rope === name ? 1 : 0;
      const whole = BELLIES.includes(name);
      rope.site = sore ? (shot.sore.from + shot.sore.to) / 2 : ROPES[name].site ?? 0.5;
      rope.show(whole ? (torn && (muscles || view.also?.includes(name)) ? 1 : 0) : 1);
      rope.update(motions, { torn, worn: sore });
      rope.material.emissive.copy(PICK);
      rope.material.emissiveIntensity = name === picked ? 0.75 : 0;
    }

    // The sheet is the cut itself, or the film on the far side of the leg from the tube.
    const beam = scale(frame.normal, -(view.tube ?? 1)); // which way the X-rays fly
    const middle = xray ? add(frame.center, scale(beam, FILM)) : frame.center;
    this.sheet.matrix.makeBasis(vector(frame.right), vector(frame.up), vector(frame.normal)).setPosition(...middle);
    this.sheet.matrixWorldNeedsUpdate = true;
    const [w, h] = frame.size;
    this.glass.scale.set(w, h, 1);
    this.face.scale.set(w, h, 1);
    this.glass.visible = !xray && !cut;
    this.face.visible = xray || cut;
    const [left, right, top, bottom] = this.edges;
    left.scale.set(0.24, h + 0.24, 0.24); left.position.set(-w / 2, 0, 0);
    right.scale.set(0.24, h + 0.24, 0.24); right.position.set(w / 2, 0, 0);
    top.scale.set(w, 0.09, 0.09); top.position.set(0, h / 2, 0);
    bottom.scale.set(w, 0.09, 0.09); bottom.position.set(0, -h / 2, 0);
    if (!this.skin) {
      this.skin = new THREE.CanvasTexture(surface);
      this.skin.colorSpace = THREE.SRGBColorSpace;
      this.skin.anisotropy = 4;
      this.face.material.map = this.skin;
      this.face.material.needsUpdate = true;
    }
    this.skin.needsUpdate = true;

    if (!xray) this.tube.visible = this.rays.visible = false;
    if (xray) {
      const from = add(frame.center, scale(beam, -TUBE));
      this.tube.position.set(...from);
      this.tube.lookAt(...add(from, beam));
      const spots = this.rays.geometry.attributes.position;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], i) => {
        spots.setXYZ(i * 2, ...from);
        spots.setXYZ(i * 2 + 1, ...add(fromPicture(frame, [(x * w) / 2, (y * h) / 2]), scale(beam, FILM)));
      });
      spots.needsUpdate = true;
    }
    this.beam = beam;
    this.middle = middle;
    this.dirty = true;
  }

  /** Shows where a point of the flat picture is on the leg. `depth` is toward the reader. */
  mark(point, depth = 0) {
    const on = Boolean(point);
    const xray = this.picture?.kind === 'X-ray';
    this.dot.visible = this.ring.visible = on;
    this.ray.visible = on && xray;
    this.dirty = true;
    if (!on) return;
    const { frame } = this.picture;
    const at = add(fromPicture(frame, point), scale(frame.normal, depth));
    this.dot.position.set(...at);
    this.ring.position.set(...at);
    if (xray) {
      const spots = this.ray.geometry.attributes.position;
      const flat = fromPicture(frame, point);
      spots.setXYZ(0, ...add(flat, scale(this.beam, -TUBE)));
      spots.setXYZ(1, ...add(flat, scale(this.beam, FILM)));
      spots.needsUpdate = true;
    }
  }

  /** The point of the flat picture under a point of the screen, or null. x and y run from -1 to 1. */
  point(x, y) {
    const { frame, kind } = this.picture;
    this.caster.setFromCamera(new THREE.Vector2(x, y), this.eye.camera);
    const from = this.caster.ray.origin.toArray();
    const along = this.caster.ray.direction.toArray();
    // A slice is touched where the line of sight meets it. For an X-ray, any height over the film lands on the same spot.
    const base = kind === 'X-ray' ? this.middle : frame.center;
    const slope = dot(along, frame.normal);
    if (Math.abs(slope) < 0.02) return null;
    const far = dot(sub(base, from), frame.normal) / slope;
    if (far < 0) return null;
    const spot = toPicture(frame, add(from, scale(along, far)));
    return Math.abs(spot[0]) < frame.size[0] / 2 && Math.abs(spot[1]) < frame.size[1] / 2 ? spot : null;
  }

  look({ turn, tilt, size }, still) {
    const { frame, view } = this.picture;
    const point = view.kind === 'X-ray' ? add(frame.center, scale(this.beam, -6)) : frame.center;
    this.tube.visible = this.rays.visible = view.kind === 'X-ray';
    this.face.material.opacity = 1;
    this.eye.look({ point, size, turn, tilt }, still);
    this.dirty = true;
  }

  /** Straight at the picture, the way it is read. */
  lineUp(still) {
    const { frame } = this.picture;
    this.tube.visible = this.rays.visible = false; // they would stand in the way
    const [x, y, z] = frame.normal;
    const turn = Math.hypot(x, z) < 0.03 ? 0 : Math.atan2(x, z);
    const tilt = Math.max(-1.55, Math.min(1.55, Math.asin(y)));
    // The camera keeps the sky up. Roll it until the top of the picture is up instead.
    const up = [-Math.sin(turn) * Math.sin(tilt), Math.cos(tilt), -Math.cos(turn) * Math.sin(tilt)];
    const right = [Math.cos(turn), 0, -Math.sin(turn)];
    const roll = -Math.atan2(dot(frame.up, right), dot(frame.up, up));
    const deg = 180 / Math.PI;
    this.eye.look({ point: this.middle, size: frame.size[1] * 1.16, turn: turn * deg, tilt: tilt * deg, roll: roll * deg }, still);
    // A film between the eye and the leg is thinned, so the bone shows through it.
    this.face.material.opacity = this.picture.view.tube === -1 ? 0.62 : 1;
    this.dirty = true;
  }

  relight() {
    this.scene.environment = softBoxes(this.renderer);
    this.dirty = true;
  }

  resize(width, height, ratio) {
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.eye.frame(width / height, { x: 0, y: 0 }, 0.8);
    this.dirty = true;
  }

  /** @returns whether anything was drawn */
  tick(seconds, still) {
    const flying = this.eye.tick(seconds, still);
    if (!flying && !this.dirty) return false;
    const { camera } = this.eye;
    const distance = camera.position.distanceTo(this.dot.position);
    this.dot.scale.setScalar(distance * 0.0042);
    this.ring.scale.setScalar(distance * 0.0056);
    this.ring.quaternion.copy(camera.quaternion);
    this.lights.quaternion.copy(camera.quaternion);
    this.lights.updateMatrixWorld();
    this.renderer.render(this.scene, camera);
    this.dirty = false;
    return true;
  }
}
