// The 3D card: canvas, touch, keyboard, layers and the frame loop.

import { Theater } from './scene/theater.js';
import { $ } from './dom.js';

export async function makeStage({ scan, onTap, onFrame, calm }) {
  const canvas = $('canvas');
  const box = $('stage');
  const { data, buffer } = await scan;
  const theater = new Theater(canvas, data, buffer);
  // Shaders are built off to the side, so the page can scroll while they are.
  await theater.renderer.compileAsync(theater.scene, theater.eye.camera);

  let ratio = Math.min(devicePixelRatio, innerWidth < 735 ? 2 : 1.75);
  const fit = () => {
    const { width, height } = box.getBoundingClientRect();
    if (!width) return;
    // The buttons down each side keep off the subject: it is framed in the room between them.
    const names = $('layer-names').getBoundingClientRect();
    if (names.height < names.width) return theater.resize(width, height, ratio, { x: 0, y: 0.05 }, 1);
    const [left, right] = [names.right - box.getBoundingClientRect().left, 52];
    theater.resize(width, height, ratio, { x: (left - right) / 2 / width, y: 0 }, (width - left - right) / width);
  };
  new ResizeObserver(fit).observe(box);
  fit();

  // One finger turns the leg and still lets the page scroll. Two zoom it.
  const fingers = new Map();
  let start = null;
  box.addEventListener('pointerdown', (e) => {
    if (e.target !== canvas) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    start = fingers.size === 1 ? { x: e.clientX, y: e.clientY, moved: 0 } : null;
    canvas.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove', (e) => {
    const last = fingers.get(e.pointerId);
    if (!last) return;
    const [dx, dy] = [e.clientX - last[0], e.clientY - last[1]];
    if (fingers.size === 2) {
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
      const span = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]);
      theater.eye.zoom(span(last) / Math.max(20, span([e.clientX, e.clientY])));
    } else {
      theater.eye.orbit(dx * 0.0085, e.pointerType === 'touch' ? 0 : dy * 0.007);
      if (start) start.moved += Math.abs(dx) + Math.abs(dy);
    }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    theater.dirty = true;
  });
  const lift = (e) => {
    if (e.type === 'pointerup' && start && start.moved < 7 && fingers.size === 1) {
      const r = canvas.getBoundingClientRect();
      onTap(theater.pick(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2));
    }
    fingers.delete(e.pointerId);
    start = null;
  };
  box.addEventListener('pointerup', lift);
  box.addEventListener('pointercancel', lift);
  box.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    theater.eye.zoom(Math.exp(e.deltaY * 0.01));
  }, { passive: false });
  canvas.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // those belong to the browser
    const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[e.key];
    if (step) theater.eye.orbit(...step);
    else if (e.key === '+' || e.key === '=') theater.eye.zoom(0.85);
    else if (e.key === '-') theater.eye.zoom(1.18);
    else return;
    e.preventDefault();
  });

  canvas.addEventListener('webglcontextrestored', () => theater.relight());

  let before = performance.now();
  let slow = 0;
  let visible = true;
  new IntersectionObserver((seen) => { visible = seen.at(-1).isIntersecting; }).observe(box);
  const loop = (now) => {
    requestAnimationFrame(loop);
    const seconds = Math.min(0.05, (now - before) / 1000);
    // Drop resolution, not motion, on a machine that cannot keep up.
    slow = now - before > 34 && now - before < 400 ? slow + 1 : Math.max(0, slow - 2);
    before = now;
    if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); slow = 0; fit(); }
    if (!visible || document.hidden) return;
    onFrame(seconds);
    theater.tick(seconds, calm(), now / 1000);
  };
  requestAnimationFrame(loop);
  return theater;
}
