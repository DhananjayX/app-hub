import test from 'node:test';
import assert from 'node:assert/strict';
import { testsFor } from '../which-tests.js';

test('notes need no extra tests', () => {
  assert.deepEqual(testsFor(['CLAUDE.md', 'docs/shortcut-checks.md']), []);
});

test('a change brings only its own tests', () => {
  assert.deepEqual(testsFor(['src/config/own-apps.js']), ['unit', 'opening']);
  assert.deepEqual(testsFor(['src/features/sky/sky.css', 'src/sw.js']), ['unit', 'time-and-order', 'install-and-swipe']);
  assert.deepEqual(testsFor(['src/features/share/share.js', 'src/core/share-links.js']), ['unit', 'opening']);
  assert.deepEqual(testsFor(['src/core/sections.js']), ['unit', 'sections', 'install-and-swipe']);
  assert.deepEqual(testsFor(['tests/browser/changing-apps.test.js']), ['changing-apps']);
});

test('shared or unknown files need every test', () => {
  for (const file of ['src/main.js', 'src/styles/theme.css', 'src/something-new.js']) assert.equal(testsFor([file]).length, 7);
});
