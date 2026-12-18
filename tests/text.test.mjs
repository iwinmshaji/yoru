import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeRegex, naturalCompare, slugify, timeAgo } from '../src/lib/text.js';

test('natural compare orders page files by number', () => {
  const files = ['10.jpg', '2.jpg', '1.jpg', '02b.jpg'];
  assert.deepEqual(files.sort(naturalCompare), ['1.jpg', '2.jpg', '02b.jpg', '10.jpg']);
});

test('natural compare keeps folders grouped', () => {
  const files = ['ch2/10.png', 'ch2/9.png', 'ch1/3.png'];
  assert.deepEqual(files.sort(naturalCompare), ['ch1/3.png', 'ch2/9.png', 'ch2/10.png']);
});

test('slugify strips accents and symbols', () => {
  assert.equal(slugify('  Café: Night & Day! '), 'cafe-night-day');
});

test('escapeRegex neutralises user input', () => {
  assert.ok(new RegExp(escapeRegex('a.b(c')).test('a.b(c'));
  assert.ok(!new RegExp(escapeRegex('a.b')).test('axb'));
});

test('timeAgo buckets', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  assert.equal(timeAgo('2026-12-18T11:59:30Z', now), 'Just now');
  assert.equal(timeAgo('2026-12-18T09:00:00Z', now), '3 hr ago');
  assert.equal(timeAgo('2026-12-16T12:00:00Z', now), '2 days ago');
});
