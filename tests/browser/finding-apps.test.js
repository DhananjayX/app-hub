// Finding something to add: suggestions, kinds of apps, live search and the online lookup.
import { expect, test } from './hub-page.js';

const button = (scope, name) => scope.getByRole('button', { name, exact: true });
async function openAdd(hub, section) {
  await hub.open({ saved: { apps: ['gmail'] } });
  if (section) await button(hub.page.locator('.tabs'), section).click();
  await hub.page.locator('.add').click();
  return hub.add.getByRole('searchbox');
}

test('typing shows apps and websites at once, and both can be added', { tag: '@base' }, async ({ hub }) => {
  const input = await openAdd(hub);
  await input.fill('robl');
  await button(hub.add, 'Add Roblox').click();
  await button(hub.add, 'Add roblox.com').click();  // while the first is still being added
  await expect(button(hub.add, 'Added Roblox')).toBeDisabled();
  await expect(button(hub.add, 'Added roblox.com')).toBeDisabled();
  await input.fill('ama');
  await expect(button(hub.add, 'Add Amazon')).toBeVisible();
  await expect(button(hub.add, 'Add amazon.com')).toBeVisible();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('Roblox')).toBeVisible();
  await expect(hub.tile('roblox.com')).toHaveAttribute('href', 'https://www.roblox.com/');
});

test('target gives the app, then target.com, in one list without headings', async ({ hub }) => {
  const input = await openAdd(hub);
  await input.fill('target');
  await expect(hub.add.locator('li').nth(0)).toContainText('Target');
  await expect(hub.add.locator('li').nth(1)).toContainText('target.com');
  await expect(hub.add.locator('.choices h2')).toHaveCount(0);
  await input.fill('target.com');
  await expect(button(hub.add, 'Add target.com')).toHaveCount(1);
  await input.fill('hobby');
  await button(hub.add, 'Add hobbylobby.com').click();
  await expect(button(hub.add, 'Added hobbylobby.com')).toBeDisabled();
});

test('suggestions suit the section, and a kind shows more of the same', async ({ hub }) => {
  await openAdd(hub, 'Travel');
  await expect(button(hub.add, 'Add Waze')).toBeVisible();
  await expect(button(hub.add, 'Add Roblox')).toHaveCount(0);
  await button(hub.add, 'Games').click();
  await expect(button(hub.add, 'Add Roblox')).toBeVisible();
  await expect(button(hub.add, 'Add Waze')).toHaveCount(0);
  await button(hub.add, 'Games').click();
  await expect(button(hub.add, 'Add Waze')).toBeVisible();
});

test('nothing typed is sent anywhere until asked, then sites are found online', async ({ hub, context }) => {
  const asked = [];
  await context.route('https://www.wikidata.org/**', route => {
    const ask = new URL(route.request().url()).searchParams;
    asked.push(ask.get('search') ?? ask.get('entity'));
    route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: ask.has('search')
      ? { search: [{ id: 'Q1', label: 'Zzyx Books', description: 'shop' }] }
      : { claims: { P856: [{ rank: 'normal', mainsnak: { datavalue: { value: 'https://zzyx.example/' } } }] } } });
  });
  const input = await openAdd(hub);
  await input.fill('zzyx');
  await expect(button(hub.add, 'Find “zzyx” online')).toBeVisible();
  expect(asked).toEqual([]);
  await button(hub.add, 'Find “zzyx” online').click();
  await button(hub.add, 'Add Zzyx Books').click();
  await expect(button(hub.add, 'Added Zzyx Books')).toBeDisabled();
  expect(asked).toEqual(['zzyx', 'Q1']);
  await button(hub.add, 'Done').click();
  await expect(hub.tile('Zzyx Books')).toHaveAttribute('href', 'https://zzyx.example/');
});

test('a failed online search says so and can be tried again', async ({ hub, context }) => {
  await context.route('https://www.wikidata.org/**', route => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { search: [] } }));
  const input = await openAdd(hub);
  await hub.page.evaluate(() => { window.realFetch = fetch; window.fetch = async () => { throw new TypeError('offline'); }; });
  await input.fill('zzyx');
  await button(hub.add, 'Find “zzyx” online').click();
  await expect(hub.add).toContainText('Couldn’t look online');
  await hub.page.evaluate(() => { window.fetch = window.realFetch; });
  await button(hub.add, 'Try again').click();
  await expect(hub.add).toContainText('Nothing found');
});

test('long lists start short', async ({ hub }) => {
  await hub.open({ saved: { apps: ['gmail', 'youtube', 'x', 'waze', 'venmo', 'roblox', 'temu'] } });
  await button(hub.page.locator('.tabs'), 'Favorites').click();
  await hub.page.locator('.add').click();
  const inHub = hub.add.locator('section').first();
  await expect(inHub.locator('li')).toHaveCount(4);
  await inHub.getByRole('button', { name: /^Show all/ }).click();
  await expect(inHub.locator('li')).toHaveCount(9);  // with the 2 experimental apps
});
