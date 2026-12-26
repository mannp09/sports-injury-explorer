// How solid each layer is at a point on the slider: 0 skin, 1 muscle,
// 2 ligament, 3 bone. In between, one layer melts into the next.

const clamp = (v) => Math.min(1, Math.max(0, v));

export function layers(level) {
  return {
    skin: clamp(1 - level),
    muscle: clamp(2 - level),
    ligament: clamp(3 - level),
    bone: 1,
  };
}

/** The level a clip asks for: skin comes back on to show swelling, muscle peels off to show the shin. */
export function levelFor(base, { skin = 0, swell = 0, peel = 0 }) {
  const under = base + (Math.max(2, base) - base) * clamp(peel);
  return under * (1 - Math.max(clamp(skin), clamp(swell / 0.12)));
}

/** Up close, whatever stands in front turns to glass. */
export const glass = (size) => clamp((40 - size) / 14);
