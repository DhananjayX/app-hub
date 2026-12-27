import test from 'node:test';
import assert from 'node:assert/strict';
import { looksLikeLink, parseWebLink } from '../../src/core/links.js';

test('accepts https links, with or without the https part', () => {
  assert.deepEqual(parseWebLink('https://www.bbc.com/news'), { url: 'https://www.bbc.com/news', name: 'bbc.com' });
  assert.deepEqual(parseWebLink('  bbc.com '), { url: 'https://bbc.com/', name: 'bbc.com' });
});

test('refuses unsafe or unusable links', () => {
  for (const text of [
    'javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,hi', 'file:///etc/passwd', 'intent://x.y#Intent;end',
    'http://bbc.com', 'https://', 'https://localhost', 'https://user:pass@bbc.com', 'bbc.com:80:90', 'two words.com', '', '...',
    `https://bbc.com/${'a'.repeat(3000)}`,
  ]) assert.equal(parseWebLink(text), null, text.slice(0, 40));
});

test('tells a link from a search', () => {
  assert.equal(looksLikeLink('bbc.com'), true);
  assert.equal(looksLikeLink('whatsapp'), false);
  assert.equal(looksLikeLink('my bank'), false);
});
