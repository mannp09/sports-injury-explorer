// Braces, boots and wraps are cut from the skin itself, a little larger.

import * as THREE from '../../../vendor/three/three.module.min.js';
import { swelling } from './tissue.js';

const CUTS = {
  // keep(rest position) in GLSL, how far it stands off the skin, color
  ankle: { keep: 'p.y < -30. && p.z < 5.2 && !(p.z < -5.4 && p.y < -43.2)', off: 0.16, color: 0x3d4452, laces: 1 },
  boot: { keep: 'p.y < -13. && p.z < 11.5 && window > .0', off: 0.75, color: 0x434852, laces: 0 },
  // Two cuffs above the joint and two below it.
  knee: { keep: '(p.y > 14.7 && p.y < 19.3) || (p.y > 7.6 && p.y < 10.8) || (p.y > -10.1 && p.y < -7.) || (p.y > -18.6 && p.y < -14.2)', off: 0.32, color: 0x454c5c, laces: 0 },
  thigh: { keep: 'p.y > 11. && p.y < 26.', off: 0.14, color: 0xb39a7c, laces: 0 },
};

export function cloth(leg, cut) {
  const { keep, off, color, laces } = CUTS[cut];
  const source = leg.parts.skin;
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.88, side: THREE.DoubleSide, transparent: true });
  const uFade = { value: 0 };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, swelling, { uFade });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform vec4 uAt[4]; uniform float uSwell;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRest = position;
        // It gives way to swelling as the skin does.
        float puff = 0.;
        for (int i = 0; i < 4; i++) { vec3 d = position - uAt[i].xyz; puff += exp(-dot(d, d) / (uAt[i].w * uAt[i].w + .001)) * step(.01, uAt[i].w); }
        transformed += normal * (${off.toFixed(2)} + clamp(puff, 0., 1.15) * uSwell * 1.35);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform float uFade;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p = vRest;
        // The boot has a window on its outer side, so you can watch the tendon.
        float window = max(max(abs(p.y + 28.5) - 9., -2.6 - p.x), p.z - 1.2);
        if (!(${keep})) discard;
        float weave = .5 + .5 * sin(p.y * 24.) * sin((p.x + p.z) * 24.);
        diffuseColor.rgb *= .8 + .3 * weave;
        ${cut === 'boot' ? 'float strap = smoothstep(.72, .78, abs(fract(p.y / 5.) * 2. - 1.)) * step(-42., p.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03), max(strap, step(p.y, -44.2))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .55, .62), 1. - smoothstep(.2, .34, window));' : ''}
        ${cut === 'knee' ? 'float mid = p.y > 12. ? 17. : p.y > 0. ? 9.2 : p.y > -12. ? -8.6 : -16.4; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .16, .22), 1. - smoothstep(.62, .7, abs(p.y - mid)));' : ''}
        ${cut === 'thigh' ? 'float turn = fract(p.y * .5 + atan(p.x, p.z) * .16); diffuseColor.rgb *= .72 + .28 * smoothstep(.0, .1, turn);' : ''}
        ${laces ? 'float lace = smoothstep(.16, .1, abs(fract(p.y * .9 + abs(p.x + 1.2) * .5) - .5)) * step(1.2, p.z) * step(abs(p.x + 1.2), 1.7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .76, .82), lace);' : ''}
        diffuseColor.a = uFade;`);
  };
  material.customProgramCacheKey = () => `cloth-${cut}`;
  const mesh = new THREE.SkinnedMesh(source.geometry, material);
  mesh.frustumCulled = false;
  mesh.bind(leg.skeleton, new THREE.Matrix4());
  mesh.renderOrder = 5;
  mesh.visible = false;
  mesh.userData.fade = (k) => { uFade.value = k; mesh.visible = k > 0.02; };
  return mesh;
}
