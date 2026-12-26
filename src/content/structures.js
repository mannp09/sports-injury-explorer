// What you can tap. Each entry: name, its job, and the sources for the job.
// "Drawn" is decided by the data file, not here.

const QUADS = 'One of the four quadriceps muscles. They straighten the knee and keep it steady.';
const HAMSTRINGS = 'One of the three hamstrings. They bend the knee and pull the thigh back.';
const CARTILAGE = ['A thin, slick coat that lets the bones glide without rubbing.', 'jointBasics'];

export const STRUCTURES = {
  hip: { name: 'Hip Bone', job: ['Holds the socket for the rounded top of the thigh bone.', 'boneBook'] },
  femur: { name: 'Femur', job: ['The thigh bone. The longest and strongest bone in the body.', 'boneBook'] },
  patella: { name: 'Patella', job: ['The kneecap. It lifts the thigh muscle’s tendon off the joint, which gives it more leverage.', 'boneBook'] },
  tibia: { name: 'Tibia', job: ['The shin bone, and the main weight-bearing bone of the lower leg.', 'boneBook'] },
  fibula: { name: 'Fibula', job: ['The thin outer bone of the lower leg. It serves mostly as an anchor for muscles.', 'boneBook'] },
  talus: { name: 'Talus', job: ['Sits under the shin bone and passes your weight on to the heel bone.', 'boneBook'] },
  calcaneus: { name: 'Calcaneus', job: ['The heel bone, and the largest bone of the foot.', 'boneBook'] },
  navicular: { name: 'Navicular', job: ['Links the talus to the three wedge-shaped bones in front of it.', 'boneBook'] },
  cuboid: { name: 'Cuboid', job: ['Sits in front of the heel bone and links it to the outer foot.', 'boneBook'] },
  cuneiforms: { name: 'Cuneiforms', job: ['Three wedge-shaped bones that give the foot its curve from side to side.', 'boneBook'] },
  metatarsals: { name: 'Metatarsals', job: ['The long bones of the midfoot. Their heads carry the front end of the arches.', 'boneBook'] },
  fifthMetatarsal: { name: 'Fifth Metatarsal', job: ['The bump at its base can be felt halfway along the outer edge of the foot.', 'boneBook'] },
  toes: { name: 'Toe Bones', job: ['14 small bones: two in the big toe and three in each of the others.', 'boneBook'] },

  femoralCartilage: { name: 'Thigh Bone Cartilage', job: CARTILAGE },
  medialTibialCartilage: { name: 'Inner Shin Cartilage', job: CARTILAGE },
  lateralTibialCartilage: { name: 'Outer Shin Cartilage', job: CARTILAGE },
  patellarCartilage: { name: 'Kneecap Cartilage', job: CARTILAGE },
  medialMeniscus: { name: 'Medial Meniscus', job: ['The inner cushion. It absorbs shock between the thigh bone and the shin bone.', 'jointBasics', 'knee'] },
  lateralMeniscus: { name: 'Lateral Meniscus', job: ['The outer cushion. It absorbs shock between the thigh bone and the shin bone.', 'jointBasics', 'knee'] },

  acl: { name: 'ACL', job: ['Stops the shin bone from sliding forward under the thigh bone.', 'acl'] },
  pcl: { name: 'PCL', job: ['Stops the shin bone from sliding backward under the thigh bone.', 'pcl'] },
  mcl: { name: 'MCL', job: ['The strap on the inner side. It stops the knee from caving inward, and reaches about 6 cm down the shin bone.', 'ball2020', 'laprade2007'] },
  lcl: { name: 'LCL', job: ['The cord on the outer side. It stops the knee from bowing outward.', 'collateral', 'liu2014'] },
  mpfl: { name: 'MPFL', job: ['Runs from the thigh bone to the inner edge of the kneecap. It is almost always hurt when the kneecap dislocates.', 'keeling2022', 'duthon2015'] },
  patellarTendon: { name: 'Patellar Tendon', job: ['Joins the kneecap to the shin bone, so the thigh muscles can straighten the knee.', 'patellarTear'] },

  atfl: { name: 'ATFL', job: ['The front ligament on the outer side. It limits how far the talus can slide forward.', 'golano2010'] },
  cfl: { name: 'CFL', job: ['Runs from the fibula to the heel bone and helps to stop the foot from rolling inward.', 'jointBook'] },
  ptfl: { name: 'PTFL', job: ['Runs from the fibula to the back of the talus and helps to stop the foot from rolling inward.', 'jointBook', 'golano2010'] },
  deltoidFront: { name: 'Deltoid Ligament', job: ['The broad ligament on the inner side. It stops the foot from rolling outward too far.', 'jointBook'] },
  deltoidMiddle: { name: 'Deltoid Ligament', job: ['The broad ligament on the inner side. It stops the foot from rolling outward too far.', 'jointBook'] },
  deltoidBack: { name: 'Deltoid Ligament', job: ['The broad ligament on the inner side. It stops the foot from rolling outward too far.', 'jointBook'] },
  aitfl: { name: 'Front Syndesmosis Ligament', job: ['The AITFL. It ties the shin bone and the fibula together at the front.', 'golano2010'] },
  pitfl: { name: 'Back Syndesmosis Ligament', job: ['The PITFL. It ties the shin bone and the fibula together at the back.', 'golano2010'] },

  rectusFemoris: { name: 'Rectus Femoris', job: ['The quadriceps muscle that crosses both the hip and the knee.', 'parmar2026'] },
  vastusLateralis: { name: 'Vastus Lateralis', job: [QUADS, 'muscleBook'] },
  vastusMedialis: { name: 'Vastus Medialis', job: [QUADS, 'muscleBook'] },
  vastusIntermedius: { name: 'Vastus Intermedius', job: [QUADS, 'muscleBook'] },
  sartorius: { name: 'Sartorius', job: ['A long strap that bends the knee and turns the thigh. It lets you sit cross-legged.', 'muscleBook'] },
  gracilis: { name: 'Gracilis', job: ['Pulls the thigh inward and helps to bend the knee.', 'muscleBook'] },
  adductors: { name: 'Adductors', job: ['Pull the legs together.', 'thigh'] },
  tensorFasciae: { name: 'Tensor Fasciae Latae', job: ['Pulls the iliotibial band tight, which steadies the outer side of the knee.', 'muscleBook'] },
  iliotibialBand: { name: 'Iliotibial Band', job: ['A long band down the outer thigh. Pulled tight, it steadies the outer side of the knee.', 'muscleBook'] },
  glutes: { name: 'Gluteal Muscles', job: ['Some of the largest and most powerful muscles in the body. They move the thigh at the hip.', 'muscleBook'] },
  bicepsFemoris: { name: 'Biceps Femoris', job: [HAMSTRINGS, 'hamstring', 'muscleBook'] },
  bicepsShort: { name: 'Biceps Femoris, Short Head', job: ['The short part of the outer hamstring. It helps to bend the knee.', 'muscleBook'] },
  semitendinosus: { name: 'Semitendinosus', job: [HAMSTRINGS, 'hamstring', 'muscleBook'] },
  semimembranosus: { name: 'Semimembranosus', job: [HAMSTRINGS, 'hamstring', 'muscleBook'] },
  popliteus: { name: 'Popliteus', job: ['A small muscle behind the knee that unlocks it as it starts to bend.', 'nyland2005'] },
  gastrocMedial: { name: 'Gastrocnemius, Inner Head', job: ['Part of the big muscle you can see at the back of the calf. The calf points the foot down.', 'muscleBook'] },
  gastrocLateral: { name: 'Gastrocnemius, Outer Head', job: ['Part of the big muscle you can see at the back of the calf. The calf points the foot down.', 'muscleBook'] },
  soleus: { name: 'Soleus', job: ['The wide, flat calf muscle under the gastrocnemius. The calf points the foot down.', 'muscleBook'] },
  achilles: { name: 'Achilles Tendon', job: ['Joins the calf muscles to the heel bone. It pushes the foot down and lifts the heel.', 'achillesTear', 'achillesSore'] },
  tibialisAnterior: { name: 'Tibialis Anterior', job: ['Raises the front of the foot.', 'muscleBook'] },
  tibialisPosterior: { name: 'Tibialis Posterior', job: ['A deep calf muscle. This group points the foot down.', 'muscleBook'] },
  toeExtensors: { name: 'Toe Extensors', job: ['Help to raise the front of the foot.', 'muscleBook'] },
  toeFlexors: { name: 'Toe Flexors', job: ['Deep muscles at the back of the leg. This group points the foot down.', 'muscleBook'] },
  fibularis: { name: 'Fibularis Muscles', job: ['Two muscles on the outer side of the lower leg that help to tilt and turn the foot.', 'muscleBook'] },
  footMuscles: { name: 'Muscles Of The Foot', job: ['Support the foot and its arch, and help to move the toes.', 'muscleBook'] },
};

export const LAYERS = ['Skin', 'Muscle', 'Ligament', 'Bone'];
