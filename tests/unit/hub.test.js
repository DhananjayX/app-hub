import test from 'node:test';
import assert from 'node:assert/strict';
import * as Hub from '../../src/core/hub.js';

const hubWith = (...ids) => ids.reduce(Hub.addApp, Hub.emptyHub());

test('adding twice keeps one copy', () => {
  assert.deepEqual(hubWith('a', 'a').apps, ['a']);
});

test('removed apps are listed latest first', () => {
  const hub = Hub.removeApp(Hub.removeApp(hubWith('a', 'b', 'c'), 'a'), 'c');
  assert.deepEqual(hub.apps, ['b']);
  assert.deepEqual(hub.removed, ['c', 'a']);
});

test('removing an app that is not there changes nothing', () => {
  const hub = hubWith('a');
  assert.equal(Hub.removeApp(hub, 'x'), hub);
});

test('adding back keeps the open counts and favorite', () => {
  let hub = Hub.toggleFavorite(Hub.recordOpen(hubWith('a'), 'a', 1), 'a');
  hub = Hub.addApp(Hub.removeApp(hub, 'a'), 'a');
  assert.equal(Hub.totalOpens(hub, 'a'), 1);
  assert.ok(Hub.isFavorite(hub, 'a'));
  assert.deepEqual(hub.removed, []);
});

test('opens are counted in the right time block, without changing the old hub', () => {
  const before = hubWith('a');
  const after = Hub.recordOpen(Hub.recordOpen(before, 'a', 7), 'a', 7);
  assert.deepEqual(Hub.opensOf(after, 'a'), [0, 0, 0, 0, 0, 0, 0, 2]);
  assert.equal(Hub.totalOpens(before, 'a'), 0);
});

test('favorite switches on and off', () => {
  const on = Hub.toggleFavorite(hubWith('a'), 'a');
  assert.ok(Hub.isFavorite(on, 'a'));
  assert.equal(Hub.isFavorite(Hub.toggleFavorite(on, 'a'), 'a'), false);
});

test('the same web link is added once', () => {
  const link = { url: 'https://bbc.com/', name: 'bbc.com' };
  assert.equal(Hub.addWebLink(Hub.addWebLink(Hub.emptyHub(), link), link).apps.length, 1);
});

test('the owner’s apps are always there, even if removed in an older version', () => {
  const hub = Hub.withOwnApps(Hub.removeApp(hubWith('old'), 'old'), [{ id: 'old' }, { id: 'new' }]);
  assert.deepEqual(hub.apps, ['old', 'new']);
  assert.deepEqual(hub.removed, []);
});

test('an unknown grouping is ignored', () => {
  assert.equal(Hub.setGrouping(Hub.emptyHub(), 'nonsense').grouping, 'used');
});

test('stepping through the groupings stops at both ends', () => {
  const start = Hub.emptyHub(), end = Hub.setGrouping(start, 'favorites');
  assert.equal(Hub.stepGrouping(start, 1).grouping, 'category');
  assert.equal(Hub.stepGrouping(start, -1), start);
  assert.equal(Hub.stepGrouping(end, 1), end);
});
