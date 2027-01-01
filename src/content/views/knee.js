// The pictures of the knee, in the order they are usually asked for. X-rays
// come first, then MRI. Text is ['sentence', ...source ids], as in the injuries.
//
//   what, hook, use       for a student
//   order, check, change, flags   for someone in practice
//   how                   for both
//   find                  what the labels point at: a part of the leg, or a spot on one of its bones

const XRAY = ['Bone blocks most of the beam and shows white. Muscle, fat and fluid show as greys.', 'xray'];
const SLICE = ['An MRI slice. Magnets and radio waves make the picture, so there is no X-ray.', 'mri'];
const FIRST = ['X-rays come first after an injury when one spot is tender, the joint is swollen, or the leg will not take weight.', 'acrKnee'];
const RULE = ['Ottawa Knee Rule: X-ray at age 55 or over, a tender fibular head, a tender kneecap alone, no bend to 90°, or no 4 steps.', 'acrKnee', 'stiell1995'];
const RULE_WORTH = ['In 1,047 adults that rule caught every important fracture and would have cut X-rays by 28%.', 'stiell1995', 'stiell1996'];
const NEXT = ['When X-rays are clear but a hidden fracture or an injury inside the joint is suspected, MRI without contrast is next.', 'acrKnee'];
const LIE = ['You lie on your back with the knee nearly straight, turned out a little as far as is comfortable.', 'mriKnee'];
const THIN = ['Slices of 4 mm or less are needed to catch small meniscus tears, in a field of view of 16 cm or less.', 'mriKnee'];
const WATER = ['Use a series that is sensitive to fluid for the ligaments. Turning the fat down helps changes in the marrow show.', 'mriKnee'];
const MATCH = ['Read it beside the story, the exam and the X-rays, never alone.', 'mriKnee'];
const VESSEL = ['After a posterior knee dislocation, about 30% have an injured blood vessel. That needs its own urgent study.', 'acrKnee'];

const WELL = { id: 'well', name: 'Healthy' };

export const KNEE = [
  {
    id: 'knee-front', kind: 'X-ray', short: 'AP', name: 'AP Knee X-Ray, Weight Bearing', camera: { turn: 38, tilt: 9, size: 52 },
    find: [
      { id: 'femur', say: ['The femur ends in two round knobs, the condyles.', 'atlas'] },
      { id: 'tibia', say: ['The flat top of the tibia carries both condyles.', 'atlas'] },
      { id: 'fibula', say: ['The fibula is always on the outer side, so it tells you which side you are looking at.', 'boneBook'] },
      { id: 'patella', say: ['The patella lies in front of the femur, so its outline is laid over it.', 'atlas'] },
      { short: 'Joint Space', name: 'Joint Space', bone: 'tibia', at: [-2.7, -0.25, 0], say: ['The dark gap is cartilage and meniscus, which the beam passes through. Weight on the leg closes it if the cartilage is worn.', 'xray', 'babatunde2016'] },
    ],
    states: [WELL,
      { id: 'mcl', name: 'MCL Torn', loose: 1, side: 'inner', shot: { torn: { mcl: 1 } }, say: ['Nothing looks wrong, because a ligament does not show on an X-ray. Play the valgus test and watch the inner gap open.', 'xray', 'encinas2018'] },
      { id: 'lcl', name: 'LCL Torn', loose: 1, side: 'outer', shot: { torn: { lcl: 1 } }, say: ['Nothing looks wrong at rest. Play the varus test and watch the outer gap open.', 'xray', 'collateral'] }],
    what: [['A shadow of the knee from front to back.', 'xray'], XRAY],
    hook: ['Find the fibula first. That side is the outer side, so the other one is the inner side.', 'boneBook'],
    use: [['To look for a fracture after a fall or a twist.', 'acrKnee'], ['Standing, to see how much cartilage space is left in a knee that aches.', 'babatunde2016']],
    how: [['The beam runs from front to back. This view and a side view are the least you should have.', 'acrKnee'], ['For knee pain, the usual set is this view standing, a side view and a Merchant view.', 'babatunde2016']],
    order: [FIRST, RULE, RULE_WORTH],
    check: [['Trace the edge of every bone for a break.', 'acrKnee'], ['Compare the inner and the outer joint space.', 'babatunde2016'], ['Look at the fibular head and the patella: both are in the Ottawa rule.', 'acrKnee']],
    change: [NEXT, ['On a film taken with the knee bent 20° and pushed inward, a gap about 9.8 mm wider than the other knee means every inner support is torn.', 'laprade2010', 'encinas2018'], ['Standing with the knee bent, a view from behind picks up more lost cartilage than this one.', 'babatunde2016']],
    flags: [VESSEL],
    tests: ['valgus30', 'varus30'], injuries: [],
  },
  {
    id: 'knee-side', kind: 'X-ray', short: 'Lateral', name: 'Lateral Knee X-Ray, Bent 30°', pose: { knee: 30 }, tube: -1, camera: { turn: -52, tilt: 9, size: 54 },
    find: [
      { id: 'patella', say: ['On a true side view the patella is seen edge on.', 'acrKnee'] },
      { id: 'femur', say: ['The two condyles lie nearly over each other.', 'atlas'] },
      { id: 'tibia', say: ['The bump on the front of the tibia is where the patellar tendon ends.', 'atlas'] },
      { id: 'fibula', say: ['The fibula sits behind the tibia.', 'atlas'] },
      { short: 'Fluid Pouch', name: 'Pouch Above The Patella', bone: 'femur', at: [-0.6, 6.5, 3.7], say: ['Fluid in the joint gathers above the patella. This view is the one that shows it.', 'acrKnee'] },
    ],
    states: [WELL, { id: 'torn', name: 'Tendon Torn', loose: 1, shot: { pose: { kneecapUp: 2.4 } }, say: ['With the patellar tendon torn, nothing holds the patella down, so it rides up.', 'patellarTear'] }],
    what: [['A shadow of the bent knee from the side.', 'acrKnee'], XRAY],
    hook: ['Follow the patella down to the bump on the tibia. If that distance has grown, think of the tendon between them.', 'patellarTear', 'ormeci2022'],
    use: [['To see fluid in the joint, a sign that something inside is hurt.', 'acrKnee'], ['To judge how high the patella sits.', 'ormeci2022']],
    how: [['You lie on your side with the knee bent 25 to 30°.', 'acrKnee'], ['With the beam level and you on your back, fat floats on blood. That line points to a fracture into the joint.', 'acrKnee']],
    order: [FIRST, RULE],
    check: [['First ask if it is a true side view, with the patella edge on. Measuring on anything else misleads.', 'acrKnee', 'ormeci2022'], ['Look for fluid above the patella.', 'acrKnee'], ['Compare the length of the tendon with the patella. A ratio of 0.8 to 1.2 is normal.', 'ormeci2022']],
    change: [['Fluid deeper than 10 mm on this view should make you think of an MRI.', 'acrKnee'], ['MRI reads the same ratio about 0.13 higher, so do not mix the two.', 'lee2012']],
    flags: [['A high patella and a leg that cannot be held straight point to a torn tendon.', 'patellarTear']],
    tests: ['straighten'], injuries: ['patellar', 'jumpers'],
  },
  {
    id: 'knee-cap', kind: 'X-ray', short: 'Merchant', name: 'Merchant View, Kneecap From Below', pose: { knee: 45 }, tube: -1, camera: { turn: 62, tilt: 24, size: 60 },
    // The film rests on the shin, so the foot is behind it. The skin of the whole bent leg would only fog the picture.
    beyond: ['talus', 'calcaneus', 'navicular', 'cuboid', 'cuneiforms', 'metatarsals', 'fifthMetatarsal', 'toes', 'hip', 'skin'],
    find: [
      { id: 'patella', say: ['The patella should sit in the middle of its groove.', 'ormeci2022'] },
      { short: 'Groove', name: 'Groove Of The Femur', bone: 'femur', at: [-0.6, 0.6, 2.4], say: ['A deep groove holds the patella. A shallow one lets it slip.', 'ormeci2022'] },
      { short: 'Outer Ridge', name: 'Outer Ridge Of The Groove', bone: 'femur', at: [1.7, 0.9, 3.0], say: ['The outer wall of the groove. A patella that dislocates slides out over it.', 'duthon2015', 'souza2013'] },
    ],
    states: [WELL, { id: 'out', name: 'Slipping Out', loose: 1, shot: { pose: { kneecapOut: 2.2 } }, say: ['The patella has slid outward and tipped, away from the middle of its groove.', 'ormeci2022', 'duthon2015'] }],
    what: [['The patella and its groove, looking up along the leg from the feet.', 'lin2021'], XRAY],
    hook: ['Think of a boat in a harbor: the patella floats in the groove. When it slips, it goes over the outer wall.', 'souza2013', 'duthon2015'],
    use: [['To see if the patella sits in its groove, tilts, or slips outward.', 'ormeci2022'], ['When a fracture or a dislocation of the patella is suspected.', 'acrKnee']],
    how: [['You lie on your back with the knees bent 45° over the end of the table.', 'lin2021'], ['The beam runs from the head end toward the feet, 30° below level.', 'lin2021']],
    order: [['Add it when a fracture, a subluxation or a dislocation of the patella is suspected.', 'acrKnee']],
    check: [['Is the patella centered, tilted or shifted outward?', 'ormeci2022'], ['How deep is the groove? A normal sulcus angle is under 144°.', 'ormeci2022'], ['Look for a loose chip of bone and cartilage.', 'souza2013']],
    change: [['After a first dislocation, MRI finds chips of cartilage that X-rays miss in up to 60%.', 'souza2013']],
    flags: [['A loose chip of bone or cartilage after a dislocation.', 'souza2013', 'duthon2015']],
    tests: ['glide'], injuries: ['kneecap'],
  },
  {
    id: 'knee-acl', kind: 'MRI', short: 'ACL', name: 'Sagittal MRI Through The ACL', slab: 1.2, camera: { turn: 58, tilt: 8, size: 27 },
    find: [
      { id: 'acl', say: ['One straight dark band, from the back of the femur down to the front of the tibia.', 'atlas', 'brandser1996'] },
      { id: 'femur', say: ['The ACL starts on the inner face of the outer condyle, high and at the back.', 'atlas'] },
      { id: 'tibia', say: ['The ACL ends in the middle of the tibia, toward the front.', 'atlas'] },
      { id: 'pcl', say: ['The PCL runs the other way, and lies just behind the ACL.', 'atlas'] },
      { id: 'patella', say: ['The patella marks the front of the knee.', 'atlas'] },
    ],
    states: [WELL, { id: 'torn', name: 'ACL Torn', loose: 1, shot: { torn: { acl: 1 }, pose: { shinForward: 0.9 } }, tones: 'fluid', say: ['The band is broken, bright fluid fills the gap, and the tibia has slid forward.', 'gentili1994', 'brandser1996'] }],
    what: [['A slice from front to back, tipped so the whole ACL lies in it.', 'mriKnee', 'hanafi2018'], SLICE],
    hook: ['The ACL starts at the back of the thigh bone and ends at the front of the shin. The PCL crosses it the other way.', 'atlas'],
    use: [['To see if the ACL is whole or torn.', 'acl', 'phelan2016'], ['To look for what was hurt with it, mainly the menisci.', 'aaosAcl', 'phelan2016']],
    how: [LIE, ['Many scans tip this slice to follow the ACL. Adding such a slice makes the reading more accurate.', 'mriKnee', 'hanafi2018'], THIN],
    order: [NEXT, ['The guideline asks for a history and an exam. MRI then finds 87% of ACL tears and clears 93% of intact ones.', 'aaosAcl', 'phelan2016']],
    check: [['Follow the ACL itself first. A direct look beats every indirect sign.', 'brandser1996'], ['Is it flatter than usual? Under 45° to the top of the tibia found 90% of tears.', 'gentili1994'], ['Has the tibia moved forward? More than 7 mm is rarely seen in an intact knee.', 'gentili1994'], ['Bruises at the outer back of the tibia and the outer condyle are the mark of a pivot shift.', 'sanders2000']],
    change: [['When surgery is the plan, sooner is better. The risk of more cartilage and meniscus damage starts to rise within 3 months.', 'aaosAcl'], ['Rebuild rather than repair, and prefer the patient’s own tendon.', 'aaosAcl'], ['A hop test may be one part of the decision to return to sport.', 'aaosAcl']],
    flags: [['A knee locked by a torn piece. MRI changed the plan from surgery to waiting in up to 48% of locked knees.', 'acrKnee'], VESSEL],
    tests: ['lachman', 'pivot'], injuries: ['acl'],
  },
  {
    id: 'knee-pcl', kind: 'MRI', short: 'PCL', name: 'Sagittal MRI Through The PCL', slab: 1.2, camera: { turn: 58, tilt: 8, size: 27 },
    find: [
      { id: 'pcl', say: ['A thick dark band that runs down and back to the rear edge of the tibia.', 'atlas'] },
      { id: 'femur', say: ['The PCL starts on the outer face of the inner condyle.', 'atlas'] },
      { id: 'tibia', say: ['The PCL ends at the back of the tibia, below the joint line.', 'atlas'] },
      { id: 'popliteus', say: ['The popliteus is the small muscle behind the tibia, just below the end of the PCL.', 'atlas', 'nyland2005'] },
    ],
    states: [WELL, { id: 'torn', name: 'PCL Torn', loose: 1, shot: { torn: { pcl: 1 }, pose: { shinForward: -0.9 } }, tones: 'fluid', say: ['The band is broken and the tibia has dropped back.', 'pcl', 'rubinstein1994'] }],
    what: [['A slice from front to back, tipped so the whole PCL lies in it.', 'atlas'], SLICE],
    hook: ['P for posterior: the PCL ends at the back of the shin bone and stops it from sliding back.', 'pcl', 'atlas'],
    use: [['To see if the PCL is whole or torn.', 'pcl'], ['As a check on the ACL: when the tibia slides forward, the PCL buckles.', 'gentili1994']],
    how: [LIE, THIN],
    order: [NEXT, ['In one study of 19 old tears, specialists found 90% by hand and cleared 99% of knees without one. Slight tears were the harder ones.', 'rubinstein1994']],
    check: [['Follow the band from the inner condyle to the back of the tibia.', 'atlas'], ['A sharp bend, under 107°, points to a torn ACL.', 'gentili1994'], ['A second dark band under the PCL can be a flipped piece of meniscus. It was seen in 30% of bucket handle tears.', 'helms1998'], ['A bruise on the front of the tibia is the mark of a dashboard blow.', 'sanders2000']],
    change: [MATCH, ['Look for damage to the outer back corner before you call it a lone PCL tear.', 'laprade2025']],
    flags: [VESSEL],
    tests: ['drawer'], injuries: ['pcl'],
  },
  {
    id: 'knee-meniscus', kind: 'MRI', short: 'Meniscus', name: 'Sagittal MRI Through The Medial Meniscus', slab: 1.6, camera: { turn: 58, tilt: 8, size: 27 },
    find: [
      { id: 'medialMeniscus', say: ['Two black triangles, tips toward each other. Move the slice toward the inner edge of the knee and they join into a bow tie.', 'atlas', 'helms1998'] },
      { id: 'femoralCartilage', short: 'Cartilage', say: ['The grey coat on the end of the femur.', 'atlas', 'jointBasics'] },
      { id: 'femur', short: 'Inner Condyle', name: 'Inner Condyle Of The Femur', say: ['The round inner end of the femur.', 'atlas'] },
      { id: 'tibia', say: ['The inner half of the top of the tibia, a shallow dish.', 'atlas'] },
      { id: 'gastrocMedial', short: 'Calf', say: ['The inner head of the calf muscle starts above the back of the knee.', 'bodyparts', 'muscleBook'] },
    ],
    states: [WELL, { id: 'torn', name: 'Meniscus Torn', loose: 1, shot: { meniscus: 1 }, tones: 'fluid', say: ['A bright line runs through the back triangle from its top edge to its bottom edge.', 'desmet2006'] }],
    what: [['A slice from front to back through the inner half of the knee.', 'atlas'], SLICE],
    hook: ['Bow tie near the inner edge of the knee, triangles toward the middle. The normal bow tie shows on two slices in a row.', 'helms1998'],
    use: [['To see a tear in the inner cushion of the knee.', 'meniscus', 'phelan2016'], ['To find a bucket handle tear, where a strip flips into the joint.', 'helms1998']],
    how: [LIE, THIN],
    order: [NEXT, ['MRI finds 89% of medial tears and clears 88% of intact menisci. For the lateral it is 78% and 95%.', 'phelan2016']],
    check: [['Count the bow ties. Fewer than two found 97% of bucket handle tears.', 'helms1998'], ['Does the bright line touch an edge? Call it a tear when it does so on two slices.', 'desmet2006'], ['With the two slice rule, 94% of the medial tears called and 96% of the lateral ones were real.', 'desmet2006'], ['Then look for the displaced piece. It was found in 94% of bucket handle tears.', 'helms1998']],
    change: [['A flipped piece can lock the knee, and that changes what has to be done and how soon.', 'meniscus'], ['With an ACL tear as well, the risk of more meniscus damage starts to rise within 3 months.', 'aaosAcl']],
    flags: [['A knee that is locked and will not straighten.', 'meniscus']],
    tests: ['mcmurray', 'thessaly'], injuries: ['meniscus'],
  },
  {
    id: 'knee-tendon', kind: 'MRI', short: 'Patellar Tendon', name: 'Sagittal MRI Through The Patellar Tendon', slab: 1.2, camera: { turn: 58, tilt: 8, size: 27 },
    find: [
      { id: 'patellarTendon', say: ['A long, even, dark strap from the patella to the tibia.', 'atlas', 'patellarTear'] },
      { id: 'patella', say: ['The upper end of the tendon. Jumper’s knee hurts right below it.', 'malliaras2015'] },
      { id: 'tibia', say: ['The lower end of the tendon holds on to the bump on the front of the tibia.', 'atlas'] },
      { id: 'patellarCartilage', short: 'Cartilage', say: ['The coat on the back of the patella.', 'atlas'] },
      { id: 'femur', say: ['Behind the patella, the end of the femur forms its groove.', 'atlas'] },
    ],
    states: [WELL,
      { id: 'sore', name: 'Jumper’s Knee', injury: 'jumpers', loose: 0, shot: { sore: { rope: 'patellarTendon', from: 0, to: 0.36, wide: 0.75, amount: 1 } }, tones: 'fluid', say: ['The top of the tendon is thick, with a brighter middle.', 'chen2026', 'malliaras2015'] },
      { id: 'torn', name: 'Torn', injury: 'patellar', loose: 1, shot: { torn: { patellarTendon: 1 }, pose: { kneecapUp: 2.4 } }, tones: 'fluid', say: ['The tendon has come off below the patella, and the patella has ridden up.', 'patellarTear'] }],
    what: [['A slice from front to back, tipped so the whole tendon lies in it.', 'atlas'], SLICE],
    hook: ['The tendon should look like one black ruler. Thick, bright or broken at the top is trouble.', 'chen2026', 'patellarTear'],
    use: [['To see a tear of the tendon.', 'patellarTear'], ['To look at a tendon that has hurt for a long time, when ultrasound does not settle it.', 'chen2026']],
    how: [LIE, ['The slices must reach from the lower quadriceps tendon to the end of the patellar tendon.', 'mriKnee']],
    order: [['For jumper’s knee, ultrasound is the usual first picture. MRI helps when it is not clear.', 'chen2026'], ['If the leg cannot be held straight after a pop, think of a tear.', 'patellarTear']],
    check: [['Start at the lower tip of the patella, where most of the trouble is.', 'malliaras2015', 'chen2026'], ['Is the tendon of even thickness, dark and in one piece?', 'chen2026'], ['Check the height of the patella.', 'ormeci2022']],
    change: [['Treat the pain, not the picture: many athletes with no symptoms have changes in the tendon.', 'chen2026'], ['Usual MRI signs do not tell you how well someone will do.', 'chen2026']],
    flags: [['A complete tear, with a leg that cannot be straightened.', 'patellarTear']],
    tests: ['straighten'], injuries: ['jumpers', 'patellar'],
  },
  {
    id: 'knee-coronal', kind: 'MRI', short: 'Collaterals', name: 'Coronal MRI, Side Ligaments And Menisci', slab: 1.4, camera: { turn: 34, tilt: 8, size: 27 },
    find: [
      { id: 'mcl', say: ['The MCL is the long flat strap on the inner side. It reaches about 6 cm down the tibia.', 'laprade2007'] },
      { id: 'lcl', say: ['The LCL is the cord on the outer side. It ends on the fibula, not on the tibia.', 'atlas', 'liu2014'] },
      { id: 'medialMeniscus', say: ['On this slice each meniscus is a small black wedge at the edge of the joint.', 'atlas'] },
      { id: 'lateralMeniscus', say: ['The wedge on the outer side.', 'atlas'] },
      { id: 'acl', say: ['In the notch in the middle, the ACL is on the outer side.', 'atlas'] },
      { id: 'pcl', say: ['In the notch in the middle, the PCL is on the inner side.', 'atlas'] },
    ],
    states: [WELL,
      { id: 'mcl', name: 'MCL Torn', injury: 'mcl', loose: 1, side: 'inner', shot: { torn: { mcl: 1 }, pose: { valgus: 4 } }, tones: 'fluid', say: ['The inner strap is broken with fluid around it, and the joint opens on the inner side.', 'encinas2018'] },
      { id: 'lcl', name: 'LCL Torn', injury: 'lcl', loose: 1, side: 'outer', shot: { torn: { lcl: 1 }, pose: { valgus: -4 } }, tones: 'fluid', say: ['The outer cord is broken, and the joint opens on the outer side.', 'collateral', 'laprade2025'] }],
    what: [['A slice from side to side, seen from the front.', 'atlas'], SLICE],
    hook: ['The fibula is on the outer side, and the LCL goes to it. The MCL is the long one on the other side.', 'atlas', 'laprade2007'],
    use: [['To see the ligaments on both sides, and how badly one is torn.', 'encinas2018', 'collateral'], ['To see both menisci at once.', 'atlas']],
    how: [LIE, ['Here the slice is turned a few degrees so both side ligaments fit in one picture. On a real scan you may need two slices.', 'atlas'], ['The slices must reach down to where the MCL ends.', 'mriKnee']],
    order: [NEXT, ['A tear of the MCL is often found by hand. MRI looks for what else is hurt, which is common in a grade 3.', 'encinas2018']],
    check: [['Grade the MCL: fluid around a whole ligament, part torn, or torn through.', 'encinas2018'], ['Follow it down to its lower end on the tibia.', 'mriKnee', 'laprade2007'], ['Then the LCL and the outer back corner.', 'laprade2025'], ['Then both menisci, for a line that reaches an edge.', 'desmet2006']],
    change: [['Most MCL tears heal without surgery, even beside an ACL tear.', 'encinas2018', 'aaosAcl'], ['Laxity with the knee straight as well as bent means more than the MCL is torn. Think of the back inner corner and the ACL.', 'encinas2018', 'chen2007']],
    flags: [['With a torn LCL, check that the foot lifts and the skin feels touch: the nerve runs by the fibula.', 'baima2008'], VESSEL],
    tests: ['valgus30', 'valgus0', 'varus30', 'varus0'], injuries: ['mcl', 'lcl', 'meniscus'],
  },
  {
    id: 'knee-axial', kind: 'MRI', short: 'Kneecap', name: 'Axial MRI Through The Kneecap', slab: 1.4, camera: { turn: 26, tilt: -34, size: 27 },
    find: [
      { id: 'patella', say: ['The patella sits in front of its groove.', 'atlas'] },
      { id: 'patellarCartilage', short: 'Cartilage', say: ['The grey layer behind the patella.', 'atlas'] },
      { id: 'femur', short: 'Femur, Groove', name: 'Femur And Its Groove', say: ['The front of the femur forms the groove. Its outer wall is the taller one.', 'atlas'] },
      { id: 'mpfl', say: ['The MPFL ties the inner edge of the patella to the femur.', 'keeling2022'] },
    ],
    states: [WELL, {
      id: 'out', name: 'Dislocated', loose: 1, tones: 'fluid',
      shot: { torn: { mpfl: 1 }, pose: { kneecapOut: 2.6 }, bruises: [{ bone: 'patella', at: [-2.4, 3.2, 4.0], size: 1.5 }, { bone: 'femur', at: [3.1, 2.8, 2.0], size: 1.9 }] },
      say: ['The MPFL is torn, and both bones are bruised where they hit: the inner patella and the outer femur.', 'souza2013', 'sanders2000'],
    }],
    what: [['A slice across the knee, seen from the feet, with the patella at the top.', 'mriKnee'], SLICE],
    hook: ['Two bruises tell the story: the inner patella and the outer femur met when the patella slid past.', 'sanders2000', 'souza2013'],
    use: [['To see what a dislocated patella left behind.', 'souza2013'], ['To see how deep the groove is.', 'ormeci2022']],
    how: [LIE, ['Axial, sagittal and coronal slices are all part of a knee MRI.', 'mriKnee']],
    order: [['After a first dislocation, to look for loose cartilage and a torn MPFL.', 'souza2013', 'duthon2015']],
    check: [['Loose chips first. X-rays miss them in up to 60%.', 'souza2013'], ['Then the MPFL. MRI finds up to about 85% of its tears.', 'souza2013'], ['Then the two bruises, which strongly suggest that it slipped.', 'sanders2000', 'souza2013'], ['Then the depth of the groove. A normal sulcus angle is under 144°.', 'ormeci2022']],
    change: [['A loose chip can move the plan from a brace to surgery.', 'duthon2015', 'souza2013']],
    flags: [['A loose piece of bone and cartilage in the joint.', 'souza2013']],
    tests: ['glide'], injuries: ['kneecap'],
  },
];
