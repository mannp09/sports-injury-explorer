// Slices through the big muscles of the thigh and calf.

const SLICE = ['An MRI slice. Magnets and radio waves make the picture, so there is no X-ray.', 'mri'];
const WATER = ['Strained muscle holds fluid, so a series that is sensitive to fluid shows it best.', 'isern2020'];
const FEATHER = ['Look for the feather: bright streaks that spread between the fibers.', 'isern2020'];
const CORD = ['Then the tendon inside the muscle. If it is hurt too, the return takes longer and a second injury is more likely.', 'pollock2014', 'pollock2016'];
const GRADES = ['Grade it: 0 for soreness only, then 1 to 4 by size, with a letter for the place: a at the outer wrapping, b where muscle meets tendon, c in the tendon.', 'pollock2014'];

const WELL = { id: 'well', name: 'Healthy' };

export const MUSCLE = [
  {
    id: 'thigh-axial', kind: 'MRI', short: 'Thigh', name: 'Axial MRI Through The Thigh', slab: 3, muscles: true, camera: { turn: 32, tilt: -24, size: 46 },
    find: [
      { id: 'femur', say: ['The femur is the black ring in the middle. The ring is hard bone, and the grey inside is marrow.', 'bodyparts', 'boneBook'] },
      { id: 'rectusFemoris', say: ['The rectus femoris is the front one of the four quadriceps.', 'bodyparts', 'parmar2026'] },
      { id: 'vastusLateralis', say: ['The vastus lateralis covers the outer side of the femur.', 'bodyparts'] },
      { id: 'adductors', say: ['The adductors fill the inner side.', 'bodyparts'] },
      { id: 'bicepsFemoris', say: ['The biceps femoris is the outer hamstring.', 'bodyparts', 'muscleBook'] },
      { id: 'semitendinosus', say: ['The semitendinosus and the semimembranosus are the inner hamstrings.', 'bodyparts', 'muscleBook'] },
    ],
    states: [WELL,
      { id: 'ham', name: 'Hamstring Strain', injury: 'hamstring', loose: 1, shot: { torn: { bicepsFemoris: 0.5 } }, tones: 'fluid', say: ['Bright fluid has spread between the fibers of the biceps femoris.', 'isern2020', 'ekstrand2012'] },
      { id: 'quad', name: 'Quad Strain', injury: 'quad', loose: 1, shot: { torn: { rectusFemoris: 0.5 } }, tones: 'fluid', say: ['Bright fluid has spread between the fibers of the rectus femoris.', 'isern2020', 'mullen2026'] }],
    what: [['A slice across the thigh, seen from the feet, with the front at the top.', 'isern2020'], SLICE],
    hook: ['Quadriceps at the top, hamstrings at the bottom, adductors on the inner side, and the bone in the middle.', 'bodyparts'],
    use: [['To see which muscle is strained, and how much of it.', 'isern2020', 'mullen2026']],
    how: [WATER],
    order: [['When the size of a strain changes the plan, as it does for an athlete with a date to return.', 'ekstrand2012', 'mullen2026']],
    check: [['Name the three compartments first: front, inner and back.', 'muscleBook'], ['Which muscle is bright?', 'isern2020'], FEATHER, CORD],
    change: [GRADES, ['The more the MRI shows, the longer the return. The grade gives an estimate, not a date.', 'ekstrand2012']],
    flags: [['Pain far worse than the injury, in a tight muscle, can be compartment syndrome. That is an emergency.', 'compartment']],
    tests: [], injuries: ['hamstring', 'quad'],
  },
  {
    id: 'calf-axial', kind: 'MRI', short: 'Calf', name: 'Axial MRI Through The Calf', slab: 3, muscles: true, camera: { turn: 32, tilt: -24, size: 38 },
    find: [
      { id: 'tibia', say: ['The tibia is the big triangle at the front. Its inner edge lies right under the skin.', 'bodyparts', 'boneBook'] },
      { id: 'fibula', say: ['The thin bone on the outer side.', 'boneBook'] },
      { id: 'gastrocMedial', short: 'Gastroc, Inner', say: ['The inner head of the gastrocnemius is the one most often strained.', 'bodyparts', 'bright2017'] },
      { id: 'gastrocLateral', short: 'Gastroc, Outer', say: ['The outer head of the gastrocnemius.', 'bodyparts'] },
      { id: 'soleus', say: ['The soleus lies under both heads, wide and flat.', 'muscleBook'] },
      { id: 'tibialisAnterior', short: 'Tibialis Ant.', say: ['In the front compartment, beside the tibia.', 'bodyparts', 'muscleBook'] },
    ],
    states: [WELL,
      { id: 'calf', name: 'Calf Strain', injury: 'calf', loose: 1, shot: { torn: { gastrocMedial: 0.5 } }, tones: 'fluid', say: ['Bright fluid has spread in the inner head of the gastrocnemius.', 'isern2020', 'bright2017'] },
      { id: 'shin', name: 'Shin Splints', injury: 'shin', loose: 0, shot: { rim: { bone: 'tibia', at: [-2.2, -14.5, 0.2], size: 1.6 } }, tones: 'fluid', say: ['A bright line of fluid lies along the inner edge of the tibia. The marrow is still grey, so this is the first step of harm.', 'fredericson1995', 'galbraith2009'] }],
    what: [['A slice across the calf, seen from the feet, with the shin at the top.', 'isern2020'], SLICE],
    hook: ['Two bones in front, big muscles behind. The thin bone is on the outer side.', 'bodyparts', 'boneBook'],
    use: [['To see which calf muscle is strained.', 'isern2020', 'hauer2026'], ['To tell shin splints from a stress fracture.', 'fredericson1995']],
    how: [WATER],
    order: [['For a calf strain, ultrasound or MRI shows the place and the grade.', 'hauer2026'], ['For a sore shin, X-ray comes first. MRI is the more specific scan.', 'patel2011']],
    check: [['Which muscle is bright: inner head, outer head or soleus?', 'bright2017', 'isern2020'], FEATHER, ['On the tibia, follow the order of harm: its skin first, then the marrow, then a line through the hard bone.', 'fredericson1995']],
    change: [['On the tibia, a line through the hard bone is a stress fracture, and needs more rest than the earlier stages.', 'fredericson1995', 'patel2011'], CORD],
    flags: [['A swollen, sore calf can be a blood clot and not a strain.', 'dvt', 'lewis2020'], ['Pain far worse than the injury, in a tight muscle, can be compartment syndrome. That is an emergency.', 'compartment']],
    tests: [], injuries: ['calf', 'shin'],
  },
];
