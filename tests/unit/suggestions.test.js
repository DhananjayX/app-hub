import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyHub } from '../../src/core/hub.js';
import { isHabit, suggest } from '../../src/core/suggestions.js';

const apps = ['news', 'music', 'mail', 'film'].map(id => ({ id }));
const hub = { ...emptyHub(), opens: {
  news: [9, 0, 0, 0, 0, 0, 0, 0],
  music: [0, 0, 0, 0, 0, 1, 9, 0],
  mail: [3, 5, 3, 3, 3, 3, 0, 0],
} };
const ids = block => suggest(hub, apps, block).map(app => app.id);

test('suggests what is opened at this time of day', () => {
  assert.equal(ids(0)[0], 'news');
  assert.equal(ids(6)[0], 'music');
});

test('the last and first blocks are neighbours', () => {
  assert.deepEqual(ids(7), ['music', 'news', 'mail']);  // music is opened just before night, news just after
});

test('never suggests apps that were not opened, and respects the limit', () => {
  assert.equal(ids(0).includes('film'), false);
  assert.equal(suggest(hub, apps, 0, 1).length, 1);
  assert.deepEqual(suggest(emptyHub(), apps, 0), []);
});

test('a single open is not a habit', () => {
  assert.equal(isHabit(hub, { id: 'music' }, 5), false);
  assert.equal(isHabit(hub, { id: 'music' }, 6), true);
});
