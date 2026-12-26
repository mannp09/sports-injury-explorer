import { CLOT, INFECTION } from '../urgent.js';

export const SPRAIN = {
  id: 'ankle', name: 'Ankle Sprain', full: 'Lateral Ankle Ligaments', group: 'Ankle And Foot', part: 'atfl', also: ['cfl'],
  line: ['The foot rolls inward and overstretches the ligaments on the outer side.', 'ankle'],
  layer: 2, ghost: [], view: { at: 'lateralMalleolus', turn: 58, tilt: 8, size: 15 },
  swell: 'ankleOuter', grades: [
    { name: '1', title: 'Mild', say: ['Mild tenderness, bruising and swelling around the ankle.', 'ankle'], torn: 0.08, loose: 0.1, swell: 0.35, bruise: 0.15 },
    { name: '2', title: 'Partly Torn', say: ['A partial tear, with moderate swelling and bruising above and below the joint.', 'ankle'], torn: 0.5, second: 0.12, loose: 0.45, swell: 0.7, bruise: 0.6 },
    { name: '3', title: 'Torn', say: ['A complete tear, with significant tenderness, bruising and swelling.', 'ankle'], torn: 1, second: 0.7, loose: 1, swell: 1, bruise: 1 },
  ], grade: 1,
  happens: (g) => ({
    held: 'tibia', start: { pose: { knee: 12, ankle: -14 } },
    steps: [
      { title: 'Coming Down On A Foot', say: ['Landing is the most common way basketball players hurt an ankle: 45% of the injuries in one study.', 'mckay2001'], pose: { ankle: -26 }, view: { at: 'ankleCenter', turn: 34, tilt: 6, size: 46 }, seconds: 2.6 },
      { title: 'The Foot Rolls Under', say: ['About 90% of sprains are this inward roll. With the toes pointing down, the front ligament is under the most strain.', 'ankle', 'golano2010'], pose: { ankle: -30, invert: 36 }, state: { load: 1 }, view: { at: 'lateralMalleolus', turn: 40, tilt: 6, size: 22 }, seconds: 3 },
      { title: g.torn === 1 ? 'The Front Ligament Gives First' : 'The Front Ligament Strains', say: ['The ATFL is the first, and often the only, ligament hurt. The CFL just below it goes too in about 20%.', 'golano2010'], state: { torn: g.torn, second: g.second ?? 0, load: 0.5 }, view: { at: 'lateralMalleolus', turn: 56, tilt: 8, size: 12 }, seconds: 3.4 },
      { title: 'It Swells', say: ['Swelling and bruising are the common signs. A severe tear can come with a pop.', 'ankle'], pose: { ankle: -8, invert: 3 }, state: { swell: g.swell, bruise: g.bruise, load: 0, skin: 1 }, view: { at: 'lateralMalleolus', turn: 58, tilt: 8, size: 27 }, seconds: 3.4 },
    ],
  }),
  test: { name: 'Stability And The Ottawa Rules', exam: (loose) => ({
    held: 'tibia', start: { pose: { ankle: -12 } },
    steps: [
      { title: 'Draw The Foot Forward', say: ['The ATFL normally limits how far the talus slides forward, so the examiner pulls and compares both sides.', 'golano2010', 'ankle'], pose: { ankle: -12 }, sway: { key: 'talusForward', by: 0.12 + 0.75 * loose, times: 3 }, state: { load: 0.4 }, view: { at: 'lateralMalleolus', turn: 78, tilt: 4, size: 17 }, seconds: 5.2 },
      { title: 'Better After Five Days', say: ['A full exam about 5 days later finds 96% of ligament tears, once the swelling has settled.', 'vandijk1996', 'vuurberg2018'], sway: { key: 'talusForward', by: 0.12 + 0.75 * loose, times: 2 }, seconds: 3.4 },
      { title: 'Is It Broken?', say: ['With pain at the ankle or midfoot, an X-ray is due if pressing hurts at the back edge or tip of either ankle bone, the navicular, or the base of the fifth metatarsal.', 'tiemstra2012', 'pigman1994'], state: { ottawa: 1, load: 0 }, view: { at: 'ankleCenter', turn: 64, tilt: 10, size: 30 }, seconds: 4.4 },
      { title: 'Or You Cannot Walk On It', say: ['An X-ray is also due if you could not take four steps, both right after the injury and at the exam.', 'tiemstra2012', 'pigman1994'], state: { ottawa: 1 }, seconds: 3 },
      { title: 'Why It Matters', say: ['These rules catch almost every fracture and save 30 to 40% of X-rays.', 'bachmann2003'], state: { ottawa: 1 }, seconds: 3 },
    ],
  }) },
  repair: {
    title: 'Brace, Balance, Back',
    clip: () => ({
      held: 'tibia', start: { pose: { ankle: -10, invert: 4 }, state: { torn: 0.5, second: 0.1, swell: 0.7, bruise: 0.6 } },
      steps: [
        { title: 'Settle The Swelling', say: ['Rest, ice and a short time held still. Pain and swelling usually last 2 to 3 days.', 'ankle'], pose: { invert: 0, ankle: 0 }, state: { swell: 0.3, bruise: 0.4, skin: 1 }, view: { at: 'lateralMalleolus', turn: 58, tilt: 8, size: 27 }, seconds: 3 },
        { title: 'Brace And Move', say: ['A brace or tape together with exercise works best for a torn outer ligament.', 'vuurberg2018'], state: { brace: 1, swell: 0, bruise: 0, skin: 0 }, sway: { key: 'ankle', by: 14, times: 2 }, view: { at: 'ankleCenter', turn: 52, tilt: 8, size: 32 }, seconds: 4.2 },
        { title: 'Balance Training', say: ['In high school players it cut ankle sprains from 9.9% to 6.1%.', 'mcguine2006'], state: { brace: 1 }, sway: [{ key: 'invert', by: 9, times: 3 }, { key: 'ankle', by: 5, times: 2 }], view: { at: 'ankleCenter', turn: 20, tilt: 8, size: 40 }, seconds: 4.2 },
        { title: 'The Ligament Heals', say: ['Nearly all of these sprains heal without surgery, even complete tears.', 'ankle'], pose: { ankle: -4 }, state: { brace: 0, torn: 0.04, second: 0, heal: 1 }, view: { at: 'lateralMalleolus', turn: 58, tilt: 8, size: 13 }, seconds: 3.2 },
      ],
    }),
  },
  facts: {
    feels: ['Pain, swelling and bruising on the outer side, and trouble putting weight on it.', 'ankle'],
    recovery: ['About 2 weeks for a minor sprain, and 6 to 12 weeks for a severe one.', 'ankle'],
    surgery: ['Rarely. It is kept for ankles that stay unstable after thorough rehabilitation.', 'ankle', 'vuurberg2018'],
    prevent: ['Lace-up braces cut ankle injuries by two thirds in 1,460 high school basketball players.', 'mcguine2011'],
    court: ['A player with an earlier ankle injury was almost 5 times as likely to get another.', 'mckay2001'],
  },
};

export const HIGH = {
  id: 'high', name: 'High Ankle Sprain', full: 'Syndesmosis', group: 'Ankle And Foot', part: 'aitfl', also: ['pitfl'],
  line: ['The ligaments that tie the two lower leg bones together, just above the ankle.', 'ankle', 'golano2010'],
  layer: 2, ghost: [], view: { at: 'plafond', turn: 30, tilt: 6, size: 14 },
  swell: 'ankleHigh', control: 'Type', grades: [
    { name: 'Stable', title: 'Stable Sprain', say: ['The bones stay together. Usually treated without surgery.', 'bolia2023', 'zalavras2007'], torn: 0.45, second: 0.05, loose: 0.3, swell: 0.6, bruise: 0.2 },
    { name: 'Unstable', title: 'Unstable Sprain', say: ['The bones spread apart. This is the kind that is fixed.', 'zalavras2007'], torn: 1, second: 0.8, loose: 1, swell: 0.8, bruise: 0.4 },
  ], grade: 1,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 16, knee: 24, ankle: 8 } },
    steps: [
      { title: 'Foot Planted, Knee Over The Toes', say: ['On video, the knee and ankle are bent and the foot is turned out under the leg.', 'delahunt2021'], pose: { hip: 30, knee: 46, ankle: 22 }, view: { at: 'shin', turn: 46, tilt: 5, size: 84 }, seconds: 2.8 },
      { title: 'The Leg Turns Over The Foot', say: ['Higher-grade injuries came from the foot turning out with the ankle bent up.', 'jain2023'], pose: { footTurn: 16, ankle: 26 }, state: { load: 1 }, view: { at: 'plafond', turn: 24, tilt: 8, size: 18 }, seconds: 3 },
      { title: g.loose === 1 ? 'The Bones Spread' : 'The Ligament Strains', say: ['The syndesmosis resists every force that tries to pull the tibia and fibula apart.', 'golano2010'], pose: { spread: 0.05 + 0.4 * g.loose }, state: { torn: g.torn, second: g.second, load: 0.5 }, view: { at: 'plafond', turn: 22, tilt: 8, size: 11 }, seconds: 3.4 },
      { title: 'Sore Above The Ankle', say: ['The tender spot is at the front, over the joint between the two bones.', 'zalavras2007'], pose: { hip: 12, knee: 18, ankle: 6, footTurn: 2, spread: 0.16 * g.loose }, state: { swell: g.swell, bruise: g.bruise, load: 0, skin: 1 }, view: { at: 'plafond', turn: 34, tilt: 8, size: 28 }, seconds: 3 },
    ],
  }),
  test: { name: 'External Rotation And Squeeze', exam: (loose) => ({
    held: 'tibia', start: { pose: { ankle: 0 } },
    steps: [
      { title: 'Turn The Foot Out', say: ['Pain over the front of the ankle when the foot is turned outward points to this injury.', 'zalavras2007'], pose: { ankle: 4 }, sway: [{ key: 'footTurn', by: 7 + 8 * loose, times: 3 }, { key: 'spread', by: 0.03 + 0.26 * loose, times: 3 }], state: { load: 0.5 }, view: { at: 'plafond', turn: 26, tilt: 10, size: 20 }, seconds: 5.2 },
      { title: 'Squeeze The Leg', say: ['The squeeze test is the other sign. X-rays can miss this injury, so stress testing is needed.', 'zalavras2007'], state: { load: 0.2, squeeze: 1 }, view: { at: 'shin', turn: 30, tilt: 4, size: 62 }, seconds: 3.6 },
    ],
  }) },
  repair: {
    title: 'Holding The Bones Together',
    clip: () => ({
      held: 'tibia', start: { pose: { spread: 0.36, footTurn: 5 }, state: { torn: 1, second: 0.8 } },
      steps: [
        { title: 'Bring Them Together', say: ['Fixation is used when the bones have spread. The goal is to restore how they normally sit.', 'zalavras2007'], pose: { spread: 0, footTurn: 0 }, view: { at: 'plafond', turn: 22, tilt: 8, size: 14 }, seconds: 3 },
        { title: 'A Tunnel Across Both', say: ['It is done through small cuts, guided by X-ray.', 'petersen2025'], state: { tunnel: 1 }, view: { at: 'plafond', turn: 40, tilt: 8, size: 17 }, seconds: 2.8 },
        { title: 'A Cord And Two Buttons', say: ['A strong cord runs through both bones, with a button on each side to hold the distance.', 'petersen2025'], state: { fix: 1 }, view: { at: 'plafond', turn: 30, tilt: 8, size: 15 }, seconds: 3.4 },
        { title: 'Button Or Screw?', say: ['In trials the cord broke 0% of the time and screws 25.4%, with better function scores.', 'shimozono2019'], state: { heal: 1, torn: 0.04, second: 0 }, view: { at: 'plafond', turn: 50, tilt: 8, size: 16 }, seconds: 3.4 },
        { title: 'Walking Again', say: ['One protocol: partial weight for 2 weeks and a rigid boot for 6, with therapy.', 'petersen2025'], sway: { key: 'ankle', by: 14, times: 2 }, state: { tunnel: 0 }, view: { at: 'ankleCenter', turn: 44, tilt: 6, size: 40 }, seconds: 4 },
      ],
    }),
  },
  facts: {
    feels: ['Tender at the front, between the shin bone and the fibula, and worse when the foot is turned out.', 'zalavras2007'],
    recovery: ['Elite athletes returned after 29 days on average without surgery, and 50 with it.', 'bolia2023'],
    surgery: ['When the two bones have spread apart. A stable sprain is usually treated without it.', 'zalavras2007', 'bolia2023'],
    prevent: ['It can hide on a plain X-ray, and an unstable one that is missed does worse.', 'zalavras2007'],
    urgent: INFECTION,
    court: ['99% of 440 elite athletes got back to their sport.', 'bolia2023'],
  },
  titles: { prevent: 'Catch It Early' },
};

export const ACHILLES_SORE = {
  id: 'achilles-sore', name: 'Achilles Tendinitis', full: 'Achilles Tendon', group: 'Ankle And Foot', part: 'achilles',
  line: ['Overuse of the largest tendon in the body, from calf to heel.', 'achillesSore'],
  layer: 1, ghost: [], view: { at: 'achilles', turn: 146, tilt: 4, size: 30 },
  swell: 'none', control: 'Where', grades: [
    { name: 'Middle', title: 'Middle Of The Tendon', say: ['Fibers break down and form tiny tears, and the tendon thickens. More common in younger, active people.', 'achillesSore'], torn: 0.07, worn: 1, loose: 0.2, swell: 0, site: 0.75 },
    { name: 'At The Heel', title: 'Where It Joins The Heel', say: ['The lowest part of the tendon. Bone spurs often form here.', 'achillesSore'], torn: 0.05, worn: 0.8, loose: 0.2, swell: 0, site: 0.88 },
  ], grade: 0,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 4, knee: 6, ankle: -26 } },
    steps: [
      { title: 'Thousands Of Push-Offs', say: ['It comes from overuse, and tight calf muscles add to the strain.', 'achillesSore'], pose: { hip: 24, knee: 34, ankle: 20 }, state: { load: 1 }, sway: { key: 'ankle', by: -30, times: 2 }, view: { at: 'achilles', turn: 104, tilt: 2, size: 74 }, seconds: 4 },
      { title: 'The Fibers Wear', say: [g.site > 0.8 ? 'Damaged fibers can harden, and bone can grow at the heel.' : 'Over time the fibers start to break down, with tiny tears and swelling.', 'achillesSore'], pose: { hip: 10, knee: 12, ankle: 6 }, state: { worn: g.worn, torn: g.torn, load: 0.3 }, view: { at: 'achilles', turn: 146, tilt: 4, size: 24 }, seconds: 3.4 },
    ],
  }),
  test: { name: 'Press And Move', exam: (loose, g) => ({
    held: 'tibia', start: { pose: { ankle: 0 } },
    steps: [
      { title: 'Where Does It Hurt?', say: ['The doctor looks for swelling, and for whether the pain sits in the middle or at the heel.', 'achillesSore'], state: { point: 1, load: 0.3 }, view: { at: g.site > 0.8 ? 'achillesHeel' : 'achilles', turn: 140, tilt: 4, size: 26 }, seconds: 3.4 },
      { title: 'Point The Toes', say: ['The foot may not point down as far as normal, and stretching the calf can hurt the heel.', 'achillesSore'], sway: [{ key: 'ankle', by: -24, times: 2 }], state: { point: 0 }, view: { at: 'achilles', turn: 110, tilt: 2, size: 40 }, seconds: 4 },
    ],
  }) },
  repair: {
    title: 'Slow Heel Drops',
    clip: () => ({
      held: 'tibia', start: { pose: { ankle: -24 }, state: { worn: 1, torn: 0.07 } },
      steps: [
        { title: 'Up On Two', say: ['Rest from what hurts first. Then strengthen the calf while it lengthens.', 'achillesSore'], pose: { ankle: -28 }, state: { step: 1 }, view: { at: 'achilles', turn: 100, tilt: 2, size: 40 }, seconds: 2.8 },
        { title: 'Down Slowly', say: ['The heel sinks below the step. Only for the middle of the tendon, not for pain at the heel.', 'achillesSore'], pose: { ankle: -26 }, state: { load: 0.8 }, sway: { key: 'ankle', by: 44, times: 2 }, seconds: 5.4 },
        { title: 'Give It Time', say: ['It can take a few months. Surgery is considered only after 6 months without improvement.', 'achillesSore'], pose: { ankle: 0 }, state: { worn: 0.15, torn: 0, load: 0, step: 0, heal: 1 }, view: { at: 'achilles', turn: 146, tilt: 4, size: 26 }, seconds: 3.2 },
      ],
    }),
  },
  facts: {
    feels: ['Morning pain and stiffness along the tendon, and worse pain the day after exercise.', 'achillesSore'],
    recovery: ['A few months in most cases. Even with early treatment it may last longer than 3 months.', 'achillesSore'],
    surgery: ['Only if the pain does not improve after 6 months of other treatment.', 'achillesSore'],
    prevent: ['Tight calves put extra stress on the tendon. Stretching and strengthening them takes some of it off.', 'achillesSore'],
    urgent: ['A sudden pop in the calf or heel is different. It may be a tear, and it needs a doctor right away.', 'achillesSore'],
  },
};

export const ACHILLES = {
  id: 'achilles', name: 'Achilles Rupture', full: 'Achilles Tendon', group: 'Ankle And Foot', part: 'achilles',
  line: ['The tendon that pushes your foot down and lifts your heel, torn.', 'achillesTear'],
  layer: 1, ghost: [], view: { at: 'achilles', turn: 146, tilt: 4, size: 34 },
  swell: 'achilles', control: 'Tear', grades: [
    { name: 'Partial', title: 'Partial Tear', say: ['Small partial tears respond well without surgery.', 'achillesTear'], torn: 0.4, loose: 0.2, swell: 0.3 },
    { name: 'Complete', title: 'Complete Tear', say: ['The tendon is in two pieces, through its middle or off the heel bone.', 'achillesTear'], torn: 1, loose: 1, swell: 0.6 },
  ], grade: 1,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: -8, knee: 8, ankle: 14 } },
    steps: [
      { title: 'The False Step', say: ['In NBA videos the player steps back and then drives forward, and 12 of 13 had no contact.', 'petway2022'], pose: { hip: -16, knee: 16, ankle: 34 }, state: { load: 0.6 }, view: { at: 'knee', turn: 96, tilt: 2, size: 104 }, seconds: 2.8 },
      { title: 'A Long, Loaded Tendon', say: ['The ankle was bent up about 48° at that moment, with the calf stretched under load.', 'petway2022', 'yuce2024'], pose: { hip: -14, knee: 10, ankle: 46 }, state: { load: 1 }, view: { at: 'achilles', turn: 112, tilt: 2, size: 46 }, seconds: 3 },
      { title: g.torn === 1 ? 'It Snaps' : 'It Partly Tears', say: ['The weak zone is about 2½ inches above the heel, where the blood supply is thought to be poor.', 'achillesTear'], state: { torn: g.torn, load: 0.2 }, view: { at: 'achilles', turn: 142, tilt: 4, size: 22 }, seconds: 3.4 },
      { title: g.torn === 1 ? 'No Push Left' : 'Weak Push-Off', say: ['Without this tendon in one piece, you may not be able to rise onto your toes on that leg.', 'achillesTear'], pose: { hip: 4, knee: 8, ankle: 6 }, state: { swell: g.swell }, view: { at: 'achilles', turn: 126, tilt: 4, size: 52 }, seconds: 2.8 },
    ],
  }),
  test: { name: 'Thompson Test', exam: (loose) => ({
    held: 'tibia', start: { pose: { ankle: -8 } },
    steps: [
      { title: 'Squeeze The Calf', say: ['The doctor squeezes the calf and watches the foot.', 'achillesTear'], pose: { ankle: -8 }, sway: { key: 'ankle', by: loose > 0.6 ? -1 : -22 + 10 * loose, times: 3 }, state: { squeeze: 1 }, view: { at: 'shin', turn: 150, tilt: 2, size: 84 }, seconds: 5.4 },
      { title: loose > 0.6 ? 'The Foot Stays Still' : 'The Toes Point Down', say: ['The test found 96% of complete tears, and was negative in 93% of tendons that were whole.', 'maffulli1998'], sway: { key: 'ankle', by: loose > 0.6 ? -1 : -22 + 10 * loose, times: 2 }, state: { squeeze: 1 }, seconds: 3.6 },
    ],
  }) },
  repair: {
    title: 'Stitched Or Not', choice: 'Treatment',
    options: [{ id: 'surgery', name: 'Surgery' }, { id: 'boot', name: 'No Surgery' }],
    clip: (option) => ({
      held: 'tibia', start: { pose: { ankle: 6 }, state: { torn: 1 } },
      steps: option === 'boot' ? [
        { title: 'Toes Down In A Boot', say: ['The boot starts with the toes pointing down, which holds the tendon steady. Plan on at least 6 weeks in it.', 'achillesTear'], pose: { ankle: -26 }, state: { boot: 1, mend: 0.92 }, view: { at: 'achilles', turn: 112, tilt: 2, size: 50 }, seconds: 3.6 },
        { title: 'Foot Up In Steps', say: ['Over time the boot is used less, and motion and strength work begin.', 'achillesTear'], pose: { ankle: 0 }, state: { heal: 1, mend: 1 }, seconds: 3.2 },
        { title: 'How It Compares', say: ['At 12 months a trial found surgery no better. Tears came back in 6.2% without it and 0.6% with it.', 'myhrvold2022'], state: { boot: 0 }, view: { at: 'achilles', turn: 146, tilt: 4, size: 30 }, seconds: 3.6 },
      ] : [
        { title: 'Sooner Is Easier', say: ['With time the torn tendon shortens and scars, which makes the repair harder.', 'achillesTear'], view: { at: 'achilles', turn: 146, tilt: 4, size: 24 }, seconds: 2.8 },
        { title: 'Stitch Each End', say: ['Sutures go into the upper and the lower part of the tendon.', 'achillesTear'], state: { stitch: 1 }, view: { at: 'achilles', turn: 160, tilt: 4, size: 20 }, seconds: 3.2 },
        { title: 'Pull And Tie', say: ['They are tied in the middle, which brings the torn ends together.', 'achillesTear'], pose: { ankle: -22 }, state: { mend: 1, fix: 1 }, seconds: 3.4 },
        { title: 'About 6 Weeks Held Still', say: ['A cast, splint or boot, then motion and strength in steps.', 'achillesTear'], state: { boot: 1, heal: 1 }, view: { at: 'achilles', turn: 112, tilt: 2, size: 50 }, seconds: 3.2 },
        { title: 'How It Compares', say: ['At 12 months a trial found surgery no better. Tears came back in 0.6% with it and 6.2% without, but it hurt a nerve in 2.8 to 5.2%.', 'myhrvold2022'], pose: { ankle: 0 }, state: { boot: 0 }, view: { at: 'achilles', turn: 146, tilt: 4, size: 28 }, seconds: 4 },
      ],
    }),
  },
  facts: {
    feels: ['A pop, then weakness. Standing on the toes of that leg may be impossible.', 'achillesTear'],
    recovery: ['About 12 months. Some people need closer to 2 years to reach all of their goals.', 'achillesTear'],
    surgery: ['Surgeons still debate it. It is recommended more for competitive athletes and people who depend on jumping and pushing off.', 'achillesTear'],
    prevent: ['Take calf strains seriously. In one study, NBA players with an earlier one had 2.5 times the odds of a rupture.', 'elsabbagh2026'],
    court: ['After surgery, between 61 and 100% of elite male athletes play again, and NBA players tend to come back at a lower level.', 'laprade2022'],
    urgent: [
      ['You may still walk and point your foot, so this gets missed. After a pop at the heel or calf, see a doctor right away.', 'mazzone2002', 'achillesSore'],
      ...CLOT, INFECTION,
    ],
    risk: ['Some antibiotics (ciprofloxacin and levofloxacin) and steroid injections have been linked to tears.', 'achillesTear'],
  },
};

export const JONES = {
  id: 'jones', name: 'Jones Fracture', full: 'Fifth Metatarsal', group: 'Ankle And Foot', part: 'fifthMetatarsal',
  line: ['A break near the base of the long bone on the outer edge of the foot.', 'stress', 'metzl2022'],
  layer: 3, ghost: [], view: { at: 'jones', turn: 66, tilt: 26, size: 15 },
  swell: 'footOuter', control: 'Stage', grades: [
    { name: 'Stress', title: 'Stress Fracture', say: ['Tiny damage from repeated force, faster than the bone can heal.', 'stress'], torn: 0.35, loose: 0.3, swell: 0.4 },
    { name: 'Broken', title: 'Complete Fracture', say: ['Going back too early raises the risk of a full break, which takes longer to heal.', 'stress'], torn: 1, loose: 1, swell: 0.8 },
  ], grade: 0,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 10, knee: 14, ankle: 6 } },
    steps: [
      { title: 'Cut After Cut', say: ['It can build up without one clear injury, or break at once when the front of the foot is forced inward.', 'stress', 'cheung2016'], pose: { hip: 26, knee: 36, ankle: 18, tip: 10 }, state: { load: 0.7 }, view: { at: 'shin', turn: 40, tilt: 6, size: 84 }, seconds: 3 },
      { title: 'A Spot With Little Blood', say: ['The blood supply here is poor, so healing is slower and less predictable.', 'stress'], state: { load: 1, sore: 1 }, view: { at: 'jones', turn: 66, tilt: 22, size: 20 }, seconds: 3 },
      { title: g.torn === 1 ? 'The Bone Breaks' : 'A Crack Starts', say: ['Where the wide base of the bone meets its shaft. Most breaks at this base are nearer the tip, from a rolled ankle, and those usually heal.', 'metzl2022', 'cheung2016'], state: { crack: g.torn, load: 0.2, sore: 0.4 }, view: { at: 'jones', turn: 70, tilt: 30, size: 9 }, seconds: 3.4 },
    ],
  }),
  test: { name: 'Press On The Bone', exam: () => ({
    held: 'tibia', start: { pose: {} },
    steps: [
      { title: 'One Sore Point', say: ['Pressing right over a stress fracture is tender.', 'stress'], state: { point: 1, sore: 0.8 }, view: { at: 'jones', turn: 66, tilt: 24, size: 15 }, seconds: 3.4 },
      { title: 'Then An X-Ray', say: ['Tenderness at the base of this bone is one of the Ottawa rules for an X-ray.', 'tiemstra2012'], state: { sore: 0.4, point: 0, xray: 1 }, view: { at: 'jones', turn: 74, tilt: 34, size: 14 }, seconds: 3.4 },
    ],
  }) },
  repair: {
    title: 'One Screw Down The Bone',
    clip: () => ({
      held: 'tibia', start: { pose: { ankle: -8 }, state: { crack: 1 } },
      steps: [
        { title: 'Why Athletes Get A Screw', say: ['In athletes, 97% of fractures joined after surgery, against 71% without it.', 'attia2021'], view: { at: 'jones', turn: 70, tilt: 30, size: 11 }, seconds: 3.4 },
        { title: 'Through The Base', say: ['A screw inside the bone is the standard operation.', 'ruta2020'], state: { tunnel: 1, see: 1 }, view: { at: 'jones', turn: 88, tilt: 30, size: 15 }, seconds: 3 },
        { title: 'Squeeze The Gap Shut', say: ['It steadies the bone so it can join.', 'stress'], state: { fix: 1, crack: 0.3 }, view: { at: 'jones', turn: 78, tilt: 30, size: 13 }, seconds: 3.4 },
        { title: 'Back In About 10 Weeks', say: ['9.6 weeks on average with a screw, and 13.1 without surgery.', 'attia2021'], state: { crack: 0, heal: 1, see: 0.4 }, view: { at: 'jones', turn: 60, tilt: 20, size: 30 }, seconds: 3.4 },
      ],
    }),
  },
  facts: {
    feels: ['Pain on the outer side of the midfoot, worse with weight on it. It can build slowly or start suddenly.', 'stress', 'grun2025'],
    recovery: ['With a screw, 9.6 weeks on average in athletes. Without surgery, usually no sport until 12 weeks.', 'attia2021', 'stress'],
    surgery: ['Usually recommended for athletes. Without it: no weight on the foot for at least 6 weeks.', 'ruta2020', 'stress'],
    prevent: ['Build training up in steps, and replace shoes that no longer absorb shock.', 'stress'],
    urgent: INFECTION,
    court: ['85% of 26 NBA players got back to their old level.', 'begly2016'],
  },
};
