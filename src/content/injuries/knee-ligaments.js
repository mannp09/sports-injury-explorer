// Text is ['sentence', ...source ids]. Poses are degrees and centimeters, and
// follow the sources where they give a number. The rest is illustration.

import { CLOT, INFECTION, KNEE_XRAY, OUT_OF_PLACE } from '../urgent.js';

const GRADES = (id) => [
  { name: '1', title: 'Stretched', say: ['Mildly damaged. It still holds the knee steady.', id], torn: 0.07, loose: 0.12, swell: 0.3 },
  { name: '2', title: 'Partly Torn', say: ['Stretched until it is loose. Often called a partial tear.', id], torn: 0.5, loose: 0.5, swell: 0.6 },
  { name: '3', title: 'Torn', say: ['In two pieces, or pulled off the bone. The knee is unstable.', id], torn: 1, loose: 1, swell: 1 },
];

export const ACL = {
  id: 'acl', name: 'ACL Tear', full: 'Anterior Cruciate Ligament', group: 'Knee', part: 'acl',
  line: ['The ligament that stops the shin from sliding forward and turning.', 'acl'],
  layer: 2, ghost: ['femur', 'mcl'], clear: ['patella', 'patellarTendon', 'patellarCartilage', 'femoralCartilage', 'mpfl'], pose: { knee: 38 }, view: { at: 'notch', turn: 16, tilt: 4, size: 10 },
  swell: 'knee', grades: GRADES('acl'), grade: 2,
  happens: (g) => ({
    held: 'foot',
    start: { pose: { hip: 34, knee: 14, ankle: -12, lift: 9 } },
    steps: [
      { title: 'Coming Down On One Leg', say: ['In 10 filmed injuries in women’s handball and basketball, the knee was bent only about 23° at contact.', 'koga2010'], pose: { hip: 30, knee: 23, ankle: 4, lift: 0 }, view: { at: 'knee', turn: 28, tilt: 3, size: 92 }, seconds: 2.6 },
      { title: 'The Knee Caves In', say: ['In the next 40 milliseconds it bends 24° more, angles 12° inward, and the shin turns in 8°.', 'koga2010'], pose: { hip: 44, knee: 47, valgus: 12, invert: 7, shinTurn: 8, ankle: 14 }, state: { load: 1 }, view: { at: 'knee', turn: 6, tilt: 4, size: 44 }, seconds: 3.2 },
      { title: g.torn === 1 ? 'The ACL Gives' : 'The ACL Overloads', say: ['The ligament most likely goes about 40 milliseconds after contact. The shin then swings outward 17°.', 'koga2010'], pose: { shinTurn: -9, shinForward: 0.9 * g.loose }, state: { torn: g.torn, load: 0.4 }, view: { at: 'knee', turn: 10, tilt: 2, size: 14 }, seconds: 3.4 },
      { title: 'The Knee Swells', say: ['Often a pop, then the knee gives out. It often swells within 2 hours.', 'acl', 'calmbach2003'], pose: { hip: 12, knee: 18, valgus: 2, invert: 0, shinTurn: 0, shinForward: 0.35 * g.loose, ankle: 4 }, state: { swell: g.swell, load: 0 }, view: { at: 'knee', turn: 26, tilt: 4, size: 26 }, seconds: 3 },
    ],
  }),
  test: { name: 'Lachman And Pivot Shift', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 24 } },
    steps: [
      { title: 'Hold The Thigh, Pull The Shin', say: ['The knee is slightly bent and the shin is pulled forward. The ACL takes 63 to 77% of that pull.', 'ball2020'], pose: { knee: 24 }, sway: { key: 'shinForward', by: 0.22 + 1.05 * loose, times: 3 }, state: { load: 0.5 }, view: { at: 'knee', turn: 72, tilt: 3, size: 21 }, seconds: 5.4 },
      { title: 'How Good Is It?', say: ['Taught as the most sensitive hands-on test for an ACL tear. Pooled studies found 81 to 85% of tears. MRI gives the best view.', 'benjaminse2006', 'sokal2022', 'acl'], sway: { key: 'shinForward', by: 0.22 + 1.05 * loose, times: 2 }, seconds: 3.8 },
      // The turned-in shin starts out slipped forward, and drops back into place as the knee bends.
      { title: 'The Pivot Shift', say: ['The pivot shift, a slip of the shin as the turned-in knee bends, is the most specific test.', 'benjaminse2006', 'sokal2022', 'bunt2018'], pose: { knee: 4, shinTurn: 8, valgus: 4, shinForward: 0.9 * loose }, sway: [{ key: 'knee', by: 42, times: 2 }, { key: 'shinForward', by: -0.9 * loose, times: 2 }], state: { load: 0.4 }, view: { at: 'knee', turn: 60, tilt: 3, size: 30 }, seconds: 5.2 },
      { title: 'Is It Broken?', say: KNEE_XRAY, pose: { knee: 24, shinTurn: 0, valgus: 0, shinForward: 0 }, state: { load: 0 }, view: { at: 'knee', turn: 40, tilt: 3, size: 34 }, seconds: 4.4 },
    ],
  }) },
  repair: {
    title: 'ACL Reconstruction', choice: 'Graft',
    options: [{ id: 'tendon', name: 'Patellar Tendon' }, { id: 'hamstring', name: 'Hamstring' }],
    clip: (option) => ({
      held: 'femur', start: { pose: { knee: 34 }, state: { torn: 1 } },
      steps: [
        { title: 'Rebuilt, Not Stitched', say: ['Poor blood supply and joint fluid keep a torn ACL from healing well, so it is usually replaced.', 'aclrx'], pose: { knee: 62 }, view: { at: 'knee', turn: 14, tilt: 0, size: 15 }, seconds: 3 },
        option === 'hamstring'
          ? { title: 'The Graft', say: ['One or two of the patient’s own hamstring tendons, folded over. It can also come from the patellar or quadriceps tendon, or a donor.', 'aclrx', 'vaishya2015'], state: { harvest: 1, clear: 1, front: 1 }, view: { at: 'knee', turn: -70, tilt: 4, size: 44 }, seconds: 3.4 }
          : { title: 'The Graft', say: ['The middle strip of the patient’s own patellar tendon. It can also come from the hamstring or quadriceps, or a donor.', 'aclrx'], state: { harvest: 1, clear: 1, front: 1 }, view: { at: 'knee', turn: 34, tilt: 2, size: 22 }, seconds: 3.4 },
        { title: 'Two Tunnels', say: ['One tunnel is drilled through the shin bone and one into the thigh bone.', 'vaishya2015', 'barber2020'], state: { tunnel: 1, harvest: 0, front: 0 }, view: { at: 'notch', turn: 34, tilt: 4, size: 17 }, seconds: 3.2 },
        { title: 'Pull It Through', say: ['Most surgeons use a single bundle of graft in place of the old ligament.', 'vaishya2015'], state: { graft: 1 }, seconds: 3 },
        option === 'hamstring'
          ? { title: 'Fix Both Ends', say: ['A common choice for hamstring grafts: a button outside the thigh bone, and a screw in the shin.', 'vaishya2015'], state: { fix: 1 }, seconds: 3 }
          : { title: 'Fix Both Ends', say: ['The graft has a plug of bone at each end. A screw wedges each plug in its tunnel.', 'barber2020'], state: { fix: 1 }, seconds: 3 },
        { title: 'Back To Bending', say: ['Exercises start right after surgery. Most people return to full sport in 6 to 12 months.', 'aclrx'], pose: { knee: 8 }, sway: { key: 'knee', by: 72, times: 1 }, view: { at: 'knee', turn: 62, tilt: 3, size: 40 }, seconds: 4.4 },
      ],
    }),
  },
  facts: {
    feels: ['A pop, fast swelling, and a knee that gives out.', 'acl', 'calmbach2003'],
    recovery: ['6 to 12 months to full sport after surgery. A partial tear needs at least 3 months of rehab.', 'aclrx'],
    surgery: ['Advised for pivoting sports and combined injuries. A stable partial tear, or a life without pivoting, can do well without it.', 'aclrx'],
    prevent: ['Training programs cut all ACL injuries by half, and noncontact ones in female athletes by two thirds.', 'webster2018'],
    court: ['After surgery, 65% got back to their old level and 55% to competition.', 'ardern2014'],
    also: [
      ['In new ACL tears, the lateral meniscus is hurt more often; in old ones, the medial.', 'feroe2024'],
      ['The classic unhappy triad is ACL, MCL and medial meniscus. In athletes, the lateral meniscus is torn more often.', 'shelbourne1991'],
    ],
    urgent: [OUT_OF_PLACE, ...CLOT, INFECTION],
    more: ['In 39 basketball videos, only 11 players were touched at the moment of injury. Half of the women had been pushed or hit just before.', 'krosshaug2007'],
  },
};

export const PCL = {
  id: 'pcl', name: 'PCL Tear', full: 'Posterior Cruciate Ligament', group: 'Knee', part: 'pcl',
  line: ['The ligament that stops the shin from sliding backward.', 'pcl'],
  layer: 2, ghost: ['patella', 'patellarTendon', 'patellarCartilage', 'mpfl'], view: { at: 'notch', turn: 168, tilt: 4, size: 15 },
  swell: 'knee', grades: [
    { name: '1', title: 'Stretched', say: ['Slightly stretched, and still able to do its job.', 'collateral'], torn: 0.07, loose: 0.15, swell: 0.3 },
    { name: '2', title: 'Partly Torn', say: ['Many PCL tears are partial and can heal on their own.', 'knee'], torn: 0.5, loose: 0.5, swell: 0.6 },
    { name: '3', title: 'Torn', say: ['Torn in two. The knee can feel like it may give out.', 'pcl'], torn: 1, loose: 1, swell: 1 },
  ], grade: 1,
  happens: (g) => ({
    held: 'femur', start: { pose: { knee: 62 } },
    steps: [
      { title: 'A Fall On A Bent Knee', say: ['It takes a powerful blow to the front of a bent knee, such as a hard fall. Or a dashboard in a car crash.', 'pcl'], pose: { knee: 88 }, view: { at: 'knee', turn: 74, tilt: 2, size: 52 }, seconds: 2.6 },
      { title: 'The Shin Is Driven Back', say: ['The PCL is what keeps the shin from moving backward under the thigh.', 'pcl'], pose: { shinForward: -0.5 }, state: { load: 1, hit: 1 }, view: { at: 'knee', turn: 96, tilt: 0, size: 30 }, seconds: 2.8 },
      { title: g.torn === 1 ? 'The PCL Gives' : 'The PCL Overloads', say: ['It is stronger than the ACL and hurt far less often.', 'pcl'], pose: { shinForward: -0.35 - 0.95 * g.loose }, state: { torn: g.torn, load: 0.4, hit: 0, see: 1 }, view: { at: 'notch', turn: 104, tilt: 10, size: 12 }, seconds: 3.2 },
      { title: 'Steady, Quick Swelling', say: ['Swelling makes the knee stiff and may cause a limp.', 'pcl'], pose: { knee: 24, shinForward: -0.3 * g.loose }, state: { swell: g.swell, load: 0, see: 0 }, view: { at: 'knee', turn: 40, tilt: 4, size: 28 }, seconds: 2.8 },
    ],
  }),
  test: { name: 'Sag Sign And Posterior Drawer', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 88, lean: -135 }, state: { see: 1 } },
    steps: [
      { title: 'Look From The Side', say: ['With the knee bent, a shin without its PCL can sag backward.', 'pcl'], pose: { knee: 90, shinForward: -0.75 * loose }, view: { at: 'knee', turn: 88, tilt: 2, size: 24 }, seconds: 3.4 },
      { title: 'Push The Shin Back', say: ['The posterior drawer test is very sensitive and specific, more so alongside the sag sign.', 'malanga2003'], sway: { key: 'shinForward', by: -0.2 - 0.6 * loose, times: 3 }, state: { load: 0.4 }, seconds: 5 },
    ],
  }) },
  repair: {
    title: 'Bracing, And Sometimes Surgery',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 50, shinForward: -0.6 }, state: { torn: 0.5 } },
      steps: [
        { title: 'Hold The Shin Forward', say: ['A special brace keeps the shin from sagging back while the ligament heals.', 'pcl'], pose: { knee: 12, shinForward: 0 }, state: { brace: 1 }, view: { at: 'knee', turn: 58, tilt: 4, size: 38 }, seconds: 3.2 },
        { title: 'Build The Quadriceps', say: ['Strong muscles at the front of the thigh are a key factor in recovery.', 'pcl'], sway: { key: 'knee', by: 46, times: 2 }, state: { heal: 1, quads: 1, torn: 0 }, view: { at: 'thigh', turn: 48, tilt: 4, size: 62 }, seconds: 4.4 },
        { title: 'When It Needs Surgery', say: ['For several torn ligaments, or a knee that stays unstable. The ligament is rebuilt with a graft, not stitched.', 'pcl'], pose: { knee: 14 }, state: { brace: 0, quads: 0, tunnel: 1, graft: 1, fix: 1 }, view: { at: 'notch', turn: 168, tilt: 2, size: 16 }, seconds: 4.4 },
      ],
    }),
  },
  facts: {
    feels: ['Pain, quick swelling, a stiff knee and a limp.', 'pcl'],
    recovery: ['After surgery, full recovery typically takes 6 to 12 months.', 'pcl'],
    surgery: ['An isolated tear may heal quite well without it. Combined injuries or lasting instability are the usual reasons to operate.', 'pcl'],
    prevent: ['In young handball players, a warm-up that trains landing, cutting and balance cut all knee and ankle injuries by about half.', 'olsen2005'],
    urgent: [OUT_OF_PLACE, INFECTION],
    court: ['Isolated tears treated without surgery show excellent outcomes and return to play.', 'kew2022'],
  },
};

export const MCL = {
  id: 'mcl', name: 'MCL Sprain', full: 'Medial Collateral Ligament', group: 'Knee', part: 'mcl',
  line: ['The strap on the inner side that stops the knee from caving inward.', 'collateral', 'ball2020'],
  layer: 2, ghost: [], view: { at: 'knee', turn: -52, tilt: 4, size: 20 },
  swell: 'kneeInner', grades: GRADES('collateral'), grade: 1,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 16, knee: 18, ankle: 4 } },
    steps: [
      { title: 'Planted Foot', say: ['Often a direct blow to the outer side of the knee, or a sudden change of direction.', 'collateral'], pose: { hip: 22, knee: 28, ankle: 8 }, view: { at: 'knee', turn: 0, tilt: 3, size: 84 }, seconds: 2.4 },
      { title: 'The Knee Is Pushed Inward', say: ['The inner side opens, and the MCL carries the most of that load.', 'ball2020'], pose: { valgus: 7 + 6 * g.loose, invert: 7 }, state: { load: 1, hit: 1 }, view: { at: 'knee', turn: -8, tilt: 2, size: 34 }, seconds: 2.8 },
      { title: g.torn === 1 ? 'The MCL Gives' : 'The MCL Strains', say: ['It connects the thigh bone to the shin bone on the inner side.', 'collateral'], state: { torn: g.torn, load: 0.6, hit: 0 }, view: { at: 'knee', turn: -46, tilt: 2, size: 19 }, seconds: 3 },
      { title: 'Sore On The Inner Side', say: ['Pain and swelling sit over the inner side of the knee.', 'collateral'], pose: { hip: 10, knee: 14, valgus: 2 * g.loose, invert: 0, ankle: 4 }, state: { swell: g.swell, load: 0 }, view: { at: 'knee', turn: -34, tilt: 4, size: 28 }, seconds: 2.8 },
    ],
  }),
  test: { name: 'Valgus Stress', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 20 } },
    steps: [
      { title: 'Press The Knee Inward', say: ['Force is applied to the side of the knee to see whether the inner side opens. It is tested at 30° and fully straight.', 'collateral', 'calmbach2003'], pose: { knee: 22 }, sway: { key: 'valgus', by: 1.6 + 9 * loose, times: 3 }, state: { load: 0.5 }, view: { at: 'knee', turn: -12, tilt: 2, size: 30 }, seconds: 5.4 },
      { title: 'Who Is Holding?', say: ['The superficial MCL resists 40 to 54% of this push at every bend from 0 to 90°.', 'ball2020'], sway: { key: 'valgus', by: 1.6 + 9 * loose, times: 2 }, view: { at: 'knee', turn: -44, tilt: 2, size: 20 }, seconds: 3.6 },
    ],
  }) },
  repair: {
    title: 'A Hinged Brace, Not Surgery',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 12, valgus: 3 }, state: { torn: 0.5, swell: 0.6 } },
      steps: [
        { title: 'Calm It Down', say: ['Rest, ice, compression and medicine for the inflammation.', 'collateral'], state: { swell: 0.25 }, view: { at: 'knee', turn: -34, tilt: 4, size: 28 }, seconds: 2.6 },
        { title: 'Keep Moving In A Brace', say: ['A hinged brace lets the knee bend but not cave in.', 'collateral'], pose: { valgus: 0 }, state: { brace: 1, swell: 0 }, sway: { key: 'knee', by: 48, times: 2 }, view: { at: 'knee', turn: -40, tilt: 4, size: 40 }, seconds: 4.6 },
        { title: 'The Fibers Knit', say: ['Partial tears are treated without surgery, with excellent outcomes.', 'kim2016'], state: { heal: 1, torn: 0.04, brace: 0.0 }, view: { at: 'knee', turn: -52, tilt: 2, size: 19 }, seconds: 3 },
      ],
    }),
  },
  facts: {
    feels: ['Pain and tenderness on the inner side, and a knee that may give out.', 'collateral'],
    recovery: ['In men’s professional soccer, a grade 2 sprain cost about 32 days without a brace and 42 with one. Worse sprains may have been braced more often.', 'lundblad2019'],
    surgery: ['Low-grade sprains do not need it. Even complete tears may heal without it, although some require it.', 'collateral', 'kim2016'],
    prevent: ['A knee brace during sport may be suggested afterward to prevent another injury.', 'collateral'],
    court: ['Three quarters of 130 MCL injuries in professional soccer came from contact.', 'lundblad2019'],
  },
};

export const LCL = {
  id: 'lcl', name: 'LCL Sprain', full: 'Lateral Collateral Ligament', group: 'Knee', part: 'lcl',
  line: ['The cord on the outer side that stops the knee from bowing outward.', 'collateral', 'liu2014'],
  layer: 2, ghost: [], view: { at: 'knee', turn: 64, tilt: 4, size: 20 },
  swell: 'kneeOuter', grades: GRADES('collateral'), grade: 1,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 14, knee: 14, ankle: 2 } },
    steps: [
      { title: 'Planted Foot', say: ['Less common than an MCL injury.', 'collateral', 'knee'], pose: { hip: 18, knee: 22, ankle: 6 }, view: { at: 'knee', turn: 8, tilt: 3, size: 84 }, seconds: 2.4 },
      { title: 'The Knee Is Pushed Outward', say: ['A blow to the inner side forces the knee outward.', 'collateral'], pose: { valgus: -6 - 6 * g.loose, invert: -6 }, state: { load: 1, hit: 1 }, view: { at: 'knee', turn: 14, tilt: 2, size: 34 }, seconds: 2.8 },
      { title: g.torn === 1 ? 'The LCL Gives' : 'The LCL Strains', say: ['It connects the thigh bone to the fibula, the thin bone of the lower leg.', 'collateral'], state: { torn: g.torn, load: 0.6, hit: 0 }, view: { at: 'knee', turn: 62, tilt: 2, size: 19 }, seconds: 3 },
      { title: 'Sore On The Outer Side', say: ['Pain and tenderness sit on the outer side of the knee.', 'collateral'], pose: { hip: 10, knee: 14, valgus: -2 * g.loose, invert: 0, ankle: 4 }, state: { swell: g.swell, load: 0 }, view: { at: 'knee', turn: 46, tilt: 4, size: 28 }, seconds: 2.8 },
    ],
  }),
  test: { name: 'Varus Stress', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 20 } },
    steps: [
      { title: 'Press The Knee Outward', say: ['Force is applied to the side of the knee to see whether the outer side opens. It is tested at 30° and fully straight.', 'collateral', 'calmbach2003'], pose: { knee: 22 }, sway: { key: 'valgus', by: -1.4 - 8 * loose, times: 3 }, state: { load: 0.5 }, view: { at: 'knee', turn: 16, tilt: 2, size: 30 }, seconds: 5.4 },
      { title: 'Who Is Holding?', say: ['The LCL is the main restraint to this motion. With it cut, the knee opens more at every bend tested. Opening when straight points to a torn cruciate too.', 'liu2014', 'calmbach2003'], sway: { key: 'valgus', by: -1.4 - 8 * loose, times: 2 }, view: { at: 'knee', turn: 58, tilt: 2, size: 20 }, seconds: 3.6 },
    ],
  }) },
  repair: {
    title: 'A Hinged Brace First',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 12, valgus: -3 }, state: { torn: 0.5, swell: 0.6 } },
      steps: [
        { title: 'Take The Weight Off', say: ['For grades 1 and 2, usually no weight on the leg for 1 week.', 'collateral'], state: { swell: 0.2 }, view: { at: 'knee', turn: 46, tilt: 4, size: 28 }, seconds: 2.8 },
        { title: 'Brace And Move', say: ['A hinged brace steadies the knee, and therapy brings back motion and strength.', 'collateral'], pose: { valgus: 0 }, state: { brace: 1, swell: 0 }, sway: { key: 'knee', by: 48, times: 2 }, view: { at: 'knee', turn: 44, tilt: 4, size: 40 }, seconds: 4.6 },
        { title: 'When It Needs Surgery', say: ['If it has pulled off the bone, or other structures are hurt with it. That is common in grade 3.', 'collateral', 'bushnell2010'], state: { torn: 1, brace: 0 }, view: { at: 'knee', turn: 62, tilt: 2, size: 19 }, seconds: 3 },
      ],
    }),
  },
  facts: {
    feels: ['Pain and tenderness on the outer side of the knee.', 'collateral'],
    recovery: ['Nine NFL players had isolated grade 3 tears. The 5 without surgery missed 2 weeks on average, though one was out for the season. The 4 with it missed 14.5.', 'bushnell2010'],
    surgery: ['Used when the ligament is pulled off the bone, or other injuries come with it. Experts agree that a complete tear of the corner behind it should be rebuilt.', 'collateral', 'laprade2025'],
    prevent: ['A knee brace during sport may be suggested afterward to prevent another injury.', 'collateral'],
    also: ['The common peroneal nerve wraps around the top of the fibula. Injury causes foot drop.', 'baima2008'],
    urgent: [OUT_OF_PLACE, INFECTION],
    court: ['A high-grade tear of the LCL alone is rare. Most come with damage to the corner behind it.', 'bushnell2010'],
  },
};
