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

test('Android links name the exact app and fall back to its Play Store page, never the website', () => {
  const store = 'S.browser_fallback_url=https%3A%2F%2Fplay.google.com%2Fstore%2Fapps%2Fdetails%3Fid%3Dcom.a;end';
  const app = { androidPackage: 'com.a', links: { web: 'https://a.com/x' } };
  assert.equal(linkFor(app, 'android'), `intent://a.com/x#Intent;scheme=https;package=com.a;${store}`);
  assert.equal(linkFor({ ...app, links: { ...app.links, android: 'a://home' } }, 'android'), `intent://home#Intent;scheme=a;package=com.a;${store}`);
  assert.equal(linkFor(app, 'iphone'), 'https://a.com/x');
});
