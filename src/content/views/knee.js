// The pictures of the knee, in the order they are usually asked for. X-rays
// come first, then MRI. Text is ['sentence', ...source ids], as in the injuries.
//
//   shows, hook     what the picture is, and one line to remember
//   take, when      how it is taken, how you know it is a good one, when it is ordered
//   read            what to look at, in order; `find` names the label that lights up
//   measure         what is measured or graded, the normal value, and the one that matters
//   write           the words of a report: one normal, one with a finding (made-up examples)
//   flags, next     what cannot wait, and what the picture changes
//   find            what the labels point at: a part of the leg, or a spot on one of its bones

const XRAY = ['Bone blocks most of the beam and shows white. Muscle, fat and fluid show as greys.', 'xray'];
const SLICE = ['MRI (magnetic resonance imaging) makes it with magnets and radio waves, not X-rays.', 'mri'];
const RULE = ['Ottawa Knee Rule: X-ray at age 55 or over, a tender fibular head, a tender kneecap alone, no bend to 90°, or no 4 steps.', 'acrKnee', 'stiell1995'];
const RULE_WORTH = ['In 1,047 adults that rule caught every important fracture and would have cut X-rays by 28%.', 'stiell1995', 'stiell1996'];
const NEXT = ['Clear X-rays but a hidden fracture or an injury inside the joint is suspected: MRI (magnetic resonance imaging) without contrast.', 'acrKnee'];
const AFTER = ['After X-rays, when they are clear but a hidden fracture or an injury inside the joint is suspected. No contrast is needed.', 'acrKnee'];
const LIE = ['You lie on your back with the knee nearly straight, turned out a little as far as is comfortable.', 'mriKnee'];
const GOOD = ['Good scan: slices of 4 mm or less, in a field of view of 16 cm or less.', 'mriKnee'];
const THIN = ['Good scan: slices of 4 mm or less, or small meniscus tears are missed. Field of view 16 cm or less.', 'mriKnee'];
const MATCH = ['Read it beside the story, the exam and the X-rays, never alone.', 'mriKnee'];
const VESSEL = ['About 18% of knee dislocations injure a blood vessel, and the knee may slip back before the X-ray. A weak or uneven pulse needs urgent vessel imaging.', 'medina2014', 'boyce2015'];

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
    shows: [['The knee from front to back: the AP (anteroposterior) view, here with weight on the leg.', 'babatunde2016'], XRAY],
    hook: ['Find the fibula first. That side is the outer side, so the other one is the inner side.', 'boneBook'],
    take: [['Stand on the leg. The beam runs from front to back.', 'babatunde2016'], ['Good picture: the two condyles match, the joint space is open, and the tibia covers only part of the fibular head.', 'filmKnee']],
    when: [RULE, RULE_WORTH, ['For an ache without an injury: this view standing, a side view and a Merchant view (kneecap from below).', 'babatunde2016']],
    read: [
      { find: 'femur', say: ['Bones: is every edge smooth, with no line or step?', 'acrKnee'] },
      { find: 'tibia', say: ['Outer rim of the tibia: is there a thin flake of bone? That is a Segond fracture, a sign of a torn ACL (anterior cruciate ligament).', 'skinner2023'] },
      { find: 'fibula', say: ['Fibular head: is it whole? Pain here is one of the Ottawa signs.', 'acrKnee'] },
      { find: 'patella', say: ['Patella: can you follow its whole outline through the femur?', 'acrKnee', 'atlas'] },
      { find: 'Joint Space', say: ['Joint space: is it as tall on the inner side as on the outer side?', 'babatunde2016'] },
    ],
    measure: [
      { name: 'Wear, Kellgren-Lawrence Grade', normal: 'grade 0, no narrowing, no bone spurs (osteophytes)', alarm: 'grade 2, definite spurs; grade 3, definite narrowing; grade 4, marked narrowing', from: ['kohn2016'] },
      { name: 'Inner Gap On A Stress X-Ray, Bent 20°', normal: 'less than 3.2 mm wider than the other knee', alarm: '3.2 mm, MCL (medial collateral ligament) torn through; 9.8 mm, all inner support torn', from: ['laprade2010', 'encinas2018'] },
      { name: 'Outer Gap On A Stress X-Ray', normal: 'less than 2.7 mm wider than the other knee', alarm: '2.7 mm, LCL (lateral collateral ligament) torn; 4 mm, outer back corner too', from: ['laprade2008'] },
    ],
    write: {
      normal: ['Left knee, standing AP view: No fracture. Medial and lateral joint spaces are preserved. No osteophytes.', 'acrKnee', 'kohn2016'],
      finding: ['Right knee: Small avulsion fracture of the lateral tibial rim (Segond fracture), 8 mm long. This suggests an ACL tear.', 'skinner2023'],
    },
    flags: [['A break in the flat top of the tibia is easy to miss. If the X-ray is clear but the leg cannot take weight, ask for an MRI.', 'fandino2026', 'acrKnee'], VESSEL],
    next: [NEXT, ['Standing with the knee bent, a view from behind picks up more lost cartilage than this one.', 'babatunde2016']],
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
    shows: [['The bent knee from the side: the lateral view.', 'acrKnee'], XRAY],
    hook: ['Follow the patella down to the bump on the tibia. If that distance has grown, think of the tendon between them.', 'patellarTear', 'ormeci2022'],
    take: [['You lie on your side with the knee bent 25 to 30°.', 'acrKnee'], ['Good picture: the patella is edge on, and the two condyles lie over each other, less than 2 mm apart.', 'acrKnee', 'ormeci2022'], ['After an injury, lie on your back and keep the beam level, so that fat can float on blood.', 'acrKnee']],
    when: [RULE, ['This view and one from the front are the least you should have.', 'acrKnee']],
    read: [
      { find: 'Fluid Pouch', say: ['Fluid: is there a grey swelling above the patella?', 'acrKnee'] },
      { find: 'Fluid Pouch', say: ['Fat on blood: is there a level line in the fluid? That is lipohemarthrosis, and it means a fracture into the joint.', 'acrKnee'] },
      { find: 'patella', say: ['Patella: is it whole, and at the right height?', 'acrKnee', 'ormeci2022'] },
      { find: 'tibia', say: ['Tibia: is the top edge unbroken, and is the bump for the tendon in place?', 'acrKnee', 'atlas'] },
      { find: 'femur', say: ['Femur: are both condyles smooth and round?', 'acrKnee', 'atlas'] },
    ],
    measure: [
      { name: 'Insall-Salvati Ratio, Tendon Length Over Patella Length', normal: '0.8 to 1.2', alarm: 'over 1.2, a high patella; under 0.8, a low one', from: ['ormeci2022'] },
      { name: 'Fluid Depth Above The Patella', normal: '10 mm or less', alarm: 'over 10 mm, think of an MRI (magnetic resonance imaging)', from: ['acrKnee'] },
      { name: 'Depth Of The Groove', normal: '5 mm or more', alarm: '4 mm or less, a shallow groove', from: ['ormeci2022'] },
    ],
    write: {
      normal: ['Right knee, lateral view: No fracture or joint effusion. Patellar height is normal, Insall-Salvati ratio 1.0.', 'acrKnee', 'ormeci2022'],
      finding: ['Left knee: High-riding patella, Insall-Salvati ratio 1.5, with swelling along the patellar tendon. This suggests a complete tendon rupture.', 'patellarTear', 'ormeci2022'],
    },
    flags: [['A high patella and a leg that cannot be held straight point to a torn tendon.', 'patellarTear']],
    next: [['Clear X-rays but a hidden fracture or an injury inside the joint is suspected: MRI without contrast.', 'acrKnee'], ['MRI reads the height ratio about 0.13 higher, so do not mix the two.', 'lee2012']],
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
    shows: [['The patella and its groove, looking up along the leg from the feet.', 'lin2021'], XRAY],
    hook: ['Think of a boat in a harbor: the patella floats in the groove. When it slips, it goes over the outer wall.', 'souza2013', 'duthon2015'],
    take: [['You lie on your back, knees bent 45° over the end of the table. The beam runs toward the feet, 30° below level.', 'lin2021'], ['Good picture: the space behind the patella is open, and the two condyles match.', 'filmKnee'], ['Do not bend past 45°. Lower down, even a shallow groove can look normal.', 'ormeci2022']],
    when: [['When a fracture, a partial slip (subluxation) or a dislocation of the patella is suspected.', 'acrKnee']],
    read: [
      { find: 'patella', say: ['Position: is the patella centered, or has it moved outward?', 'ormeci2022'] },
      { find: 'patella', say: ['Tilt: is it level, or tipped to the outer side?', 'ormeci2022'] },
      { find: 'Groove', say: ['Groove: is it a clear V, or nearly flat?', 'ormeci2022'] },
      { find: 'Outer Ridge', say: ['Outer ridge: is the edge whole? The patella hits it when it slips.', 'souza2013', 'sanders2000'] },
      { find: null, say: ['Loose piece: is there a chip of bone in the joint?', 'souza2013'] },
    ],
    measure: [
      { name: 'Sulcus Angle, The Opening Of The Groove', normal: 'under 144°', alarm: 'over 145°, a shallow groove', from: ['ormeci2022', 'souza2013'] },
      { name: 'Patellar Tilt', normal: 'under 12°', alarm: '12° or more', from: ['ormeci2022'] },
      { name: 'Outward Shift', normal: 'under 2 mm', alarm: '2 mm or more', from: ['ormeci2022'] },
    ],
    write: {
      normal: ['Both knees, Merchant view: Patellae are centered in the trochlear groove. No tilt, fracture or loose body.', 'ormeci2022'],
      finding: ['Left knee: Patella is tilted and subluxed laterally. Sulcus angle 152°. Bone fragment, 6 mm, beside the medial patella.', 'ormeci2022', 'souza2013'],
    },
    flags: [['A loose chip of bone or cartilage after a dislocation.', 'souza2013', 'duthon2015']],
    next: [['After a first dislocation, MRI (magnetic resonance imaging) finds chips of cartilage that X-rays miss in up to 60%.', 'souza2013']],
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
    shows: [['A slice from front to back (sagittal), tipped so the whole ACL (anterior cruciate ligament) lies in it.', 'mriKnee', 'hanafi2018'], SLICE],
    hook: ['The ACL starts at the back of the thigh bone and ends at the front of the shin.', 'atlas'],
    take: [LIE, GOOD, ['Good scan: one set of slices follows the ACL. That makes the reading more accurate.', 'mriKnee', 'hanafi2018']],
    when: [AFTER, ['The story and the exam come first. MRI then finds 87% of ACL tears and clears 93% of intact ones.', 'aaosAcl', 'phelan2016']],
    read: [
      { find: 'acl', say: ['ACL: is it one dark band from end to end? A direct look beats every indirect sign.', 'brandser1996'] },
      { find: 'acl', say: ['Slope: is it steep, or lying flat?', 'gentili1994'] },
      { find: 'tibia', say: ['Tibia: has it slid forward under the femur?', 'gentili1994'] },
      { find: 'femur', say: ['Bone bruises: are the outer condyle and the outer back of the tibia bright? That is the mark of a pivot shift.', 'sanders2000'] },
      { find: 'pcl', say: ['PCL (posterior cruciate ligament): is it sharply bent? It buckles when the tibia slides forward.', 'gentili1994'] },
      { find: null, say: ['Menisci: is one of them torn too?', 'aaosAcl', 'phelan2016'] },
    ],
    measure: [
      { name: 'ACL Angle To The Top Of The Tibia', normal: '45° or more', alarm: 'under 45°, found in 90% of tears', from: ['gentili1994'] },
      { name: 'Forward Slide Of The Tibia', normal: '7 mm or less', alarm: 'over 7 mm, found in 41% of tears', from: ['gentili1994'] },
      { name: 'PCL Angle', normal: '107° or more', alarm: 'under 107°, found in 52% of tears', from: ['gentili1994'] },
      { name: 'Dent In The Outer Condyle', normal: '1.5 mm or less', alarm: 'over 1.5 mm; found in 19% of tears, and in no intact ACL', from: ['gentili1994'] },
    ],
    write: {
      normal: ['Right knee: The ACL is intact, with normal slope and low signal. No bone bruise. The menisci are intact.', 'brandser1996', 'gentili1994'],
      finding: ['Left knee: Complete midsubstance tear of the ACL. Anterior tibial translation 9 mm. Bone bruises in the lateral femoral condyle and posterolateral tibia.', 'gentili1994', 'sanders2000'],
    },
    flags: [['A knee locked by a torn piece. MRI changed the plan from surgery to waiting in up to 48% of locked knees.', 'acrKnee'], VESSEL],
    next: [['If surgery is the plan, sooner is better. The risk of more cartilage and meniscus damage starts to rise within 3 months.', 'aaosAcl'], ['Rebuild rather than repair, and prefer the patient’s own tendon.', 'aaosAcl']],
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
    shows: [['A slice from front to back (sagittal), tipped so the whole PCL (posterior cruciate ligament) lies in it.', 'atlas'], SLICE],
    hook: ['P for posterior: the PCL ends at the back of the shin bone and stops it from sliding back.', 'pcl', 'atlas'],
    take: [LIE, GOOD],
    when: [AFTER, ['Test it by hand first. In 19 old tears, specialists found 90%. Slight tears were the harder ones.', 'rubinstein1994']],
    read: [
      { find: 'pcl', say: ['PCL: is it one dark band from the inner condyle to the back of the tibia?', 'atlas'] },
      { find: 'pcl', say: ['Swelling: is the band thick, or grey inside?', 'rodriguez2008'] },
      { find: 'tibia', say: ['Front of the tibia: is there a bruise? That is the mark of a dashboard blow.', 'sanders2000'] },
      { find: 'popliteus', say: ['Outer back corner: is the popliteus, or the tissue around it, bright or torn?', 'laprade2025', 'nyland2005'] },
      { find: null, say: ['Second band: is there one more dark band under the PCL? It can be a flipped piece of meniscus.', 'helms1998'] },
    ],
    measure: [
      { name: 'PCL Thickness, Front To Back', normal: 'under 7 mm', alarm: '7 mm or more, a tear is very likely', from: ['rodriguez2008'] },
      { name: 'PCL Angle', normal: '107° or more', alarm: 'under 107°, points to a torn ACL (anterior cruciate ligament)', from: ['gentili1994'] },
    ],
    write: {
      normal: ['Left knee: The PCL is intact, with low signal and normal thickness. No bone bruise.', 'rodriguez2008', 'sanders2000'],
      finding: ['Right knee: The PCL is thickened to 9 mm with raised signal, in keeping with a tear. Bone bruise in the anterior proximal tibia.', 'rodriguez2008', 'sanders2000'],
    },
    flags: [VESSEL],
    next: [MATCH, ['Look for damage to the outer back corner before you call it a lone PCL tear.', 'laprade2025']],
    tests: ['drawer'], injuries: ['pcl'],
  },
  {
    id: 'knee-meniscus', kind: 'MRI', short: 'Meniscus', name: 'Sagittal MRI, Medial Meniscus', slab: 1.6, camera: { turn: 58, tilt: 8, size: 27 },
    find: [
      { id: 'medialMeniscus', say: ['Two black triangles, tips toward each other. Move the slice toward the inner edge of the knee and they join into a bow tie.', 'atlas', 'helms1998'] },
      { id: 'femoralCartilage', short: 'Cartilage', say: ['The grey coat on the end of the femur.', 'atlas', 'jointBasics'] },
      { id: 'femur', short: 'Inner Condyle', name: 'Inner Condyle Of The Femur', say: ['The round inner end of the femur.', 'atlas'] },
      { id: 'tibia', say: ['The inner half of the top of the tibia, a shallow dish.', 'atlas'] },
      { id: 'gastrocMedial', short: 'Calf', say: ['The inner head of the calf muscle starts above the back of the knee.', 'bodyparts', 'muscleBook'] },
    ],
    states: [WELL, { id: 'torn', name: 'Meniscus Torn', loose: 1, shot: { meniscus: 1 }, tones: 'fluid', say: ['A bright line runs through the back triangle from its top edge to its bottom edge.', 'desmet2006'] }],
    shows: [['A slice from front to back (sagittal) through the medial meniscus, the cushion on the inner side.', 'atlas'], SLICE],
    hook: ['Bow tie near the inner edge of the knee, triangles toward the middle. The normal bow tie shows on two slices in a row.', 'helms1998'],
    take: [LIE, THIN],
    when: [AFTER, ['MRI finds 89% of medial tears and clears 88% of intact menisci. For the lateral one it is 78% and 95%.', 'phelan2016']],
    read: [
      { find: 'medialMeniscus', say: ['Bow tie: do you see it on two slices in a row?', 'helms1998'] },
      { find: 'medialMeniscus', say: ['Bright line: does it touch the top or the bottom edge? The back triangle is the posterior horn.', 'atlas', 'desmet2006', 'crues1987'] },
      { find: 'medialMeniscus', say: ['Two slices: does it touch the edge on more than one?', 'desmet2006'] },
      { find: null, say: ['Flipped piece: is a strip out of place in the joint? It was found in 94% of bucket handle tears.', 'helms1998'] },
      { find: 'femoralCartilage', say: ['Cartilage: is the grey coat on the femur even?', 'atlas', 'jointBasics'] },
    ],
    measure: [
      { name: 'Signal Grade', normal: 'none, or grade 1 to 2, bright inside only', alarm: 'grade 3, it reaches an edge; 94% of these were torn', from: ['crues1987'] },
      { name: 'Two Slice Rule', normal: 'no contact with an edge', alarm: 'contact on one slice, possibly torn; on two, torn; 94% of medial and 96% of lateral calls were real tears', from: ['desmet2006'] },
      { name: 'Bow Tie Count', normal: 'two slices', alarm: 'fewer than two, found in 97% of bucket handle tears', from: ['helms1998'] },
    ],
    write: {
      normal: ['Left knee: The medial and lateral menisci are intact. No signal reaches an articular surface.', 'crues1987', 'desmet2006'],
      finding: ['Right knee: Tear in the posterior horn of the medial meniscus. Grade 3 signal reaches the inferior surface on three slices. No displaced fragment.', 'crues1987', 'desmet2006'],
    },
    flags: [['A knee that is locked and will not straighten.', 'meniscus']],
    next: [['A flipped piece can lock the knee, and that changes what has to be done and how soon.', 'meniscus'], ['With a torn ACL (anterior cruciate ligament) as well, the risk of more meniscus damage starts to rise within 3 months.', 'aaosAcl']],
    tests: ['mcmurray', 'thessaly'], injuries: ['meniscus'],
  },
  {
    id: 'knee-tendon', kind: 'MRI', short: 'Patellar Tendon', name: 'Sagittal MRI, Patellar Tendon', slab: 1.2, camera: { turn: 58, tilt: 8, size: 27 },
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
    shows: [['A slice from front to back (sagittal), tipped so the whole patellar tendon lies in it.', 'atlas'], SLICE],
    hook: ['The tendon should look like one black ruler. Thick, bright or broken at the top is trouble.', 'chen2026', 'patellarTear'],
    take: [LIE, ['Good scan: the slices reach from the lower quadriceps tendon to the end of the patellar tendon.', 'mriKnee']],
    when: [['For jumper’s knee, ultrasound is the usual first picture. MRI helps when it is not clear.', 'chen2026'], ['If the leg cannot be held straight after a pop, think of a tear.', 'patellarTear']],
    read: [
      { find: 'patellarTendon', say: ['Tendon: is it dark and in one piece from end to end?', 'chen2026', 'patellarTear'] },
      { find: 'patellarTendon', say: ['Upper end: is it thick or bright just below the patella? Most of the trouble is there.', 'malliaras2015', 'chen2026'] },
      { find: 'patella', say: ['Patella: has it ridden up?', 'ormeci2022', 'patellarTear'] },
      { find: 'tibia', say: ['Lower end: is the tendon still fixed to the bump on the tibia?', 'atlas', 'patellarTear'] },
    ],
    measure: [
      { name: 'Tendon Thickness', normal: 'about 5 mm, the average of 50 healthy knees', alarm: 'about 9 mm, the average of 25 knees with jumper’s knee', from: ['lorbach2008'] },
      { name: 'Insall-Salvati Ratio On MRI, Tendon Length Over Patella Length', normal: 'up to 1.3 with the knee straight', alarm: 'over 1.3, a high patella', from: ['ormeci2022'] },
    ],
    write: {
      normal: ['Right knee: The patellar tendon is intact, with even thickness and low signal. Patellar height is normal.', 'chen2026', 'ormeci2022'],
      finding: ['Left knee: The proximal patellar tendon is thickened to 9 mm with raised central signal. No full-thickness tear. In keeping with tendinopathy.', 'chen2026', 'lorbach2008'],
    },
    flags: [['A complete tear, with a leg that cannot be straightened.', 'patellarTear']],
    next: [['Treat the pain, not the picture: many athletes with no symptoms have changes in the tendon.', 'chen2026'], ['Usual MRI signs do not tell you how well someone will do.', 'chen2026']],
    tests: ['straighten'], injuries: ['jumpers', 'patellar'],
  },
  {
    id: 'knee-coronal', kind: 'MRI', short: 'Collaterals', name: 'Coronal MRI, Side Ligaments', slab: 1.4, camera: { turn: 34, tilt: 8, size: 27 },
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
    shows: [['A slice from side to side (coronal), seen from the front.', 'atlas'], SLICE],
    hook: ['The LCL (lateral collateral ligament) goes to the fibula, on the outer side. The MCL (medial collateral ligament) is the long one on the inner side.', 'atlas', 'laprade2007'],
    take: [LIE, ['Good scan: the slices reach down to where the MCL ends, about 6 cm below the joint.', 'mriKnee', 'laprade2007'], ['Here the slice is turned a few degrees so both ligaments fit in one picture. On a real scan you may need two slices.', 'atlas']],
    when: [AFTER, ['An MCL tear is often found by hand. MRI looks for what else is hurt, which is common in a grade 3.', 'encinas2018']],
    read: [
      { find: 'mcl', say: ['MCL: is it dark and whole, all the way down to the tibia?', 'encinas2018', 'mriKnee'] },
      { find: 'lcl', say: ['LCL: is the cord whole down to the fibula? Then check the outer back corner.', 'laprade2025', 'liu2014'] },
      { find: 'medialMeniscus', say: ['Inner meniscus: does a bright line reach an edge, or does the wedge stick out past the tibia?', 'desmet2006', 'costa2004'] },
      { find: 'medialMeniscus', say: ['Inner root: is the back end of the inner meniscus still fixed to the tibia?', 'costa2004'] },
      { find: 'lateralMeniscus', say: ['Outer meniscus: does a bright line reach an edge?', 'desmet2006'] },
      { find: 'acl', say: ['Notch: are both cruciate ligaments in place?', 'atlas'] },
    ],
    measure: [
      { name: 'MCL Grade', normal: 'dark and whole, no fluid around it', alarm: 'grade 1, fluid around a whole ligament; grade 2, part torn; grade 3, torn through', from: ['encinas2018'] },
      { name: 'Meniscus Extrusion, How Far It Sticks Out', normal: '3 mm or less', alarm: 'over 3 mm; 89% of these had a tear, against 59% below that', from: ['costa2004'] },
    ],
    write: {
      normal: ['Left knee: The MCL and LCL are intact. No meniscal tear or extrusion.', 'encinas2018', 'costa2004'],
      finding: ['Right knee: Grade 3 tear of the MCL at its femoral attachment, with surrounding edema. The LCL and both menisci are intact.', 'encinas2018'],
    },
    flags: [['With a torn LCL, check that the foot lifts and the skin feels touch: the nerve runs by the fibula.', 'baima2008'], VESSEL],
    next: [['Most MCL tears heal without surgery, even beside a torn ACL (anterior cruciate ligament).', 'encinas2018', 'aaosAcl'], ['Loose with the knee straight as well as bent: more than the MCL is torn. Think of the back inner corner and the ACL.', 'encinas2018', 'chen2007']],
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
    shows: [['A slice across the knee (axial), seen from the feet, with the patella at the top.', 'mriKnee'], SLICE],
    hook: ['Two bruises tell the story: the inner patella and the outer femur met when the patella slid past.', 'sanders2000', 'souza2013'],
    take: [LIE, GOOD],
    when: [['After a first dislocation, to look for loose cartilage and a torn MPFL (medial patellofemoral ligament).', 'souza2013', 'duthon2015']],
    read: [
      { find: 'patellarCartilage', say: ['Loose chips: is a piece of cartilage missing or floating? X-rays miss them in up to 60%.', 'souza2013'] },
      { find: 'mpfl', say: ['MPFL: is it whole from the patella to the femur? MRI finds up to about 85% of its tears.', 'souza2013'] },
      { find: 'patella', say: ['Bruises: are the inner patella and the outer femur bright? Then it slipped.', 'sanders2000', 'souza2013'] },
      { find: 'patella', say: ['Position: is the patella centered, tilted or shifted outward?', 'ormeci2022'] },
      { find: 'femur', say: ['Groove: is it deep, or nearly flat?', 'ormeci2022'] },
    ],
    measure: [
      { name: 'Sulcus Angle, The Opening Of The Groove', normal: 'under 144°', alarm: 'over 145°, a shallow groove', from: ['ormeci2022', 'souza2013'] },
      { name: 'Slope Of The Outer Wall', normal: 'over 11°', alarm: '11° or less, a flat wall', from: ['ormeci2022'] },
      { name: 'TT-TG, Tibial Tuberosity To Trochlear Groove', normal: 'about 10 mm', alarm: 'over about 12.5 mm on MRI, which reads about 2 mm lower than CT; over 20 mm, a reason to think of surgery', from: ['pandit2011', 'tan2020', 'ormeci2022'] },
    ],
    write: {
      normal: ['Left knee: The patella is centered. The MPFL and cartilage are intact. TT-TG distance 10 mm.', 'ormeci2022', 'pandit2011'],
      finding: ['Right knee: MPFL tear at its femoral attachment. Bone bruises in the medial patella and lateral femoral condyle. Loose cartilage fragment, 12 mm.', 'souza2013', 'sanders2000'],
    },
    flags: [['A loose piece of bone and cartilage in the joint.', 'souza2013']],
    next: [['A loose chip can move the plan from a brace to surgery.', 'duthon2015', 'souza2013']],
    tests: ['glide'], injuries: ['kneecap'],
  },
];
