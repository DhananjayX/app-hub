import test from 'node:test';
import assert from 'node:assert/strict';
import { litMoonPath, moonAngle, nextMoon } from '../../src/core/moon.js';

const near = (angle, target) => Math.abs(((angle - target + 540) % 360) - 180);

test('matches published new and full moons to within about 2 hours', () => {
  const known = [['2024-04-08T18:21Z', 0], ['2026-08-12T17:37Z', 0], ['2026-01-03T10:03Z', 180], ['2026-12-24T01:28Z', 180]];
  for (const [when, angle] of known) assert.ok(near(moonAngle(new Date(when)), angle) < 1.1, `${when}: ${moonAngle(new Date(when))}`);
});

test('finds the next full or new moon, today included', () => {
  assert.deepEqual(nextMoon(new Date(2026, 7, 10, 9)), { name: 'New moon', days: 2 });
  assert.deepEqual(nextMoon(new Date(2026, 0, 3, 1)), { name: 'Full moon', days: 0 });
});

test('there is always a next moon, never far away', () => {
  for (let day = 0; day < 800; day++) assert.ok(nextMoon(new Date(2027, 0, 1 + day, 12))?.days <= 16);
});

test('the lit part grows from the right and shrinks to the left', () => {
  assert.match(litMoonPath(90, 20), /^M0 -20A20 20 0 0 1 0 20A0\.00/);
  assert.match(litMoonPath(270, 20), /^M0 -20A20 20 0 0 0 0 20A0\.00/);
  assert.match(litMoonPath(180, 20), /^M0 -20A20 20 0 0 0 0 20A20\.00 20 0 0 0 0 -20Z$/);  // full: down one side, up the other
  assert.match(litMoonPath(0, 20), /^M0 -20A20 20 0 0 1 0 20A20\.00 20 0 0 0 0 -20Z$/);    // new: back the same way, so nothing
});
