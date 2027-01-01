// Paints a picture taken by core/scanner.js. Nothing here is a photograph: the
// outlines come from the leg, and the greys from the table below.

import { expose, holder } from '../core/scanner.js';
import { apply, invert } from '../core/rigid.js';
import { fromPicture } from '../core/section.js';

/**
 * How bright each tissue is, 0 to 255.
 * "Fat" is a scan where fat shines, so marrow is bright. "Fluid" has the fat turned down, so water shines.
 */
const GREYS = {
  fat: { fat: 196, skin: 120, muscle: 84, bone: 170, cortex: 10, cartilage: 116, meniscus: 14, ligament: 26, tendon: 16, fluid: 128, grain: 13, streak: 62 },
  fluid: { fat: 58, skin: 92, muscle: 96, bone: 72, cortex: 6, cartilage: 150, meniscus: 12, ligament: 20, tendon: 12, fluid: 246, grain: 11, streak: 10 },
};
const COLORS = { fat: '#d9b778', skin: '#c98f6d', muscle: '#8e2f27', bone: '#e6d6b8', cortex: '#f7f0df', cartilage: '#9fc4d2', meniscus: '#f4f1e6', ligament: '#f6e7c8', tendon: '#efe3c9', fluid: 'rgb(216 38 26)' };
const TENDONS = ['achilles', 'iliotibialBand'];

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const SHAFTS = { femur: [5.5, 15, 200, 201], tibia: [-5, -14, -29, -36], fibula: [-4, -9, -33, -38] };
/** The hard shell of a long bone is thick along the shaft and thin near the joints. */
const shell = (id, y) => {
  const s = SHAFTS[id];
  if (!s) return 0.09;
  const [a, b, c, d] = s;
  const k = a > 0 ? smooth(a, b, y) : smooth(-a, -b, -y) * (1 - smooth(-c, -d, -y));
  return 0.09 + (id === 'fibula' ? 0.16 : 0.42) * k;
};

function trace(ctx, loops) {
  ctx.beginPath();
  for (const { points } of loops) {
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
  }
}

/** Sets the canvas to centimeters, with the middle of the picture at 0, 0 and up as up. */
function measure(ctx, { size }, width, height) {
  ctx.setTransform(width / size[0], 0, 0, -height / size[1], width / 2, height / 2);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

const scratch = {};
const spare = (name, width, height) => {
  const canvas = (scratch[name] ??= document.createElement('canvas'));
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return ctx;
};

/** @param tones 'fat', 'fluid' or 'color' */
export function paint(canvas, picture, tones) {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  if (picture.kind === 'X-ray') return develop(ctx, picture, width, height);
  if (tones === 'color') {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return draw(ctx, picture, width, height, (tissue) => COLORS[tissue], true);
  }
  // Red holds the brightness, green how much the tissue is streaked.
  const table = GREYS[tones];
  const flat = spare('flat', width, height);
  const streaky = { muscle: 255, fat: 26, bone: 60 };
  draw(flat, picture, width, height, (tissue, more = 0) => `rgb(${Math.min(255, table[tissue] + more)} ${streaky[tissue] ?? 0} 0)`);
  const image = flat.getImageData(0, 0, width, height);
  const d = image.data;
  const unit = width / picture.frame.size[0];
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += 4) {
      let v = d[i];
      const streaks = d[i + 1] / 255;
      if (streaks > 0.02) v += streaks * table.streak * Math.max(0, wave(x / unit, y / unit) - 0.58) * 2.4 - streaks * 8;
      v += (hash(x, y) - 0.5) * table.grain * (0.6 + v / 255);
      d[i] = d[i + 1] = d[i + 2] = v < 3 ? 3 : v;
      d[i + 3] = 255;
    }
  }
  flat.putImageData(image, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Laid over itself a hair to the side: a scanner never draws a perfectly sharp edge.
  const off = unit * 0.022;
  ctx.globalAlpha = 1;
  ctx.drawImage(flat.canvas, 0, 0);
  ctx.globalAlpha = 0.5;
  ctx.drawImage(flat.canvas, off, off);
  ctx.globalAlpha = 0.33;
  ctx.drawImage(flat.canvas, -off, off * 0.5);
  ctx.globalAlpha = 1;
}

function draw(ctx, picture, width, height, ink, color = false) {
  const { frame, parts, ropes, motions, shot } = picture;
  measure(ctx, frame, width, height);
  const pixel = frame.size[0] / width;
  const of = (layer) => parts.filter((p) => p.layer === layer);
  const [skin] = of('skin');
  ctx.save();
  if (skin) {
    trace(ctx, skin.loops);
    ctx.fillStyle = ink('fat');
    ctx.fill('evenodd');
    ctx.strokeStyle = ink('skin');
    ctx.lineWidth = 0.22;
    ctx.stroke();
    trace(ctx, skin.loops);
    ctx.clip('evenodd');
  }

  for (const { id, loops } of of('muscle')) {
    if (ropes.some((r) => r.id === id && r.kind === 'tendon' && r.torn)) continue; // drawn strand by strand below
    for (const loop of loops) {
      let cord = 0;
      for (let i = 0; i < loop.extra.length; i += 2) cord += loop.extra[i];
      cord /= loop.extra.length / 2;
      trace(ctx, [loop]);
      ctx.fillStyle = ink(TENDONS.includes(id) || cord > 0.55 ? 'tendon' : 'muscle');
      ctx.fill('evenodd');
      ctx.strokeStyle = ink('fat');
      ctx.lineWidth = color ? 0.05 : 0.09;
      ctx.stroke();
    }
  }

  // Fluid along the surface of a bone, drawn first so that only what stands out from under it shows.
  for (const { id, loops } of of('bone')) {
    if (color || shot.rim?.bone !== id) continue;
    const [x, y] = local(frame, apply(motions[holder(id)], shot.rim.at));
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, shot.rim.size, 0, 7);
    ctx.clip();
    trace(ctx, loops);
    ctx.strokeStyle = ink('fluid').replace(')', ' / 0.8)');
    ctx.lineWidth = 0.36;
    ctx.stroke();
    ctx.restore();
  }

  for (const { id, loops } of of('bone')) {
    trace(ctx, loops);
    ctx.save();
    ctx.clip('evenodd');
    ctx.fillStyle = ink('bone');
    ctx.fillRect(-50, -50, 100, 100);
    ctx.strokeStyle = ink('cortex');
    const back = invert(motions[holder(id)]);
    for (const { points: p } of loops) {
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        ctx.lineWidth = 2 * shell(id, apply(back, fromPicture(frame, [p[i], p[i + 1]]))[1]);
        ctx.beginPath();
        ctx.moveTo(p[j], p[j + 1]);
        ctx.lineTo(p[i], p[i + 1]);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  for (const { bone, at, size } of shot.bruises ?? []) {
    const part = parts.find((p) => p.id === bone);
    if (!part || color) continue;
    const spot = local(frame, apply(motions[holder(bone)], at));
    const reach = Math.sqrt(Math.max(0, size * size - spot[2] * spot[2]));
    if (!reach) continue;
    ctx.save();
    trace(ctx, part.loops);
    ctx.clip('evenodd');
    blot(ctx, spot, reach, ink('fluid'), 0.7);
    ctx.restore();
  }

  for (const { id, loops } of of('joint')) {
    trace(ctx, loops);
    ctx.fillStyle = ink(id.includes('Meniscus') ? 'meniscus' : 'cartilage');
    ctx.fill('evenodd');
    if (id.includes('Meniscus') && shot.meniscus && id.startsWith('medial')) split(ctx, loops, ink('fluid'));
  }

  for (const rope of ropes) {
    const { id, lines, thick, kind, torn, width: wide, gaps } = rope;
    if (!lines.length || (id === 'achilles' && !torn)) continue;
    // Blood and fluid fill the gap.
    const hole = gaps.length ? [0, 1].map((k) => gaps.reduce((sum, g) => sum + g[k], 0) / gaps.length) : null;
    if (kind === 'muscle') {
      if (hole) feather(ctx, parts.find((p) => p.id === id), hole, wide, ink('fluid'), torn);
      continue;
    }
    if (hole && !color) blot(ctx, hole, wide * (kind === 'tendon' ? 1.1 : 2.2), ink('fluid'), 0.85 * torn);
    ctx.strokeStyle = ink(kind === 'tendon' ? 'tendon' : 'ligament');
    ctx.lineWidth = Math.max(pixel, (color ? 2.8 : 1.8) * thick);
    ctx.beginPath();
    for (let i = 0; i < lines.length; i += 4) {
      ctx.moveTo(lines[i], lines[i + 1]);
      ctx.lineTo(lines[i + 2] + 0.001, lines[i + 3]);
    }
    ctx.stroke();
  }
  if (shot.sore) for (const { id, path } of ropes) if (id === shot.sore.rope) thicken(ctx, path, shot.sore, ink);
  ctx.restore();
}

/** A worn tendon is a spindle: thicker where it hurts, with a brighter middle. */
function thicken(ctx, path, { from, to, wide, amount }, ink) {
  const n = path.length / 2;
  const [a, b] = [Math.round(from * (n - 1)), Math.round(to * (n - 1))];
  for (const [tissue, share] of [['tendon', 1], ['fluid', 0.36]]) {
    ctx.strokeStyle = tissue === 'fluid' ? ink('fluid').replace(')', ' / 0.75)') : ink(tissue);
    for (let i = a; i < b; i++) {
      const bump = Math.sin((Math.PI * (i + 0.5 - a)) / (b - a));
      if (tissue === 'fluid' && bump < 0.45) continue;
      ctx.lineWidth = wide * share * (0.4 + bump * amount);
      ctx.beginPath();
      ctx.moveTo(path[i * 2], path[i * 2 + 1]);
      ctx.lineTo(path[i * 2 + 2], path[i * 2 + 3]);
      ctx.stroke();
    }
  }
}

const local = ({ center, right, up, normal }, p) => [right, up, normal].map((v) => v[0] * (p[0] - center[0]) + v[1] * (p[1] - center[1]) + v[2] * (p[2] - center[2]));

function blot(ctx, [x, y], reach, ink, strength) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, reach);
  const fade = (k) => ink.replace(')', ` / ${k})`);
  glow.addColorStop(0, fade(strength));
  glow.addColorStop(0.55, fade(strength * 0.7));
  glow.addColorStop(1, fade(0));
  ctx.fillStyle = glow;
  ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
}

/** A strain spreads between the muscle fibers, so its edge looks like a feather. */
function feather(ctx, part, [x, y], wide, ink, torn) {
  if (!part) return;
  ctx.save();
  trace(ctx, part.loops);
  ctx.clip('evenodd');
  blot(ctx, [x, y], wide * (0.8 + 0.7 * torn), ink, 0.3 + 0.45 * torn);
  for (let i = 0; i < 260; i++) {
    const [a, far, reach] = [hash(i, 1) * 6.283, wide * (0.7 + torn) * Math.sqrt(hash(i, 2)), wide * (0.03 + 0.07 * hash(i, 3))];
    blot(ctx, [x + Math.cos(a) * far, y + Math.sin(a) * far], reach, ink, (0.15 + 0.4 * torn) * (1 - far / (wide * (0.9 + torn))));
  }
  ctx.restore();
}

/** A tear along the length of the meniscus: a line from its top edge to its bottom edge. */
function split(ctx, loops, ink) {
  for (const { points: p, extra: e } of loops) {
    const ends = [];
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const [u, a, b] = [e[i], e[j + 1] - 0.74, e[i + 1] - 0.74];
      if (a > 0 === b > 0 || u < 0.36 || u > 0.92) continue;
      const t = a / (a - b);
      ends.push([p[j] + (p[i] - p[j]) * t, p[j + 1] + (p[i + 1] - p[j + 1]) * t]);
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    for (let i = 0; i + 1 < ends.length; i += 2) { ctx.moveTo(...ends[i]); ctx.lineTo(...ends[i + 1]); }
    ctx.stroke();
  }
}

/** Lights up one part in blue, over the picture. */
export function glow(canvas, picture, id) {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!id) return;
  if (picture.kind === 'X-ray') {
    const body = picture.bodies.find((b) => b.id === id);
    if (!body) return;
    const film = expose({ bodies: [body], frame: picture.frame }, width, height);
    const image = ctx.createImageData(width, height);
    for (let i = 0; i < film.length; i++) if (film[i] > 0.02) image.data.set([41, 151, 255, Math.min(150, 60 + film[i] * 40)], i * 4);
    ctx.putImageData(image, 0, 0);
    return;
  }
  measure(ctx, picture.frame, width, height);
  const part = picture.parts.find((p) => p.id === id);
  const rope = picture.ropes.find((r) => r.id === id && r.lines.length);
  if (part && !(rope?.torn && rope.kind === 'tendon')) {
    trace(ctx, part.loops);
    ctx.fillStyle = 'rgb(41 151 255 / 0.42)';
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgb(120 190 255 / 0.95)';
    ctx.lineWidth = 0.09;
    ctx.stroke();
  } else if (rope) {
    ctx.strokeStyle = 'rgb(41 151 255)';
    ctx.lineWidth = 1.8 * rope.thick;
    ctx.beginPath();
    for (let i = 0; i < rope.lines.length; i += 4) { ctx.moveTo(rope.lines[i], rope.lines[i + 1]); ctx.lineTo(rope.lines[i + 2] + 0.001, rope.lines[i + 3]); }
    ctx.stroke();
  }
}

function develop(ctx, picture, width, height) {
  const film = expose(picture, width, height);
  const image = ctx.createImageData(width, height);
  const d = image.data;
  for (let i = 0; i < film.length; i++) {
    const v = 6 + 246 * (1 - Math.exp(-Math.max(0, film[i]) * 1.05)) ** 1.15 + (hash(i % width, (i / width) | 0) - 0.5) * 9;
    d[i * 4] = v * 0.97; d[i * 4 + 1] = v * 0.985; d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.putImageData(image, 0, 0);
}

const hash = (x, y) => { const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return n - Math.floor(n); };
/** Fat runs through muscle in thin streaks. */
function wave(x, y) {
  const at = (a, b) => {
    const [i, j] = [Math.floor(a), Math.floor(b)];
    const [f, g] = [a - i, b - j];
    const mix = (p, q, t) => p + (q - p) * t * t * (3 - 2 * t);
    return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g);
  };
  return at(x * 2.1 + y * 0.8, y * 5.2 - x * 1.4) * 0.6 + at(x * 6.5, y * 9.7) * 0.4;
}

