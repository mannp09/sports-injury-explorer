// A clip is a list of steps. This turns "how far through" into one frame:
// a pose, the state of the tissue, and which step is speaking.

import { mixPose } from './pose.js';

const ease = (t) => t * t * (3 - 2 * t);

/** Tissue and hardware, each 0..1: torn, swell, load, mend, graft, screws and so on. */
export function mixState(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) out[key] = (a[key] ?? 0) + ((b[key] ?? 0) - (a[key] ?? 0)) * k;
  return out;
}

export const length = (clip) => clip.steps.reduce((sum, step) => sum + (step.seconds ?? 2.4), 0);

/** Where each step ends, 0..1, for the marks on the scrubber. */
export function marksOf(clip) {
  const total = length(clip);
  let sum = 0;
  return clip.steps.map((step) => (sum += step.seconds ?? 2.4) / total);
}

/**
 * @param at 0..1 through the clip
 * @returns { step, inside, pose, state } `inside` is how far through that step
 */
export function frame(clip, at) {
  const ends = marksOf(clip);
  const time = Math.min(1, Math.max(0, at));
  let index = ends.findIndex((end) => time < end - 1e-9);
  if (index < 0) index = clip.steps.length - 1;
  const from = index ? ends[index - 1] : 0;
  const inside = Math.min(1, (time - from) / (ends[index] - from));
  const step = clip.steps[index];
  const before = index ? settled(clip, index - 1) : { pose: clip.start?.pose ?? step.pose ?? {}, state: clip.start?.state ?? step.state ?? {} };
  const after = settled(clip, index);

  // `move` is the part of the step spent moving; the rest holds still to be read.
  const moving = step.move ?? 0.72;
  const k = ease(Math.min(1, inside / moving));
  let pose = mixPose(before.pose, after.pose, k);
  if (step.sway) pose = swayed(pose, step.sway, inside);
  return { index, step, inside, k, pose, state: mixState(before.state, after.state, k), held: heldAt(clip, index), heldBefore: heldAt(clip, index - 1) };
}

// Which bone stays put. A step can change it, and the leg then glides over.
function heldAt(clip, index) {
  let held = clip.held;
  for (let i = 0; i <= index; i++) held = clip.steps[i].held ?? held;
  return held;
}

// A step may leave out what it does not change.
function settled(clip, index) {
  let pose = clip.start?.pose ?? {};
  let state = clip.start?.state ?? {};
  for (let i = 0; i <= index; i++) {
    pose = { ...pose, ...clip.steps[i].pose };
    state = { ...state, ...clip.steps[i].state };
  }
  return { pose, state };
}

// Repeated motion, such as a clinician testing an ankle: { key, by, times }
function swayed(pose, sway, inside) {
  const out = { ...pose };
  for (const { key, by, times = 2 } of [].concat(sway)) {
    out[key] = (out[key] ?? 0) + by * (0.5 - 0.5 * Math.cos(inside * times * 2 * Math.PI));
  }
  return out;
}
