import { expect, opensAt, test } from './hub-page.js';

test('a first visit shows the experimental apps first', { tag: '@base' }, async ({ hub }) => {
  await hub.open();
  await expect(hub.page.getByRole('heading', { level: 1 })).toHaveText('9:00 AM');
  await expect(hub.tile('Easy Weather')).toBeVisible();
  const first = hub.page.locator('#experimental-apps');
  await expect(first.locator('h2')).toHaveText('Experimental apps');
  await expect(first.getByRole('link', { name: 'Open Easy Weather' })).toBeVisible();
  await expect(hub.page.getByRole('button', { name: 'Add apps', exact: true })).toBeVisible();
});

test('tapping Easy Weather opens it and counts it, even after a reload', { tag: '@base' }, async ({ hub, context }) => {
  await hub.open();
  const opened = context.waitForEvent('page');
  await hub.tile('Easy Weather').click();
  expect((await opened).url()).toBe('https://dhananjayx.github.io/easy-weather/');
  expect((await hub.savedData()).opens['easy-weather']).toEqual(opensAt(1, 1));
  await hub.page.reload();
  await expect(hub.tile('Easy Weather')).toContainText('once');
});

test('phone apps use the link for the device', { tag: '@base' }, async ({ hub }, { project }) => {
  await hub.open({ saved: { apps: ['whatsapp'] } });
  const expected = { android: /^intent:.*package=com\.whatsapp/, iphone: /^whatsapp:/, computer: /^https:\/\/web\.whatsapp\.com/ };
  await expect(hub.tile('WhatsApp')).toHaveAttribute('href', expected[project.name]);
});

test('the footer is below the first screen, with the source code, license and privacy, and no email address', async ({ hub }) => {
  await hub.open();
  const footer = hub.page.locator('#footer');
  await expect(footer).not.toBeInViewport();
  await expect(footer.getByRole('link', { name: /DhananjayX/ })).toHaveAttribute('href', 'https://github.com/DhananjayX/app-hub');
  await expect(footer.getByRole('link', { name: 'GPL-3.0 license' })).toHaveAttribute('href', /app-hub\/blob\/main\/LICENSE$/);
  await expect(footer.getByRole('link', { name: 'Source code' })).toBeVisible();
  await expect(footer).not.toContainText(/@|warranty/i);
  await footer.getByRole('button', { name: 'Privacy and terms' }).click();
  await expect(hub.page.locator('#privacy')).toContainText('kept only in this browser');
  await hub.page.locator('#privacy').getByRole('button', { name: 'Close' }).click();
  await expect(hub.page.locator('#privacy')).toBeHidden();
});

test('the version is at the bottom, and an update is announced once', async ({ hub, context }) => {
  let number = '7';
  await context.route('**/config/version.js', route => route.fulfill({ contentType: 'text/javascript', body: `export const VERSION = '${number}';` }));
  await hub.open();
  await expect(hub.page.locator('#footer .version')).toHaveText('Version 7');
  await expect(hub.toast).not.toContainText('Updated');
  number = '8';
  await hub.page.reload();
  await expect(hub.toast).toHaveText('Updated to version 8');
  await hub.page.reload();
  await expect(hub.page.locator('#footer .version')).toHaveText('Version 8');
  await expect(hub.toast).not.toContainText('Updated');
});

test('an app that is no longer listed does not break the hub', async ({ hub }) => {
  await hub.open({ saved: { apps: ['gone-forever', 'gmail'] } });
  await expect(hub.tile('Gmail')).toBeVisible();
});

test('damaged data does not break the hub, and the user is told', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved: '{broken' });
  await expect(hub.tile('Easy Weather')).toBeVisible();
  await expect(hub.toast).toContainText('couldn’t be read');
});

test('works when the browser blocks saving', async ({ hub }) => {
  await hub.page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await hub.open();
  await hub.page.getByRole('button', { name: 'Favorites' }).click();
  await hub.page.clock.runFor(100);
  await expect(hub.toast).toContainText('isn’t saving');
  await expect(hub.page.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('the page never scrolls sideways', async ({ hub }) => {
  await hub.open({ saved: { apps: ['whatsapp', 'gmail', 'google-calendar', 'google-maps', 'youtube'] } });
  await hub.page.setViewportSize({ width: 340, height: 700 });
  expect(await hub.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Every tab must stay readable inside the bar.
  expect(await hub.page.locator('.tabs').evaluate(tabs => tabs.scrollWidth <= tabs.clientWidth)).toBe(true);
});
