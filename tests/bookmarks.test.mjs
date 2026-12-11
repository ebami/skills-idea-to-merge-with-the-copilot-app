import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, loadBookmarks, normalizeUrl } from '../src/lib/bookmarks.js';

test('normalizes a URL with or without https to the same saved value', () => {
  const withScheme = normalizeUrl('https://www.example.com');
  const withoutScheme = normalizeUrl('www.example.com');

  assert.equal(withScheme, 'https://www.example.com/');
  assert.equal(withoutScheme, withScheme);
});

test('recovers safely from empty, corrupted, legacy, and non-array storage values', () => {
  const invalidValues = [
    null,
    '',
    '   ',
    '{corrupted',
    JSON.stringify(['https://www.example.com']),
    JSON.stringify({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    JSON.stringify([{ address: 'https://www.example.com', id: 'mona-7fk2' }]),
  ];

  for (const value of invalidValues) {
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('drops malformed records while retaining validated bookmarks', () => {
  const loaded = loadBookmarks(JSON.stringify([
    { url: 'www.example.com', slug: 'mona-7fk2' },
    { url: 'javascript:alert(1)', slug: 'mona-8gh3' },
    { url: 'https://example.org', slug: 'invalid' },
    null,
  ]));

  assert.deepEqual(loaded, [
    { url: 'https://www.example.com/', slug: 'mona-7fk2' },
  ]);
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
