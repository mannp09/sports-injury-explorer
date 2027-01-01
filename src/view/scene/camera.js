// Flies between framed views and lets you turn all the way around each one.

import * as THREE from '../../../vendor/three/three.module.min.js';

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const RAD = Math.PI / 180;

export class Rig {
  constructor() {
    this.camera = new THREE.PerspectiveCamera(22, 1, 1, 900);
    this.now = { x: 0, y: 0, z: 0, size: 90, turn: 0.4, tilt: 0.05, zoom: 1, roll: 0 };
    this.goal = { ...this.now };
    this.touched = false;
    this.pace = 3.4;
    this.limits = [-1.2, 1.35]; // how far it may look from below and from above
  }

  /** @param view { point, size, turn, tilt, roll } degrees; size is centimeters that must fit */
  look(view, still) {
    const [x, y, z] = view.point;
    let turn = view.turn * RAD;
    // Take the short way around.
    turn += Math.round((this.now.turn - turn) / (2 * Math.PI)) * 2 * Math.PI;
    this.goal = { x, y, z, size: view.size, turn, tilt: view.tilt * RAD, zoom: 1, roll: (view.roll ?? 0) * RAD };
    this.touched = false;
    if (still) this.now = { ...this.goal };
  }

  /** The leg moved: keep the subject in the middle without touching the angle. */
  follow([x, y, z]) {
    Object.assign(this.goal, { x, y, z });
  }

  orbit(dx, dy) {
    const way = Math.cos(this.goal.roll) < 0 ? -1 : 1; // a picture held upside down turns the other way
    this.goal.turn -= dx * way;
    this.goal.tilt = clamp(this.goal.tilt + dy * way, ...this.limits);
    this.touched = true;
  }

  zoom(factor) {
    this.goal.zoom = clamp(this.goal.zoom * factor, 0.35, 3.2);
    this.touched = true;
  }

  tick(seconds, still) {
    const pull = still ? 1 : 1 - Math.exp(-this.pace * seconds);
    let moving = false;
    for (const key of Object.keys(this.goal)) {
      const gap = this.goal[key] - this.now[key];
      if (Math.abs(gap) < 0.0005) this.now[key] = this.goal[key];
      else {
        this.now[key] += gap * (key === 'turn' || key === 'tilt' || key === 'zoom' ? Math.min(1, pull * 1.6) : pull);
        moving = true;
      }
    }
    this.apply();
    return moving;
  }

  /** @param shift how far to push the subject off center, as a share of the frame */
  frame(aspect, shift = { x: 0, y: 0 }, safe = 1) {
    this.camera.aspect = aspect;
    this.shift = shift;
    this.safe = safe;
    this.camera.updateProjectionMatrix();
  }

  apply() {
    const { camera, now } = this;
    const half = Math.tan((camera.fov * RAD) / 2);
    const distance = (now.size / 2 / (half * Math.min(1, camera.aspect * (this.safe ?? 1)))) * now.zoom;
    camera.position.set(
      now.x + Math.sin(now.turn) * Math.cos(now.tilt) * distance,
      now.y + Math.sin(now.tilt) * distance,
      now.z + Math.cos(now.turn) * Math.cos(now.tilt) * distance,
    );
    camera.lookAt(now.x, now.y, now.z);
    if (now.roll) camera.rotateZ(now.roll);
    const { x = 0, y = 0 } = this.shift ?? {};
    camera.near = Math.max(0.5, distance - 90);
    camera.far = distance + 160;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] += -x * 2;
    camera.projectionMatrix.elements[9] += -y * 2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
  }
}
