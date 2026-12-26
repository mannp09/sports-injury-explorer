import { INFECTION, KNEE_XRAY } from '../urgent.js';

export const MENISCUS = {
  id: 'meniscus', name: 'Meniscus Tear', full: 'Medial Meniscus', group: 'Knee', part: 'medialMeniscus',
  line: ['One of two rubbery wedges that cushion the knee and steady it.', 'knee'],
  layer: 2, ghost: [], clear: ['mcl', 'patellarTendon', 'patella', 'patellarCartilage', 'femur', 'femoralCartilage', 'mpfl'], view: { at: 'medialMeniscus', turn: -28, tilt: 58, size: 8 },
  swell: 'knee', control: 'Tear Type', grades: [
    { name: 'Long', title: 'Longitudinal Tear', say: ['In the outer third, which has a rich blood supply. It may heal or can often be repaired.', 'meniscus'], torn: 1, kind: 0, loose: 0.3, swell: 0.5 },
    { name: 'Bucket', title: 'Bucket Handle Tear', say: ['A long tear whose inner strip flips toward the middle of the knee, like a bucket handle. It can lock the knee.', 'kramer2019', 'meniscus'], torn: 1, kind: 1, loose: 0.6, swell: 0.8 },
    { name: 'Radial', title: 'Radial Tear', say: ['Starts at the thin inner edge and runs outward. Little blood reaches the inner two thirds, so that part usually cannot heal on its own.', 'magee2002', 'meniscus'], torn: 1, kind: 2, loose: 0.4, swell: 0.5 },
  ], grade: 0,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 16, knee: 20, ankle: 6 } },
    steps: [
      { title: 'A Planted Foot And A Turn', say: ['Pivoting and cutting are common ways to tear one, with or without contact.', 'meniscus'], pose: { hip: 34, knee: 48, ankle: 16 }, view: { at: 'knee', turn: 20, tilt: 6, size: 80 }, seconds: 2.6 },
      { title: 'The Meniscus Is Caught', say: ['It sits between the thigh bone and the shin bone and takes the load between them.', 'knee', 'acl'], pose: { shinTurn: -10, valgus: 4 }, state: { load: 1 }, view: { at: 'medialMeniscus', turn: -34, tilt: 24, size: 14 }, seconds: 3 },
      { title: 'It Splits', say: ['You might feel a pop. Many athletes can keep playing.', 'meniscus'], state: { torn: g.torn, load: 0.3 }, view: { at: 'medialMeniscus', turn: -24, tilt: 46, size: 10 }, seconds: 3.2 },
      { title: 'Stiff Over Days', say: ['Over 2 to 3 days the knee gets stiffer and more swollen. It may catch or lock.', 'meniscus'], pose: { hip: 12, knee: 18, shinTurn: 0, valgus: 0, ankle: 4 }, state: { swell: g.swell, load: 0 }, view: { at: 'knee', turn: 26, tilt: 6, size: 28 }, seconds: 3 },
    ],
  }),
  test: { name: 'McMurray Test', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 100 } },
    steps: [
      { title: 'Bend, Turn, Straighten', say: ['The knee is bent, then straightened and turned, which puts tension on a torn meniscus. Turning the foot out tests the medial meniscus; turning it in tests the lateral.', 'meniscus', 'bunt2018'], pose: { knee: 96, shinTurn: -12 }, sway: { key: 'knee', by: -66, times: 1 }, state: { load: 0.4 + 0.4 * loose }, view: { at: 'knee', turn: -40, tilt: 8, size: 34 }, seconds: 5.4 },
      { title: 'Pain, A Click Or A Clunk', say: ['Any of these can point to a tear. So can tenderness right along the joint line. MRI is the best scan for it.', 'meniscus'], pose: { knee: 40 }, view: { at: 'medialMeniscus', turn: -34, tilt: 24, size: 14 }, seconds: 3.4 },
      { title: 'Is It Broken?', say: KNEE_XRAY, pose: { knee: 24, shinTurn: 0 }, state: { load: 0 }, view: { at: 'knee', turn: 30, tilt: 4, size: 34 }, seconds: 4.4 },
    ],
  }) },
  repair: {
    title: 'Repair Or Trim', choice: 'Treatment',
    options: [{ id: 'stitch', name: 'Stitch It' }, { id: 'trim', name: 'Trim It' }],
    clip: (option) => ({
      held: 'femur', start: { pose: { knee: 40 }, state: { torn: 1 } },
      steps: [
        { title: 'Through Small Openings', say: ['A tiny camera goes in through one small cut, and tools through two or three more.', 'meniscus'], state: { scope: 1 }, view: { at: 'knee', turn: 18, tilt: 6, size: 30 }, seconds: 3 },
        ...(option === 'trim' ? [
          { title: 'Trim The Loose Edge', say: ['Used when the tear is in the zone without blood and keeps causing trouble.', 'meniscus'], state: { trim: 1, scope: 0 }, view: { at: 'medialMeniscus', turn: -24, tilt: 46, size: 10 }, seconds: 3.4 },
          { title: 'Quicker Back', say: ['Weight goes on the leg soon after. Recovery is about 3 to 6 weeks.', 'meniscus'], pose: { knee: 10 }, sway: { key: 'knee', by: 60, times: 1 }, view: { at: 'knee', turn: 34, tilt: 6, size: 30 }, seconds: 3.8 },
          { title: 'The Trade', say: ['Fewer second operations (3.9% against 20.7% in the long run), but more wear on X-ray later.', 'paxton2011'], view: { at: 'medialMeniscus', turn: -24, tilt: 40, size: 11 }, seconds: 3.4 },
        ] : [
          { title: 'Stitch It Together', say: ['The torn pieces are sutured so they can heal back together.', 'meniscus'], state: { stitch: 1, mend: 1, scope: 0 }, view: { at: 'medialMeniscus', turn: -24, tilt: 46, size: 10 }, seconds: 3.4 },
          { title: 'Slower Back', say: ['It has to knit, so rehabilitation takes about 3 to 6 months.', 'meniscus'], pose: { knee: 10 }, state: { heal: 1 }, sway: { key: 'knee', by: 60, times: 1 }, view: { at: 'knee', turn: 34, tilt: 6, size: 30 }, seconds: 3.8 },
          { title: 'The Trade', say: ['More second operations (20.7% against 3.9% in the long run), but better long-term results.', 'paxton2011'], view: { at: 'medialMeniscus', turn: -24, tilt: 40, size: 11 }, seconds: 3.4 },
        ]),
      ],
    }),
  },
  facts: {
    feels: ['Pain, stiffness, swelling, and a knee that catches or locks.', 'meniscus'],
    recovery: ['About 3 to 6 weeks after trimming, and 3 to 6 months after a repair.', 'meniscus'],
    surgery: ['Many tears do not need it right away. Without locking or swelling, treatment can start without an operation.', 'meniscus'],
    prevent: ['In young handball players, a warm-up that trains landing, cutting and balance cut all knee and ankle injuries by about half.', 'olsen2005'],
    urgent: INFECTION,
    court: ['Of 47 NBA players who had surgery, 43 came back, after a median of 17 games missed.', 'nosrat2025'],
  },
};

export const KNEECAP = {
  id: 'kneecap', name: 'Kneecap Dislocation', full: 'Patellar Dislocation', group: 'Knee', part: 'mpfl',
  line: ['The kneecap jumps out of its groove, toward the outer side of the knee.', 'keeling2022', 'kneecapChild'],
  layer: 2, ghost: [], view: { at: 'patella', turn: -10, tilt: 10, size: 20 },
  swell: 'knee', control: 'History', grades: [
    { name: 'First Time', title: 'First Dislocation', say: ['17% of first-timers had another episode within 2 to 5 years.', 'fithian2004'], torn: 1, loose: 0.7, swell: 1 },
    { name: 'Again', title: 'Repeat Dislocation', say: ['With an earlier history, 49% had another episode.', 'fithian2004'], torn: 1, loose: 1, swell: 0.8 },
  ], grade: 0,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 14, knee: 12, ankle: 4 } },
    steps: [
      { title: 'Bent And Caving In', say: ['A noncontact twist with the knee bent and angled inward is the leading cause.', 'duthon2015'], pose: { hip: 26, knee: 30, valgus: 8, invert: 5, shinTurn: -8, ankle: 10 }, state: { load: 1 }, view: { at: 'knee', turn: 0, tilt: 4, size: 76 }, seconds: 2.8 },
      { title: 'The Kneecap Slides Out', say: ['The ligament on the inner side, the MPFL, is almost always injured.', 'duthon2015'], pose: { kneecapOut: 4.4 }, state: { torn: g.torn, load: 0.5 }, view: { at: 'patella', turn: 4, tilt: 12, size: 19 }, seconds: 3.2 },
      { title: 'Back Into The Groove', say: ['Even when it slips back by itself, it still needs treatment.', 'kneecapChild'], pose: { hip: 6, knee: 4, valgus: 0, invert: 0, shinTurn: 0, kneecapOut: 0.5, ankle: 2 }, state: { load: 0 }, view: { at: 'patella', turn: -14, tilt: 10, size: 20 }, seconds: 3 },
      { title: 'A Swollen Knee', say: ['Pain, swelling, and a knee that can buckle.', 'kneecapChild'], state: { swell: g.swell }, view: { at: 'knee', turn: 20, tilt: 4, size: 28 }, seconds: 2.6 },
    ],
  }),
  test: { name: 'Patellar Glide', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 16 } },
    steps: [
      { title: 'Ease It Outward', say: ['With the knee straight or bent 20°, the kneecap is eased toward the outer side.', 'duthon2015'], pose: { knee: 20 }, sway: { key: 'kneecapOut', by: 0.7 + 2 * loose, times: 3 }, state: { load: 0.4 }, view: { at: 'patella', turn: 0, tilt: 18, size: 18 }, seconds: 5.4 },
      { title: 'More Than Half Is Too Far', say: ['Moving over 50% of its own width is abnormal, and can make the person tense up.', 'duthon2015'], sway: { key: 'kneecapOut', by: 0.7 + 2 * loose, times: 2 }, seconds: 3.6 },
    ],
  }) },
  repair: {
    title: 'Therapy First, Then A New Ligament',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 10, kneecapOut: 0.6 }, state: { torn: 1, swell: 0.6 } },
      steps: [
        { title: 'First Time: Brace And Train', say: ['With normal anatomy and no loose fragment, treatment without surgery is usually recommended.', 'duthon2015'], state: { brace: 1, swell: 0 }, view: { at: 'knee', turn: 22, tilt: 4, size: 40 }, seconds: 3.2 },
        { title: 'If It Keeps Happening', say: ['A tendon graft can replace the MPFL. It is anchored to the inner edge of the kneecap.', 'keeling2022'], pose: { kneecapOut: 0 }, state: { brace: 0, graft: 1, fix: 0.5 }, view: { at: 'patella', turn: -44, tilt: 8, size: 17 }, seconds: 3.4 },
        { title: 'Tunnel And Screw', say: ['The other end goes into a tunnel in the thigh bone and is held with a screw.', 'keeling2022'], state: { tunnel: 1, fix: 1 }, view: { at: 'patella', turn: -70, tilt: 6, size: 18 }, seconds: 3.2 },
        { title: 'Tracking Again', say: ['One review found that 84% returned to sport after it.', 'keeling2022'], pose: { knee: 4 }, sway: { key: 'knee', by: 62, times: 1 }, view: { at: 'patella', turn: -20, tilt: 8, size: 26 }, seconds: 4 },
      ],
    }),
  },
  facts: {
    feels: ['The kneecap shifts out of place, often with a pop, and the knee buckles.', 'kneecapChild'],
    recovery: ['For children: a brace for 3 to 4 weeks, and back to activity in 3 to 6 weeks. Demanding sports can take longer.', 'kneecapChild'],
    surgery: ['Considered when it keeps dislocating, or when a piece of bone or cartilage has come loose.', 'keeling2022', 'duthon2015'],
    prevent: ['Exercises that strengthen the thigh muscles help to hold the kneecap in place.', 'kneecapChild'],
    court: ['Two thirds of acute dislocations happen in active people under 20.', 'duthon2015'],
    urgent: [['If the kneecap is still out of place, go to the emergency room.', 'kneecapChild'], INFECTION],
  },
};

export const JUMPERS = {
  id: 'jumpers', name: 'Jumper’s Knee', full: 'Patellar Tendinopathy', group: 'Knee', part: 'patellarTendon',
  line: ['A worn patellar tendon that hurts just below the kneecap.', 'malliaras2015'],
  layer: 2, ghost: [], view: { at: 'patellarTendon', turn: 34, tilt: 4, size: 18 },
  swell: 'none', control: 'Stage', grades: [
    { name: 'Sore', title: 'Tendinopathy', say: ['Tiny injuries to the fibers, and usually not inflammation.', 'arner2024'], torn: 0.1, worn: 0.7, loose: 0.2, swell: 0 },
    { name: 'Partial Tear', title: 'Partial Tear', say: ['The usual spot is the back inner part of the tendon, next to the kneecap.', 'arner2024'], torn: 0.36, worn: 1, loose: 0.4, swell: 0.2 },
  ], grade: 0,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 8, knee: 8, ankle: -28, lift: 14 } },
    steps: [
      { title: 'Jump After Jump', say: ['The pain follows load: jumping and landing store and release energy in this tendon.', 'malliaras2015'], pose: { hip: 46, knee: 66, ankle: 22, lift: 0 }, state: { load: 1 }, view: { at: 'knee', turn: 62, tilt: 3, size: 96 }, seconds: 2.8 },
      { title: 'And Again', say: ['It is most common in sports with a lot of jumping.', 'arner2024', 'lian2005'], sway: { key: 'knee', by: -40, times: 3 }, view: { at: 'patellarTendon', turn: 52, tilt: 2, size: 34 }, seconds: 3.6 },
      { title: 'The Fibers Wear', say: ['Small injuries build up at the lower tip of the kneecap.', 'arner2024', 'malliaras2015'], pose: { knee: 40, hip: 28, ankle: 12 }, state: { worn: g.worn, torn: g.torn, load: 0.4 }, view: { at: 'patellarTendon', turn: 24, tilt: 2, size: 13 }, seconds: 3.4 },
    ],
  }),
  test: { name: 'Single-Leg Decline Squat', exam: (loose) => ({
    held: 'foot', start: { pose: { hip: 4, knee: 6, ankle: -20, lean: 25 }, state: { wedge: 1 } },
    steps: [
      { title: 'One Leg, Toes Pointing Down A Slope', say: ['Pain during this squat is scored from 0 to 10, and used to follow the tendon over time.', 'rio2017'], pose: { hip: 40, knee: 60, ankle: 4 }, state: { load: 1 }, view: { at: 'knee', turn: 70, tilt: 3, size: 104 }, seconds: 4 },
      { title: 'One Finger, One Spot', say: ['The pain is right at the lower tip of the kneecap.', 'malliaras2015'], pose: { hip: 26, knee: 34, ankle: -8 }, state: { load: 0.5, point: 1 }, view: { at: 'patellarTendon', turn: 30, tilt: 2, size: 18 }, seconds: 3.4 },
    ],
  }) },
  repair: {
    title: 'Load It, Slowly',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 60 }, state: { worn: 1, torn: 0.1 } },
      steps: [
        { title: 'Hold', say: ['Leg extensions held still at 60° eased pain right away in jumping athletes during the season.', 'rio2017'], pose: { knee: 60 }, state: { quads: 1, load: 0.6 }, view: { at: 'knee', turn: 66, tilt: 4, size: 56 }, seconds: 3.4 },
        { title: 'Lift', say: ['Rehabilitation builds up how much load the tendon can take. It can be slow.', 'malliaras2015'], sway: { key: 'knee', by: -46, times: 3 }, state: { worn: 0.5 }, seconds: 4.6 },
        { title: 'Jump Again', say: ['Surgery is considered only after the steps without it.', 'arner2024'], pose: { knee: 20 }, state: { worn: 0.15, torn: 0, quads: 0, load: 0, heal: 1 }, view: { at: 'patellarTendon', turn: 34, tilt: 2, size: 18 }, seconds: 3 },
      ],
    }),
  },
  facts: {
    feels: ['Pain in one spot below the kneecap that grows with jumping and landing.', 'malliaras2015'],
    recovery: ['There is no fixed date. It can be slow, and unrealistic time frames are a common pitfall.', 'malliaras2015'],
    surgery: ['A last step, after load changes, therapy and other treatments.', 'arner2024'],
    prevent: ['Build the load up in steps, and work on the whole leg and not only the tendon.', 'malliaras2015'],
    court: ['In elite Norwegian men, 32% of basketball players had it, and 45% of volleyball players.', 'lian2005'],
  },
};

export const PATELLAR = {
  id: 'patellar', name: 'Patellar Tendon Tear', full: 'Patellar Tendon', group: 'Knee', part: 'patellarTendon',
  line: ['The strap from kneecap to shin that lets you straighten the knee.', 'patellarTear'],
  layer: 2, ghost: [], view: { at: 'patellarTendon', turn: 30, tilt: 4, size: 22 },
  swell: 'knee', control: 'Tear', grades: [
    { name: 'Partial', title: 'Partial Tear', say: ['Very small partial tears respond well without surgery.', 'patellarTear'], torn: 0.35, loose: 0.1, swell: 0.4, site: 0.12 },
    { name: 'Complete', title: 'Complete Tear', say: ['Almost always treated with surgery.', 'patellarTear'], torn: 1, loose: 1, swell: 1, site: 0.1 },
  ], grade: 1,
  happens: (g) => ({
    held: 'foot', start: { pose: { hip: 10, knee: 12, ankle: -20, lift: 12 } },
    steps: [
      { title: 'Landing, Knee Bent, Foot Planted', say: ['The tendon can tear on the way down from a jump, or on the way up.', 'patellarTear'], pose: { hip: 42, knee: 60, ankle: 20, lift: 0 }, state: { load: 1 }, view: { at: 'knee', turn: 58, tilt: 3, size: 92 }, seconds: 2.8 },
      { title: g.torn === 1 ? 'The Tendon Snaps' : 'The Tendon Frays', say: ['A tearing or popping feeling, then pain and swelling.', 'patellarTear'], state: { torn: g.torn, load: 0.4 }, pose: { kneecapUp: 2.6 * g.loose }, view: { at: 'patellarTendon', turn: 34, tilt: 2, size: 18 }, seconds: 3.2 },
      { title: g.torn === 1 ? 'The Kneecap Moves' : 'It Still Holds', say: g.torn === 1 ? ['There is a dent below the kneecap, and the knee may not straighten.', 'patellarTear'] : ['Small tears can still make walking difficult.', 'patellarTear'], pose: { hip: 14, knee: 20, ankle: 6, kneecapUp: 3.2 * g.loose }, state: { swell: g.swell, load: 0 }, view: { at: 'patellarTendon', turn: 48, tilt: 2, size: 24 }, seconds: 3.2 },
    ],
  }),
  test: { name: 'Knee Extension Test', exam: (loose) => ({
    held: 'femur', start: { pose: { knee: 70, kneecapUp: 1.6 * loose } },
    steps: [
      { title: 'Straighten Your Knee', say: ['The doctor checks how well you can straighten the knee yourself.', 'patellarTear'], pose: { knee: 70 }, sway: loose > 0.6 ? { key: 'kneecapUp', by: 1.8, times: 3 } : { key: 'knee', by: -64, times: 2 }, state: { quads: 1, load: 0.6 }, view: { at: 'knee', turn: 70, tilt: 3, size: 58 }, seconds: 5.4 },
      { title: loose > 0.6 ? 'The Kneecap Moves, The Shin Does Not' : 'The Tendon Pulls The Shin Up', say: loose > 0.6 ? ['On an X-ray from the side, the kneecap has moved out of place.', 'patellarTear'] : ['Muscle, kneecap and tendon work together to straighten the knee.', 'patellarTear'], sway: loose > 0.6 ? { key: 'kneecapUp', by: 1.8, times: 2 } : { key: 'knee', by: -64, times: 1 }, view: { at: 'patellarTendon', turn: 70, tilt: 2, size: 26 }, seconds: 3.6 },
    ],
  }) },
  repair: {
    title: 'Sewing It Back To The Kneecap',
    clip: () => ({
      held: 'femur', start: { pose: { knee: 12, kneecapUp: 3 }, state: { torn: 1 } },
      steps: [
        { title: 'Sooner Is Better', say: ['An early repair may keep the tendon from scarring and tightening while it is short.', 'patellarTear'], view: { at: 'patellarTendon', turn: 24, tilt: 2, size: 22 }, seconds: 2.8 },
        { title: 'Holes Through The Kneecap', say: ['Small holes are drilled from its bottom edge to its top.', 'patellarTear'], state: { tunnel: 1 }, view: { at: 'patella', turn: 16, tilt: 2, size: 17 }, seconds: 3 },
        { title: 'Thread And Pull', say: ['Sutures run through the tendon, up the holes, and bring it back to the bone.', 'patellarTear'], pose: { kneecapUp: 0 }, state: { stitch: 1, mend: 1 }, view: { at: 'patellarTendon', turn: 20, tilt: 2, size: 20 }, seconds: 3.6 },
        { title: 'Tie At The Top', say: ['The tension is set so the kneecap sits where the other one does.', 'patellarTear'], state: { fix: 1 }, view: { at: 'patella', turn: 24, tilt: 16, size: 16 }, seconds: 2.8 },
        { title: 'Straight, Then Bending', say: ['With the leg straight in a brace: half of body weight by 2 to 4 weeks, and full weight after 4 to 6.', 'patellarTear'], pose: { knee: 4 }, state: { heal: 1, tunnel: 0 }, sway: { key: 'knee', by: 56, times: 1 }, view: { at: 'knee', turn: 46, tilt: 4, size: 38 }, seconds: 4 },
      ],
    }),
  },
  facts: {
    feels: ['A pop, a dent under the kneecap, and a knee you may not be able to straighten.', 'patellarTear'],
    recovery: ['About 6 months. Many people need 12 to reach all of their goals.', 'patellarTear'],
    surgery: ['Complete tears almost always need it. Very small partial tears get 3 to 6 weeks in a brace.', 'patellarTear'],
    prevent: ['A weakened tendon is more likely to tear, and jumper’s knee is one of the things that weakens it.', 'patellarTear'],
    court: ['Before sport, the goal is a leg at least 85 to 90% as strong as the other.', 'patellarTear'],
    urgent: [['If you cannot straighten your knee, see a doctor the same day.', 'patellarTear'], INFECTION],
    risk: ['Steroid injections for a sore patellar tendon have been linked to weaker tendons and tears.', 'patellarTear'],
  },
};
