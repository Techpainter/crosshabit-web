#!/usr/bin/env node
// Validates src/assets/rolemodels.json (offline seed list of role models).
// Usage (from repo root): node scripts/check-rolemodels.mjs
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'src/assets/rolemodels.json');

const EXPECTED = 500;
const MAX_BYTES = 250 * 1024;
const CATS = ['sci', 'art', 'lit', 'pol', 'biz', 'sport', 'rel', 'other'];
const LANGS = ['nl', 'en', 'de', 'fr', 'es'];
const KEYS = new Set(['n', 'b', 'd', 'c', 'nl', 'a', 'r']);
const MIN_NL = 75;

const errors = [];
const err = (i, name, msg) => errors.push(`#${i} ${name ?? '?'}: ${msg}`);
const norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

const size = statSync(file).size;
if (size >= MAX_BYTES) errors.push(`file size ${size} bytes >= ${MAX_BYTES}`);

const raw = readFileSync(file, 'utf8');
if (/[–—]/.test(raw)) {
  raw.split('\n').forEach((line, i) => {
    if (/[–—]/.test(line)) errors.push(`line ${i + 1}: contains an en dash or em dash`);
  });
}

let data;
try {
  data = JSON.parse(raw);
} catch (e) {
  console.error(`Invalid JSON: ${e.message}`);
  process.exit(1);
}

if (!Array.isArray(data)) {
  console.error('Top level must be an array');
  process.exit(1);
}
if (data.length !== EXPECTED) errors.push(`expected ${EXPECTED} entries, got ${data.length}`);

const counts = Object.fromEntries(CATS.map((c) => [c, 0]));
const seen = new Map();
let nlCount = 0;

data.forEach((p, i) => {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return err(i, null, 'not an object');
  const name = p.n;
  for (const k of Object.keys(p)) if (!KEYS.has(k)) err(i, name, `unknown key "${k}"`);

  if (!isNonEmptyString(p.n)) err(i, name, 'n must be a non-empty string');
  if (!Number.isInteger(p.b)) err(i, name, 'b must be an integer');
  if (!(p.d === null || Number.isInteger(p.d))) err(i, name, 'd must be an integer or null');
  if (Number.isInteger(p.b) && Number.isInteger(p.d)) {
    const age = p.d - p.b;
    if (age < 10 || age > 110) err(i, name, `implausible lifespan ${age}`);
  }
  if (Number.isInteger(p.b) && p.d === null && p.b < 1910) err(i, name, 'living but born before 1910');
  if (Number.isInteger(p.b) && p.b > new Date().getFullYear() - 10) err(i, name, 'birth year too recent');

  if (!CATS.includes(p.c)) err(i, name, `invalid category "${p.c}"`);
  else counts[p.c]++;

  if ('nl' in p) {
    if (p.nl !== true) err(i, name, 'nl must be true when present');
    else nlCount++;
  }

  if (!Array.isArray(p.a) || p.a.length < 1) err(i, name, 'a must be a non-empty array');
  else p.a.forEach((a) => { if (!isNonEmptyString(a)) err(i, name, 'alias must be a non-empty string'); });

  if (!p.r || typeof p.r !== 'object') err(i, name, 'r must be an object');
  else {
    for (const l of LANGS) {
      const v = p.r[l];
      if (!isNonEmptyString(v)) { err(i, name, `r.${l} missing or empty`); continue; }
      const words = v.trim().split(/\s+/).length;
      if (words > 4) err(i, name, `r.${l} has ${words} words (max 4)`);
      if (/\s-\s|^-|-$/.test(v)) err(i, name, `r.${l} uses a hyphen as separator`);
    }
    for (const k of Object.keys(p.r)) if (!LANGS.includes(k)) err(i, name, `unknown role language "${k}"`);
  }

  if (isNonEmptyString(p.n)) {
    const key = norm(p.n);
    if (seen.has(key)) err(i, name, `duplicate of #${seen.get(key)}`);
    else seen.set(key, i);
  }
});

if (nlCount < MIN_NL) errors.push(`only ${nlCount} NL/BE entries (min ${MIN_NL})`);

console.log(`Entries: ${data.length}`);
console.log('Categories:', CATS.map((c) => `${c}=${counts[c]}`).join(' '));
console.log(`NL/BE: ${nlCount} (${((nlCount / data.length) * 100).toFixed(1)}%)`);
console.log(`Living: ${data.filter((p) => p && p.d === null).length}`);
console.log(`Size: ${size} bytes (${(size / 1024).toFixed(1)} KB)`);

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('OK');
