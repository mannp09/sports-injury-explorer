// Turns "this injury, this tab, this grade" into something the stage can show.

import { frame } from './story.js';

export const WHOLE_LEG = { at: 'thigh', turn: 24, tilt: 3, size: 132, point: [0.6, 3.4, 0] };

export const TABS = [
  { id: 'injury', name: 'Injury' },
  { id: 'happens', name: 'How It Happens' },
  { id: 'test', name: 'Test' },
  { id: 'repair', name: 'Repair' },
];

/** Tissue as this grade leaves it. */
export function hurt(injury, g) {
  const bone = injury.part === 'tibia' || injury.part === 'fifthMetatarsal';
  return bone ? { crack: g.torn, sore: g.sore ?? 0.5 } : { torn: g.torn, second: g.second ?? 0, worn: g.worn ?? 0 };
}

/** Some tests look the same hurt or healthy, so there is nothing to compare. */
export const compares = (injury) => injury.test.exam.length > 0;

/**
 * @param pick { tab, grade, option, healthy }
 * @returns a clip, or null for the still view
 */
export function clipFor(injury, { tab, grade, option, healthy }) {
  const g = injury.grades[grade];
  if (tab === 'happens') return injury.happens(g);
  if (tab === 'repair') return injury.repair.clip(option);
  if (tab !== 'test') return null;
  const clip = injury.test.exam(healthy ? 0 : g.loose, g);
  const start = clip.start ?? {};
  return { ...clip, start: { ...start, state: { ...(healthy ? {} : hurt(injury, g)), ...start.state } } };
}

/** The injury itself, held still. `puff` swells the skin only if you slide the skin back on. */
export function still(injury, grade) {
  const g = injury.grades[grade];
  return {
    pose: injury.pose ?? {},
    state: { ...hurt(injury, g), peel: injury.part === 'tibia' ? 1 : 0, puff: g.swell, bruise: g.bruise ?? 0 },
    held: 'femur',
    grade: g,
  };
}

/** One moment of a clip. */
export function moment(clip, at, grade) {
  const f = frame(clip, at);
  return { pose: f.pose, state: f.state, held: f.held, heldBefore: f.heldBefore, k: f.k, index: f.index, grade };
}
