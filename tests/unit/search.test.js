import test from 'node:test';
import assert from 'node:assert/strict';
import { matches } from '../../src/core/search.js';

test('finds full and partial names in any case', () => {
  assert.ok(matches('WhatsApp', 'whatsapp'));
  assert.ok(matches('Google Maps', 'map'));
  assert.ok(matches('Café Finder', 'cafe'));
  assert.ok(matches('WhatsApp', ''));
});

test('forgives one typing mistake', () => {
  for (const query of ['whatsap', 'whatssapp', 'whatzapp', 'whtasapp', 'hatsapp']) assert.ok(matches('WhatsApp', query), query);
  assert.ok(matches('Google Maps', 'mpas'));
  assert.ok(matches('Easy Weather', 'waether'));
});

test('does not match different names', () => {
  assert.equal(matches('WhatsApp', 'spotify'), false);
  assert.equal(matches('Uber', 'zzz'), false);
  assert.equal(matches('Zoom', 'bom'), false);
});
