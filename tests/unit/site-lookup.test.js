import test from 'node:test';
import assert from 'node:assert/strict';
import { lookUpSites } from '../../src/core/site-lookup.js';

const site = (value, rank = 'normal') => ({ rank, mainsnak: { datavalue: { value } } });
// Answers like Wikidata: `things` is id -> { label, description, sites }.
const wikidata = things => async url => {
  const { searchParams: ask } = new URL(url);
  return { ok: true, json: async () => (ask.get('action') === 'wbsearchentities'
    ? { search: Object.entries(things).map(([id, { label, description }]) => ({ id, label, description })) }
    : { claims: { P856: things[ask.get('entity')].sites } }) };
};
const urls = found => found.map(item => item.link.url);

test('gives the name, address and description, and skips things without a website', async () => {
  const found = await lookUpSites('book', wikidata({ Q1: { label: 'BookMyShow', description: 'tickets', sites: [site('https://in.bookmyshow.com/')] }, Q2: { label: 'Book', sites: undefined } }));
  assert.deepEqual(found, [{ link: { url: 'https://in.bookmyshow.com/', name: 'BookMyShow' }, note: 'in.bookmyshow.com, tickets' }]);
});

test('prefers the best site, then a .com, and uses https', async () => {
  assert.deepEqual(urls(await lookUpSites('a', wikidata({ Q1: { label: 'A', sites: [site('https://a.it/'), site('http://a.com/')] } }))), ['https://a.com/']);
  assert.deepEqual(urls(await lookUpSites('a', wikidata({ Q1: { label: 'A', sites: [site('https://a.com/'), site('https://a.org/', 'preferred')] } }))), ['https://a.org/']);
});

test('unsafe, outdated and repeated answers are dropped', async () => {
  const things = { Q1: { label: 'Bad', sites: [site('javascript:alert(1)')] }, Q2: { label: 'Old', sites: [site('https://old.com/', 'deprecated')] }, Q3: { label: 'A', sites: [site('https://a.com/')] }, Q4: { label: 'A again', sites: [site('https://a.com/')] } };
  assert.deepEqual(urls(await lookUpSites('a', wikidata(things))), ['https://a.com/']);
});

test('fails clearly without a connection or with an error answer', async () => {
  await assert.rejects(lookUpSites('a', async () => { throw new TypeError('offline'); }));
  await assert.rejects(lookUpSites('a', async () => ({ ok: false, status: 500 })));
});
