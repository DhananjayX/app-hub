import test from 'node:test';
import assert from 'node:assert/strict';
import { blockAt, clockText, dayOfYear, dayText, minutesLeftToday, pathAt } from '../../src/core/time.js';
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

test('the clock follows the style of the user’s language', () => {
  const date = new Date(2026, 11, 27, 13, 5);
  assert.deepEqual(clockText(date, 'en-US'), { time: '1:05', half: 'PM' });
  assert.deepEqual(clockText(date, 'de-DE'), { time: '13:05', half: '' });
  assert.equal(dayText(date, 'en-US'), 'Sunday, December 27');
});

test('the sun crosses by day and the moon by night', () => {
  const at = (hour, minute = 0) => pathAt(new Date(2026, 11, 27, hour, minute));
  assert.deepEqual([at(5), at(12, 30), at(20), at(0, 30)], [0, 0.5, 0, 0.5]);
  for (let minute = 0; minute < 1440; minute++) assert.ok(at(0, minute) >= 0 && at(0, minute) < 1);
});

test('counts what is left of the day, and leap years', () => {
  assert.equal(minutesLeftToday(new Date(2026, 11, 27, 23, 30)), 30);
  assert.deepEqual(dayOfYear(new Date(2028, 11, 31, 12)), { day: 366, of: 366 });
  assert.deepEqual(dayOfYear(new Date(2026, 0, 1)), { day: 1, of: 365 });
});
