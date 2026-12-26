"""What goes into the leg: page id, name in BodyParts3D, how it moves, and how
many triangles it may keep."""

BONES = [
    # id, source names, segment, triangles
    ('hip', ['Left hip bone'], 'pelvis', 4000),
    ('talus', ['Left talus'], 'talus', 3000),
    ('calcaneus', ['Left calcaneus'], 'foot', 3000),
    ('navicular', ['Navicular bone of left foot'], 'foot', 1200),
    ('cuboid', ['Left cuboid bone'], 'foot', 1200),
    ('cuneiforms', ['Left medial cuneiform bone', 'Left intermediate cuneiform bone', 'Left lateral cuneiform bone'], 'foot', 2400),
    ('metatarsals', ['Left first metatarsal bone', 'Left second metatarsal bone', 'Left third metatarsal bone', 'Left fourth metatarsal bone', 'Sesamoid bone of left foot'], 'foot', 4200),
    ('fifthMetatarsal', ['Left fifth metatarsal bone'], 'foot', 1600),
    ('toes', [f'{a} phalanx of left {t} toe' for t in ('big', 'second', 'third', 'fourth', 'little') for a in ('Proximal', 'Middle', 'Distal') if not (t == 'big' and a == 'Middle')], 'foot', 5200),
]

# id, source names, how it follows the bones, triangles
MUSCLES = [
    ('rectusFemoris', ['Left rectus femoris'], 'quadLong', 5000),
    ('vastusLateralis', ['Left vastus lateralis'], 'quad', 5000),
    ('vastusMedialis', ['Left vastus medialis'], 'quad', 4500),
    ('vastusIntermedius', ['Left vastus intermedius'], 'quad', 2600),
    ('sartorius', ['Left sartorius'], 'longThigh', 3000),
    ('gracilis', ['Left gracilis'], 'longThigh', 2400),
    ('adductors', ['Left adductor longus', 'Left adductor brevis', 'Left adductor magnus', 'Left pectineus'], 'hipOnly', 6500),
    ('tensorFasciae', ['Left tensor fasciae latae'], 'hipOnly', 1200),
    ('iliotibialBand', ['Left iliotibial tract'], 'band', 5000),
    ('glutes', ['Left gluteus maximus', 'Left gluteus medius'], 'glute', 5000),
    ('bicepsFemoris', ['Long head of left biceps femoris'], 'longThigh', 4600),
    ('bicepsShort', ['Short head of left biceps femoris'], 'shortHam', 1700),
    ('semitendinosus', ['Left semitendinosus'], 'longThigh', 2700),
    ('semimembranosus', ['Left semimembranosus'], 'longThigh', 4000),
    ('popliteus', ['Left popliteus'], 'shortHam', 850),
    ('gastrocMedial', ['Medial head of left gastrocnemius'], 'calfLong', 3800),
    ('gastrocLateral', ['Lateral head of left gastrocnemius'], 'calfLong', 3000),
    ('soleus', ['Left soleus'], 'calf', 4000),
    ('achilles', ['Left calcaneal tendon'], 'calf', 3800),
    ('tibialisAnterior', ['Left tibialis anterior'], 'shin', 2300),
    ('tibialisPosterior', ['Left tibialis posterior'], 'shin', 2600),
    ('toeExtensors', ['Left extensor digitorum longus', 'Left extensor hallucis longus', 'Left fibularis tertius'], 'shin', 5600),
    ('toeFlexors', ['Left flexor digitorum longus', 'Left flexor hallucis longus'], 'shin', 4600),
    ('fibularis', ['Left fibularis longus', 'Left fibularis brevis'], 'shin', 4400),
    ('footMuscles', ['Left abductor hallucis', 'Abductor digiti minimi of left foot', 'Left flexor digitorum brevis', 'Left extensor hallucis brevis'], 'footOnly', 4600),
]

# Kept whole from the scanned knee: id, segment, triangles
KNEE_PARTS = [
    ('femoralCartilage', 'femur', 7000),
    ('medialTibialCartilage', 'tibia', 2200),
    ('lateralTibialCartilage', 'tibia', 2200),
    ('patellarCartilage', 'patella', 1800),
    ('medialMeniscus', 'tibia', 7000),
    ('lateralMeniscus', 'tibia', 5000),
]
