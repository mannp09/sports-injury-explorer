"""Builds data/leg.bin and data/leg.json from the two public downloads.

    python tools/build_data.py <SPL knee folder> <BodyParts3D is-a zip> [cache.pkl]

Needs numpy, scipy, trimesh, scikit-image, shapely and fast-simplification.
The downloads are not in this repository: see DATA-LICENSES.md for where they
come from and what was changed."""
import json
import pathlib
import pickle
import sys

import numpy as np
import trimesh
from scipy.spatial import cKDTree

from join import KNEE, join, lay
from parts import BONES, KNEE_PARTS, MUSCLES
from read_scans import Body, knee_mesh
from ropes import SPOKES, drawn, longer, scanned
from shapes import carry, clean, mend, simplify, smooth

SEGMENTS = ['pelvis', 'femur', 'tibia', 'fibula', 'patella', 'talus', 'foot']
S = {n: i for i, n in enumerate(SEGMENTS)}
OUT = pathlib.Path(__file__).resolve().parent.parent / 'data'


def ramp(a, b, x):
    """0 at a, 1 at b, smooth between. Works in either direction."""
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- how soft parts follow bones
# Heights are millimeters in the full leg's own frame: knee joint near 372,
# ankle joint near 0, hip joint near 790.

def follow(kind, p):
    y = p[:, 1]
    w = np.zeros((len(p), 7))
    knee = ramp(424, 328, y)            # 0 on the thigh, 1 on the shin
    ankle = ramp(20, -26, y)            # 0 on the shin, 1 on the foot
    if kind in ('hipOnly', 'glute'):
        hip = ramp(690, 800, y) if kind == 'hipOnly' else ramp(700, 860, y)
        w[:, S['pelvis']] = hip
        w[:, S['femur']] = 1 - hip
    elif kind in ('quad', 'quadLong'):
        cap = ramp(500, 415, y)
        hip = ramp(740, 860, y) if kind == 'quadLong' else np.zeros(len(p))
        w[:, S['patella']] = cap
        w[:, S['pelvis']] = hip * (1 - cap)
        w[:, S['femur']] = (1 - hip) * (1 - cap)
    elif kind in ('longThigh', 'band'):
        hip = ramp(660, 790, y)
        w[:, S['pelvis']] = hip * (1 - knee)
        w[:, S['femur']] = (1 - hip) * (1 - knee)
        w[:, S['tibia']] = knee
    elif kind == 'shortHam':
        w[:, S['femur']] = 1 - knee
        w[:, S['tibia']] = knee
    elif kind in ('calf', 'calfLong'):
        # The calf and its tendon stretch along their whole lower half.
        heel = np.clip((250 - y) / 285, 0, 1) ** 1.35
        w[:, S['femur']] = 1 - knee if kind == 'calfLong' else 0
        shin = 1 - w[:, S['femur']]
        w[:, S['foot']] = heel * shin
        w[:, S['tibia']] = (1 - heel) * shin
    elif kind == 'shin':
        w[:, S['foot']] = ankle
        w[:, S['tibia']] = 1 - ankle
    elif kind == 'footOnly':
        w[:, S['foot']] = 1
    elif kind == 'skin':
        knee = ramp(436, 316, y)
        ankle = ramp(26, -34, y - 0.22 * (p[:, 2] - 80))
        cap = 0.75 * np.exp(-((y - 392) / 34) ** 2 - ((p[:, 0] - 78) / 30) ** 2) * ramp(80, 108, p[:, 2])
        w[:, S['tibia']] = knee * (1 - ankle)
        w[:, S['femur']] = 1 - knee
        w[:, S['foot']] = knee * ankle
        w *= (1 - cap)[:, None]
        w[:, S['patella']] = cap
    return w


def settle(p, w, below, cap_shift):
    """Moves full-leg soft parts to the joined skeleton."""
    under = w[:, [S['tibia'], S['fibula'], S['talus'], S['foot']]].sum(1)[:, None]
    return p * (1 - under) + carry(p, below) * under + w[:, [S['patella']]] * cap_shift


# ---------------------------------------------------------------- landmarks

def ball(points):
    a = np.c_[2 * points, np.ones(len(points))]
    x = np.linalg.lstsq(a, (points ** 2).sum(1), rcond=None)[0]
    return x[:3], float(np.sqrt(x[3] + x[:3] @ x[:3]))


def ring(y, z):
    a = np.c_[2 * y, 2 * z, np.ones(len(y))]
    x = np.linalg.lstsq(a, y ** 2 + z ** 2, rcond=None)[0]
    return x[0], x[1], float(np.sqrt(x[2] + x[0] ** 2 + x[1] ** 2))


def edge(mesh):
    """The vertices on an open edge of a mesh."""
    lone = trimesh.grouping.group_rows(mesh.edges_sorted, require_count=1)
    return np.unique(mesh.edges_sorted[lone])


class Bone:
    """Nearest point, normal and signed distance on one or more bones."""

    def __init__(self, *meshes):
        p, n = [], []
        for m in meshes:
            q, f = trimesh.sample.sample_surface_even(m, 60000, seed=1)
            p.append(q)
            n.append(m.face_normals[f])
        self.p, self.n = np.vstack(p), np.vstack(n)
        self.tree = cKDTree(self.p)

    def __call__(self, q):
        d, i = self.tree.query(q, k=8)
        n = self.n[i].mean(1)
        n /= np.linalg.norm(n, axis=1)[:, None]
        side = ((q[:, None] - self.p[i]) * self.n[i]).sum(2).mean(1)
        return np.where(side < 0, -d[:, 0], d[:, 0]), n

    def snap(self, q):
        return self.p[self.tree.query(np.asarray(q, float))[1]]

    def pick(self, score, where=None):
        p = self.p if where is None else self.p[where(self.p)]
        return p[np.argmax(score(p))]


# ---------------------------------------------------------------- writing

def octahedral(n):
    n = n / (np.abs(n).sum(1)[:, None] + 1e-9)
    x, y = n[:, 0].copy(), n[:, 1].copy()
    back = n[:, 2] < 0
    x[back], y[back] = (1 - np.abs(n[back, 1])) * np.where(n[back, 0] >= 0, 1, -1), (1 - np.abs(n[back, 0])) * np.where(n[back, 1] >= 0, 1, -1)
    return np.clip(np.round(np.c_[x, y] * 127), -127, 127).astype(np.int8)


class Writer:
    def __init__(self, origin):
        self.blob = bytearray()
        self.parts = []
        self.origin = origin

    def put(self, array):
        while len(self.blob) % 4:
            self.blob.append(0)
        at = len(self.blob)
        self.blob += array.tobytes()
        return at

    def add(self, name, mesh, weights, layer, source, extra=None, normals=None):
        assert mesh.volume > 0, f'{name} is inside out'
        p = (mesh.vertices - self.origin) / 10
        low, high = p.min(0), p.max(0)
        top = np.argsort(-weights, axis=1)[:, :4]
        w = np.take_along_axis(weights, top, 1)
        w = w / w.sum(1)[:, None]
        q = np.round(w * 255).astype(int)
        q[:, 0] += 255 - q.sum(1)
        n = mesh.vertex_normals if normals is None else normals
        count = len(p)
        extra = np.zeros((count, 2)) if extra is None else extra
        entry = {
            'id': name, 'layer': layer, 'source': source, 'vertices': count, 'triangles': len(mesh.faces),
            'low': [round(float(v), 4) for v in low], 'high': [round(float(v), 4) for v in high],
            'position': self.put(np.round((p - low) / (high - low) * 65535).astype('<u2')),
            'normal': self.put(octahedral(np.asarray(n))),
            'bone': self.put(top.astype(np.uint8)),
            'weight': self.put(q.astype(np.uint8)),
            'extra': self.put(np.round(np.clip(extra, 0, 1) * 255).astype(np.uint8)),
            'index': self.put(mesh.faces.astype('<u2' if count < 65536 else '<u4')),
        }
        self.parts.append(entry)


def only(segment, count):
    w = np.zeros((count, 7))
    w[:, S[segment]] = 1
    return w


def tendon(mesh, keep):
    """1 where a muscle has thinned into tendon, 0 in the belly."""
    p = mesh.vertices
    axis = np.linalg.svd(p - p.mean(0), full_matrices=False)[2][0]
    t = (p - p.mean(0)) @ axis
    stops = np.linspace(t.min(), t.max(), 36)
    half = (stops[1] - stops[0]) * 1.2
    size = []
    for s in stops:
        q = p[np.abs(t - s) < half]
        if len(q) < 6:
            size.append(0.0)
            continue
        q = q - q.mean(0)
        q = q - np.outer(q @ axis, axis)
        e = np.sqrt(np.clip(np.linalg.eigvalsh(q.T @ q / len(q)), 0, None))
        size.append(2 * np.sqrt(e[1] * e[2]))
    return 1 - ramp(keep * 0.55, keep, np.interp(t, stops, size))


def meniscus_map(mesh):
    """Around the C (0..1) and from the inner edge (0) to the outer rim (1)."""
    p = mesh.vertices
    x, z = p[:, 0], p[:, 2]
    cx, cz, _ = ring(x, z)
    a = np.arctan2(z - cz, x - cx)
    bins = np.linspace(-np.pi, np.pi, 73)
    full = np.array([((a >= l) & (a < h)).sum() > 6 for l, h in zip(bins[:-1], bins[1:])])
    # Start counting at the middle of the opening of the C.
    gap = np.where(~full)[0]
    if len(gap):
        ang = (bins[gap] + bins[gap + 1]) / 2
        begin = np.arctan2(np.sin(ang).mean(), np.cos(ang).mean())
    else:
        begin = 0.0
    around = ((a - begin) % (2 * np.pi)) / (2 * np.pi)
    r = np.hypot(x - cx, z - cz)
    out = np.zeros(len(p))
    for i in range(48):
        c = (i + 0.5) / 48
        near = np.abs(around - c) < 1 / 48
        if near.sum() < 4:
            continue
        lo, hi = np.quantile(r[near], [0.01, 0.99])
        hit = np.abs(around - c) <= 0.5 / 48 + 1e-9
        out[hit] = (r[hit] - lo) / max(hi - lo, 1e-3)
    return np.c_[around, out]


def main(knee_folder, body_zip, cache=None):
    cache = pathlib.Path(cache) if cache else None
    body = Body(body_zip)
    if cache and cache.exists():
        knee, below, bones, report = pickle.loads(cache.read_bytes())
    else:
        knee = {k: clean(*knee_mesh(f'{knee_folder}/{f}.vtk')) for k, f in KNEE.items()}
        leg = {k: clean(*body.mesh('Left ' + k)) for k in ('femur', 'tibia', 'fibula', 'patella')}
        upper, below, size, report = lay(knee, leg)
        report['size'] = size
        for mesh in knee.values():
            mesh.apply_transform(upper)
        for k in ('tibia', 'fibula'):
            leg[k].apply_transform(below)
        bones = {}
        for k in ('femur', 'tibia', 'fibula'):
            lo, hi = knee[k].bounds[:, 1]
            bones[k] = join(knee[k], leg[k], *((hi - 34, hi - 4) if k == 'femur' else (lo + 20, lo + 3)))
        report['oldCap'] = leg['patella'].bounds.mean(0)
        if cache:
            cache.write_bytes(pickle.dumps((knee, below, bones, report)))

    cap_shift = knee['patella'].bounds.mean(0) - report['oldCap']
    plateau = knee['tibia'].vertices
    top = plateau[plateau[:, 1] > np.quantile(plateau[:, 1], 0.9)]
    origin = np.array([top[:, 0].mean(), np.quantile(plateau[:, 1], 0.97), plateau[:, 2].mean()])
    out = Writer(origin)

    # Bones joined at the knee: two pieces that share their normals at the seam.
    whole = {}
    for k, budget in (('femur', 15000), ('tibia', 12000), ('fibula', 4000)):
        dense, far = bones[k]
        near = simplify(dense, budget)
        # A hair of overlap: none leaves cracks in solid bone, more shows as a line in glass.
        plane = far.bounds[0][1] if k == 'femur' else far.bounds[1][1]
        for piece in (near, far):
            rim = edge(piece)
            past = 0 if piece is far else 0.2 if k == 'femur' else -0.2
            piece.vertices[rim[np.abs(piece.vertices[rim, 1] - plane) < 0.7], 1] = plane + past
        mesh = trimesh.util.concatenate([near, far])
        normals = np.vstack([near.vertex_normals, far.vertex_normals])
        # Both sides of the seam take their shading from the same fine surface.
        seam = far.bounds[0][1] if k == 'femur' else far.bounds[1][1]
        close = np.abs(mesh.vertices[:, 1] - seam) < 6
        d, i = cKDTree(dense.vertices).query(mesh.vertices[close], k=24)
        mean = (dense.vertex_normals[i] * np.exp(-(d / 2.5) ** 2)[..., None]).sum(1)
        normals[close] = mean / np.linalg.norm(mean, axis=1)[:, None]
        whole[k] = mesh
        out.add(k, mesh, only(k, len(mesh.vertices)), 'bone', 'both', normals=normals)
    cap = simplify(smooth(knee['patella'], 6), 4500)
    whole['patella'] = cap
    out.add('patella', cap, only('patella', len(cap.vertices)), 'bone', 'knee')

    def load(names):
        parts = [clean(*body.mesh(n)) for n in names]
        return trimesh.util.concatenate(parts) if len(parts) > 1 else parts[0]

    for name, names, segment, budget in BONES:
        mesh = simplify(load(names), budget)
        if segment != 'pelvis':
            mesh.apply_transform(below)
        whole[name] = mesh
        out.add(name, mesh, only(segment, len(mesh.vertices)), 'bone', 'leg')

    for name, segment, budget in KNEE_PARTS:
        whole_part = mend(knee[name], 2.8, 0.55) if 'Meniscus' in name else knee[name]
        mesh = simplify(smooth(whole_part, 4), budget)
        extra = meniscus_map(mesh) if 'Meniscus' in name else None
        out.add(name, mesh, only(segment, len(mesh.vertices)), 'joint', 'knee', extra)

    muscles = {}
    for name, names, kind, budget in MUSCLES:
        mesh = load(names)
        if name == 'vastusIntermedius':
            # It ends on the upper edge of the kneecap. The mesh ran on behind it.
            mesh = mesh.slice_plane([0, report['oldCap'][1] + 8, 0], [0, 1, 0])
        if name == 'rectusFemoris':
            # Below the kneecap this mesh is the patellar tendon. The scanned one is used.
            mesh = mesh.slice_plane([0, report['oldCap'][1] + 12, 0], [0, 1, 0])
        if name in ('vastusLateralis', 'vastusMedialis'):
            mesh = mesh.slice_plane([0, report['oldCap'][1] - 4, 0], [0, 1, 0])
        mesh = simplify(mesh, budget)
        w = follow(kind, mesh.vertices)
        thin = tendon(mesh, 8.0)
        if name in ('achilles', 'iliotibialBand'):
            thin = np.ones(len(mesh.vertices))
        if name in ('glutes', 'adductors', 'tensorFasciae', 'footMuscles', 'popliteus', 'sartorius'):
            thin = np.zeros(len(mesh.vertices))
        y = mesh.vertices[:, 1]
        if name == 'rectusFemoris':
            thin = np.maximum(thin, ramp(478, 440, y))
        if name in ('toeExtensors', 'toeFlexors', 'fibularis', 'tibialisAnterior', 'tibialisPosterior'):
            thin = ramp(130, 60, y)
        if name in ('gastrocMedial', 'gastrocLateral'):
            thin = ramp(168, 138, y)
        if name == 'soleus':
            thin = ramp(90, 50, y)
        mesh.vertices = settle(mesh.vertices, w, below, cap_shift)
        muscles[name] = (mesh, w)
        out.add(name, mesh, w, 'muscle', 'leg', np.c_[thin, np.zeros(len(thin))])

    skin = load(['Skin'])
    # Cut at mid thigh, left side only.
    skin = skin.slice_plane([0, 684, 0], [0, -1, 0]).slice_plane([1, 0, 0], [1, 0, 0])
    skin = max(skin.split(only_watertight=False), key=lambda m: len(m.faces))
    skin = simplify(skin, 14000)
    w = follow('skin', skin.vertices)
    skin.vertices = settle(skin.vertices, w, below, cap_shift * 0.6)
    skin = smooth(skin, 6)
    skin.vertices += skin.vertex_normals * 1.6
    # The other thigh left a notch in the upper edge. Pulling the edge level closes it.
    rim = edge(skin)
    level = origin[1] + 303
    skin.vertices[rim, 1] = np.maximum(skin.vertices[rim, 1], level)
    out.add('skin', skin, w, 'skin', 'leg')

    marks, ropes = landmarks(knee, whole, muscles, origin)
    OUT.mkdir(exist_ok=True)
    (OUT / 'leg.bin').write_bytes(out.blob)
    head = {'unit': 'cm', 'bytes': len(out.blob), 'segments': SEGMENTS, 'marks': marks, 'ropes': ropes, 'parts': out.parts}
    (OUT / 'leg.json').write_text(json.dumps(head, separators=(',', ':')), encoding='utf8')
    print('triangles', sum(p['triangles'] for p in out.parts), 'bytes', len(out.blob), 'json', (OUT / 'leg.json').stat().st_size)
    print({k: tuple(round(float(x), 2) for x in np.ravel(v)[:3]) for k, v in report.items()})
    return whole


def landmarks(knee, bones, muscles, origin):
    femur, tibia, fibula, talus = bones['femur'], bones['tibia'], bones['fibula'], bones['talus']
    F, T, B, A = Bone(femur), Bone(tibia), Bone(fibula), Bone(talus)
    heel, cap = Bone(bones['calcaneus']), Bone(bones['patella'])
    mid = (femur.bounds[0][0] + femur.vertices[femur.vertices[:, 1] < 420][:, 0].max()) / 2

    # The knee bends about the centers of its two rear condyles.
    low = femur.vertices[femur.vertices[:, 1] < 420]
    split = np.median(low[:, 0])
    back = low[low[:, 2] < np.quantile(low[:, 2], 0.45)]
    inner, r1 = ball(back[(back[:, 0] < split - 8) & (back[:, 1] < 402)])
    outer, r2 = ball(back[(back[:, 0] > split + 8) & (back[:, 1] < 402)])
    axis = (outer - inner) / np.linalg.norm(outer - inner)

    # The kneecap rides the groove at the front of the femur.
    c = knee['femoralCartilage'].vertices
    front = c[(np.abs(c[:, 0] - split) < 5) & (c[:, 2] > (inner[2] + outer[2]) / 2 + 8)]
    gy, gz, gr = ring(front[:, 1], front[:, 2])

    head = femur.vertices[femur.vertices[:, 1] > femur.bounds[1][1] - 34]
    head = head[head[:, 0] < head[:, 0].min() + 40]
    hip, hr = ball(head)

    lateral_tip = fibula.vertices[np.argmin(fibula.vertices[:, 1])]
    t = tibia.vertices[(tibia.vertices[:, 1] < tibia.bounds[0][1] + 40)]
    medial_tip = t[np.argmin(t[:, 1])]
    middle_x = talus.bounds[:, 0].mean()
    dome = talus.vertices[(np.abs(talus.vertices[:, 0] - middle_x) < 7) & (talus.vertices[:, 1] > talus.bounds[1][1] - 11) & (talus.vertices[:, 2] < talus.bounds.mean(0)[2] + 6)]
    ay, az, ar = ring(dome[:, 1], dome[:, 2])
    ankle_axis = (lateral_tip - medial_tip) / np.linalg.norm(lateral_tip - medial_tip)
    ankle_center = np.array([middle_x, ay, az])
    # The hinge line runs through the dome's center, tilted like the two malleoli.
    print('knee balls', r1, r2, 'axis', axis.round(3), 'groove r', gr, 'hip r', hr, 'dome r', ar, 'ankle axis', ankle_axis.round(3))

    ropes = {}
    N = 15

    def keep(name, shape, a, b, source, soft=(0.1, 0.9), weights=None):
        centers, u, v, radius = shape
        if weights is None:
            k = np.clip((np.linspace(0, 1, len(centers)) - soft[0]) / (soft[1] - soft[0]), 0, 1)
            weights = np.zeros((len(centers), 7))
            weights[:, S[a]] += 1 - k
            weights[:, S[b]] += k
        ropes[name] = {
            'slices': len(centers), 'spokes': SPOKES, 'from': a, 'to': b, 'source': source,
            'center': [round(float(x), 3) for x in ((centers - origin) / 10).ravel()],
            'u': [round(float(x), 3) for x in u.ravel()], 'v': [round(float(x), 3) for x in v.ravel()],
            'radius': [round(float(x) / 10, 3) for x in radius.ravel()],
            'weights': [round(float(x), 3) for x in weights.ravel()],
        }
        return centers

    keep('acl', scanned(knee['acl'], N, trim=0.01), 'femur', 'tibia', 'scan')
    keep('pcl', scanned(knee['pcl'], N, trim=0.01), 'femur', 'tibia', 'scan')
    # The scan stops 2.3 cm below the joint. LaPrade 2007: the superficial MCL holds on 61.2 mm
    # below it, so the rest is drawn down the inner face of the shin bone.
    upper = scanned(knee['mcl'], N, trim=0.005)
    inner_face = T.pick(lambda p: -p[:, 0], lambda p: np.abs(p[:, 1] - (origin[1] - 61.2)) < 1.5)
    shape, scan = longer(upper, inner_face, T)
    k = np.clip((np.arange(len(shape[0])) / (scan - 1) - 0.1) / 0.8, 0, 1)
    weights = np.zeros((len(k), 7))
    weights[:, S['femur']], weights[:, S['tibia']] = 1 - k, k
    keep('mcl', shape, 'femur', 'tibia', 'part', weights=weights)
    keep('lcl', scanned(knee['lcl'], N, trim=0.005), 'femur', 'fibula', 'scan')
    strap = keep('patellarTendon', scanned(knee['patellarTendon'], N + 4, trim=0.02), 'patella', 'tibia', 'scan', (0.16, 0.86))

    # Attachment points measured from the bone landmarks the papers use.
    def along(bone, tip, up, side, where):
        """A point `up` mm above a tip, on the edge that `side` scores highest."""
        near = bone.p[(np.abs(bone.p[:, 1] - (tip[1] + up)) < 1.6) & where(bone.p)]
        return near[np.argmax(near @ np.asarray(side, float))]

    low_fibula = lambda p: p[:, 1] < lateral_tip[1] + 45
    ankle_bones = Bone(talus, bones['calcaneus'], fibula, tibia)
    # Clanton 2014: ATFL 13.8 mm above the tip on the front edge of the fibula.
    a0 = along(B, lateral_tip, 13.8, [0.25, 0, 1], low_fibula)
    # Golano 2010: forward and inward to the talar body, just in front of the facet for the
    # fibula, and almost level with the ankle in neutral.
    a1 = A.snap(a0 + np.array([-13, -1, 14.5]))
    keep('atfl', drawn(a0, a1, 11, 4.2, 1.3, ankle_bones), 'fibula', 'talus', 'drawn')
    # Clanton 2014: CFL 5.3 mm above the tip, front edge, down and back to the heel bone.
    c0 = along(B, lateral_tip, 5.3, [0.3, 0, 0.8], low_fibula)
    side = heel.p[heel.p[:, 0] > heel.p[:, 0].mean()]
    c1 = heel.snap([side[:, 0].max(), lateral_tip[1] - 17, lateral_tip[2] - 13])
    keep('cfl', drawn(c0, c1, 11, 3.2, 1.7, ankle_bones), 'fibula', 'foot', 'drawn')
    # Golano 2010: PTFL from the inner fossa of the fibula to the back outer talus.
    p0 = along(B, lateral_tip, 11, [-1, 0, -0.9], low_fibula)
    p1 = A.pick(lambda p: -p[:, 2] + 0.35 * p[:, 0] + 0.1 * p[:, 1])
    keep('ptfl', drawn(p0, p1, 11, 3.0, 1.6, ankle_bones), 'fibula', 'talus', 'drawn')

    # Syndesmosis: from the front and back corners of the tibia down to the fibula.
    floor_y = ay + ar
    near = lambda p: (p[:, 1] < floor_y + 24)
    corner = T.pick(lambda p: p[:, 0] + 0.9 * p[:, 2], lambda p: near(p) & (p[:, 1] > floor_y + 3))
    s0 = T.snap(corner + np.array([-5, 6, 0]))
    s1 = along(B, lateral_tip, 24, [0.0, 0, 1], low_fibula)
    keep('aitfl', drawn(s0, s1, 11, 6.0, 1.5, ankle_bones), 'tibia', 'fibula', 'drawn')
    rear = T.pick(lambda p: p[:, 0] - 0.9 * p[:, 2], lambda p: near(p) & (p[:, 1] > floor_y + 3))
    q0 = T.snap(rear + np.array([-4, 7, 0]))
    q1 = along(B, lateral_tip, 23, [-0.2, 0, -1], low_fibula)
    keep('pitfl', drawn(q0, q1, 11, 6.0, 1.7, ankle_bones), 'tibia', 'fibula', 'drawn')

    # Deltoid: three bands from the medial malleolus.
    nav = Bone(bones['navicular'])
    nose = nav.pick(lambda p: -p[:, 0] + 0.2 * p[:, 2])
    shelf = heel.pick(lambda p: -p[:, 0] + 0.6 * p[:, 1] + 0.2 * p[:, 2])
    rear_talus = A.pick(lambda p: -p[:, 0] * 0.8 - p[:, 2])
    around = Bone(talus, bones['calcaneus'], bones['navicular'], tibia)
    m = medial_tip
    inner_side = lambda p: p[:, 1] < m[1] + 30
    keep('deltoidFront', drawn(along(T, m, 5, [-0.5, 0, 1], inner_side), nose, 11, 3.4, 1.3, around, 6), 'tibia', 'foot', 'drawn')
    keep('deltoidMiddle', drawn(along(T, m, 2.5, [-1, 0, 0], inner_side), shelf, 11, 4.0, 1.5, around, 6), 'tibia', 'foot', 'drawn')
    keep('deltoidBack', drawn(along(T, m, 5, [-0.4, 0, -1], inner_side), rear_talus, 11, 3.8, 1.8, around, 4.6), 'tibia', 'talus', 'drawn')

    # MPFL: from just above the inner epicondyle to the upper inner edge of the kneecap.
    bump = F.pick(lambda p: -p[:, 0], lambda p: p[:, 1] < 440)
    f0 = F.snap(bump + np.array([0, 7, -3]))
    y = cap.p[:, 1]
    f1 = cap.pick(lambda p: -p[:, 0] - 0.12 * np.abs(p[:, 1] - np.quantile(y, 0.7)))
    keep('mpfl', drawn(f0, f1, 13, 5.0, 1.0, Bone(femur, bones['patella']), 8.5), 'femur', 'patella', 'drawn')

    # Muscles and the Achilles that can tear: fibers follow the same bones as the mesh.
    def muscle(name, slices, trim=0.01, window=None):
        mesh, w = muscles[name]
        shape = scanned(mesh, slices, trim=trim, window=window)
        _, i = cKDTree(mesh.vertices).query(shape[0], k=24)
        keep(name, shape, SEGMENTS[int(w[i[0]].mean(0).argmax())], SEGMENTS[int(w[i[-1]].mean(0).argmax())], 'scan', weights=w[i].mean(1))
        return shape[0]

    muscle('achilles', 21)
    muscle('bicepsFemoris', 27)
    muscle('rectusFemoris', 27)
    muscle('gastrocMedial', 23)

    foot = np.vstack([bones[k].vertices for k in ('calcaneus', 'metatarsals', 'fifthMetatarsal', 'toes')])
    fifth = bones['fifthMetatarsal'].vertices
    base = fifth[np.argmin(fifth[:, 2])]
    tip5 = fifth[np.argmax(fifth[:, 2])]
    shin_edge = T.pick(lambda p: -p[:, 0], lambda p: np.abs(p[:, 1] - (floor_y + 110)) < 8)
    out = lambda p: [round(float(x), 4) for x in (np.asarray(p) - origin) / 10]
    marks = {
        'jointLine': [0, 0, 0], 'kneeCenter': out((inner + outer) / 2), 'kneeAxis': [round(float(x), 5) for x in axis],
        'innerCondyle': out(inner), 'outerCondyle': out(outer), 'grooveCenter': out([split, gy, gz]), 'grooveRadius': round(gr / 10, 3), 'hip': out(hip),
        'patellaCenter': out(bones['patella'].bounds.mean(0)), 'patellaTip': out(strap[2]), 'tuberosity': out(strap[-2]),
        'patellaTop': out(cap.pick(lambda p: p[:, 1])), 'patellaLow': out(cap.pick(lambda p: -p[:, 1])),
        'fibulaHead': out(B.pick(lambda p: p[:, 1])), 'lateralMalleolus': out(lateral_tip), 'medialMalleolus': out(medial_tip),
        'ankleCenter': out(ankle_center), 'ankleAxis': [round(float(x), 5) for x in ankle_axis],
        'subtalarCenter': out([middle_x, talus.bounds[0][1], talus.bounds.mean(0)[2]]), 'subtalarAxis': [-0.24, 0.5, 0.83],
        'sole': out([foot[:, 0].mean(), foot[:, 1].min(), heel.p[:, 2].mean() + 40]),
        'heelBack': out(heel.pick(lambda p: -p[:, 2])), 'fifthBase': out(base), 'fifthTip': out(tip5),
        'shinEdge': out(shin_edge), 'epicondyleInner': out(bump), 'epicondyleOuter': out(F.pick(lambda p: p[:, 0], lambda p: p[:, 1] < 440)),
        'plafond': out([middle_x, floor_y, az]),
    }
    print(json.dumps(marks))
    return marks, ropes


if __name__ == '__main__':
    main(*sys.argv[1:4])
