import test from 'node:test';
import assert from 'node:assert/strict';
import { blockAt } from '../../src/core/time.js';
import { TIME_BLOCKS } from '../../src/config/time-blocks.js';

const idAt = (hour, minute = 0) => TIME_BLOCKS[blockAt(new Date(2026, 11, 27, hour, minute))].id;

test('each block starts at its hour and lasts until the next', () => {
  assert.equal(idAt(5), 'early-morning');
  assert.equal(idAt(7, 59), 'early-morning');
  assert.equal(idAt(8), 'morning');
  assert.equal(idAt(11), 'noon');
  assert.equal(idAt(13), 'early-afternoon');
  assert.equal(idAt(16), 'early-evening');
  assert.equal(idAt(18), 'evening');
  assert.equal(idAt(20), 'early-night');
  assert.equal(idAt(23), 'night');
});

test('night carries on after midnight', () => {
  assert.equal(idAt(0), 'night');
  assert.equal(idAt(4, 59), 'night');
});
