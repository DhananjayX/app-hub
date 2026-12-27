import test from 'node:test';
import assert from 'node:assert/strict';
import { skyFacts } from '../../src/core/sky-facts.js';

test('says what is left today, the next moon and the day of the year', () => {
  assert.deepEqual(skyFacts(new Date(2026, 7, 10, 13, 42)), ['10 h 18 min left today', 'New moon in 2 days', 'Day 222 of 365, 143 to go']);
});

test('reads well at the edges', () => {
  assert.equal(skyFacts(new Date(2026, 7, 11, 22))[0], '2 h left today');
  assert.equal(skyFacts(new Date(2026, 7, 11, 23, 59))[0], '1 min left today');
  assert.equal(skyFacts(new Date(2026, 7, 11, 22))[1], 'New moon tomorrow');
  assert.equal(skyFacts(new Date(2026, 11, 31))[2], 'Last day of 2026');
});
