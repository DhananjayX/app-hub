import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE } from '../../src/config/site.js';
import { shareLinks } from '../../src/core/share-links.js';

const details = { title: 'My & app', text: 'Fast? Yes & free #1', url: 'https://example.com/a/?b=1&c=2' };

test('each link carries the whole message, whatever signs are in it', () => {
  const links = Object.fromEntries(Object.entries(shareLinks(details)).map(([name, link]) => [name, new URL(link)]));
  const message = `${details.text} ${details.url}`;
  assert.equal(links.whatsapp.searchParams.get('text'), message);
  assert.equal(links.gmail.searchParams.get('su'), details.title);
  assert.equal(links.gmail.searchParams.get('body'), message);
  assert.equal(links.x.searchParams.get('text'), details.text);
  assert.equal(links.x.searchParams.get('url'), details.url);
  assert.equal(links.facebook.searchParams.get('u'), details.url);
  for (const link of Object.values(links)) assert.equal(link.protocol, 'https:');
});

test('spaces are written as %20, which every mail app understands', () => {
  for (const link of Object.values(shareLinks(details))) assert.doesNotMatch(link, /\+| /);
});

test('the hub shares its public address', () => {
  assert.equal(SITE.url, 'https://dhananjayx.github.io/app-hub/');
});
