"""Readers for the two public anatomy sets. Both come out as millimeters in one
frame for a LEFT leg: x outward (lateral), y up, z forward (anterior)."""
import re
import zipfile

import numpy as np


def knee_mesh(path):
    """SPL Knee Atlas: binary VTK 4 polydata, right-anterior-superior axes."""
    data = open(path, 'rb').read()
    at = data.index(b'POINTS')
    end = data.index(b'\n', at)
    count = int(data[at:end].split()[1])
    kind = '>f4' if data[at:end].split()[2] == b'float' else '>f8'
    points = np.frombuffer(data, kind, count * 3, end + 1).reshape(-1, 3).astype(float)
    after = end + 1 + count * 3 * int(kind[-1])
    found = [i for i in (data.find(b'POLYGONS', after), data.find(b'TRIANGLE_STRIPS', after)) if i > 0]
    head = min(found)
    line = data.index(b'\n', head)
    word, _, size = data[head:line].split()
    cells = np.frombuffer(data, '>i4', int(size), line + 1).astype(int)
    faces = []
    i = 0
    while i < len(cells):
        n = cells[i]
        c = cells[i + 1:i + 1 + n]
        if word == b'POLYGONS':
            faces += [(c[0], c[a], c[a + 1]) for a in range(1, n - 1)]
        else:
            faces += [(c[a], c[a + 1], c[a + 2]) if a % 2 == 0 else (c[a + 1], c[a], c[a + 2]) for a in range(n - 2)]
        i += n + 1
    # right -> -lateral (this is a left knee), superior -> up, anterior -> forward.
    # A turn, not a mirror: the determinant is +1.
    points = np.stack([-points[:, 0], points[:, 2], points[:, 1]], 1)
    return points, np.array(faces)


class Body:
    """BodyParts3D 4.0: one OBJ per part, left-posterior-superior axes."""

    def __init__(self, path):
        self.zip = zipfile.ZipFile(path)
        self.names = {}
        for info in self.zip.infolist():
            if not info.filename.endswith('.obj'):
                continue
            with self.zip.open(info) as f:
                head = f.read(1500).decode('utf8', 'replace')
            name = re.search(r'English name\s*:\s*(.*)', head)
            if name:
                self.names.setdefault(name[1].strip(), []).append(info.filename)

    def mesh(self, name):
        parts = [self._read(f) for f in self.names[name]]
        shift = np.cumsum([0] + [len(p) for p, _ in parts])
        return np.vstack([p for p, _ in parts]), np.vstack([f + s for (_, f), s in zip(parts, shift)])

    def _read(self, filename):
        points, faces = [], []
        for line in self.zip.read(filename).decode('utf8', 'replace').splitlines():
            if line.startswith('v '):
                points.append([float(v) for v in line.split()[1:4]])
            elif line.startswith('f '):
                c = [int(v.split('/')[0]) - 1 for v in line.split()[1:]]
                faces += [(c[0], c[a], c[a + 1]) for a in range(1, len(c) - 1)]
        points = np.array(points)
        # left -> lateral, superior -> up, posterior -> -forward. Also a turn.
        return np.stack([points[:, 0], points[:, 2], -points[:, 1]], 1), np.array(faces)
