import { expect, opensAt, test } from './hub-page.js';

const saved = {
  apps: ['gmail', 'youtube', 'paypal'], favorites: ['youtube'],
  opens: { gmail: opensAt(1, 9), youtube: opensAt(6, 5) },
};
const names = locator => locator.locator('.tile').evaluateAll(tiles => tiles.map(tile => tile.getAttribute('aria-label').replace(/^Open |, favorite$/g, '')));

test('suggestions follow the time of day, and a dot looks at another time', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  await expect(hub.page.locator('.sky-message')).toHaveText('You usually open Gmail at this time.');
  await hub.page.getByRole('button', { name: /^Early night/ }).click();
  await hub.page.clock.runFor(1000);
  await expect(hub.page.locator('.sky-message')).toHaveText('You usually open YouTube at this time.');
  await expect(hub.page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('opens are counted at the real time, not the one being looked at', async ({ hub }) => {
  await hub.open({ saved });
  await hub.page.getByRole('button', { name: /^Night/ }).click();
  await hub.page.clock.runFor(1000);
  await hub.tile('PayPal').click();
  expect((await hub.savedData()).opens.paypal).toEqual(opensAt(1, 1));
});

test('the sky moves on when a new part of the day starts', async ({ hub }) => {
  await hub.open({ time: new Date('2026-12-27T10:59:00-05:00') });
  await expect(hub.page.getByRole('heading', { level: 1 })).toHaveText('Morning');
  await hub.page.clock.runFor(121_000);
  await expect(hub.page.getByRole('heading', { level: 1 })).toHaveText('Noon');
});

test('each tab groups the apps, and the choice is remembered', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  const titles = hub.apps.locator('.groups h2'), tab = name => hub.page.getByRole('button', { name, exact: true }).click();
  expect((await names(hub.apps)).slice(0, 2)).toEqual(['Gmail', 'YouTube']);
  await tab('Theme');
  await expect(titles).toHaveText(['Everyday', 'Communication', 'Bank and money', 'Watch and listen']);
  await tab('Time');
  await expect(titles).toHaveText([/^Morning/, /^Early night/, 'Not opened yet']);
  await tab('Favorites');
  await expect(titles).toHaveText(['Favorites']);
  await hub.page.reload();
  await expect(titles).toHaveText(['Favorites']);
  expect(await names(hub.apps)).toEqual(['YouTube']);
});

test('apps keep their places while the hub is open and are rearranged next time', async ({ hub }) => {
  await hub.open({ saved: { apps: ['gmail', 'youtube'], opens: { gmail: opensAt(1, 2), youtube: opensAt(1, 1) } } });
  const before = await names(hub.apps);
  expect(before).toEqual(['Gmail', 'YouTube', 'Easy Weather']);
  for (let i = 0; i < 3; i++) { await hub.tile('Easy Weather').click(); await hub.page.clock.runFor(500); }
  expect(await names(hub.apps)).toEqual(before);
  await hub.page.reload();
  await expect(hub.tile('Easy Weather')).toContainText('3 times');
  expect(await names(hub.apps)).toEqual(['Easy Weather', 'Gmail', 'YouTube']);
});
