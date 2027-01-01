// The pictures of the ankle and foot. Three X-rays make the standard set, and
// the oblique film shows the base of the fifth metatarsal. The fields are the
// same as in knee.js.

const XRAY = ['Bone blocks most of the beam and shows white. Muscle, fat and fluid show as greys.', 'xray'];
const SLICE = ['MRI (magnetic resonance imaging) makes it with magnets and radio waves, not X-rays.', 'mri'];
const THREE = ['The standard set is three pictures: front, side and mortise. They should take in the base of the fifth metatarsal.', 'acrAnkle'];
const RULE = ['Ottawa Ankle Rule: X-ray if either ankle bone is tender when pressed at its back edge or tip, or the person cannot take 4 steps.', 'acrAnkle', 'stiell1992'];
const RULE_WORTH = ['In testing, the rules missed no fracture and would have cut ankle X-rays by 34%.', 'stiell1993'];
const RULE_LIMITS = ['Do not lean on the rule under age 5, with numb feet, or when the person is not fully alert.', 'acrAnkle'];
const STAND = ['Take it with weight on the foot if the person can stand.', 'acrAnkle'];
const LATER = ['Still sore after a week with clear X-rays: MRI (magnetic resonance imaging) or CT (computed tomography) without contrast is next.', 'acrAnkle'];
const AFTER = ['When the ankle is still sore after a week and the X-rays are clear. No contrast is needed.', 'acrAnkle'];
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
    shows: [['The ankle from straight in front: the AP (anteroposterior) view.', 'acrAnkle'], XRAY],
    hook: ['The long bone that reaches lowest is the fibula. That side is the outer side.', 'bodyparts'],
    take: [STAND, ['Good picture: the tibia covers part of the fibula, and the edges of both bones are sharp.', 'filmAnkle'], THREE],
    when: [RULE, RULE_WORTH, RULE_LIMITS],
    read: [
      { find: 'fibula', say: ['Outer ankle bone: is the edge smooth down to the tip?', 'acrAnkle', 'stiell1992'] },
      { find: 'tibia', say: ['Inner ankle bone: is there a line or a step, here or in the roof of the joint?', 'acrAnkle', 'stiell1992'] },
      { find: 'talus', say: ['Talus: is its outer corner whole? Breaks there are missed in 40 to 50%.', 'acrAnkle'] },
      { find: 'Overlap', say: ['Overlap: do the tibia and the fibula still overlap?', 'harper1989'] },
      { find: null, say: ['Little toe side: is the base of the fifth metatarsal in the picture, and whole?', 'acrAnkle', 'stiell1992'] },
    ],
    measure: [
      { name: 'Overlap Of Tibia And Fibula', normal: 'over about 6 mm, average 8.3 mm', alarm: 'under about 6 mm; compare sides, since the lowest in healthy ankles was 1.8 mm', from: ['harper1989', 'shah2012'] },
      { name: 'Clear Space, 1 cm Above The Joint', normal: 'under about 6 mm, average 4.6 mm', alarm: '6 mm or more; compare sides, since the highest in healthy ankles was 8 mm', from: ['harper1989', 'shah2012'] },
    ],
    write: {
      normal: ['Right ankle, AP view: No fracture. Tibiofibular overlap and clear space are normal. The talar dome is smooth.', 'acrAnkle', 'harper1989'],
      finding: ['Left ankle: Transverse fracture of the lateral malleolus below the joint line, displaced 2 mm. Tibiofibular clear space is normal at 4 mm.', 'acrAnkle', 'harper1989'],
    },
    flags: [WHOLE],
    next: [LATER, ['No break does not mean no injury. In one study, 15% of tears between the two leg bones showed no fracture.', 'acrAnkle']],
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
    shows: [['The ankle from the front, with the leg turned in until the talus sits clear of both ankle bones.', 'choi2024', 'pneumaticos2002'], XRAY],
    hook: ['A mortise is a slot cut to hold a block. The two leg bones are the slot, and the talus is the block.', 'bodyparts'],
    take: [['The whole leg is turned in 15 to 20°. Here it is 18°.', 'choi2024', 'filmAnkle'], ['Good picture: the gap is open on all three sides of the talus.', 'filmAnkle'], STAND],
    when: [RULE, ['Ask for it every time. It is one of the three standard views, with the front and the side.', 'acrAnkle']],
    read: [
      { find: 'talus', say: ['Talus: is the gap around it even?', 'acrAnkle'] },
      { find: 'Inner Gap', say: ['Inner gap: has the talus moved away from the inner ankle bone?', 'acrAnkle'] },
      { find: 'Upper Gap', say: ['Upper gap: has the fibula moved away from the tibia? The ties between them are the syndesmosis.', 'harper1989', 'zalavras2007'] },
      { find: 'fibula', say: ['Fibula: is there a line or a step?', 'acrAnkle', 'stiell1992'] },
      { find: 'tibia', say: ['Tibia: are the roof and the inner wall smooth?', 'acrAnkle', 'stiell1992'] },
    ],
    measure: [
      { name: 'Medial Clear Space, The Inner Gap', normal: 'under 4 mm', alarm: '4 mm or more, the ankle may not be stable', from: ['acrAnkle'] },
      { name: 'Tibiofibular Clear Space, The Upper Gap', normal: 'under about 6 mm, average 4.3 mm', alarm: '6 mm or more, or clearly wider than the other side; healthy sides differ by about 0.7 mm', from: ['harper1989', 'shah2012'] },
      { name: 'Overlap Of Tibia And Fibula', normal: 'over about 1 mm, average 3.5 mm', alarm: 'under 1 mm; compare sides, since some healthy ankles have no overlap', from: ['harper1989', 'shah2012'] },
    ],
    write: {
      normal: ['Right ankle, mortise view: No fracture. The mortise is congruent. Medial clear space 3 mm, tibiofibular clear space 4 mm.', 'acrAnkle', 'harper1989'],
      finding: ['Left ankle: Tibiofibular clear space 8 mm and medial clear space 6 mm, with no fracture. This suggests an unstable syndesmotic injury.', 'acrAnkle', 'harper1989'],
    },
    flags: [WHOLE],
    next: [['If a tear of the syndesmosis is suspected: MRI (magnetic resonance imaging), stress views, CT (computed tomography), or films of the whole leg.', 'acrAnkle'], ['Hands-on tests cannot tell a stable high sprain from an unstable one.', 'netterstrom2021']],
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
    shows: [['The ankle from the side: the lateral view.', 'acrAnkle'], XRAY],
    hook: ['Count down from the top: tibia, talus, heel. The fibula hides behind the tibia.', 'bodyparts'],
    take: [STAND, ['Good picture: the two edges of the talar dome make one curve, and the fibula lies over the back of the tibia.', 'folkman2024', 'filmAnkle'], THREE],
    when: [RULE, RULE_WORTH],
    read: [
      { find: 'tibia', say: ['Tibia: is the back edge whole?', 'acrAnkle'] },
      { find: 'talus', say: ['Talus: is it right under the tibia, with a smooth dome?', 'acrAnkle'] },
      { find: 'calcaneus', say: ['Heel bone: is the top edge flattened or broken?', 'acrAnkle', 'knight2006'] },
      { find: 'navicular', say: ['Navicular: is it whole? Pain here is an Ottawa sign for the foot.', 'stiell1992'] },
      { find: 'fifthMetatarsal', say: ['Fifth metatarsal: is the base whole? Look before you put the film down.', 'acrAnkle', 'stiell1992'] },
    ],
    measure: [
      { name: 'Böhler Angle, Between Two Lines On Top Of The Heel Bone', normal: '28 to 45° in 95% of healthy adults', alarm: 'under 20°; look for a crushed heel bone, and compare the other foot if unsure', from: ['willmott2012', 'ma2019', 'knight2006'] },
    ],
    write: {
      normal: ['Right ankle, lateral view: No fracture. The talus is congruent with the tibia. Böhler angle 34°. The fifth metatarsal base is intact.', 'acrAnkle', 'willmott2012'],
      finding: ['Left heel: Depressed intra-articular fracture of the calcaneus. Böhler angle is reduced to 12°.', 'knight2006', 'willmott2012'],
    },
    flags: [WHOLE],
    next: [LATER, ['A good look at the bone beats the angle. Emergency doctors were 98% accurate without measuring it.', 'knight2006']],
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
    shows: [['The foot from above, rolled toward its inner edge: the oblique view.', 'bodyparts'], XRAY],
    hook: ['Little toe side, just past the bump at the base: that is where to look for a Jones fracture.', 'cheung2016'],
    take: [['The foot is rolled inward 30 to 40°.', 'filmFoot'], ['Good picture: the bases of the third to fifth metatarsals do not cover each other, and the bump on the fifth is easy to see.', 'filmFoot'], ['It is one of three films of the foot, with the front and the side.', 'luo2023']],
    when: [['Pain when the base of the fifth metatarsal is pressed calls for an X-ray of the foot.', 'stiell1992', 'acrAnkle'], ['In testing, the Ottawa rules would have cut foot X-rays by 30%.', 'stiell1993']],
    read: [
      { find: 'fifthMetatarsal', say: ['Zone 1: is the bump at the base whole?', 'cheung2016'] },
      { find: 'fifthMetatarsal', say: ['Zone 2: is there a line where the fourth and fifth bones meet? That is the Jones fracture.', 'cheung2016'] },
      { find: 'fifthMetatarsal', say: ['Zone 3: is there a line at the start of the shaft?', 'cheung2016'] },
      { find: 'fifthMetatarsal', say: ['Age of the break: is the line thin and sharp, or wide with white edges? White edges mean it is old.', 'cheung2016'] },
      { find: 'metatarsals', say: ['Midfoot: do the long bones line up with the bones behind them? If not, think of a Lisfranc injury.', 'cheung2016', 'boneBook'] },
    ],
    measure: [
      { name: 'Zone Of The Break', normal: 'no line in any zone', alarm: 'zone 2, the Jones fracture, which heals slowly', from: ['cheung2016', 'metzl2022'] },
      { name: 'Torg Type, How Old The Break Looks', normal: 'no break', alarm: 'type 1, a thin line, a fresh break; type 2, a wide line with white bone; type 3, white bone fills the canal', from: ['cheung2016'] },
      { name: 'Gap On The Sole Side', normal: 'no break', alarm: 'under 1 mm, healed in about 71 days after surgery; 1 mm or more, 126 days', from: ['lee2011'] },
    ],
    write: {
      normal: ['Right foot, oblique view: No fracture. The fifth metatarsal base is intact. Tarsometatarsal alignment is normal.', 'cheung2016'],
      finding: ['Left foot: Transverse zone 2 fracture of the fifth metatarsal (Jones fracture), Torg type 1, not displaced. Plantar gap under 1 mm.', 'cheung2016', 'lee2011'],
    },
    flags: [['Long bones out of line with the bones behind them: a Lisfranc injury. About 20% are missed, so ask for a CT (computed tomography) if in doubt.', 'lau2017'], ['Pain for weeks before the break points to a stress fracture.', 'stress', 'metzl2022']],
    next: [['The zone decides the plan: a Jones fracture heals slowly, so athletes are often offered a screw.', 'metzl2022', 'ruta2020']],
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
    shows: [['A slice across the ankle (axial), seen from the feet, with the toes at the top.', 'sawant2018'], SLICE],
    hook: ['Same outer bone, two ropes: the ATFL (anterior talofibular ligament) goes to the front of the talus, the PTFL (posterior) to the back.', 'golano2010'],
    take: [PLANES, ['Good scan: slices of 4 mm or less, in a field of view of 16 cm or less.', 'mriAnkle'], ['With the toes pointed down, the ligaments are harder to see.', 'mriAnkle']],
    when: [AFTER, ['MRI is the reference test for ankle ligaments and for how steady the joint is.', 'acrAnkle']],
    read: [
      { find: 'fibula', say: ['Level: is the fibula shaped like a C, and the talus longer than it is wide? Then you are at the right height.', 'sawant2018'] },
      { find: 'atfl', say: ['ATFL: is it one dark band? A gap with fluid in it means a complete tear.', 'sawant2018'] },
      { find: 'ptfl', say: ['PTFL: is it whole? Stripes are normal here.', 'sawant2018'] },
      { find: null, say: ['CFL (calcaneofibular ligament): is it torn too? It needs its own slice, tipped to follow it.', 'sawant2018', 'mriAnkle'] },
      { find: 'talus', say: ['Talus: is there a break at its corner? X-rays often miss it.', 'acrAnkle'] },
    ],
    measure: [
      { name: 'ATFL Thickness', normal: '2 to 3 mm', alarm: 'a gap, or no band at all', from: ['sawant2018'] },
      { name: 'Tear Grade', normal: 'dark and whole', alarm: 'interstitial (inside the ligament), partial or complete', from: ['sawant2018'] },
    ],
    write: {
      normal: ['Right ankle: The ATFL, CFL and PTFL are intact. No bone injury of the talus.', 'sawant2018', 'acrAnkle'],
      finding: ['Left ankle: Complete tear of the ATFL at its fibular attachment, with fluid in the gap. Partial tear of the CFL. The PTFL is intact.', 'sawant2018'],
    },
    flags: [WHOLE],
    next: [['Most sprains are treated without surgery, so an MRI is for the ones that do not settle.', 'ankle', 'acrAnkle']],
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
    shows: [['A slice across the leg just above the ankle (axial), seen from the feet. The ties between the two bones are the syndesmosis.', 'sawant2018', 'zalavras2007'], SLICE],
    hook: ['A round fibula means you are at the high sprain level. A C-shaped one means you are lower, at the ordinary sprain level.', 'sawant2018'],
    take: [PLANES, ['Good scan: an added slice is tipped to follow these ligaments, because they run at a slant.', 'mriAnkle', 'sawant2018']],
    when: [['When a tear between the two leg bones is suspected: MRI without contrast is one of the next steps.', 'acrAnkle'], ['X-rays find only about 53% of these injuries. MRI finds about 93%.', 'chun2019']],
    read: [
      { find: 'fibula', say: ['Level: is the fibula round? Then you are at the right height.', 'sawant2018'] },
      { find: 'aitfl', say: ['AITFL (anterior inferior tibiofibular ligament): is there a gap, or an end that has pulled back? Stripes are normal.', 'sawant2018', 'golano2010'] },
      { find: 'pitfl', say: ['PITFL (the posterior one): is it whole at the back?', 'sawant2018', 'golano2010'] },
      { find: 'tibia', say: ['Space: has the gap between the two bones grown?', 'harper1989', 'zalavras2007'] },
      { find: null, say: ['Fluid: how high does it rise between the bones?', 'sawant2018'] },
    ],
    measure: [
      { name: 'Height Of Fluid Between The Bones', normal: '5 to 7 mm', alarm: 'over 12 mm, points to a fresh high sprain', from: ['sawant2018'] },
      { name: 'Ligament Tear', normal: 'whole, stripes allowed', alarm: 'partial or complete; name the AITFL and the PITFL one by one', from: ['sawant2018'] },
    ],
    write: {
      normal: ['Left ankle: The AITFL and PITFL are intact. No widening of the syndesmosis and no raised fluid.', 'sawant2018'],
      finding: ['Right ankle: Complete tear of the AITFL and partial tear of the PITFL. Fluid rises 14 mm into the syndesmosis. In keeping with a high ankle sprain.', 'sawant2018'],
    },
    flags: [WHOLE],
    next: [['An unstable one is held with a screw or a suture button.', 'zalavras2007', 'shimozono2019']],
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
    shows: [['A slice from front to back (sagittal), tipped to follow the Achilles tendon.', 'mriAnkle'], SLICE],
    hook: ['A healthy tendon is black and even from top to bottom. Fat in the middle and bright means worn. A gap means torn.', 'szaro2021'],
    take: [PLANES, ['Good scan: both ends of a tear are in the picture. A large tear may need a field of view of 22 cm.', 'mriAnkle']],
    when: [['For a fresh rupture the exam is enough. Keep MRI for tears that are old, unclear or come on slowly.', 'garras2012'], ['Ultrasound does as well for tendinitis and full tears. MRI is better for partial ones.', 'szaro2021']],
    read: [
      { find: 'achilles', say: ['Tendon: is it dark and even? Fine bright lines alone are normal.', 'szaro2021'] },
      { find: 'achilles', say: ['Shape: is it thick in the middle, or bright inside?', 'szaro2021', 'haims2000'] },
      { find: 'achilles', say: ['Gap: if it is torn, where are the two ends, and how far apart?', 'szaro2021'] },
      { find: 'calcaneus', say: ['Heel: is there swelling or bright bone where the tendon ends?', 'szaro2021', 'haims2000'] },
    ],
    measure: [
      { name: 'Tendon Thickness', normal: 'about 7.5 mm, the average without pain', alarm: 'about 8.8 mm, the average with pain; the two groups overlap', from: ['haims2000'] },
      { name: 'Tear Gap', normal: 'none', alarm: 'any gap; write its length, and how far it is above the heel bone', from: ['szaro2021'] },
    ],
    write: {
      normal: ['Right ankle: The Achilles tendon is intact, with even thickness and low signal. No fluid at its insertion.', 'szaro2021'],
      finding: ['Left ankle: Complete rupture of the Achilles tendon 5 cm above the calcaneus, with a fluid-filled gap of 20 mm.', 'szaro2021', 'garras2012'],
    },
    flags: [['Many people can still walk with a ruptured Achilles.', 'mazzone2002'], ['Three signs together found every fresh rupture: a failed calf squeeze, a slack foot, and a gap you can feel.', 'garras2012']],
    next: [['A year on, surgery and no surgery gave similar results in 526 adults.', 'myhrvold2022'], ['It tore again in 6.2% without surgery and 0.6% with it. Nerve injury was more common with surgery.', 'myhrvold2022']],
    tests: ['thompson'], injuries: ['achilles', 'achilles-sore'],
  },
];
