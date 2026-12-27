import { expect, opensAt, test } from './hub-page.js';

const saved = { apps: ['gmail', 'youtube'], opens: { gmail: opensAt(1, 9) } };
const tab = (page, name) => page.locator('.tabs').getByRole('button', { name, exact: true });

async function swipe(page, target, across, down = 0) {
  const finger = { pointerType: 'touch', isPrimary: true, button: 0, bubbles: true };
  await target.dispatchEvent('pointerdown', { ...finger, clientX: 200, clientY: 300 });
  await target.dispatchEvent('pointermove', { ...finger, clientX: 200 + across, clientY: 300 + down });
  await target.dispatchEvent('pointerup', { ...finger, clientX: 200 + across, clientY: 300 + down });
  await page.clock.runFor(600);
}

test('swiping the sky or the apps moves between the tabs and stops at the ends', async ({ hub }) => {
  await hub.open({ saved });
  const sky = hub.page.locator('#sky');
  await swipe(hub.page, sky, 90);
  await expect(tab(hub.page, 'Most used')).toHaveAttribute('aria-pressed', 'true');
  await swipe(hub.page, sky, -90);
  await expect(tab(hub.page, 'Favorites')).toHaveAttribute('aria-pressed', 'true');
  await swipe(hub.page, hub.apps, -90);
  await expect(tab(hub.page, 'Time')).toHaveAttribute('aria-pressed', 'true');
  await swipe(hub.page, hub.apps, 90);
  await expect(tab(hub.page, 'Favorites')).toHaveAttribute('aria-pressed', 'true');
});

test('scrolling, short and slanted movements do not change the tab', async ({ hub }) => {
  await hub.open({ saved });
  for (const [across, down] of [[-10, 200], [-30, 0], [-90, 80]]) await swipe(hub.page, hub.apps, across, down);
  await expect(tab(hub.page, 'Most used')).toHaveAttribute('aria-pressed', 'true');
});

test('swiping across an app neither opens it nor makes it a favorite', async ({ hub, context }) => {
  await hub.open({ saved });
  await swipe(hub.page, hub.tile('Gmail'), -90);
  await expect(tab(hub.page, 'Favorites')).toHaveAttribute('aria-pressed', 'true');
  expect(context.pages()).toHaveLength(1);
  expect((await hub.savedData()).favorites).toEqual([]);
});

test('the install card waits 5 seconds, then uses the browser’s prompt', async ({ hub }) => {
  await hub.open();
  await hub.page.evaluate(() => {
    const offer = new Event('beforeinstallprompt', { cancelable: true });
    offer.prompt = () => { window.prompted = true; };
    dispatchEvent(offer);
  });
  await expect(hub.page.locator('#install')).toBeHidden();
  await hub.page.clock.runFor(5000);
  await hub.page.locator('#install').getByRole('button', { name: 'Install' }).click();
  expect(await hub.page.evaluate(() => window.prompted)).toBe(true);
  await hub.page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  await hub.page.reload();
  await hub.page.clock.runFor(6000);
  await expect(hub.tile('Easy Weather')).toBeVisible();
  await expect(hub.page.locator('#install')).toBeHidden();
});

test('phones without a prompt get steps, and Not now is remembered', async ({ hub }, { project }) => {
  test.skip(project.name === 'computer', 'computers only install through the browser’s prompt');
  await hub.open();
  const card = hub.page.locator('#install');
  await hub.page.clock.runFor(5000);
  await card.getByRole('button', { name: 'Install' }).click();
  await expect(card).toContainText(project.name === 'iphone' ? 'Share button' : 'browser’s menu');
  await card.getByRole('button', { name: 'Not now' }).click();
  await hub.page.reload();
  await hub.page.clock.runFor(6000);
  await expect(card).toBeHidden();
  await hub.page.getByRole('button', { name: 'Install app' }).click();
  await expect(card).toBeVisible();
});

test('Chrome accepts the hub as installable', async ({ hub, context }) => {
  await hub.open();
  const chrome = await context.newCDPSession(hub.page);
  const { errors } = await chrome.send('Page.getAppManifest');
  expect(errors).toEqual([]);
  const { installabilityErrors } = await chrome.send('Page.getInstallabilityErrors');
  // Test windows are private, which is the only thing allowed to stop it here.
  expect(installabilityErrors.map(error => error.errorId).filter(id => id !== 'in-incognito')).toEqual([]);
});

test('the hub opens offline with the user’s apps', { tag: '@base' }, async ({ hub, context }) => {
  await hub.open({ saved });
  await hub.page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await hub.page.reload();
  await expect(hub.tile('Gmail')).toContainText('9 times');
  await expect(hub.page.locator('.app-icon').first()).toBeVisible();
});
