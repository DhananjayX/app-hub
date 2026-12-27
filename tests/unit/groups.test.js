import test from 'node:test';
import assert from 'node:assert/strict';
import { groupApps } from '../../src/core/groups.js';
import { emptyHub } from '../../src/core/hub.js';

const apps = [
  { id: 'mail', category: 'communication' }, { id: 'film', category: 'media' },
  { id: 'chat', category: 'communication' }, { id: 'bank', category: 'money' },
];
const hub = { ...emptyHub(), favorites: ['film'], opens: {
  mail: [0, 4, 0, 0, 0, 0, 0, 0], film: [0, 0, 0, 0, 0, 0, 2, 0], chat: [0, 9, 0, 0, 0, 0, 1, 0],
} };
const shape = (grouping, block = 0) => groupApps(hub, apps, block, grouping).map(group => [group.id, group.apps.map(app => app.id)]);

test('all apps are listed with the most opened first', () => {
  assert.deepEqual(shape('used'), [['used', ['chat', 'mail', 'film', 'bank']]]);
});

test('favorites shows only favorites', () => {
  assert.deepEqual(shape('favorites'), [['favorites', ['film']]]);
});

test('categories follow the configured order and skip empty ones', () => {
  assert.deepEqual(shape('category'), [['communication', ['chat', 'mail']], ['money', ['bank']], ['media', ['film']]]);
});

test('time starts from now and lists apps never opened last', () => {
  assert.deepEqual(shape('time', 6), [['early-night', ['film', 'chat']], ['morning', ['chat', 'mail']], ['not-opened', ['bank']]]);
});

test('time shows the opens in that block, not in total', () => {
  const [night] = groupApps(hub, apps, 6, 'time');
  assert.equal(night.count({ id: 'chat' }), 1);
});
