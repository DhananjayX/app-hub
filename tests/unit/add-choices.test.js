import test from 'node:test';
import assert from 'node:assert/strict';
import { appsOfKind, choicesFor, searchToAdd } from '../../src/core/add-choices.js';
import { findApp } from '../../src/core/catalog.js';
import { addApp, addWebLink, emptyHub, removeApp } from '../../src/core/hub.js';
import { listSections } from '../../src/core/sections.js';

const section = id => listSections(emptyHub()).find(item => item.id === id);
const names = items => items.map(({ app }) => app.name);
const find = query => {
  const found = searchToAdd(emptyHub(), query);
  return { apps: names(found.filter(item => item.app)), sites: found.filter(item => item.link).map(({ link }) => link.name) };
};

test('a few letters find the app and its website', () => {
  for (const [query, app, site] of [['ama', 'Amazon', 'amazon.com'], ['robl', 'Roblox', 'roblox.com'], ['walm', 'Walmart', 'walmart.com'], ['x', 'X', 'x.com']]) {
    assert.equal(find(query).apps[0], app);
    assert.equal(find(query).sites[0], site);
  }
});

test('an app is followed by its website, and websites without an app are found too', () => {
  const rows = query => searchToAdd(emptyHub(), query).map(({ app, link }) => app?.name ?? link.name);
  assert.deepEqual(rows('target').slice(0, 2), ['Target', 'target.com']);
  assert.deepEqual(rows('hobby'), ['hobbylobby.com']);
  assert.equal(rows('taxes').includes('irs.gov'), true);
  assert.match(rows('co')[0], /^co/i);
});

test('old names, kinds, several words, accents and mistakes work too', () => {
  for (const [query, app] of [['twitter', 'X'], ['amazon shopping', 'Amazon'], ['pokemon', 'Pokémon GO'], ['mcdonalds', 'McDonald’s'], ['robolx', 'Roblox'], ['upi', 'PhonePe'], ['google doc', 'Google Docs']]) {
    assert.ok(find(query).apps.includes(app), `${query}: ${find(query).apps}`);
  }
});

test('a web address finds the site, results are limited, and nonsense finds nothing', () => {
  assert.equal(find('amazon.c').sites[0], 'amazon.com');
  assert.ok(find('a').apps.length <= 10 && find('a').sites.length <= 10);
  assert.deepEqual(find('qqzzxx'), { apps: [], sites: [] });
});

test('suggestions suit the section and leave out what the user has or had', () => {
  assert.deepEqual(names(choicesFor(emptyHub(), section('travel')).suggested).slice(0, 3), ['Google Maps', 'Waze', 'Spotify']);
  const hub = removeApp(addApp(addApp(emptyHub(), 'waze'), 'spotify'), 'spotify');
  const choices = choicesFor(hub, section('travel'));
  assert.deepEqual([names(choices.inHub), names(choices.before)], [['Waze'], ['Spotify']]);
  assert.ok(!names(choices.suggested).some(name => ['Waze', 'Spotify'].includes(name)));
});

test('every kind has apps, and the user’s own links are found', () => {
  assert.ok(names(appsOfKind(emptyHub(), 'games')).includes('Roblox'));
  const hub = addWebLink(emptyHub(), { url: 'https://my-school.org/', name: 'my-school.org' });
  assert.deepEqual(names(searchToAdd(hub, 'my-sch')), ['my-school.org']);
});

test('a website the user already has is not listed a second time', () => {
  const found = searchToAdd(addWebLink(emptyHub(), { url: 'https://www.roblox.com/', name: 'roblox.com' }), 'roblox');
  assert.deepEqual(found.map(item => item.app?.name).sort(), ['Roblox', 'roblox.com']);
});

test('a known website gets the look of its app, others a plain link', () => {
  const look = url => { const hub = addWebLink(emptyHub(), { url, name: 'x' }); return findApp(hub, `link:${url}`); };
  assert.equal(look('https://roblox.com/home').mark, 'roblox');
  assert.equal(look('https://my-school.org/').icon, 'link');
});
