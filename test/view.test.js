// Layers, fibers and the page itself.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { glass, layers, levelFor } from '../src/core/layers.js';
import { snap, strands, stump } from '../src/core/fibers.js';
import { frame, length } from '../src/core/story.js';
import { partway, rotate, apply, size, sub } from '../src/core/rigid.js';
import { buffer, data, read, ropes } from './setup.js';

const html = read('index.html');

test('every id is on the page once', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('the slider peels one layer at a time', () => {
  assert.deepEqual(layers(0), { skin: 1, muscle: 1, ligament: 1, bone: 1 });
  assert.deepEqual(layers(1), { skin: 0, muscle: 1, ligament: 1, bone: 1 });
  assert.deepEqual(layers(2), { skin: 0, muscle: 0, ligament: 1, bone: 1 });
  assert.deepEqual(layers(3), { skin: 0, muscle: 0, ligament: 0, bone: 1 });
});

test('swelling brings the skin back, and peeling shows the shin', () => {
  assert.equal(levelFor(2, { swell: 1 }), 0);
  assert.equal(levelFor(2, {}), 2);
  assert.equal(levelFor(1, { peel: 1 }), 2);
  assert.equal(levelFor(3, { peel: 1 }), 3);
  assert.ok(glass(12) === 1 && glass(90) === 0);
});

test('the page starts the scan early and tells people how it is going', () => {
  const app = read('src/view/app.js');
  assert.match(app, /import\('\.\/stage\.js'\)/, 'the 3D code is not needed for the words');
  assert.ok(!/from '\.\/stage\.js'/.test(app));
  assert.ok(app.indexOf('download((share)') < app.indexOf("import('./stage.js')"), 'the scan does not wait for the 3D code');
  assert.ok(!html.includes('rel="preload" href="data/'), 'Safari would fetch the scan twice');
  for (const [, file] of html.matchAll(/rel="modulepreload" href="([^"]+)"/g)) assert.ok(statSync(new URL(`../${file}`, import.meta.url)).isFile(), file);
  assert.equal(data.bytes, buffer.byteLength, 'the progress count ends at 100%');
});

test('both scans are credited on the page, with licenses it serves itself', () => {
  for (const words of ['SPL Knee Atlas', 'Jen Richolt, Marianna Jakab and Ron Kikinis', 'BodyParts3D, © The Database Center for Life Science licensed under', 'Modified.', 'href="data/LICENSE.txt"']) assert.ok(html.includes(words), words);
  const terms = read('data/LICENSE.txt');
  const slicer = terms.slice(terms.indexOf('PART B.')).trim();
  assert.ok(read('DATA-LICENSES.md').includes(slicer), 'the two copies are the same');
  for (let i = 1; i <= 8; i++) assert.match(slicer, new RegExp(`^${i}\\. `, 'm'), `paragraph ${i}`);
  assert.match(read('LICENSE'), /does not cover data\/ or preview\.png/);
});

test('a grade breaks that share of the strands', () => {
  const list = strands(ropes.acl, 120);
  for (const torn of [0, 0.07, 0.5, 1]) {
    const broken = snap(list, torn).reduce((sum, s) => sum + s.broken, 0) / 120;
    assert.ok(Math.abs(broken - torn) < 0.01, `${torn} gave ${broken}`);
  }
  assert.ok(stump(0.5, 1, 0.2, 0, 1) < 0.45 && stump(0.5, 1, 0.2, 1, 0) > 0.55, 'the ends pull apart');
});

test('a clip starts at its start, settles, and never jumps', () => {
  const clip = { held: 'femur', start: { pose: { knee: 10 } }, steps: [{ pose: { knee: 50 }, seconds: 2 }, { state: { torn: 1 }, seconds: 2, sway: { key: 'knee', by: 20, times: 2 } }] };
  assert.equal(length(clip), 4);
  assert.equal(frame(clip, 0).pose.knee, 10);
  assert.equal(frame(clip, 1).state.torn, 1);
  let last = frame(clip, 0).pose.knee;
  for (let i = 1; i <= 400; i++) {
    const knee = frame(clip, i / 400).pose.knee;
    assert.ok(Math.abs(knee - last) < 1.2);
    last = knee;
  }
});

test('part of a rigid motion ends where the whole one does', () => {
  const m = rotate([0, 1, 1], 70, [3, 1, 0]);
  const p = [4, 5, 6];
  assert.ok(size(sub(apply(partway(m, 1, [0, 0, 0]), p), apply(m, p))) < 1e-9);
  assert.ok(size(sub(apply(partway(m, 0, [0, 0, 0]), p), p)) < 1e-9);
});


test('the page loads nothing from elsewhere', () => {
  assert.match(html, /Content-Security-Policy/);
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) if (/\.(js|css|woff2|svg|png)$/.test(url)) assert.ok(!/^https?:/.test(url), url);
  assert.ok(!/style="|onclick=/.test(html));
});

test('every id the code asks for is on the page', () => {
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  for (const file of ['src/view/app.js', 'src/view/stage.js', 'src/view/scan.js']) {
    for (const [, id] of read(file).matchAll(/\$\('([^']+)'\)/g)) assert.ok(ids.has(id), `${file} wants #${id}`);
  }
});

test('buttons have names and controls have labels', () => {
  for (const [tag, inside] of html.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)) {
    const words = inside.replace(/<[^>]+>/g, '').trim();
    assert.ok(words || /aria-label="[^"]+"/.test(tag) || /id="tip-open"/.test(tag), tag.slice(0, 80));
  }
  for (const [tag] of html.matchAll(/<(?:input|select)[^>]*>/g)) assert.match(tag, /aria-label="/);
});

test('imports resolve and stay inside the project', () => {
  const root = fileURLToPath(new URL('../src/', import.meta.url));
  for (const name of readdirSync(root, { recursive: true })) {
    if (!name.endsWith('.js')) continue;
    const url = new URL(`../src/${name.replaceAll('\\', '/')}`, import.meta.url);
    for (const [, path] of read(`src/${name.replaceAll('\\', '/')}`).matchAll(/from '([^']+)'/g)) assert.ok(statSync(new URL(path, url)).isFile(), `${name} ${path}`);
  }
});

test('no dashes or dots that do not belong in the copy', () => {
  for (const file of ['index.html', 'README.md', 'src/content/structures.js', 'src/content/sources.js', 'src/content/exams.js', ...['injuries', 'views'].flatMap((folder) => readdirSync(new URL(`../src/content/${folder}/`, import.meta.url)).map((f) => `src/content/${folder}/${f}`))]) {
    assert.ok(!/[\u2013\u2014\u00b7]/.test(read(file)), file);
  }
});
