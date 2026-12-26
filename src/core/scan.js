// Reads data/leg.bin. Positions are 16-bit steps inside each part's box,
// normals are folded into two bytes.

/** @param entry one item of leg.json parts */
export function unpack(entry, buffer) {
  const n = entry.vertices;
  const packed = new Uint16Array(buffer, entry.position, n * 3);
  const position = new Float32Array(n * 3);
  for (let i = 0; i < position.length; i++) {
    const k = i % 3;
    position[i] = entry.low[k] + (packed[i] / 65535) * (entry.high[k] - entry.low[k]);
  }
  const folded = new Int8Array(buffer, entry.normal, n * 2);
  const normal = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = folded[i * 2] / 127;
    let y = folded[i * 2 + 1] / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1)];
    const size = Math.hypot(x, y, z) || 1;
    normal[i * 3] = x / size; normal[i * 3 + 1] = y / size; normal[i * 3 + 2] = z / size;
  }
  const Index = n < 65536 ? Uint16Array : Uint32Array;
  return {
    position,
    normal,
    bone: new Uint8Array(buffer, entry.bone, n * 4),
    weight: new Uint8Array(buffer, entry.weight, n * 4),
    extra: new Uint8Array(buffer, entry.extra, n * 2),
    index: new Index(buffer, entry.index, entry.triangles * 3),
  };
}
