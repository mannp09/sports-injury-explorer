"""Step 1: lay the scanned knee on the full leg and join the bones.

The two scans are different people. One scale is taken from the thigh bone and
used for the whole knee, so its ligaments keep their true proportions. The lower
leg is then moved, not bent, to sit under the scanned joint."""
import numpy as np
import trimesh

from shapes import carry, clean, distance, fit, lattice, simplify, smooth, surface

KNEE = {
    'femur': 'Model_95_femur', 'tibia': 'Model_96_tibia', 'fibula': 'Model_97_fibula', 'patella': 'Model_98_patella',
    'acl': 'Model_31_anterior_cruciate_ligament', 'pcl': 'Model_32_posterior_cruciate_ligament',
    'lcl': 'Model_33_fibular_collateral_ligament', 'mcl': 'Model_34_tibial_collateral_ligament',
    'patellarTendon': 'Model_35_patellar_ligament',
    'lateralMeniscus': 'Model_81_lateral_meniscus', 'medialMeniscus': 'Model_82_medial_meniscus',
    'femoralCartilage': 'Model_83_femoral_cartilage', 'lateralTibialCartilage': 'Model_84_lateral_tibial_cartilage',
    'medialTibialCartilage': 'Model_85_medial_tibial_cartilage', 'patellarCartilage': 'Model_86_patellar_cartilage',
}


def samples(mesh, count=20000):
    return trimesh.sample.sample_surface_even(mesh, count, seed=1)[0]


def rigid(m):
    scale = np.cbrt(np.linalg.det(m[:3, :3]))
    out = m.copy()
    out[:3, :3] /= scale
    return out, scale


def lay(knee, leg):
    """Returns the knee's transform and the lower leg's move, with the fit errors."""
    target = samples(leg['femur'], 60000)
    source = samples(knee['femur'])
    source = source[source[:, 1] < 30]  # the condyles, not the cut shaft
    start = np.eye(4)
    end = target[target[:, 1] < target[:, 1].min() + 70]
    start[:3, 3] = (end.min(0) + end.max(0)) / 2 - (source.min(0) + source.max(0)) / 2
    upper, middle, worst = fit(source, target, start=start)
    report = {'femur': (middle, worst)}
    _, size = rigid(upper)

    # The shin of the scan, at the same size, against the shin of the full leg.
    scaled = np.diag([size, size, size, 1.0])
    shin = samples(knee['tibia'])
    shin = shin[shin[:, 1] > knee['tibia'].bounds[0][1] + 3]
    begin = upper @ np.linalg.inv(scaled)
    lower, middle, worst = fit(carry(shin, scaled), samples(leg['tibia'], 60000), scale=False, start=begin)
    report['tibia'] = (middle, worst)
    # scan shin -> scan place, instead of scan shin -> full-leg place
    below = begin @ np.linalg.inv(lower)
    return upper, below, size, report


def join(end, shaft, axis_from, axis_to, step=0.8, dense=160000):
    """One bone from two: `end` rules at axis_from, `shaft` rules at axis_to."""
    low = np.minimum(axis_from, axis_to) - 12
    high = np.maximum(axis_from, axis_to) + 12
    box = np.array([np.minimum(end.bounds[0], shaft.bounds[0]), np.maximum(end.bounds[1], shaft.bounds[1])])
    a = box[0] - 3
    b = box[1] + 3
    # Only the overlap and the scanned end go through the grid.
    if axis_to > axis_from:
        b[1] = high
    else:
        a[1] = low
    grid, shape = lattice(a, b, step)
    k = np.clip((grid[:, 1] - axis_from) / (axis_to - axis_from), 0, 1)
    k = k * k * (3 - 2 * k)
    field = np.full(len(grid), 9.0)
    use = k < 1
    field[use] = (1 - k[use]) * distance(end, grid[use], dense)
    use2 = k > 0
    field[use2] = np.where(k[use2] < 1, field[use2], 0) + k[use2] * distance(shaft, grid[use2], dense)
    mesh = surface(field, shape, a, step, 0.7)
    cut = axis_to + (6 if axis_to > axis_from else -6)
    up = axis_to > axis_from
    near = mesh.slice_plane([0, cut, 0], [0, -1 if up else 1, 0])
    far = shaft.slice_plane([0, cut - (0.6 if up else -0.6), 0], [0, 1 if up else -1, 0])
    return clean(near.vertices, near.faces), far
