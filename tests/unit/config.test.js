// Catches mistakes when apps, categories or colors are added to the settings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { APP_DIRECTORY } from '../../src/config/app-directory.js';
import { CATEGORIES } from '../../src/config/categories.js';
import { OWN_APPS } from '../../src/config/own-apps.js';
import { POPULAR_APPS } from '../../src/config/popular-apps.js';
import { DEFAULT_SECTIONS, STARTERS } from '../../src/config/sections.js';
import { SITE_COLORS, SITE_DIRECTORY } from '../../src/config/site-directory.js';
import { TIME_BLOCKS } from '../../src/config/time-blocks.js';

const read = path => readFileSync(new URL(`../../src/${path}`, import.meta.url), 'utf8');
const apps = [...OWN_APPS, ...POPULAR_APPS];
const icons = new Set([...read('assets/icons.svg').matchAll(/<symbol [^>]*id="([^"]+)"/g)].map(match => match[1]));
const APP_LINK = /^(https|intent|whatsapp|googlegmail|tg|zoomus):/;

test('every app has a unique id', () => {
  const ids = [...apps, ...APP_DIRECTORY].map(app => app.id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('the directory has 300 or more complete apps', () => {
  const marks = new Set([...read('assets/brands.svg').matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]));
  assert.ok(APP_DIRECTORY.length >= 300);
  for (const app of APP_DIRECTORY) {
    assert.match(app.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(app.name.length > 0 && app.name.length <= 24, app.name);
    assert.ok(Object.hasOwn(CATEGORIES, app.category), `${app.name}: ${app.category}`);
    assert.match(app.site, /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[\w/-]+)?$/, app.name);
    assert.match(app.color, /^#[0-9a-f]{6}$/, app.name);
    if (app.androidPackage) assert.match(app.androidPackage, /^[a-z]\w*(\.\w+)+$/i, app.name);
    if (app.mark) assert.ok(marks.has(app.mark), `${app.name}: no logo ${app.mark}`);
  }
});

test('every listed website is complete and listed once', () => {
  const sites = [...SITE_DIRECTORY, ...APP_DIRECTORY].map(item => item.site);
  for (const { site } of SITE_DIRECTORY) assert.equal(sites.filter(other => other === site).length, 1, site);
  for (const { name, site, category } of SITE_DIRECTORY) {
    assert.ok(name.length > 0 && name.length <= 24, name);
    assert.ok(Object.hasOwn(CATEGORIES, category), `${name}: ${category}`);
    assert.match(site, /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[\w/-]+)?$/, name);
  }
  for (const color of SITE_COLORS) assert.match(color, /^#[0-9a-f]{6}$/);
});

test('every suggested app exists', () => {
  const ids = new Set([...apps, ...APP_DIRECTORY].map(app => app.id));
  for (const id of [...STARTERS, ...DEFAULT_SECTIONS.flatMap(section => section.starters ?? [])]) assert.ok(ids.has(id), id);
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

test('every part of the day has a tagline that fits a small phone', () => {
  for (const { id, tagline } of TIME_BLOCKS) assert.ok(tagline?.length > 0 && tagline.length < 28, id);
});
