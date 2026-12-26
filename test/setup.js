import { readFileSync } from 'node:fs';
import { unpack } from '../src/core/scan.js';

const path = (name) => new URL(`../${name}`, import.meta.url);
export const read = (name) => readFileSync(path(name), 'utf8');
export const data = JSON.parse(read('data/leg.json'));
export const { marks, ropes } = data;
const file = readFileSync(path('data/leg.bin'));
export const buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
export const part = (id) => data.parts.find((p) => p.id === id);
export const mesh = (id) => unpack(part(id), buffer);
export const middle = (id) => part(id).low.map((v, i) => (v + part(id).high[i]) / 2);
