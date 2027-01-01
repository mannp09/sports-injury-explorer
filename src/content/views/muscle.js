// Slices through the big muscles of the thigh and calf. The fields are the same
// as in knee.js. The grades are those of British Athletics.

const SLICE = ['MRI (magnetic resonance imaging) makes it with magnets and radio waves, not X-rays.', 'mri'];
const WATER = ['Strained muscle holds fluid, so a series that is sensitive to fluid shows it best.', 'isern2020'];
const GOOD = ['Good scan: slices of less than 4 mm, in three directions.', 'isern2020'];
const FEATHER = { find: null, say: ['Feather: do bright streaks spread between the fibers?', 'isern2020'] };
const CORD = { find: null, say: ['Tendon: is the cord inside the muscle bright or broken?', 'pollock2014', 'isern2020'] };
const AREA = { name: 'Bright Area, British Athletics Grade', normal: 'none, grade 0', alarm: 'under 10% of the muscle, grade 1; 10 to 50%, grade 2; over 50%, grade 3; torn through, grade 4', from: ['pollock2014', 'isern2020'] };
const LENGTH = { name: 'Bright Length', normal: 'none', alarm: 'under 5 cm, grade 1; 5 to 15 cm, grade 2; over 15 cm, grade 3; in the tendon, over 5 cm is already grade 3', from: ['isern2020'] };
const PLACE = { name: 'Place, The Letter After The Grade', normal: 'none', alarm: 'a, at the outer wrapping; b, where muscle meets tendon; c, in the tendon, the slowest to return', from: ['pollock2014', 'pollock2016'] };
const TIGHT = ['Pain far worse than the injury, in a tight muscle, can be compartment syndrome. That is an emergency.', 'compartment'];
const SLOW = ['If the tendon inside the muscle is hurt too, the return takes longer and a second injury is more likely.', 'pollock2014', 'pollock2016'];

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
    shows: [['A slice across the thigh (axial), seen from the feet, with the front at the top.', 'isern2020'], SLICE],
    hook: ['Quadriceps at the top, hamstrings at the bottom, adductors on the inner side, and the bone in the middle.', 'bodyparts'],
    take: [WATER, GOOD],
    when: [['When the size of a strain changes the plan, as it does for an athlete with a date to return.', 'ekstrand2012', 'mullen2026']],
    read: [
      { find: 'femur', say: ['Map: can you name the three groups around the femur, front, inner and back?', 'muscleBook'] },
      { find: 'bicepsFemoris', say: ['Hamstrings: is one of the three bright? The biceps femoris is the outer one.', 'isern2020', 'muscleBook'] },
      { find: 'rectusFemoris', say: ['Quadriceps: is the rectus femoris bright, at the very front?', 'isern2020', 'mullen2026'] },
      { find: 'adductors', say: ['Adductors: is the inner side even and grey?', 'isern2020'] },
      FEATHER, CORD,
    ],
    measure: [AREA, LENGTH, PLACE],
    write: {
      normal: ['Left thigh: Normal signal in the quadriceps, hamstrings and adductors. No edema, hematoma or tendon tear.', 'isern2020'],
      finding: ['Right thigh: Edema in the biceps femoris at the muscle-tendon junction, 25% of its area and 8 cm long. British Athletics grade 2b. The tendon is intact.', 'pollock2014', 'isern2020'],
    },
    flags: [TIGHT],
    next: [['The more the MRI shows, the longer the return. The grade gives an estimate, not a date.', 'ekstrand2012'], SLOW],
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
    shows: [['A slice across the calf (axial), seen from the feet, with the shin at the top.', 'isern2020'], SLICE],
    hook: ['Two bones in front, big muscles behind. The thin bone is on the outer side.', 'bodyparts', 'boneBook'],
    take: [WATER, GOOD],
    when: [['For a calf strain, ultrasound or MRI shows the place and the grade.', 'hauer2026'], ['For a sore shin, X-ray comes first. MRI is the more specific scan.', 'patel2011']],
    read: [
      { find: 'gastrocMedial', say: ['Inner head: is the inner gastrocnemius bright? It is the one most often strained.', 'bright2017', 'isern2020'] },
      { find: 'gastrocLateral', say: ['Outer head: is it even and grey?', 'isern2020'] },
      { find: 'soleus', say: ['Soleus: is the wide, flat muscle under both heads bright?', 'isern2020', 'muscleBook'] },
      FEATHER, CORD,
      { find: 'tibia', say: ['Tibia: is its skin bright, then the marrow, then a line in the hard bone? That is the order of harm.', 'fredericson1995'] },
    ],
    measure: [AREA, LENGTH, PLACE,
      { name: 'Tibia, Fredericson Grade', normal: 'nothing bright', alarm: 'grade 1, the skin of the bone; grades 2 and 3, the marrow; grade 4, the hard bone', from: ['kijowski2012', 'fredericson1995'] },
    ],
    write: {
      normal: ['Right calf: Normal signal in the gastrocnemius and soleus. No marrow or periosteal edema in the tibia.', 'isern2020', 'fredericson1995'],
      finding: ['Left calf: Edema in the medial gastrocnemius at the muscle-tendon junction, 15% of its area and 6 cm long. British Athletics grade 2b.', 'pollock2014', 'isern2020'],
    },
    flags: [['A swollen, sore calf can be a blood clot and not a strain.', 'dvt', 'lewis2020'], TIGHT],
    next: [['A line in the hard bone of the tibia is a stress fracture, and needs more rest than the earlier stages.', 'fredericson1995', 'patel2011'], SLOW],
    tests: [], injuries: ['calf', 'shin'],
  },
];
