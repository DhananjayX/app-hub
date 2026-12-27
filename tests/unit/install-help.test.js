import test from 'node:test';
import assert from 'node:assert/strict';
import { installSteps } from '../../src/core/install-help.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 Chrome/150.0 Mobile Safari/537.36';

test('each phone gets its own steps', () => {
  assert.match(installSteps({ userAgent: `${IPHONE} Version/19.0 Mobile/15E148 Safari/604.1` }), /Share/);
  assert.match(installSteps({ userAgent: ANDROID }), /⋮/);
});

test('inside another app, the user is sent to a real browser first', () => {
  assert.match(installSteps({ userAgent: `${IPHONE} Mobile/15E148 Instagram 300.0` }), /Safari/);
  assert.match(installSteps({ userAgent: `${ANDROID} WhatsApp/2.24` }), /Chrome/);
});

test('computers rely on the browser’s own prompt', () => {
  assert.equal(installSteps({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }), null);
});
