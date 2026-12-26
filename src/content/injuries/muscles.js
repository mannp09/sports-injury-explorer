import { CLOT, COMPARTMENT, INFECTION } from '../urgent.js';

export const HAMSTRING = {
  id: 'hamstring', name: 'Hamstring Strain', full: 'Biceps Femoris', group: 'Muscle And Shin', part: 'bicepsFemoris',
  line: ['One or more of the three muscles at the back of the thigh, overstretched.', 'hamstring'],
  layer: 1, ghost: ['iliotibialBand'], view: { at: 'hamstring', turn: 156, tilt: 2, size: 48 },
  swell: 'hamstring', grades: [
    { name: '1', title: 'Mild', say: ['Usually heals readily. In pro soccer, a grade 1 on MRI cost about 17 days.', 'hamstring', 'ekstrand2012'], torn: 0.06, loose: 0.2, swell: 0.2, bruise: 0 },
    { name: '2', title: 'Partly Torn', say: ['Torn fibers show on MRI. About 22 days in the same study.', 'ekstrand2012'], torn: 0.42, loose: 0.6, swell: 0.5, bruise: 0.5 },
    { name: '3', title: 'Torn', say: ['A complete tear may take months. The average was 73 days, with a wide spread.', 'hamstring', 'ekstrand2012'], torn: 1, loose: 1, swell: 0.8, bruise: 1 },
  ], grade: 1,
  happens: (g) => ({
    held: 'pelvis', start: { pose: { hip: 10, knee: 62, ankle: -6 } },
    steps: [
      { title: 'Full Stride', say: ['It is common in sprinting sports, basketball included.', 'hamstring'], pose: { hip: 56, knee: 74, ankle: 0 }, view: { at: 'hamstring', turn: 104, tilt: 2, size: 108 }, seconds: 2.4 },
      { title: 'Long And Loaded', say: ['The muscle works while it lengthens. Sources place it late in the swing, or as the back leg pushes off.', 'tsur2018', 'hamstring'], pose: { hip: 62, knee: 14, ankle: 8 }, state: { load: 1 }, view: { at: 'hamstring', turn: 118, tilt: 0, size: 92 }, seconds: 2.8 },
      { title: g.torn === 1 ? 'The Fibers Tear' : 'Fibers Give', say: ['Usually where muscle meets tendon. In pro soccer, 83% were in this one, the biceps femoris.', 'tsur2018', 'ekstrand2012'], state: { torn: g.torn, load: 0.3 }, view: { at: 'hamstring', turn: 146, tilt: -6, size: 36 }, seconds: 3.6 },
      { title: 'A Sharp Stop', say: ['A sudden, sharp pain at the back of the thigh. Bruising can sink to the calf over a day or two.', 'hamstring', 'thigh'], pose: { hip: 8, knee: 16, ankle: 0 }, state: { swell: g.swell, bruise: g.bruise, load: 0, skin: 1 }, view: { at: 'hamstring', turn: 156, tilt: 2, size: 58 }, seconds: 3 },
    ],
  }),
  test: { name: 'Straight Leg Raise', exam: (loose) => ({
    held: 'pelvis', start: { pose: {} },
    steps: [
      { title: 'Lift It Straight', say: ['Early on, the hurt leg does not lift as far. That gap is usually gone by 40 to 50 days.', 'maniar2016'], sway: { key: 'hip', by: 78 - 42 * loose, times: 2 }, state: { load: 0.5 }, view: { at: 'hamstring', turn: 96, tilt: 2, size: 116 }, seconds: 5.6 },
      { title: 'Press Along The Muscle', say: ['The doctor presses the back of the thigh to check for pain, swelling or a more severe injury.', 'hamstring'], pose: { knee: 24 }, state: { point: 1, load: 0 }, view: { at: 'hamstring', turn: 152, tilt: 2, size: 50 }, seconds: 3.4 },
    ],
  }) },
  repair: {
    title: 'Load It Back To Strength',
    clip: () => ({
      held: 'pelvis', start: { pose: { knee: 16 }, state: { torn: 0.42, swell: 0.5 } },
      steps: [
        { title: 'Rest, Then Stretch Gently', say: ['Ice, compression and elevation first. Then gentle motion.', 'hamstring'], pose: { hip: 30, knee: 30 }, state: { swell: 0 }, view: { at: 'hamstring', turn: 130, tilt: 2, size: 80 }, seconds: 3 },
        { title: 'The Nordic Drop', say: ['Kneel with the ankles held and lean forward slowly. Programs with it cut hamstring injuries by up to 51%.', 'augustsson2022', 'vandyk2019'], pose: { hip: 0, knee: 88, lean: 90 }, sway: { key: 'knee', by: -52, times: 1 }, state: { load: 0.8, torn: 0.1 }, held: 'tibia', view: { at: 'hamstring', turn: 96, tilt: 2, size: 96 }, seconds: 5.6 },
        { title: 'When It Needs Surgery', say: ['Mostly when the tendon has pulled off the bone. Tears in the middle of the muscle rarely do.', 'hamstring'], pose: { knee: 10, lean: 0 }, state: { load: 0, torn: 0, heal: 1 }, held: 'pelvis', view: { at: 'hamstring', turn: 156, tilt: 2, size: 58 }, seconds: 3.4 },
      ],
    }),
  },
  facts: {
    feels: ['A sudden, sharp pain that stops you mid stride, then swelling and weakness.', 'hamstring'],
    recovery: ['10 days to 3 weeks for a mild strain, and up to 6 months for a severe one.', 'thigh'],
    surgery: ['Uncommon. Mostly for a tendon pulled off the bone, with about 6 months of rehab for the upper end.', 'hamstring'],
    prevent: ['Programs with the Nordic exercise cut hamstring injuries by up to 51%.', 'vandyk2019'],
    urgent: INFECTION,
    court: ['NBA players missed 5.5 games on average, and 16% hurt the same leg again within 3 months.', 'luxenburg2026'],
  },
};

export const QUAD = {
  id: 'quad', name: 'Quad Strain', full: 'Rectus Femoris', group: 'Muscle And Shin', part: 'rectusFemoris',
  line: ['The front thigh muscle that crosses both the hip and the knee.', 'parmar2026'],
  layer: 1, ghost: [], view: { at: 'quad', turn: 18, tilt: 2, size: 50 },
  swell: 'quad', grades: [
    { name: '1', title: 'Mild', say: ['Usually heals fairly quickly: about 10 days to 3 weeks.', 'thigh'], torn: 0.06, loose: 0.2, swell: 0.2, bruise: 0 },
    { name: '2', title: 'Partly Torn', say: ['Between a mild strain and a severe tear. Some of the fibers are torn.', 'thigh'], torn: 0.42, loose: 0.6, swell: 0.5, bruise: 0.5 },
    { name: '3', title: 'Torn', say: ['A severe tear of the muscle that may take months to heal.', 'thigh'], torn: 1, loose: 1, swell: 0.8, bruise: 1 },
  ], grade: 1,
  happens: (g) => ({
    held: 'pelvis', start: { pose: { hip: 14, knee: 22 } },
    steps: [
      { title: 'Leg Back, Knee Bent', say: ['Stretched over two joints at once, this muscle is open to injury while it is working.', 'parmar2026'], pose: { hip: -18, knee: 84, ankle: -14 }, state: { load: 1 }, view: { at: 'quad', turn: 62, tilt: 2, size: 108 }, seconds: 3 },
      { title: 'Then A Hard Drive Forward', say: ['It typically happens while sprinting or kicking.', 'mullen2026'], pose: { hip: 8, knee: 58 }, state: { torn: g.torn, load: 0.4 }, view: { at: 'quad', turn: 26, tilt: 2, size: 44 }, seconds: 3.2 },
      { title: 'A Pop In The Thigh', say: ['People describe a sudden pop, then pain at the front of the thigh.', 'mullen2026'], pose: { hip: 6, knee: 10, ankle: 0 }, state: { swell: g.swell, bruise: g.bruise, load: 0, skin: 1 }, view: { at: 'quad', turn: 18, tilt: 2, size: 58 }, seconds: 3 },
    ],
  }),
  test: { name: 'Bend And Straighten', exam: (loose) => ({
    held: 'pelvis', start: { pose: { knee: 10 } },
    steps: [
      { title: 'Move The Knee And Hip', say: ['The doctor may ask you to bend or straighten the knee, the hip or both.', 'thigh'], pose: { knee: 6 }, sway: { key: 'knee', by: 110 - 58 * loose, times: 2 }, state: { load: 0.5 }, view: { at: 'quad', turn: 66, tilt: 2, size: 104 }, seconds: 5.6 },
      { title: 'See How Deep It Goes', say: ['MRI is the preferred way to see where the tear is and how bad.', 'mullen2026'], pose: { knee: 10 }, state: { point: 1, load: 0 }, view: { at: 'quad', turn: 18, tilt: 2, size: 48 }, seconds: 3.4 },
    ],
  }) },
  repair: {
    title: 'Rest, Then Strength',
    clip: () => ({
      held: 'pelvis', start: { pose: { knee: 10 }, state: { torn: 0.42, swell: 0.5 } },
      steps: [
        { title: 'First Days', say: ['Rest, ice, a soft wrap, and the leg raised above the heart.', 'thigh'], state: { wrap: 1, swell: 0 }, view: { at: 'quad', turn: 26, tilt: 2, size: 64 }, seconds: 3 },
        { title: 'Stretch And Strengthen', say: ['Gentle stretching, gradual strengthening, then sport drills.', 'mullen2026'], state: { wrap: 0, torn: 0.1, load: 0.5 }, sway: { key: 'knee', by: 70, times: 2 }, view: { at: 'quad', turn: 60, tilt: 2, size: 96 }, seconds: 4.6 },
        { title: 'When It Needs Surgery', say: ['Typically kept for full tears and tendons pulled off the bone in high-level athletes.', 'mullen2026'], state: { torn: 0, load: 0, heal: 1 }, view: { at: 'quad', turn: 18, tilt: 2, size: 54 }, seconds: 3.2 },
      ],
    }),
  },
  facts: {
    feels: ['A sudden pop and pain at the front of the thigh, with bruising that may track down the leg.', 'mullen2026', 'thigh'],
    recovery: ['10 days to 3 weeks for a mild strain, and up to 6 months for a severe one.', 'thigh'],
    surgery: ['Uncommon. For full tears and pulled-off tendons in high-level athletes.', 'mullen2026'],
    prevent: ['Warm up, cool down, and keep the front and back of the thigh in balance.', 'thigh'],
    urgent: [COMPARTMENT, INFECTION],
    court: ['Most quad injuries in the NBA cost fewer than 10 games. Bruises were even more common than strains.', 'parmar2026'],
  },
};

export const CALF = {
  id: 'calf', name: 'Calf Strain', full: 'Gastrocnemius', group: 'Muscle And Shin', part: 'gastrocMedial',
  line: ['The big muscle you can see at the back of the calf, most often torn in its inner head.', 'muscleBook', 'bright2017'],
  layer: 1, ghost: [], view: { at: 'calf', turn: 196, tilt: 2, size: 40 },
  swell: 'calf', grades: [
    { name: '1', title: 'Under 10%', say: ['Fewer than 10% of the fibers are torn.', 'hauer2026'], torn: 0.08, loose: 0.2, swell: 0.2, bruise: 0 },
    { name: '2', title: '10 To 50%', say: ['Between 10 and 50% of the fibers are torn.', 'hauer2026'], torn: 0.4, loose: 0.6, swell: 0.5, bruise: 0.5 },
    { name: '3', title: '50 To 100%', say: ['More than half, up to all of the fibers.', 'hauer2026'], torn: 1, loose: 1, swell: 0.8, bruise: 1 },
  ], grade: 1,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: -6, knee: 14, ankle: 18 } },
    steps: [
      { title: 'Knee Straight, Ankle Bent Up', say: ['This stretches the muscle over both joints it crosses.', 'hauer2026'], pose: { hip: -14, knee: 3, ankle: 26 }, state: { load: 0.7 }, view: { at: 'calf', turn: 110, tilt: 2, size: 96 }, seconds: 2.8 },
      { title: 'An Explosive Push', say: ['The strain tends to come as the ankle drives from bent up to pointed down.', 'hauer2026'], pose: { hip: -6, knee: 3, ankle: -8 }, state: { load: 1 }, view: { at: 'calf', turn: 150, tilt: 2, size: 66 }, seconds: 2.4 },
      { title: g.torn === 1 ? 'The Muscle Tears' : 'Fibers Give', say: ['Two thirds happen where the inner head meets the soleus, the muscle beneath it.', 'bright2017'], state: { torn: g.torn, load: 0.3 }, view: { at: 'calf', turn: 196, tilt: 2, size: 26 }, seconds: 3.4 },
      { title: 'Sore And Swollen', say: ['Most calf strains get better without surgery.', 'hauer2026'], pose: { hip: 0, knee: 10, ankle: 0 }, state: { swell: g.swell, bruise: g.bruise, load: 0, skin: 1 }, view: { at: 'calf', turn: 190, tilt: 2, size: 42 }, seconds: 2.8 },
    ],
  }),
  test: { name: 'Feel, Then Scan', exam: () => ({
    held: 'tibia', start: { pose: {} },
    steps: [
      { title: 'Find The Spot', say: ['The history and examination come first.', 'bright2017'], state: { point: 1 }, view: { at: 'calf', turn: 194, tilt: 2, size: 36 }, seconds: 3.4 },
      { title: 'See The Grade', say: ['Ultrasound or MRI shows where the tear is and its grade, which guides the return to play.', 'hauer2026'], sway: { key: 'ankle', by: -16, times: 2 }, state: { point: 0, load: 0.3 }, view: { at: 'calf', turn: 180, tilt: 2, size: 34 }, seconds: 4 },
    ],
  }) },
  repair: {
    title: 'A Graded Return',
    clip: () => ({
      held: 'tibia', start: { pose: {}, state: { torn: 0.4, swell: 0.5 } },
      steps: [
        { title: 'Regain The Length', say: ['Therapy restores the length of the muscle without too much strain.', 'hauer2026'], pose: { ankle: 12 }, state: { swell: 0, load: 0.4 }, view: { at: 'calf', turn: 140, tilt: 2, size: 56 }, seconds: 3.2 },
        { title: 'Then Load It', say: ['A step-by-step program, before running and jumping.', 'hauer2026'], pose: { ankle: 6 }, sway: { key: 'ankle', by: -32, times: 3 }, state: { load: 0.7, torn: 0.1 }, seconds: 4.8 },
        { title: 'Surgery Is Rare', say: ['Reported mainly for isolated grade 3 tears of the inner head.', 'hauer2026'], pose: { ankle: 0 }, state: { load: 0, torn: 0, heal: 1 }, view: { at: 'calf', turn: 196, tilt: 2, size: 40 }, seconds: 3 },
      ],
    }),
  },
  facts: {
    feels: ['Pain at the back of the lower leg after a sudden push-off.', 'hauer2026'],
    recovery: ['In elite Australian football: about 19 days for this muscle and 25 for the soleus. The gap could be chance.', 'green2020'],
    surgery: ['Rare, and mostly for isolated grade 3 tears of the inner head.', 'hauer2026'],
    prevent: ['Do not rush it. In one NBA study, an earlier calf strain was linked to 2.5 times the odds of an Achilles rupture.', 'elsabbagh2026'],
    court: ['Of players who had both, 85.7% had them on the same side, about 2 years apart.', 'elsabbagh2026'],
    urgent: [...CLOT, COMPARTMENT, INFECTION],
  },
};

export const SHIN = {
  id: 'shin', name: 'Shin Splints', full: 'Tibia', group: 'Muscle And Shin', part: 'tibia',
  line: ['Pain along the inner edge of the shin bone, from doing too much too soon.', 'shin'],
  layer: 1, ghost: [], view: { at: 'shin', turn: -42, tilt: 2, size: 44 },
  swell: 'none', control: 'Stage', grades: [
    { name: 'Shin Splints', title: 'Shin Splints', say: ['Muscle, tendon and bone tissue around the shin are irritated. Mild swelling is possible.', 'shin'], torn: 0, sore: 1, loose: 0, swell: 0 },
    { name: 'Stress Fracture', title: 'Stress Fracture', say: ['A small crack from stress and overuse. Early X-rays often miss it, so an MRI or a bone scan may be needed.', 'shin', 'stress', 'matcuk2016'], torn: 0.8, sore: 0.6, loose: 0, swell: 0 },
  ], grade: 0,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 24, knee: 34, ankle: 14 } },
    steps: [
      { title: 'Too Much, Too Soon', say: ['More days, longer sessions or harder ones, without time to adapt.', 'shin'], pose: { hip: 30, knee: 42, ankle: 18 }, sway: [{ key: 'knee', by: -26, times: 3 }, { key: 'hip', by: -16, times: 3 }], state: { load: 0.4 }, view: { at: 'shin', turn: -24, tilt: 2, size: 92 }, seconds: 4 },
      { title: 'The Bone Falls Behind', say: ['The outer layer of the bone is broken down faster than it is rebuilt.', 'moen2009'], pose: { hip: 10, knee: 14, ankle: 5 }, state: { sore: g.sore, load: 0.2, peel: 1 }, view: { at: 'shin', turn: -52, tilt: 2, size: 38 }, seconds: 3.4 },
      { title: g.torn ? 'A Crack Can Form' : 'It Aches Along The Edge', say: g.torn ? ['If it does not get better with treatment, a stress fracture has to be ruled out.', 'shin'] : ['Sharp or dull, during and after exercise, and sore to the touch.', 'shin'], state: { crack: g.torn, sore: g.sore, peel: 1 }, view: { at: 'shin', turn: -58, tilt: 2, size: g.torn ? 16 : 30 }, seconds: 3.4 },
    ],
  }),
  test: { name: 'Press Along The Shin', exam: () => ({
    held: 'femur', start: { pose: { knee: 20 } },
    steps: [
      { title: 'How Long Is The Sore Part?', say: ['Shin splints hurt when pressed over a stretch of at least 5 cm along the inner edge.', 'moen2009'], state: { sore: 1, point: 1, peel: 1 }, view: { at: 'shin', turn: -48, tilt: 2, size: 34 }, seconds: 3.6 },
      { title: 'If It Does Not Settle', say: ['One sharp spot suggests a stress fracture. X-ray comes first; MRI is the more specific scan.', 'patel2011'], state: { point: 0, xray: 1, peel: 1 }, view: { at: 'shin', turn: -56, tilt: 2, size: 26 }, seconds: 3.2 },
    ],
  }) },
  repair: {
    title: 'Rest, Then Build Slowly',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 12 }, state: { sore: 1, peel: 1 } },
      steps: [
        { title: 'Several Weeks Off', say: ['Swimming, a stationary bike or an elliptical keep you fit in the meantime.', 'shin'], state: { sore: 0.5 }, pose: { knee: 30, hip: 20 }, sway: [{ key: 'knee', by: 56, times: 2 }], view: { at: 'shin', turn: -50, tilt: 2, size: 80 }, seconds: 4.4 },
        { title: 'Two Weeks Without Pain', say: ['Be pain-free for at least 2 weeks before you go back.', 'shin'], pose: { knee: 10, hip: 0 }, state: { sore: 0, peel: 1, heal: 1 }, view: { at: 'shin', turn: -52, tilt: 2, size: 36 }, seconds: 3 },
        { title: 'Less Than Before', say: ['Start shorter, easier and less often than you left off, then add slowly.', 'shin'], state: { peel: 0 }, view: { at: 'shin', turn: -30, tilt: 2, size: 60 }, seconds: 3 },
      ],
    }),
  },
  facts: {
    feels: ['Sharp or throbbing pain along the inner edge of the shin.', 'shin'],
    recovery: ['Several weeks of rest, then at least 2 weeks without pain before running again.', 'shin'],
    surgery: ['Not among the standard treatments. It usually goes away with rest and simple care.', 'shin'],
    prevent: ['Raise training slowly and wear shoes that fit and cushion.', 'shin'],
    urgent: [COMPARTMENT, ['Pain or cramping that comes with exercise and stops with rest can be the chronic kind.', 'compartment']],
    court: ['Reported in 4 to 35% of athletes and military recruits, depending on the study.', 'moen2009'],
  },
};
