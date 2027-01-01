// The tests done by hand, played on the leg of a standard view. `move` gives
// the pose for a knee or ankle this loose, 0 to 1. The amounts are for teaching.

const two = (name, found, cleared) => `${name} finds ${found}% of tears and clears ${cleared}% of healthy ones.`;

export const EXAMS = {
  lachman: {
    name: 'Lachman', seconds: 1.9,
    pose: { knee: 24 }, move: (loose) => ({ shinForward: 0.22 + 1.05 * loose }),
    how: ['Knee bent a little. One hand holds the thigh, the other pulls the shin forward. A soft stop is a bad sign.', 'acl', 'benjaminse2006'],
    worth: [two('It', '81 to 85', '85 to 94'), 'benjaminse2006', 'sokal2022'],
  },
  pivot: {
    name: 'Pivot Shift', seconds: 2.4,
    pose: { knee: 4, shinTurn: 8, valgus: 4 }, move: (loose) => ({ knee: 42, shinForward: [0.9 * loose, -0.9 * loose] }),
    how: ['The shin is turned in and the knee pushed inward while it bends. A torn ACL lets the shin slip, then drop back.', 'benjaminse2006', 'bunt2018'],
    worth: ['It is the one to believe when it is positive: it clears 94 to 98% of healthy knees, but finds only 24 to 55% of tears.', 'benjaminse2006', 'sokal2022'],
  },
  drawer: {
    name: 'Posterior Drawer', seconds: 1.9,
    pose: { knee: 90 }, move: (loose) => ({ shinForward: -(0.15 + 1.05 * loose) }),
    how: ['Knee bent 90°, foot flat. The shin is pushed straight back.', 'pcl', 'malanga2003'],
    worth: ['This was the best single test. In 19 old tears checked by specialists, the whole exam found 90% and cleared 99% of knees without one.', 'rubinstein1994'],
  },
  valgus30: {
    name: 'Valgus At 30°', seconds: 1.9, side: 'inner',
    pose: { knee: 30, valgus: 0 }, move: (loose) => ({ valgus: 1.4 + 7 * loose }),
    how: ['Knee bent 20 to 30°. The shin is pushed outward. This puts the load on the MCL alone.', 'encinas2018', 'chen2007'],
    worth: ['Pain and looseness here, with a matching story, raise the chance of an MCL injury from about 1 in 4 to about 2 in 3.', 'kastelein2008'],
  },
  valgus0: {
    name: 'Valgus At 0°', seconds: 1.9, side: 'inner',
    pose: { knee: 0, valgus: 0 }, move: (loose) => ({ valgus: 0.8 + 1.2 * loose }),
    how: ['The same push with the knee straight. Now the back corner of the joint helps to hold.', 'encinas2018', 'chen2007'],
    worth: ['Still tight here, loose at 30°: the MCL alone. Loose at both: the corner behind it is torn too, and maybe the ACL.', 'encinas2018', 'chen2007'],
  },
  varus30: {
    name: 'Varus At 30°', seconds: 1.9, side: 'outer',
    pose: { knee: 30, valgus: 0 }, move: (loose) => ({ valgus: -(1.4 + 7 * loose) }),
    how: ['Knee bent 30°. The shin is pushed inward, which loads the LCL.', 'calmbach2003', 'collateral'],
    worth: ['Compare it with the other knee. A bigger gap on this side points to the LCL.', 'calmbach2003'],
  },
  varus0: {
    name: 'Varus At 0°', seconds: 1.9, side: 'outer',
    pose: { knee: 0, valgus: 0 }, move: (loose) => ({ valgus: -(0.8 + 1.2 * loose) }),
    how: ['The same push with the knee straight.', 'calmbach2003'],
    worth: ['A gap with the knee straight points to a torn cruciate ligament as well. Check the outer back corner too.', 'calmbach2003', 'laprade2025'],
  },
  mcmurray: {
    name: 'McMurray', seconds: 2.6,
    pose: { knee: 110, shinTurn: -10 }, move: () => ({ knee: -76 }),
    how: ['The knee is bent fully, the foot turned, and the leg brought out straight. A click with pain is the sign.', 'meniscus', 'smith2015'],
    worth: ['It finds 61% of tears and clears 84% of healthy knees. Pain on pressing the joint line does better, at 83% and 83%.', 'smith2015'],
  },
  thessaly: {
    name: 'Thessaly', seconds: 2.2,
    pose: { knee: 20, shinTurn: -8 }, move: () => ({ shinTurn: 16 }),
    how: ['Standing on one leg with the knee bent 20°, the person turns the body from side to side.', 'goossens2015', 'smith2015'],
    worth: ['Early results were good. Later ones were not: 64 to 66% found and 39 to 53% cleared. Do not rely on it alone.', 'goossens2015', 'blyth2015'],
  },
  glide: {
    name: 'Patellar Glide', seconds: 2.1,
    pose: { kneecapOut: 0 }, move: (loose) => ({ kneecapOut: 0.7 + 2 * loose }),
    how: ['With the knee straight or bent 20°, the patella is eased toward the outer side.', 'duthon2015'],
    worth: ['Moving more than half its own width is too far. Many people tense up before it gets there.', 'duthon2015'],
  },
  straighten: {
    name: 'Straighten The Knee', seconds: 2.4,
    pose: { knee: 62, kneecapUp: 0 }, move: (loose) => (loose ? { kneecapUp: 2.4 } : { knee: -58 }),
    how: ['The person tries to straighten the knee. With the tendon torn, the patella moves and the shin does not.', 'patellarTear'],
    worth: ['Muscle, kneecap and tendon must all work for the knee to straighten.', 'patellarTear'],
  },
  anterior: {
    name: 'Anterior Drawer', seconds: 1.9,
    pose: { ankle: -12 }, move: (loose) => ({ talusForward: 0.12 + 0.75 * loose }),
    how: ['One hand holds the shin. The other pulls the heel forward, which loads the ATFL.', 'golano2010', 'netterstrom2022'],
    worth: ['It finds 54% of tears and clears 87% of healthy ankles. Pressing on the ATFL finds 95% or more, but most ankles without a tear are sore there too. So no pain there helps to rule it out.', 'netterstrom2022'],
  },
  tilt: {
    name: 'Talar Tilt', seconds: 1.9,
    pose: { ankle: 0 }, move: (loose) => ({ invert: 5 + 15 * loose }),
    how: ['The heel is rolled inward while the shin is held still.', 'netterstrom2022'],
    worth: ['A positive test helps to confirm a CFL tear.', 'netterstrom2022'],
  },
  turnout: {
    name: 'External Rotation', seconds: 2.1,
    pose: { ankle: 4, footTurn: 0, spread: 0 }, move: (loose) => ({ footTurn: 7 + 8 * loose, spread: 0.03 + 0.26 * loose }),
    how: ['The shin is held and the foot is turned outward. Pain over the front of the ankle is the sign.', 'zalavras2007'],
    worth: ['It clears 78% of healthy ankles. Pressing on the ligament finds 92% of injuries.', 'netterstrom2021'],
  },
  squeeze: {
    name: 'Squeeze', seconds: 2.1,
    pose: { spread: 0 }, move: (loose) => ({ spread: 0.02 + 0.22 * loose }),
    how: ['The two leg bones are squeezed together at mid calf. Pain down at the ankle is the sign.', 'zalavras2007', 'netterstrom2021'],
    worth: ['It clears 85% of healthy ankles. No test done by hand tells a stable injury from an unstable one.', 'netterstrom2021'],
  },
  thompson: {
    name: 'Thompson', seconds: 2.1,
    pose: { ankle: -6 }, move: (loose) => ({ ankle: loose ? -1 : -22 }),
    how: ['Lying face down, the calf is squeezed. With a whole tendon the toes point down. With a torn one the foot stays still.', 'achillesTear', 'maffulli1998'],
    worth: ['It finds 96% of complete tears and clears 93% of whole tendons.', 'maffulli1998'],
  },
};

/** The pose at a moment of a test. `k` runs from 0 to 1 and back. */
export function examPose(exam, loose, k) {
  const pose = { ...exam.pose };
  for (const [key, by] of Object.entries(exam.move(loose))) {
    const [from, far] = Array.isArray(by) ? by : [exam.pose[key] ?? 0, by];
    pose[key] = from + far * k;
  }
  return pose;
}
