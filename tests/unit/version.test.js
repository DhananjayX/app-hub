import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isJustUpdated, versionText } from '../../src/core/version.js';

const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const memory = () => { const data = {}; return { getItem: key => data[key] ?? null, setItem(key, value) { data[key] = value; } }; };

test('shows the number, or says it is not a published one', () => {
  assert.equal(versionText('23'), 'Version 23');
  assert.equal(versionText('__NUMBER__'), 'Test version');
});

test('tells about an update once, and not on a first visit', () => {
  const storage = memory();
  assert.deepEqual(['9', '9', '10', '10'].map(version => isJustUpdated(storage, version)), [false, false, true, false]);
  assert.equal(isJustUpdated(storage, '__NUMBER__'), false);
});

test('blocked storage does not crash', () => {
  assert.equal(isJustUpdated(null, '5'), false);
});

test('publishing fills in the number and the offline copy’s name', () => {
  const publishing = read('.github/workflows/test-and-publish.yml');
  assert.match(read('src/config/version.js'), /'__NUMBER__'/);
  assert.match(read('src/sw.js'), /\}__VERSION__`/);
  assert.match(publishing, /s\/__NUMBER__\/\$GITHUB_RUN_NUMBER\/" src\/config\/version\.js/);
  assert.match(publishing, /s\/__VERSION__\/\$GITHUB_SHA\/" src\/sw\.js/);
});
