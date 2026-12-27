import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_NAME_LENGTH, MAX_SECTIONS } from '../../src/config/sections.js';
import { addApp, emptyHub, removeApp } from '../../src/core/hub.js';
import * as Sections from '../../src/core/sections.js';

const names = hub => Sections.listSections(hub).map(section => section.name);

test('a new hub has the owner’s sections, in order', () => {
  assert.deepEqual(names(emptyHub()), ['All', 'Favorites', 'Travel', '$', 'Social']);
});

test('adding to a section also adds to All, but to no other section', () => {
  const hub = addApp(emptyHub(), 'maps', 'travel');
  assert.deepEqual(['all', 'travel', 'social'].map(id => Sections.isInSection(hub, id, 'maps')), [true, true, false]);
  assert.deepEqual(addApp(hub, 'maps', 'travel'), hub);
});

test('taken out of a section, an app stays in All', () => {
  const hub = removeApp(addApp(emptyHub(), 'maps', 'travel'), 'maps', 'travel');
  assert.deepEqual([hub.apps, hub.removed, Sections.appIdsIn(hub, 'travel')], [['maps'], [], []]);
});

test('taken out of All, an app leaves every section, and comes back to them', () => {
  const removed = removeApp(addApp(emptyHub(), 'maps', 'travel'), 'maps');
  assert.deepEqual(Sections.appIdsIn(removed, 'travel'), []);
  assert.deepEqual(Sections.appIdsIn(addApp(removed, 'maps'), 'travel'), ['maps']);
});

test('a renamed section keeps its id and apps', () => {
  const hub = Sections.renameSection(addApp(emptyHub(), 'paypal', 'money'), 'money', '  My   bank ');
  assert.equal(Sections.listSections(hub)[3].name, 'My bank');
  assert.deepEqual(Sections.appIdsIn(hub, 'money'), ['paypal']);
});

test('a section with an icon shows its new name once renamed', () => {
  const social = hub => Sections.listSections(hub).find(section => section.id === 'social');
  assert.equal(social(emptyHub()).icon, 'chats');
  assert.equal(social(Sections.renameSection(emptyHub(), 'social', 'Friends')).icon, undefined);
});

test('All, Favorites and Travel cannot be renamed or removed', () => {
  const hub = emptyHub();
  for (const id of ['all', 'favorites', 'travel']) {
    assert.equal(Sections.renameSection(hub, id, 'Other'), hub);
    assert.equal(Sections.removeSection(hub, id), hub);
  }
});

test('empty and repeated names are refused, and long ones are cut', () => {
  const hub = emptyHub();
  for (const name of ['', '  ', 'all', 'SOCIAL']) assert.equal(Sections.addSection(hub, name), hub);
  assert.equal(Sections.renameSection(hub, 'money', 'Social'), hub);
  assert.equal(names(Sections.renameSection(hub, 'social', 'social'))[4], 'social');  // its own name is fine
  assert.equal(names(Sections.addSection(hub, 'x'.repeat(50))).at(-1).length, MAX_NAME_LENGTH);
});

test('added sections get their own ids, up to the limit', () => {
  let hub = emptyHub();
  for (let i = 0; i < 20; i++) hub = Sections.addSection(hub, `Section ${i}`);
  assert.equal(hub.sections.length, MAX_SECTIONS);
  assert.equal(new Set(hub.sections.map(section => section.id)).size, MAX_SECTIONS);
});

test('removing the section on screen goes to All and keeps its apps there', () => {
  const hub = Sections.removeSection(Sections.showSection(addApp(emptyHub(), 'x', 'social'), 'social'), 'social');
  assert.deepEqual([hub.section, hub.apps], ['all', ['x']]);
  assert.ok(!names(hub).includes('Social'));
});

test('an unknown section is ignored, and stepping stops at both ends', () => {
  const start = emptyHub(), end = Sections.showSection(start, 'social');
  assert.equal(Sections.showSection(start, 'nonsense'), start);
  assert.equal(Sections.stepSection(start, 1).section, 'favorites');
  assert.equal(Sections.stepSection(start, -1), start);
  assert.equal(Sections.stepSection(end, 1), end);
});
