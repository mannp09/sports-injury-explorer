"""Ligaments and tendons as a stack of outlines, so the page can lay fibers
inside them. `scanned` reads the outline off a mesh. `drawn` builds a band
between two attachment points and lifts it clear of the bone."""
import numpy as np

SPOKES = 12


def frame(centers, side):
    tangent = np.gradient(centers, axis=0)
    tangent /= np.linalg.norm(tangent, axis=1)[:, None]
    u = side - (tangent @ side)[:, None] * tangent if side.ndim == 1 else side - (tangent * side).sum(1)[:, None] * tangent
    u /= np.linalg.norm(u, axis=1)[:, None]
    return u, np.cross(tangent, u)


def scanned(mesh, slices, axis=None, trim=0.0, window=None):
    points = mesh.vertices
    if window is not None:
        points = points[window(points)]
    middle = points.mean(0)
    if axis is None:
        axis = np.linalg.svd(points - middle, full_matrices=False)[2][0]
    axis = np.asarray(axis, float) / np.linalg.norm(axis)
    if axis[1] > 0:
        axis = -axis  # from the upper bone to the lower one
    along = (points - middle) @ axis
    low, high = np.quantile(along, trim), np.quantile(along, 1 - trim)
    stops = np.linspace(low, high, slices)
    half = (high - low) / (slices - 1) * 0.9
    centers = np.array([points[np.abs(along - s) <= half].mean(0) for s in stops])
    for _ in range(2):
        centers[1:-1] = (centers[:-2] + 2 * centers[1:-1] + centers[2:]) / 4
    spread = points - middle - np.outer(along, axis)
    side = np.linalg.svd(spread[::7], full_matrices=False)[2][0]
    u, v = frame(centers, side)
    radius = np.zeros((slices, SPOKES))
    for i, s in enumerate(stops):
        near = points[np.abs(along - s) <= half] - centers[i]
        a = np.arctan2(near @ v[i], near @ u[i])
        r = np.hypot(near @ v[i], near @ u[i])
        for k in range(SPOKES):
            gap = np.abs((a - 2 * np.pi * k / SPOKES + np.pi) % (2 * np.pi) - np.pi)
            hit = r[gap < np.pi / SPOKES * 1.6]
            radius[i, k] = np.quantile(hit, 0.8) if len(hit) > 3 else np.nan
        row = radius[i]
        ok = ~np.isnan(row)
        idx = np.arange(SPOKES)
        radius[i] = np.interp(idx, idx[ok], row[ok], period=SPOKES) if ok.any() else 1.0
    for _ in range(2):
        radius[1:-1] = (radius[:-2] + 2 * radius[1:-1] + radius[2:]) / 4
    return centers, u, v, radius


def eased(path):
    """The nearest gentle curve with the same two ends: a taut band has no kinks."""
    t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    t = t / t[-1]
    line = path[0] * (1 - t)[:, None] + path[-1] * t[:, None]
    basis = np.stack([t * (1 - t), t * (1 - t) * (2 * t - 1)], 1)
    bend = np.linalg.lstsq(basis, path - line, rcond=None)[0]
    s = np.linspace(0, 1, len(path))
    even = np.stack([s * (1 - s), s * (1 - s) * (2 * s - 1)], 1)
    return path[0] * (1 - s)[:, None] + path[-1] * s[:, None] + even @ bend


def drawn(start, end, slices, width, thick, solid, width_end=None, bow=0.0):
    """solid(points) -> (signed distance to bone, outward normal)."""
    t = np.linspace(0, 1, slices)[:, None]
    centers = start * (1 - t) + end * t
    for _ in range(24):
        d, n = solid(centers)
        want = thick * 0.8 + bow * np.sin(np.pi * t[:, 0])
        push = np.clip(want - d, 0, None)
        push[0] = push[-1] = 0
        centers = centers + n * push[:, None] * 0.6
        centers[1:-1] = (centers[:-2] + 2 * centers[1:-1] + centers[2:]) / 4
        centers[0], centers[-1] = start, end
    centers = eased(centers)
    _, n = solid(centers)
    for _ in range(12):
        n = np.vstack([n[:1] + n[1:2], n[:-2] + 2 * n[1:-1] + n[2:], n[-2:-1] + n[-1:]])
        n /= np.linalg.norm(n, axis=1)[:, None]
    tangent = np.gradient(centers, axis=0)
    side = np.cross(tangent, n)
    u, v = frame(centers, side / np.linalg.norm(side, axis=1)[:, None])
    angle = np.arange(SPOKES) * 2 * np.pi / SPOKES
    w = np.linspace(width, width_end or width, slices)
    radius = np.array([1 / np.sqrt((np.cos(angle) / a) ** 2 + (np.sin(angle) / thick) ** 2) for a in w])
    return centers, u, v, radius


def longer(shape, end, solid):
    """Carries a scanned band on to a point its scan did not reach. Returns the new
    band and how many of its slices are still the scanned ones."""
    centers, u, v, radius = shape
    kept = len(centers) - 1  # the last slice is where the scan peters out
    step = np.linalg.norm(np.diff(centers, axis=0), axis=1).mean()
    start = centers[kept - 1]
    count = int(round(np.linalg.norm(end - start) / step)) + 1
    more = drawn(start, end, count, 4.0, 1.3, solid)[0]
    path = np.vstack([centers[:kept], more[1:]])
    for i in range(kept - 2, kept + 2):
        path[i] = (path[i - 1] + 2 * path[i] + path[i + 1]) / 4
    side = np.vstack([u[:kept], np.repeat(u[kept - 1:kept], len(path) - kept, axis=0)])
    a, b = frame(path, side)
    taper = np.linspace(1, 0.8, len(path) - kept)[:, None]
    return (path, a, b, np.vstack([radius[:kept], radius[kept - 2] * taper])), kept
