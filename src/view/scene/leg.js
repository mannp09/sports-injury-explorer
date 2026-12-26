// The leg on the GPU: every part is skinned to the seven rigid segments.

import * as THREE from '../../../vendor/three/three.module.min.js';
import { unpack } from '../../core/scan.js';
import { SEGMENTS } from '../../core/pose.js';
import { show, tissue } from './tissue.js';

const materialOf = (part) => {
  if (part.layer === 'bone') return tissue('bone');
  if (part.layer === 'muscle') return tissue('muscle', part.id === 'achilles' || part.id === 'iliotibialBand' ? { roughness: 0.4 } : {});
  if (part.layer === 'skin') return tissue('skin');
  if (!part.id.includes('Meniscus')) return tissue('cartilage');
  return tissue('meniscus', { center: [(part.low[0] + part.high[0]) / 2, (part.low[2] + part.high[2]) / 2] });
};

export class Leg {
  constructor(head, buffer) {
    this.marks = head.marks;
    this.group = new THREE.Group();
    this.bones = SEGMENTS.map((name) => {
      const bone = new THREE.Bone();
      bone.name = name;
      bone.matrixAutoUpdate = false;
      bone.matrixWorldAutoUpdate = false;
      return bone;
    });
    this.skeleton = new THREE.Skeleton(this.bones, SEGMENTS.map(() => new THREE.Matrix4()));
    this.parts = {};
    for (const entry of head.parts) {
      const data = unpack(entry, buffer);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(data.position, 3));
      geometry.setAttribute('normal', new THREE.BufferAttribute(data.normal, 3));
      geometry.setAttribute('skinIndex', new THREE.BufferAttribute(data.bone, 4));
      geometry.setAttribute('skinWeight', new THREE.BufferAttribute(data.weight, 4, true));
      geometry.setAttribute('extra', new THREE.BufferAttribute(data.extra, 2, true));
      geometry.setIndex(new THREE.BufferAttribute(data.index, 1));
      const mesh = new THREE.SkinnedMesh(geometry, materialOf(entry));
      mesh.name = entry.id;
      mesh.userData.layer = entry.layer;
      mesh.frustumCulled = false;
      mesh.bind(this.skeleton, new THREE.Matrix4());
      mesh.renderOrder = entry.layer === 'skin' ? 4 : entry.layer === 'muscle' ? 3 : 1;
      this.parts[entry.id] = mesh;
      this.group.add(mesh);
    }
  }

  /** @param motions from core/pose.js solve() */
  pose(motions) {
    this.motions = motions;
    SEGMENTS.forEach((name, i) => {
      const m = motions[name];
      this.bones[i].matrixWorld.set(m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[11], 0, 0, 0, 1);
    });
    this.skeleton.update();
  }

  show(id, amount) {
    if (this.parts[id]) show(this.parts[id], amount);
  }
}
