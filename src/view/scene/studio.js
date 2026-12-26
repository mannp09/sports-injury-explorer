// A dark room with a warm key light, a cool rim, and soft boxes for the wet
// highlights on cartilage and tendon.

import * as THREE from '../../../vendor/three/three.module.min.js';

export function makeStudio(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();

  scene.environment = softBoxes(renderer);
  scene.environmentIntensity = 0.5;

  // The lights hang from the camera, so whatever you turn to is well lit.
  const rig = new THREE.Group();
  const lamp = (color, power, x, y, z) => {
    const light = new THREE.DirectionalLight(color, power);
    light.position.set(x, y, z);
    rig.add(light, light.target);
  };
  lamp(0xfff0de, 2.5, -4, 5, 6);
  lamp(0x9fc4ff, 1.5, 7, 2, -5);
  lamp(0xffd9c0, 0.7, -7, -2, -3);
  scene.add(rig);
  return { renderer, scene, rig };
}

export function softBoxes(renderer) {
  const room = new THREE.Scene();
  const panel = (width, height, power, position) => {
    const light = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(power), side: THREE.DoubleSide }));
    light.position.set(...position);
    light.lookAt(0, 0, 0);
    room.add(light);
  };
  panel(9, 6, 8, [-7, 8, 7]);
  panel(3, 12, 5, [11, 2, 4]);
  panel(3, 12, 3, [-11, 1, -4]);
  panel(16, 3, 3, [0, 11, -3]);
  panel(30, 10, 0.9, [0, 8, 15]);
  panel(30, 14, 0.35, [0, -4, 15]);
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.04);
  generator.dispose();
  return texture;
}
