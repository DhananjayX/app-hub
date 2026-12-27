import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPlatform, linkFor } from '../../src/core/platform.js';

test('recognizes phones, tablets and computers', () => {
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)' }), 'iphone');
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 5 }), 'iphone');
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 0 }), 'computer');
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 9)' }), 'android');
  assert.equal(detectPlatform({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }), 'computer');
  assert.equal(detectPlatform(), 'computer');
});

test('uses the link made for the device, or else the web link', () => {
  const app = { links: { web: 'https://a.com/', iphone: 'a://' } };
  assert.equal(linkFor(app, 'iphone'), 'a://');
  assert.equal(linkFor(app, 'android'), 'https://a.com/');
  assert.equal(linkFor(app, 'computer'), 'https://a.com/');
});
