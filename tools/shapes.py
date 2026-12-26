"""Geometry helpers: clean, fit, blend, simplify."""
import fast_simplification
import numpy as np
import trimesh
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from skimage import measure


def clean(points, faces, keep_all=False):
    mesh = trimesh.Trimesh(points, faces, process=True)
    mesh.merge_vertices()
    mesh.update_faces(mesh.nondegenerate_faces())
    if not keep_all:
        parts = mesh.split(only_watertight=False)
        if len(parts) > 1:
            big = max(len(p.faces) for p in parts)
            mesh = trimesh.util.concatenate([p for p in parts if len(p.faces) > big * 0.05])
    mesh.remove_unreferenced_vertices()
    return mesh


def simplify(mesh, faces):
    if len(mesh.faces) <= faces:
        return mesh
    p, f = fast_simplification.simplify(mesh.vertices.astype(np.float32), mesh.faces.astype(np.int32), target_count=faces)
    return trimesh.Trimesh(p, f, process=False)


def smooth(mesh, rounds=8):
    out = mesh.copy()
    trimesh.smoothing.filter_taubin(out, lamb=0.5, nu=0.53, iterations=rounds)
    return out


def fit(source, target, rounds=60, scale=True, trim=0.8, start=None):
    """Similarity transform (4x4) that lays source points on target points."""
    m = np.eye(4) if start is None else start.copy()
    tree = cKDTree(target)
    for _ in range(rounds):
        moved = source @ m[:3, :3].T + m[:3, 3]
        d, i = tree.query(moved)
        ok = d <= np.quantile(d, trim)
        a, b = moved[ok], target[i[ok]]
        ca, cb = a.mean(0), b.mean(0)
        u, s, vt = np.linalg.svd((a - ca).T @ (b - cb))
        flip = np.diag([1, 1, np.sign(np.linalg.det(vt.T @ u.T))])
        r = vt.T @ flip @ u.T
        k = (s * np.diag(flip)).sum() / ((a - ca) ** 2).sum() if scale else 1.0
        step = np.eye(4)
        step[:3, :3] = k * r
        step[:3, 3] = cb - k * r @ ca
        m = step @ m
    moved = source @ m[:3, :3].T + m[:3, 3]
    d = tree.query(moved)[0]
    return m, float(np.median(d)), float(np.quantile(d, 0.9))


def carry(points, m):
    return points @ m[:3, :3].T + m[:3, 3]


def distance(mesh, grid, dense=120000):
    """Signed distance, negative inside. Sampled finely enough for coarse meshes."""
    p, f = trimesh.sample.sample_surface_even(mesh, dense, seed=1)
    n = mesh.face_normals[f]
    d, i = cKDTree(p).query(grid, k=6, workers=-1)
    side = np.einsum('ijk,ijk->ij', grid[:, None] - p[i], n[i]) / (d + 1e-6)
    return d[:, 0] * np.where((side * np.exp(-(d - d[:, :1]))).sum(1) < 0, -1, 1)


def lattice(low, high, step):
    axes = [np.arange(a, b + step, step) for a, b in zip(low, high)]
    shape = [len(a) for a in axes]
    return np.stack(np.meshgrid(*axes, indexing='ij'), -1).reshape(-1, 3), shape


def surface(field, shape, low, step, blur=0.0):
    f = field.reshape(shape)
    if blur:
        f = gaussian_filter(f, blur)
    v, t, _, _ = measure.marching_cubes(f, 0.0)
    return outward(trimesh.Trimesh(v * step + low, t, process=True))


def mend(mesh, gap, grow, step=0.5):
    """Closes slits and nicks narrower than twice `gap`, then grows by `grow`.

    A thin sheet on an MRI breaks up where it is thinner than a slice."""
    grid, shape = lattice(mesh.bounds[0] - gap - 3, mesh.bounds[1] + gap + 3, step)
    low = grid[0]
    wide = surface(distance(mesh, grid) - gap, shape, low, step)
    out = surface(distance(wide, grid) + gap - grow, shape, low, step, blur=0.8)
    return max(out.split(only_watertight=False), key=lambda m: len(m.faces))


def outward(mesh):
    """Faces wound so that normals point out."""
    if mesh.volume < 0:
        mesh.invert()
    return mesh
