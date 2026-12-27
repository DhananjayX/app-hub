// Catches mistakes when apps, categories or colors are added to the settings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CATEGORIES } from '../../src/config/categories.js';
import { OWN_APPS } from '../../src/config/own-apps.js';
import { POPULAR_APPS } from '../../src/config/popular-apps.js';
import { TIME_BLOCKS } from '../../src/config/time-blocks.js';

const read = path => readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8');
const apps = [...OWN_APPS, ...POPULAR_APPS];
const icons = new Set([...read('assets/icons.svg').matchAll(/<symbol [^>]*id="([^"]+)"/g)].map(match => match[1]));
const APP_LINK = /^(https|intent|whatsapp|googlegmail|tg|zoomus):/;

test('every app has a unique id', () => {
  assert.equal(new Set(apps.map(app => app.id)).size, apps.length);
});

for (const app of apps) test(`${app.name} is complete`, () => {
  assert.ok(app.name.length > 0 && app.name.length <= 24);
  assert.ok(Object.hasOwn(CATEGORIES, app.category), `unknown category ${app.category}`);
  if (app.logo) assert.ok(existsSync(new URL(`../../src/${app.logo}`, import.meta.url)), `no file ${app.logo}`);
  else assert.ok(icons.has(app.icon), `no icon ${app.icon}`);
  assert.match(app.color, /^#[0-9a-f]{6}$/);
  assert.equal(new URL(app.links.web).protocol, 'https:');
  if (POPULAR_APPS.includes(app)) assert.match(app.androidPackage, /^[a-z]\w*(\.\w+)+$/i);
  for (const [device, link] of Object.entries(app.links)) {
    assert.ok(['web', 'android', 'iphone'].includes(device), `unknown device ${device}`);
    assert.match(link, APP_LINK);
  }
});

test('there are 8 time blocks in order, each with a sky', () => {
  assert.equal(TIME_BLOCKS.length, 8);
  assert.deepEqual(TIME_BLOCKS.map(block => block.from), TIME_BLOCKS.map(block => block.from).sort((a, b) => a - b));
  const sky = read('styles/sky-colors.css');
  for (const { id } of TIME_BLOCKS) assert.match(sky, new RegExp(`^\\[data-time=${id}\\]`, 'm'));
});
