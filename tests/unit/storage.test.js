import test from 'node:test';
import assert from 'node:assert/strict';
import { addApp, addWebLink, emptyHub, recordOpen, toggleFavorite } from '../../src/core/hub.js';
import { startingSections } from '../../src/core/sections.js';
import { DAMAGED_KEY, KEY, load, save } from '../../src/core/storage.js';

function memory(start = {}) {
  const data = { ...start };
  return { data, getItem: key => data[key] ?? null, setItem(key, value) { data[key] = value; } };
}
const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };

test('what is saved comes back the same', () => {
  let hub = addWebLink(addApp(emptyHub(), 'a'), { url: 'https://bbc.com/', name: 'bbc.com' });
  hub = toggleFavorite(recordOpen(hub, 'a', 3), 'a');
  const storage = memory();
  assert.equal(save(storage, hub), true);
  assert.deepEqual(load(storage), { hub, damaged: false });
});

test('a first visit starts empty', () => {
  assert.deepEqual(load(memory()), { hub: emptyHub(), damaged: false });
});

test('unreadable data is set aside and reported', () => {
  for (const text of ['{oops', '[]', 'null', '5']) {
    const storage = memory({ [KEY]: text });
    assert.deepEqual(load(storage), { hub: emptyHub(), damaged: true });
    assert.equal(storage.data[DAMAGED_KEY], text);
  }
});

test('usable parts of damaged data are kept', () => {
  const { hub } = load(memory({ [KEY]: JSON.stringify({
    apps: ['a', 'a', 5, null], removed: ['a', 'b'], favorites: 'x', section: 'nonsense',
    webLinks: { ok: { name: 'BBC', url: 'https://bbc.com/' }, bad: { name: 'x', url: 'javascript:alert(1)' }, worse: null },
    opens: { a: [1, 0, 0, 0, 0, 0, 0, 0], b: [1], c: [-1, 0, 0, 0, 0, 0, 0, 0], d: 'x' },
  }) }));
  assert.deepEqual(hub, {
    apps: ['a'], removed: ['b'], sections: startingSections(), section: 'all',
    webLinks: { ok: { name: 'BBC', url: 'https://bbc.com/' } }, opens: { a: [1, 0, 0, 0, 0, 0, 0, 0] },
  });
});

test('blocked storage does not crash', () => {
  assert.deepEqual(load(blocked), { hub: emptyHub(), damaged: false });
  assert.equal(save(blocked, emptyHub()), false);
});

const appsIn = (hub, id) => hub.sections.find(section => section.id === id)?.apps;

test('favorites saved before there were sections are kept', () => {
  const { hub } = load(memory({ [KEY]: JSON.stringify({ apps: ['a', 'b'], favorites: ['b'], grouping: 'time' }) }));
  assert.deepEqual([appsIn(hub, 'favorites'), hub.section], [['b'], 'all']);
});

test('damaged sections are repaired, and fixed ones always come back with their own name', () => {
  const sections = [null, { id: 'all', name: 'x' }, { id: 'own-1', name: ' ' }, { id: 'travel', name: 'Hacked', apps: ['a', 5] }, { id: 'own-2', name: 'Games', apps: 'x' }];
  const { hub } = load(memory({ [KEY]: JSON.stringify({ apps: ['a'], sections, section: 'own-2' }) }));
  assert.deepEqual(hub.sections, [{ id: 'favorites', name: 'Favorites', apps: [] }, { id: 'travel', name: 'Travel', apps: ['a'] }, { id: 'own-2', name: 'Games', apps: [] }]);
  assert.equal(hub.section, 'own-2');
});
