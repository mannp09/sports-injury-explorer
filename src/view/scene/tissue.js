// What each tissue looks like. One standard material, patched: fine grain for
// bone, long fibers and pale tendon for muscle, a glassy shell when faded, and
// swelling that pushes the skin out.

import * as THREE from '../../../vendor/three/three.module.min.js';

export const LOOK = {
  bone: { color: 0xe9dcc3, roughness: 0.62, kind: 0 },
  cartilage: { color: 0xbfd6df, roughness: 0.22, kind: 1 },
  meniscus: { color: 0xe7e2d4, roughness: 0.32, kind: 2 },
  muscle: { color: 0x9c3228, roughness: 0.46, kind: 3 },
  skin: { color: 0xc98f6d, roughness: 0.56, kind: 4 },
};

/** Shared by every part, so swelling looks the same through all layers. */
export const swelling = {
  uAt: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 1)) },
  uSwell: { value: 0 },
  uBruise: { value: 0 },
  uSleeve: { value: 0 },
};

const NOISE = `
float hash31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float grain(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

/** Ordinary blending, spelled out, so a part can fade without a second shader. */
export const FADES = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, forceSinglePass: true };

export function tissue(name, options = {}) {
  const look = { ...LOOK[name], ...options };
  const material = new THREE.MeshPhysicalMaterial({
    color: look.color, roughness: look.roughness, metalness: 0,
    // Never exactly zero: with it, all the tissues share one shader and the page opens sooner.
    clearcoat: look.kind === 1 || look.kind === 2 ? 0.7 : look.kind === 3 ? 0.35 : 0.001, clearcoatRoughness: 0.3,
    ...FADES,
    side: look.kind === 2 ? THREE.DoubleSide : THREE.FrontSide,
  });
  const own = {
    uShow: { value: 1 }, uGlow: { value: 0 }, uGlowColor: { value: new THREE.Color(0xff5a3c) }, uKind: { value: look.kind },
    uTear: { value: new THREE.Vector4(0, 0, 0, 0) }, // open, kind, mended, trimmed
    uSpot: { value: new THREE.Vector4(0, 0, 0, 0) }, // place and size of a sore or a crack
    uSpotOn: { value: 0 }, uCrack: { value: 0 }, uAcross: { value: new THREE.Vector3(0.18, -0.24, 0.95) },
  };
  material.userData = own;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own, swelling);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec2 extra; varying vec2 vExtra; varying vec3 vRest; varying float vPuff;
        uniform vec4 uAt[4]; uniform float uSwell; uniform float uKind; uniform vec4 uTear;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vExtra = extra; vRest = position; vPuff = 0.;
        for (int i = 0; i < 4; i++) { vec3 d = position - uAt[i].xyz; vPuff += exp(-dot(d, d) / (abs(uAt[i].w) * abs(uAt[i].w))) * step(.01, abs(uAt[i].w)) * sign(uAt[i].w); }
        vPuff = clamp(vPuff, 0., 1.15);
        if (uKind > 3.5) transformed += normal * vPuff * uSwell * 1.35;
        if (uKind > 1.5 && uKind < 2.5 && uTear.y > .5 && uTear.y < 1.5) {
          // Bucket handle: the inner strip swings toward the middle of the knee.
          float strip = 1. - smoothstep(.5, .56, extra.y);
          float span = smoothstep(.36, .5, extra.x) * (1. - smoothstep(.8, .92, extra.x));
          float away = uTear.x * (1. - uTear.z) * strip * span;
          transformed += (vec3(MENISCUS_X, position.y, MENISCUS_Z) - position) * away * .5 + vec3(0., .16, 0.) * away;
        }`.replace('MENISCUS_X', (look.center?.[0] ?? 0).toFixed(3)).replace('MENISCUS_Z', (look.center?.[1] ?? 0).toFixed(3)));
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vExtra; varying vec3 vRest; varying float vPuff;
        uniform float uShow, uGlow, uKind, uSwell, uBruise, uSpotOn, uCrack; uniform vec3 uGlowColor; uniform vec4 uTear, uSpot; uniform vec3 uAcross; uniform float uSleeve;
#define SLEEVE 29.6
${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float edgeGlow = 0., crackLine = 0., crackArea = 0.;
        // Skin is worn like a sleeve: it stops at mid thigh, and hides the muscle under it.
        if (uKind > 3.5 && vRest.y > SLEEVE) discard;
        if (uKind > 2.5 && uKind < 3.5 && vRest.y < SLEEVE - .3 && uSleeve > .5) discard;
        if (uKind < .5) {
          float g = grain(vRest * 3.) * .5 + grain(vRest * 11.) * .3 + grain(vRest * 34.) * .2;
          diffuseColor.rgb *= .84 + .3 * g;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1., .9, .76), smoothstep(.5, .75, grain(vRest * .9)) * .35);
        } else if (uKind > 1.5 && uKind < 2.5) {
          float cut = 0., v = vExtra.y, u = vExtra.x;
          float arc = smoothstep(.34, .46, u) * (1. - smoothstep(.82, .94, u));
          float wave = (grain(vRest * 9.) - .5) * .03;
          float width = .085 * uTear.x * (1. - uTear.z * .97);
          if (uTear.y < .5) cut = step(abs(v - .74 + wave), width * arc);
          else if (uTear.y < 1.5) cut = step(abs(v - .53 + wave), width * 1.2 * arc);
          else cut = step(abs(u - .56 + wave * .4), width * .32 * (1.1 - v) * step(v, .72));
          float trimEdge = uTear.y > 1.5 ? smoothstep(.0, .13, abs(u - .56)) * .0 + (1. - smoothstep(.05, .15, abs(u - .56))) * .66 : .56 * arc;
          if (uTear.w > .001 && v < trimEdge * uTear.w) discard;
          if (cut > .5 && uTear.x > .02) { if (uTear.x > .5) discard; diffuseColor.rgb = vec3(.10, .01, .01); }
          // The outer third carries blood, the inner two thirds do not.
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .36, .30), smoothstep(.6, .78, v) * .62);
          diffuseColor.rgb *= .88 + .2 * grain(vec3(u * 90., v * 7., vRest.y * 3.));
          edgeGlow = uTear.x * (1. - uTear.z) * smoothstep(.16, .0, uTear.y < .5 ? abs(v - .74) : uTear.y < 1.5 ? abs(v - .53) : abs(u - .56) * 1.4 + step(.74, v)) * (uTear.y > 1.5 ? 1. : arc) * (1. - uTear.w);
        } else if (uKind > 2.5 && uKind < 3.5) {
          float long1 = grain(vRest * vec3(7., .55, 7.)), long2 = grain(vRest * vec3(19., 1.1, 19.)), long3 = grain(vRest * vec3(42., 2., 42.));
          float f = long1 * .4 + long2 * .38 + long3 * .22;
          vec3 red = diffuseColor.rgb * (.62 + .78 * f);
          vec3 pale = vec3(.86, .80, .69) * (.76 + .36 * f);
          diffuseColor.rgb = mix(red, pale, smoothstep(.25, .8, vExtra.x + (f - .5) * .35));
        } else if (uKind > 3.5) {
          diffuseColor.rgb *= .92 + .14 * grain(vRest * 6.) ;
          float hurt = vPuff * smoothstep(.0, .5, uSwell);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .33, .25), hurt * .58);
          float blotch = smoothstep(.36, .72, grain(vRest * .8 + 4.) * .7 + grain(vRest * 2.2) * .3) * vPuff * uBruise;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.26, .12, .30), blotch * .66);
        }
        if (uSpotOn > 0.) {
          vec3 d = vRest - uSpot.xyz; float near = exp(-dot(d, d) / (uSpot.w * uSpot.w));
          edgeGlow = max(edgeGlow, near * uSpotOn);
        }
        if (uCrack > 0.) {
          vec3 d = vRest - uSpot.xyz; float line = abs(dot(d, uAcross) + (grain(vRest * 6.) - .5) * .16);
          float inside = 1. - smoothstep(1.1, 1.3, length(d));
          crackLine = (1. - smoothstep(.02 + .035 * uCrack, .05 + .05 * uCrack, line)) * inside;
          crackArea = (1. - smoothstep(.35, 1.25, length(d))) * smoothstep(0., .3, uCrack);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12, .02, .02), crackLine * uCrack);
          edgeGlow = max(edgeGlow, (1. - smoothstep(.0, .5, line)) * inside * uCrack * .55);
        }
        // On an X-ray a break is a dark line through pale bone, with no red around it.
        float film = smoothstep(.6, 1.6, uGlow);
        edgeGlow *= 1. - film;
        diffuseColor.rgb = mix(diffuseColor.rgb, uGlowColor, clamp(edgeGlow, 0., 1.) * .62);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlowColor * (edgeGlow * .34 + uGlow * .22) * (1. - film * crackLine * smoothstep(0., .3, uCrack));`)
      .replace('#include <opaque_fragment>', `
        float facing = abs(dot(normalize(vViewPosition), normal));
        float rim = pow(1. - facing, 2.4);
        float shell = uKind > 3.5 ? rim * .5 + .02 : rim * .55 + .1;
        diffuseColor.a = mix(shell * smoothstep(0., .1, uShow), 1., smoothstep(.55, 1., uShow));
        diffuseColor.a = max(diffuseColor.a, film * max(crackArea * .42, crackLine * smoothstep(0., .3, uCrack) * .92));
        outgoingLight *= 1. - film * crackLine * smoothstep(0., .3, uCrack) * .92;
        #include <opaque_fragment>`);
  };
  return material;
}

/** 1 is solid, about 0.3 is a glass shell, 0 is gone. */
export function show(mesh, amount) {
  const { material } = mesh;
  material.userData.uShow.value = amount;
  mesh.visible = amount > 0.01;
  const solid = amount > 0.995;
  if (material.transparent === solid) {
    material.transparent = !solid;
    material.depthWrite = solid;
  }
}
