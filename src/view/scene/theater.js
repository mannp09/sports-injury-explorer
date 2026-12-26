// Puts one moment on screen: a pose, the state of the tissue, a layer and a
// camera. It knows nothing about buttons or text.

import * as THREE from '../../../vendor/three/three.module.min.js';
import { add, apply, move, multiply, sub } from '../../core/rigid.js';
import { SEGMENTS, handover, mixPose } from '../../core/pose.js';
import { mixState } from '../../core/story.js';
import { glass, layers, levelFor } from '../../core/layers.js';
import { swellingSites } from '../../core/swelling.js';
import { makeStudio, softBoxes } from './studio.js';
import { Rig } from './camera.js';
import { Leg } from './leg.js';
import { Rope } from './rope.js';
import { Props, sites } from './props.js';
import { floor } from './kit.js';
import { swelling } from './tissue.js';

// kind, strands, and where along its length each one tends to tear
const ROPES = {
  acl: { count: 120 }, pcl: { count: 120 }, mcl: { count: 130, site: 0.32, recoil: 0.14 }, lcl: { count: 90, recoil: 0.2 },
  patellarTendon: { kind: 'tendon', straight: true, count: 150, site: 0.12, recoil: 0.12, scatter: 0.05 },
  atfl: { count: 80 }, cfl: { count: 70 }, ptfl: { count: 46 }, aitfl: { count: 80 }, pitfl: { count: 60 },
  deltoidFront: { count: 50 }, deltoidMiddle: { count: 60 }, deltoidBack: { count: 50 },
  mpfl: { count: 90, site: 0.16 },
  achilles: { kind: 'tendon', count: 190, site: 0.68, scatter: 0.05, recoil: 0.16 },
  bicepsFemoris: { kind: 'muscle', count: 460, site: 0.36, scatter: 0.035, recoil: 0.16 },
  rectusFemoris: { kind: 'muscle', count: 460, site: 0.52, scatter: 0.035, recoil: 0.16 },
  gastrocMedial: { kind: 'muscle', count: 460, site: 0.7, scatter: 0.035, recoil: 0.16 },
};
// These are drawn as whole muscles until they are the injury on show.
const WHOLE = ['achilles', 'bicepsFemoris', 'rectusFemoris', 'gastrocMedial'];
const QUADS = ['rectusFemoris', 'vastusLateralis', 'vastusMedialis', 'vastusIntermedius'];
const BONES = ['femur', 'tibia', 'fibula', 'patella', 'hip', 'talus', 'calcaneus', 'navicular', 'cuboid', 'cuneiforms', 'metatarsals', 'fifthMetatarsal', 'toes'];
// Bones that turn to glass so you can see the hardware inside them.
const INSIDE = {
  acl: ['femur', 'tibia', 'femoralCartilage', 'medialTibialCartilage', 'lateralTibialCartilage'],
  kneecap: ['femur', 'patella', 'femoralCartilage', 'patellarCartilage'],
  pcl: ['femur', 'tibia', 'fibula', 'femoralCartilage'],
  patellar: ['patella', 'patellarCartilage'], high: ['tibia', 'fibula'], jones: ['fifthMetatarsal'],
};
// With `see`, everything around the PCL steps aside.
const ASIDE = { pcl: ['femoralCartilage', 'medialTibialCartilage', 'lateralTibialCartilage', 'medialMeniscus', 'lateralMeniscus', 'patella', 'patellarCartilage', 'patellarTendon', 'lcl', 'mcl', 'mpfl', 'acl'] };
// What has to turn to glass before Find A Part can show you what lies behind it.
const OVER_KNEE = ['patella', 'patellarCartilage', 'patellarTendon', 'mpfl'];
const COVERS = {
  acl: ['femur', 'femoralCartilage', ...OVER_KNEE], pcl: ['femur', 'femoralCartilage'],
  patellarCartilage: OVER_KNEE, femoralCartilage: OVER_KNEE,
  medialTibialCartilage: ['femur', 'femoralCartilage', 'medialMeniscus', 'mcl', ...OVER_KNEE],
  lateralTibialCartilage: ['femur', 'femoralCartilage', 'lateralMeniscus', 'lcl', ...OVER_KNEE],
  medialMeniscus: ['mcl', ...OVER_KNEE], lateralMeniscus: ['lcl', ...OVER_KNEE],
};
const FOLLOWS = {
  hip: 'pelvis', femur: 'femur', tibia: 'tibia', fibula: 'fibula', patella: 'patella', talus: 'talus',
  calcaneus: 'foot', navicular: 'foot', cuboid: 'foot', cuneiforms: 'foot', metatarsals: 'foot', fifthMetatarsal: 'foot', toes: 'foot',
  femoralCartilage: 'femur', patellarCartilage: 'patella', footMuscles: 'foot', glutes: 'pelvis',
  gastrocMedial: 'tibia', gastrocLateral: 'tibia', soleus: 'tibia', popliteus: 'tibia', achilles: 'tibia', tibialisAnterior: 'tibia',
  tibialisPosterior: 'tibia', toeExtensors: 'tibia', toeFlexors: 'tibia', fibularis: 'tibia',
  medialTibialCartilage: 'tibia', lateralTibialCartilage: 'tibia', medialMeniscus: 'tibia', lateralMeniscus: 'tibia',
};

const clamp = (v) => Math.min(1, Math.max(0, v));
const HUGE = new THREE.Sphere(new THREE.Vector3(), 500);
const XRAY = new THREE.Color(0x7fc4ff);
const WARM = new THREE.Color(0xff5a3c);
const PICK = new THREE.Color(0x2997ff);

export class Theater {
  constructor(canvas, data, buffer) {
    this.data = data;
    this.marks = data.marks;
    Object.assign(this, makeStudio(canvas));
    this.lights = this.rig;
    this.eye = new Rig();
    this.leg = new Leg(data, buffer);
    this.scene.add(this.leg.group);
    this.ropes = {};
    for (const [name, rope] of Object.entries(data.ropes)) {
      const strand = new Rope(name, rope, ROPES[name]);
      strand.home = ROPES[name].site ?? 0.5;
      this.ropes[name] = strand;
      this.scene.add(strand.mesh);
    }
    this.props = new Props(this.leg, this.ropes, data);
    this.scene.add(this.props.group);
    this.floor = floor();
    this.scene.add(this.floor);
    this.spots = sites(data.marks, data.ropes);
    this.wet = swellingSites(data.marks, data.ropes);
    this.injury = null;
    this.picked = null;
    this.finding = false;
    this.rested = 0;
    this.level = 1;
    this.dirty = true;
    this.shown = { pose: {}, state: {}, held: 'femur', level: 1 };
  }

  /** A new injury, tab or option. The leg glides from where it was. */
  enter(injury, option, still, pace = 0.8) {
    this.pace = pace;
    this.injury = injury;
    this.option = option;
    this.props.use(injury?.id, option);
    this.props.donor = null;
    this.from = still ? null : { ...this.shown };
    this.blend = still ? 1 : 0;
    this.dirty = true;
  }

  /** @param moment { pose, state, held, heldBefore, k, level, own, grade }, `own` when the level was set by hand */
  set(moment) {
    this.moment = moment;
    this.rested = 0;
    this.dirty = true;
  }

  look(view, still) {
    if (!this.motions) this.compose();
    this.view = view;
    this.eye.look({ ...view, point: this.target(view) }, still);
    this.dirty = true;
  }

  /** Where a named spot is right now. */
  target(view) {
    const { marks, spots, motions } = this;
    if (!motions) return view.point ?? [0, 0, 0];
    const on = (segment, point) => apply(motions[segment], point);
    if (view.part) return this.middle(view.part);
    if (view.point) return on('femur', view.point);
    switch (view.at) {
      case 'thigh': return on('femur', [0.6, 16, 1]);
      case 'patella': return on('patella', marks.patellaCenter);
      case 'patellarTendon': return this.ropes.patellarTendon.point(motions, 0.35);
      case 'notch': return on('tibia', [-0.8, 1.2, 0]);
      case 'medialMeniscus': return on('tibia', [-2.6, -0.3, 0]);
      case 'lateralMalleolus': return on('fibula', add(marks.lateralMalleolus, [-0.4, 0.6, 1.4]));
      case 'ankleCenter': return on('talus', marks.ankleCenter);
      case 'plafond': return on('tibia', add(marks.plafond, [1, 0.6, 0]));
      case 'achilles': return on('tibia', add(spots.achilles, [0, 0, 1]));
      case 'achillesHeel': return on('foot', add(spots.achillesHeel, [0, 0, 1]));
      case 'jones': return on('foot', spots.jones);
      case 'hamstring': return on('femur', add(spots.hamstring, [0, -3, 1]));
      case 'quad': return on('femur', add(spots.quad, [0, -1, -1]));
      case 'calf': return on('tibia', add(spots.calf, [1, 0, 1]));
      case 'shin': return on('tibia', marks.shinEdge);
      default: return on('femur', marks.kneeCenter);
    }
  }

  middle(id) {
    if (this.data.ropes[id] && !WHOLE.includes(id)) return this.ropes[id].point(this.motions, 0.5);
    const { low, high } = this.data.parts.find((p) => p.id === id);
    return apply(this.motions[FOLLOWS[id] ?? 'femur'], [0, 1, 2].map((i) => (low[i] + high[i]) / 2));
  }

  span(id) {
    const rope = this.data.ropes[id];
    if (rope && !WHOLE.includes(id)) return Math.max(9, Math.hypot(...sub(rope.center.slice(-3), rope.center.slice(0, 3))) + 5);
    const { low, high } = this.data.parts.find((p) => p.id === id);
    return Math.hypot(...sub(high, low)) * 1.15 + 5;
  }

  /** The browser took the graphics card away and gave it back. */
  relight() {
    this.scene.environment = softBoxes(this.renderer);
    this.dirty = true;
  }

  resize(width, height, ratio, shift, safe) {
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.eye.frame(width / height, shift, safe);
    this.dirty = true;
  }

  /** @returns whether anything is still moving */
  tick(seconds, still, clock) {
    const gliding = this.blend < 1;
    if (gliding) { this.blend = Math.min(1, this.blend + seconds / this.pace); this.dirty = true; }
    if (this.dirty || gliding) this.compose(clock);
    const flying = this.eye.tick(seconds, still);
    // The markers pulse to be noticed, then rest, so a page left open costs nothing.
    this.rested += seconds;
    const beating = this.beating && !still && this.rested < 5;
    if (flying || this.dirty || beating) {
      if (flying) this.compose(clock);
      this.props.facing = this.eye.camera.quaternion;
      this.props.update(this.shown.state, this.motions, still ? 0.6 : clock);
      this.lights.quaternion.copy(this.eye.camera.quaternion);
      this.lights.updateMatrixWorld();
      this.renderer.render(this.scene, this.eye.camera);
      this.dirty = false;
    }
    return flying || gliding || beating;
  }

  compose(clock = 0) {
    const m = this.moment;
    if (!m) return;
    const k = this.blend * this.blend * (3 - 2 * this.blend);
    const from = k < 1 ? this.from : null;
    const pose = from ? mixPose(from.pose, m.pose, k) : m.pose;
    const state = from ? mixState(from.state, m.state, k) : m.state;
    const level = from ? from.level + (m.level - from.level) * k : m.level;
    this.motions = from ? handover(pose, this.marks, from.held, m.held, k) : handover(pose, this.marks, m.heldBefore ?? m.held, m.held, m.k ?? 1);
    if (state.step > 0.01) this.plantBall();
    this.shown = { pose, state, level, held: m.held };
    this.leg.pose(this.motions);
    if (this.view) this.eye.follow(this.target(this.view));
    this.dress(state, level, m, clock);
    this.dirty = true;
  }

  /** On a step the ball of the foot stays put and the body rises instead. */
  plantBall() {
    const ball = add(this.marks.sole, [1.2, 0, 5.4]);
    const shift = move(sub(ball, apply(this.motions.foot, ball)));
    for (const name of SEGMENTS) this.motions[name] = multiply(shift, this.motions[name]);
  }

  dress(state, base, { grade, own }, clock) {
    const { injury, leg, ropes } = this;
    const level = own ? base : levelFor(base, state);
    const solid = layers(level);
    const near = injury ? glass(this.eye.now.size * this.eye.now.zoom) : 0;
    const wide = clamp((this.eye.now.size * this.eye.now.zoom - 44) / 24);
    const ghosts = injury ? injury.ghost : [];
    const inside = Math.max(state.tunnel ?? 0, state.graft ?? 0, state.fix ?? 0, state.see ?? 0) * (state.heal ? 1 - state.heal * 0.6 : 1);
    const glassy = injury ? INSIDE[injury.id] ?? [] : [];
    const xray = state.xray ?? 0;
    const covered = solid.skin > 0.99;

    const amount = (id, value) => {
      let a = value;
      if (ghosts.includes(id)) a *= 1 - 0.76 * near * (1 - (state.front ?? 0));
      if (injury?.clear?.includes(id)) a *= 1 - near * (1 - (state.front ?? 0));
      if (glassy.includes(id)) a *= 1 - (injury.id === 'patellar' ? 0.34 : 0.72) * inside;
      if (this.finding && id !== this.picked) {
        if (COVERS[this.picked]?.includes(id)) a *= 0.2;
        if (leg.parts[this.picked]?.userData.layer === 'muscle' && leg.parts[id]?.userData.layer === 'muscle') a *= 0.05;
      }
      if (state.see && ASIDE[injury?.id]?.includes(id)) a *= 1 - state.see;
      return a;
    };
    const rope = injury && WHOLE.includes(injury.part) ? injury.part : null;

    for (const [id, mesh] of Object.entries(leg.parts)) {
      const { layer } = mesh.userData;
      const own = mesh.material.userData;
      let a = layer === 'skin' ? solid.skin : layer === 'muscle' ? solid.muscle * (1 - xray) : layer === 'joint' ? solid.ligament * (1 - xray) : solid.bone;
      // Under the skin the whole muscle takes over, so nothing is missing above the edge of the sleeve.
      if (id === rope && !covered) a = 0;
      if (layer === 'bone' && xray) a *= 1 - 0.5 * xray;
      if (layer === 'muscle') {
        if (QUADS.includes(id)) a = Math.max(a, state.quads ?? 0);
        a = Math.max(a, this.props.donor?.[id] ?? 0);
      }
      if (layer === 'skin') a = Math.max(a, 0.3 * Math.max(state.brace ?? 0, state.boot ?? 0, state.wrap ?? 0));
      // From far away a glass outline of the skin shows whose leg this is.
      if (layer === 'skin' && injury && level > 1) a = Math.max(a, 0.34 * wide);
      if (covered && layer !== 'skin' && layer !== 'muscle' && id !== 'hip' && id !== 'femur') a = 0;
      leg.show(id, amount(id, a));
      own.uGlow.value = 0;
      own.uGlowColor.value.copy(WARM);
      if (layer === 'bone' && xray) { own.uGlow.value = 2.2 * xray; own.uGlowColor.value.copy(XRAY); }
      if (layer === 'muscle' && ((QUADS.includes(id) && state.quads) || this.props.donor?.[id])) own.uGlow.value = 0.35 * Math.max(state.quads ?? 0, this.props.donor?.[id] ?? 0);
      if (id === this.picked) { own.uGlow.value = 1.5; own.uGlowColor.value.copy(PICK); }
      own.uSpotOn.value = 0;
      own.uCrack.value = 0;
    }

    const meniscus = leg.parts.medialMeniscus.material.userData.uTear.value;
    if (injury?.id === 'meniscus') meniscus.set(state.torn ?? 0, grade?.kind ?? (this.option === 'trim' ? 2 : 0), Math.max(state.mend ?? 0, 0), state.trim ?? 0);
    else meniscus.set(0, 0, 0, 0);

    const sore = (id, spot, size, across) => {
      const own = leg.parts[id].material.userData;
      own.uSpot.value.set(...spot, size);
      if (across) own.uAcross.value.set(...across);
      own.uSpotOn.value = clamp(state.sore ?? 0) * 0.9;
      own.uCrack.value = clamp(state.crack ?? 0);
    };
    if (injury?.id === 'jones') sore('fifthMetatarsal', this.spots.jones, 1.3);
    if (injury?.id === 'shin') sore('tibia', this.marks.shinEdge, state.crack ? 2 : 4.2, [0.05, 1, 0.12]);

    const middle = this.view ? this.target(this.view) : [0, 0, 0];
    const reach = this.eye.now.size * Math.max(1, this.eye.now.zoom) * 0.75 + 12;
    for (const [name, strand] of Object.entries(ropes)) {
      const whole = WHOLE.includes(name);
      let a = whole ? (name === rope ? Math.max(solid.muscle, solid.ligament * (injury.layer === 1 ? 1 : 0)) : 0) : solid.ligament;
      if (name === 'patellarTendon') a = solid.ligament;
      if (covered) a = 0;
      a = amount(name, a) * (1 - 0.9 * xray);
      const mine = injury && (injury.part === name || (injury.also ?? []).includes(name));
      if (name === 'acl' && state.clear) a *= 1 - state.clear;
      if (name === 'pcl' && injury?.id === 'pcl' && state.graft) a *= 1 - state.graft;
      if (name === 'mpfl' && injury?.id === 'kneecap' && state.graft) a *= 1 - state.graft;
      if (a > 0.01 && !mine) {
        const c = strand.rope.center;
        const mid = Math.floor(strand.rope.slices / 2) * 3;
        const at = apply(this.motions[strand.rope.to], [c[mid], c[mid + 1], c[mid + 2]]);
        a *= clamp((reach - Math.hypot(...sub(at, middle))) / 4);
      }
      strand.show(a);
      strand.material.emissive.copy(PICK).multiplyScalar(name === this.picked ? 0.4 : 0);
      if (a <= 0.01) continue;
      strand.site = (mine && grade?.site) || strand.home;
      const first = injury?.part === name;
      strand.update(this.motions, mine ? {
        torn: clamp(first ? state.torn ?? 0 : state.second ?? 0),
        load: state.load ?? 0, worn: first ? state.worn ?? 0 : 0, mend: state.mend ?? 0, heal: state.heal ?? 0,
      } : undefined);
    }

    const wet = this.wet[injury?.swell ?? 'none'] ?? [];
    swelling.uAt.value.forEach((v, i) => (wet[i] ? v.set(...wet[i]) : v.set(0, 0, 0, 0)));
    swelling.uSwell.value = Math.max(state.swell ?? 0, state.puff ?? 0);
    swelling.uBruise.value = state.bruise ?? 0;
    swelling.uSleeve.value = covered ? 1 : 0;

    this.floor.position.set(this.marks.sole[0], this.marks.sole[1] - 0.12, this.marks.sole[2] + 2);
    this.floor.visible = this.shown.held === 'foot' && !state.wedge && this.eye.now.size > 30;
    this.beating = ['hit', 'point', 'squeeze', 'ottawa'].some((key) => state[key] > 0.02);
    this.props.site = grade?.site;
    this.props.update(state, this.motions, clock);
  }

  /** @returns the id of the structure under a point, -1..1 on both axes */
  pick(x, y) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(x, y), this.eye.camera);
    const solid = [];
    for (const [id, mesh] of Object.entries(this.leg.parts)) {
      if (id === 'skin' ? mesh.material.userData.uShow.value < 0.6 : !mesh.visible || mesh.material.userData.uShow.value < 0.6) continue;
      mesh.boundingSphere = HUGE;
      solid.push(mesh);
    }
    for (const strand of Object.values(this.ropes)) {
      if (!strand.mesh.visible || strand.material.opacity < 0.6) continue;
      strand.mesh.geometry.boundingSphere = HUGE;
      solid.push(strand.mesh);
    }
    for (const hit of ray.intersectObjects(solid, false)) {
      const above = this.leg.parts[hit.object.name]?.userData.layer;
      if (hit.object.name === 'skin') {
        const rest = this.leg.group && hit.object.geometry.attributes.position.getY(hit.face.a);
        if (rest > 29.6) continue;
      }
      if (above === 'muscle' && swelling.uSleeve.value > 0.5 && hit.object.geometry.attributes.position.getY(hit.face.a) < 29.3) continue;
      return hit.object.name;
    }
    return null;
  }
}
