// The pictures of the ankle and foot. Three X-rays make the standard set, and
// the oblique film shows the base of the fifth metatarsal.

const XRAY = ['Bone blocks most of the beam and shows white. Muscle, fat and fluid show as greys.', 'xray'];
const SLICE = ['An MRI slice. Magnets and radio waves make the picture, so there is no X-ray.', 'mri'];
const THREE = ['The standard set is three pictures: front, side and mortise. They should take in the base of the fifth metatarsal.', 'acrAnkle'];
const RULE = ['Ottawa Ankle Rule: X-ray if either ankle bone is tender when pressed at its back edge or tip, or the person cannot take 4 steps.', 'acrAnkle', 'stiell1992'];
const RULE_WORTH = ['In testing, the rules missed no fracture and would have cut ankle X-rays by 34%.', 'stiell1993'];
const RULE_LIMITS = ['Do not lean on the rule under age 5, with numb feet, or when the person is not fully alert.', 'acrAnkle'];
const STAND = ['Take it with weight on the foot if the person can stand.', 'acrAnkle'];
const LATER = ['Still sore after a week with clear X-rays: MRI or CT without contrast is next.', 'acrAnkle'];
const PLANES = ['The slices are lined up with the dome of the talus.', 'mriAnkle'];
const WHOLE = ['Pain high on the fibula: X-ray the whole lower leg for a Maisonneuve fracture.', 'acrAnkle'];

const WELL = { id: 'well', name: 'Healthy' };
const SPRAIN = (test, where) => ({ id: 'sprain', name: 'Sprained', loose: 1, shot: { torn: { atfl: 1, cfl: 1 } }, say: [`Nothing looks wrong, because a ligament does not show on an X-ray. Play the ${test} and watch ${where}.`, 'xray', 'golano2010'] });

export const ANKLE = [
  {
    id: 'ankle-front', kind: 'X-ray', short: 'AP', name: 'AP Ankle X-Ray', camera: { turn: 52, tilt: 9, size: 48 },
    find: [
      { id: 'tibia', say: ['The end of the tibia is the roof of the ankle joint and its inner wall.', 'boneBook'] },
      { id: 'fibula', say: ['The fibula is the outer wall, and reaches lower than the inner one.', 'boneBook', 'bodyparts'] },
      { id: 'talus', say: ['The talus fits between the two walls.', 'boneBook'] },
      { short: 'Overlap', name: 'Overlap Of Tibia And Fibula', bone: 'tibia', at: [-0.13, -35.66, -3.64], say: ['From straight in front, the edge of the tibia lies partly over the fibula. Under about 6 mm of overlap is a warning.', 'harper1989'] },
    ],
    states: [WELL, SPRAIN('talar tilt', 'the talus tip')],
    what: [['A shadow of the ankle from straight in front.', 'acrAnkle'], XRAY],
    hook: ['The long bone that reaches lowest is the fibula. That side is the outer side.', 'bodyparts'],
    use: [['To look for a fracture after the foot has rolled.', 'acrAnkle'], ['To check that tibia and fibula are still held together.', 'harper1989']],
    how: [THREE, STAND],
    order: [RULE, RULE_WORTH, RULE_LIMITS],
    check: [['Trace both ankle bones for a break.', 'acrAnkle', 'stiell1992'], ['Measure the clear space between tibia and fibula 1 cm above the joint. Under about 6 mm is normal.', 'harper1989'], ['Look for the overlap of the two bones: more than about 6 mm on this view.', 'harper1989'], ['Look at the outer corner of the talus. Breaks there are missed in 40 to 50%.', 'acrAnkle']],
    change: [LATER, ['Some injuries of the ligament between the bones show no break at all: 15% in one study.', 'acrAnkle']],
    flags: [WHOLE],
    tests: ['tilt'], injuries: ['ankle'],
  },
  {
    id: 'ankle-mortise', kind: 'X-ray', short: 'Mortise', name: 'Mortise View, Leg Turned In', camera: { turn: 74, tilt: 9, size: 48 },
    find: [
      { id: 'talus', say: ['This view is taken to see the gap on all three sides of the talus. In this model the two sides are open, but the thin top gap is closed.', 'acrAnkle', 'bodyparts'] },
      { id: 'fibula', say: ['The fibula has swung clear of the talus, which opens the outer gap.', 'bodyparts'] },
      { id: 'tibia', say: ['The roof and the inner wall of the joint.', 'boneBook'] },
      { short: 'Inner Gap', name: 'Medial Clear Space', bone: 'tibia', at: [-3.92, -37.41, -2.68], say: ['The gap between the inner ankle bone and the talus. Under 4 mm speaks for a stable ankle.', 'acrAnkle'] },
      { short: 'Upper Gap', name: 'Tibiofibular Clear Space', bone: 'tibia', at: [-0.55, -35.7, -4.2], say: ['The gap between tibia and fibula. Under about 6 mm is normal, and it changes little if the leg is turned.', 'harper1989', 'pneumaticos2002'] },
    ],
    states: [WELL, { id: 'high', name: 'High Sprain', loose: 1, shot: { torn: { aitfl: 1, pitfl: 1 }, pose: { spread: 0.26, footTurn: 8 } }, say: ['The ties between tibia and fibula are torn, so the fibula has moved away from the tibia.', 'zalavras2007', 'harper1989'] }],
    what: [['The ankle from the front, with the leg turned in until the talus sits clear of both ankle bones.', 'choi2024', 'pneumaticos2002'], XRAY],
    hook: ['A mortise is a slot cut to hold a block. The two leg bones are the slot, and the talus is the block.', 'bodyparts'],
    use: [['To see if the talus sits evenly in its slot.', 'acrAnkle'], ['To find a high ankle sprain that has pushed the bones apart.', 'harper1989', 'zalavras2007']],
    how: [['The leg is turned in about 15 to 20°. In one study of 12 legs the best angle was 12 to 17°. Here it is 18°.', 'choi2024', 'pneumaticos2002'], THREE, STAND],
    order: [RULE, ['Ask for it every time you ask for an ankle X-ray. It is one of the three standard views.', 'acrAnkle']],
    check: [['Is the gap around the talus even?', 'acrAnkle'], ['Medial clear space: under 4 mm speaks for a stable ankle.', 'acrAnkle'], ['Tibiofibular clear space: under about 6 mm. It is the most reliable of the measures.', 'harper1989', 'pneumaticos2002'], ['Overlap of the two bones: more than about 1 mm on this view.', 'harper1989']],
    change: [['If the ligaments between the bones may be torn: MRI, stress views, CT, or films of the whole leg.', 'acrAnkle'], ['Hands-on tests cannot tell a stable high sprain from an unstable one.', 'netterstrom2021']],
    flags: [WHOLE],
    tests: ['turnout', 'squeeze'], injuries: ['high'],
  },
  {
    id: 'ankle-side', kind: 'X-ray', short: 'Lateral', name: 'Lateral Ankle X-Ray', tube: -1, camera: { turn: 2, tilt: 10, size: 52 },
    find: [
      { id: 'tibia', say: ['The tibia sits square on the dome of the talus.', 'bodyparts'] },
      { id: 'talus', say: ['The talus passes your weight on to the heel bone.', 'boneBook'] },
      { id: 'calcaneus', say: ['The heel bone. The Achilles tendon holds on to its back edge.', 'boneBook', 'achillesTear'] },
      { id: 'navicular', say: ['The navicular is in front of the talus. Pain when it is pressed is one of the Ottawa rules for the foot.', 'stiell1992', 'boneBook'] },
      { id: 'fifthMetatarsal', short: '5th Metatarsal', say: ['The base of this bone must be in the picture.', 'acrAnkle'] },
    ],
    states: [WELL, SPRAIN('anterior drawer', 'the talus slide forward')],
    what: [['A shadow of the ankle from the side.', 'acrAnkle'], XRAY],
    hook: ['Count down from the top: tibia, talus, heel. The fibula hides behind the tibia.', 'bodyparts'],
    use: [['To look for breaks at the back of the ankle and in the heel bone.', 'acrAnkle'], ['To see that the talus sits under the tibia.', 'acrAnkle']],
    how: [THREE, STAND],
    order: [RULE, RULE_WORTH],
    check: [['Is the talus right under the tibia?', 'acrAnkle'], ['Follow the edges of the tibia, the talus and the heel bone.', 'acrAnkle'], ['Look at the base of the fifth metatarsal before you put the film down.', 'acrAnkle', 'stiell1992']],
    change: [LATER],
    flags: [WHOLE],
    tests: ['anterior'], injuries: ['ankle'],
  },
  {
    id: 'foot-oblique', kind: 'X-ray', short: 'Foot Oblique', name: 'Oblique Foot X-Ray', camera: { turn: 60, tilt: 42, size: 56 },
    find: [
      { id: 'fifthMetatarsal', short: '5th Metatarsal', say: ['The bone on the outer edge. A Jones fracture is near its base, where it meets the fourth.', 'cheung2016'] },
      { id: 'metatarsals', say: ['Rolling the foot spreads the long bones, so they no longer hide each other.', 'bodyparts'] },
      { id: 'cuboid', say: ['The cuboid is right behind the fourth and fifth metatarsals.', 'boneBook'] },
      { id: 'calcaneus', say: ['The heel bone.', 'boneBook'] },
    ],
    states: [WELL, { id: 'jones', name: 'Jones Fracture', loose: 1, shot: { crack: { bone: 'fifthMetatarsal', at: [2.593, -42.762, 0.046], across: [0.18, -0.24, 0.95], half: 0.05 } }, say: ['A dark line crosses the bone a little way past its base.', 'cheung2016', 'metzl2022'] }],
    what: [['A shadow of the foot from above, with the foot rolled toward its inner edge.', 'bodyparts'], XRAY],
    hook: ['Little toe side, just past the bump at the base: that is where to look for a Jones fracture.', 'cheung2016'],
    use: [['To find a break at the base of the fifth metatarsal.', 'luo2023', 'cheung2016']],
    how: [['A Jones fracture is looked for on three films of the foot: front, side and oblique.', 'luo2023']],
    order: [['Pain when the base of the fifth metatarsal is pressed calls for an X-ray of the foot.', 'stiell1992', 'acrAnkle'], ['In testing, the rules would have cut foot X-rays by 30%.', 'stiell1993']],
    check: [['Zone 1 is the bump at the base.', 'cheung2016'], ['Zone 2 is where the fourth and fifth bones meet. That is the Jones fracture.', 'cheung2016'], ['Zone 3 is the start of the shaft.', 'cheung2016']],
    change: [['The zone decides the plan: a Jones fracture heals slowly, so athletes are often offered a screw.', 'metzl2022', 'ruta2020']],
    flags: [['Pain for weeks before the break points to a stress fracture.', 'stress', 'metzl2022']],
    tests: [], injuries: ['jones'],
  },
  {
    id: 'ankle-lateral', kind: 'MRI', short: 'Outer Ligaments', name: 'Axial MRI, ATFL And PTFL', slab: 1, camera: { turn: 40, tilt: -30, size: 24 },
    find: [
      { id: 'atfl', say: ['The ATFL runs forward from the fibula to the talus. It is the one most often torn.', 'golano2010', 'sawant2018'] },
      { id: 'ptfl', say: ['The PTFL runs across the back, from the fibula to the talus. Its stripes are normal.', 'golano2010', 'sawant2018'] },
      { id: 'talus', say: ['At this level the talus is longer than it is wide.', 'sawant2018'] },
      { id: 'fibula', say: ['At this level the fibula is hollowed on its inner side, like a C.', 'sawant2018'] },
      { id: 'achilles', say: ['The Achilles tendon marks the back.', 'bodyparts'] },
    ],
    states: [WELL, { id: 'torn', name: 'ATFL Torn', loose: 1, shot: { torn: { atfl: 1 } }, tones: 'fluid', say: ['The front band is broken, and bright fluid fills the gap.', 'sawant2018'] }],
    what: [['A slice across the ankle, seen from the feet, with the toes at the top.', 'sawant2018'], SLICE],
    hook: ['Same outer bone, two ropes: the ATFL goes to the front of the talus and the PTFL to the back.', 'golano2010'],
    use: [['To see a torn ATFL or PTFL. Both show best on this kind of slice.', 'sawant2018']],
    how: [PLANES, ['Slices of 4 mm or less, in a field of view of 16 cm or less.', 'mriAnkle'], ['With the toes pointed down, the ligaments are harder to see.', 'mriAnkle']],
    order: [LATER, ['MRI is the reference test for ankle ligaments and for how steady the joint is.', 'acrAnkle']],
    check: [['Use the shape of the bones to be sure of the level: a long talus and a C-shaped fibula.', 'sawant2018'], ['Is the ATFL one dark band? A gap with fluid in it means a complete tear.', 'sawant2018'], ['Then the PTFL, where stripes are normal.', 'sawant2018'], ['The CFL needs its own slice, tipped to follow it.', 'sawant2018', 'mriAnkle']],
    change: [['Most sprains are treated without surgery, so an MRI is for the ones that do not settle.', 'ankle', 'acrAnkle']],
    flags: [WHOLE],
    tests: ['anterior'], injuries: ['ankle'],
  },
  {
    id: 'ankle-high', kind: 'MRI', short: 'Syndesmosis', name: 'Axial MRI Through The Syndesmosis', slab: 1, camera: { turn: 40, tilt: -30, size: 24 },
    find: [
      { id: 'aitfl', short: 'AITFL', say: ['The AITFL ties tibia to fibula in front. Its stripes are normal.', 'golano2010', 'sawant2018'] },
      { id: 'pitfl', short: 'PITFL', say: ['The PITFL ties tibia to fibula at the back.', 'golano2010'] },
      { id: 'tibia', say: ['Just above the joint, the tibia looks nearly square.', 'bodyparts'] },
      { id: 'fibula', say: ['At this level the fibula is round. Lower down it turns into a C.', 'sawant2018'] },
    ],
    states: [WELL, { id: 'torn', name: 'Torn', loose: 1, shot: { torn: { aitfl: 1, pitfl: 1 }, pose: { spread: 0.26 } }, tones: 'fluid', say: ['Both ties are broken, and the gap between the two bones has grown.', 'sawant2018', 'zalavras2007'] }],
    what: [['A slice across the leg just above the ankle joint, seen from the feet.', 'sawant2018'], SLICE],
    hook: ['A round fibula means you are at the high sprain level. A C-shaped one means you are lower, at the ordinary sprain level.', 'sawant2018'],
    use: [['To see a high ankle sprain.', 'sawant2018', 'acrAnkle']],
    how: [PLANES, ['These ligaments run at a slant, so some scans add a slice tipped to follow them.', 'mriAnkle']],
    order: [['When a tear between the two leg bones is suspected: MRI without contrast is one of the next steps.', 'acrAnkle'], ['X-rays are not enough: 15% of these ligament injuries showed no fracture.', 'acrAnkle']],
    check: [['Use the bones to be sure of the level: the fibula is round here.', 'sawant2018'], ['AITFL first, then PITFL.', 'sawant2018'], ['Look for a gap, fluid in it, or an end that has pulled back.', 'sawant2018'], ['Compare the space between the bones from front to back.', 'harper1989']],
    change: [['An unstable one is held with a screw or a suture button.', 'zalavras2007', 'shimozono2019']],
    flags: [WHOLE],
    tests: ['turnout', 'squeeze'], injuries: ['high'],
  },
  {
    id: 'ankle-achilles', kind: 'MRI', short: 'Achilles', name: 'Sagittal MRI Through The Achilles', slab: 1, camera: { turn: 74, tilt: 8, size: 32 },
    find: [
      { id: 'achilles', say: ['A dark, even strap down the back. Thin bright lines inside it are normal and can look like a tear.', 'szaro2021'] },
      { id: 'calcaneus', say: ['The tendon ends on the back of the heel bone.', 'achillesTear'] },
      { id: 'talus', say: ['The talus sits on top of the heel bone.', 'boneBook'] },
      { id: 'tibia', say: ['The tibia rests on the talus.', 'boneBook'] },
      { id: 'soleus', say: ['The soleus joins the tendon from above.', 'bodyparts', 'muscleBook'] },
    ],
    states: [WELL,
      { id: 'sore', name: 'Tendinitis', injury: 'achilles-sore', loose: 0, shot: { sore: { rope: 'achilles', from: 0.6, to: 0.86, wide: 0.85, amount: 1 } }, tones: 'fluid', say: ['The tendon is thicker than it should be, with a brighter middle.', 'szaro2021'] },
      { id: 'torn', name: 'Ruptured', injury: 'achilles', loose: 1, shot: { torn: { achilles: 1 } }, tones: 'fluid', say: ['The tendon is in two pieces, with fluid in the gap between them.', 'szaro2021', 'garras2012'] }],
    what: [['A slice from front to back, tipped to follow the tendon.', 'mriAnkle'], SLICE],
    hook: ['A healthy tendon is black and even from top to bottom. Fat in the middle and bright means worn. A gap means torn.', 'szaro2021'],
    use: [['To look at a tendon that stays sore, or a tear that is old or unclear.', 'garras2012', 'szaro2021']],
    how: [PLANES, ['A large tear may need a taller picture, up to 22 cm.', 'mriAnkle']],
    order: [['For a fresh rupture the exam is enough. Waiting for an MRI only costs time.', 'garras2012'], ['Keep MRI for tears that are old, unclear or come on slowly.', 'garras2012'], ['Ultrasound does as well for tendinitis and full tears. MRI is better for partial ones.', 'szaro2021']],
    check: [['Is the tendon dark and even? Fine bright lines alone are normal.', 'szaro2021'], ['If it is torn, find both ends and measure the gap.', 'szaro2021'], ['Then look at where it meets the heel bone.', 'szaro2021', 'achillesSore']],
    change: [['Three signs together found every fresh rupture: a failed calf squeeze, a slack foot, and a gap you can feel.', 'garras2012'], ['A year on, surgery and no surgery gave similar results in 526 adults.', 'myhrvold2022'], ['The tendon tore again in 6.2% without surgery and 0.6% with it. Nerve injury: 0.6% without surgery, 2.8% open, 5.2% through small cuts.', 'myhrvold2022']],
    flags: [['Many people can still walk with a ruptured Achilles.', 'mazzone2002']],
    tests: ['thompson'], injuries: ['achilles', 'achilles-sore'],
  },
];
