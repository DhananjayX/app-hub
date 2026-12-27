// Keeps the code modular: fails when a file reaches into a part it should not know about.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));
const files = readdirSync(SRC, { recursive: true });
const read = file => readFileSync(join(SRC, file), 'utf8');
const scripts = files.filter(file => file.endsWith('.js'));
const styles = files.filter(file => file.endsWith('.css'));

const importsOf = file => [...read(file).matchAll(/from '(\.[^']+)'/g)].map(match => relative(SRC, join(SRC, dirname(file), match[1])));
const areaOf = file => (file.startsWith('features/') ? file.split('/').slice(0, 2).join('/') : file.split('/')[0]);

// Which other areas each area may use.
const ALLOWED = { config: [], core: ['config'], shared: ['core', 'config'], features: ['shared', 'core', 'config'] };

test('each area only uses the areas below it, and features never use each other', () => {
  for (const file of scripts.filter(name => !['main.js', 'sw.js'].includes(name))) {
    const area = areaOf(file), allowed = ALLOWED[area.split('/')[0]];
    assert.ok(allowed, `${file} is outside the agreed folders`);
    for (const target of importsOf(file)) {
      assert.ok(areaOf(target) === area || allowed.includes(areaOf(target)), `${file} must not import ${target}`);
    }
  }
});

test('core logic never touches the page', () => {
  for (const file of scripts.filter(name => name.startsWith('core/'))) {
    assert.doesNotMatch(read(file), /\b(document|window|localStorage|navigator)\b\s*[.[]/, file);
  }
});

test('colors are only defined in the shared styles', () => {
  for (const file of styles.filter(name => name.startsWith('features/'))) {
    assert.doesNotMatch(read(file), /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i, file);
  }
});

test('text never becomes markup', () => {
  for (const file of scripts) assert.doesNotMatch(read(file), /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, file);
});

test('every stylesheet is loaded by the page', () => {
  const page = read('index.html');
  for (const file of styles) assert.ok(page.includes(`href="${file}"`), `${file} is not linked in index.html`);
});

test('the offline copy includes every file', () => {
  const listed = [...read('sw.js').match(/const FILES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
  const needed = files.filter(file => /\.\w+$/.test(file) && !['sw.js', 'index.html'].includes(file));
  assert.deepEqual([...listed].sort(), ['./', ...needed].sort());
});
