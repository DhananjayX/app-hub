import { expect, opensAt, test } from './hub-page.js';

const saved = { apps: ['gmail', 'youtube'], opens: { gmail: opensAt(1, 9) } };
const button = (scope, name) => scope.getByRole('button', { name, exact: true });

const POPULAR = ['whatsapp', 'gmail', 'instagram', 'facebook', 'telegram', 'linkedin', 'zoom', 'youtube', 'spotify', 'netflix', 'google-maps', 'uber', 'google-calendar', 'google-photos', 'google-drive', 'paypal'];
const options = (hub, name) => hub.apps.getByRole('group', { name: `Options for ${name}` });

test('hold and remove, then add back from the top with its history', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  await button(options(hub, 'Gmail'), 'Remove Gmail').click();
  await expect(hub.tile('Gmail')).toHaveCount(0);
  await expect(hub.toast).toHaveText('Gmail removed');  // a message only, with no Undo
  await button(hub.page, 'Add apps').click();
  await expect(hub.add.locator('section').first()).toContainText('You had these before');
  await expect(hub.add.locator('section').first().locator('li').first()).toContainText('Opened 9 times');
  await button(hub.add, 'Add Gmail').click();
  await expect(button(hub.add, 'Added Gmail')).toBeDisabled();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('Gmail')).toContainText('9 times');
});

test('the pencil removes several apps', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  await button(hub.page, 'Edit apps').click();
  await button(hub.apps, 'Remove Gmail').click();
  await button(hub.apps, 'Remove YouTube').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(2);  // the experimental apps
  await button(hub.page, 'Done').click();
  await expect(hub.tile('Easy Weather')).toBeVisible();
  expect((await hub.savedData()).removed).toEqual(['youtube', 'gmail']);
});

test('a removed app stays removed after a reload', async ({ hub }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  await button(options(hub, 'Gmail'), 'Remove Gmail').click();
  await expect(hub.tile('Gmail')).toHaveCount(0);
  await hub.page.reload();
  await expect(hub.tile('YouTube')).toBeVisible();
  await expect(hub.tile('Gmail')).toHaveCount(0);
});

test('add a web link once, and refuse unsafe ones', async ({ hub }) => {
  await hub.open();
  await button(hub.page, 'Add apps').click();
  const input = hub.add.getByRole('searchbox');
  for (const text of ['javascript:alert(1)', 'http://bbc.com']) {
    await input.fill(text);
    await expect(hub.add).toContainText('can’t be added');
  }
  await input.fill('bbc.com/news');
  await button(hub.add, 'Add bbc.com').click();
  await expect(button(hub.add, 'Added bbc.com')).toBeDisabled();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('bbc.com')).toHaveAttribute('href', 'https://bbc.com/news');
});

test('holding shows the heart above the small app and the bin below it, and never opens the app', async ({ hub, context }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  const box = async locator => (await locator.boundingBox());
  const heart = await box(button(options(hub, 'Gmail'), 'Make Gmail a favorite')), bin = await box(button(options(hub, 'Gmail'), 'Remove Gmail'));
  const app = await box(options(hub, 'Gmail').locator('.app-icon'));
  expect(heart.y).toBeLessThan(app.y);
  expect(bin.y).toBeGreaterThan(app.y);
  expect(app.width).toBeLessThan(50);
  for (const target of [heart, bin]) expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(36);
  expect(context.pages()).toHaveLength(1);
  expect((await hub.savedData()).opens.gmail).toEqual(opensAt(1, 9));
});

test('lifting a real finger keeps the options open and presses nothing', async ({ hub, context }, { project }) => {
  test.skip(project.name === 'computer', 'needs a touch screen');
  await hub.open({ saved });
  const touch = await context.newCDPSession(hub.page), tile = hub.tile('Gmail');
  await tile.evaluate(element => element.scrollIntoView({ block: 'center' }));
  const box = await tile.boundingBox();
  // Two places: where the heart appears, and where the bin appears.
  for (const y of [box.y + 24, box.y + box.height - 12]) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y }] });
    await hub.page.clock.runFor(1600);
    await expect(options(hub, 'Gmail')).toBeVisible();
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await hub.page.clock.runFor(300);
    await expect(options(hub, 'Gmail')).toBeVisible();
    await hub.page.keyboard.press('Escape');
    await hub.page.clock.runFor(500);
  }
  expect(await hub.savedData()).toEqual(saved);  // nothing was changed
  // The next tap works as usual.
  await hub.hold(tile);
  await button(options(hub, 'Gmail'), 'Make Gmail a favorite').tap();
  await expect(tile).toHaveAccessibleName('Open Gmail, favorite');
});

test('the heart makes a favorite, and the same way undoes it', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  await button(options(hub, 'Gmail'), 'Make Gmail a favorite').click();
  await expect(hub.toast).toContainText('Gmail is now a favorite');
  await expect(hub.tile('Gmail')).toHaveAccessibleName('Open Gmail, favorite');
  await hub.hold(hub.tile('Gmail'));
  await button(options(hub, 'Gmail'), 'Remove Gmail from favorites').click();
  await expect(hub.tile('Gmail')).toHaveAccessibleName('Open Gmail');
});

test('experimental apps can be removed from All and Favorites, but never from their own panel', async ({ hub }) => {
  await hub.open({ saved });
  const panel = hub.page.locator('#experimental-apps'), inPanel = panel.getByRole('link', { name: /^Open Easy Weather/ });
  const favorites = button(hub.page.locator('.tabs'), 'Favorites');
  await hub.hold(hub.tile('Easy Weather'));
  await button(options(hub, 'Easy Weather'), 'Remove Easy Weather').click();
  await expect(hub.tile('Easy Weather')).toHaveCount(0);
  await hub.page.reload();
  await expect(hub.tile('Gmail')).toBeVisible();
  await expect(hub.tile('Easy Weather')).toHaveCount(0);

  await hub.hold(inPanel);
  await expect(button(panel, 'Remove Easy Weather')).toHaveCount(0);
  await button(panel, 'Make Easy Weather a favorite').click();
  await favorites.click();
  await expect(hub.tile('Easy Weather')).toBeVisible();
  await button(hub.page, 'Edit apps').click();
  await button(hub.apps, 'Remove Easy Weather').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(0);
  await expect(button(panel, 'Remove Easy Weather')).toHaveCount(0);
  await expect(inPanel).toBeVisible();
});

test('adding shows progress before it says Added', async ({ hub }) => {
  await hub.open();
  await button(hub.page, 'Add apps').click();
  const add = hub.add.locator('li', { hasText: 'WhatsApp' }).getByRole('button');
  await add.click();
  await expect(add).toHaveAccessibleName('Adding WhatsApp');
  await expect(add).toBeDisabled();
  await hub.page.clock.runFor(700);
  await expect(add).toHaveAccessibleName('Added WhatsApp');
});

test('tapping elsewhere or Escape closes the options', async ({ hub }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  await hub.page.locator('#sky h1').click();
  await expect(options(hub, 'Gmail')).toHaveCount(0);
  await hub.hold(hub.tile('Gmail'));
  await hub.page.keyboard.press('Escape');
  await expect(options(hub, 'Gmail')).toHaveCount(0);
  await expect(hub.tile('Gmail')).toBeVisible();
});

test('the options wait for a full second, even when Android signals a hold earlier', async ({ hub }) => {
  await hub.open({ saved });
  const tile = hub.tile('Gmail');
  await tile.dispatchEvent('pointerdown', { button: 0 });
  await hub.page.clock.runFor(400);
  await tile.dispatchEvent('contextmenu');
  await hub.page.clock.runFor(200);
  await expect(options(hub, 'Gmail')).toHaveCount(0);
  await hub.page.clock.runFor(700);
  await expect(options(hub, 'Gmail')).toBeVisible();
});

test('moving a finger to scroll cancels the hold', async ({ hub }) => {
  await hub.open({ saved });
  const tile = hub.tile('Gmail');
  await tile.dispatchEvent('pointerdown', { button: 0, clientX: 50, clientY: 500 });
  await tile.dispatchEvent('pointermove', { clientX: 50, clientY: 470 });
  await hub.page.clock.runFor(2000);
  await expect(tile).toBeVisible();
  await expect(options(hub, 'Gmail')).toHaveCount(0);
});

test('search appears above 15 apps, forgives a typing mistake and looks only in the hub', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved: { apps: POPULAR.slice(0, 13) } });  // the 2 experimental apps make 15
  const search = hub.page.getByRole('searchbox', { name: 'Search my apps' });
  await expect(search).toBeHidden();
  await button(hub.page, 'Add apps').click();
  await hub.add.getByRole('searchbox').fill('google drive');
  await button(hub.add, 'Add Google Drive').click();
  await button(hub.add, 'Done').click();
  await expect(search).toBeVisible();
  await search.fill('yuotube');
  await expect(hub.apps.locator('.tile')).toHaveCount(1);
  await expect(button(hub.page, 'Add an app')).toHaveCount(0);
  await expect(hub.tile('YouTube')).toBeVisible();
  await search.fill('paypal');  // popular, but not in this hub
  await expect(hub.apps).toContainText('No app called “paypal” in your hub.');
});

test('removing down to 15 apps while searching brings all apps back', async ({ hub }) => {
  await hub.open({ saved: { apps: POPULAR.slice(0, 14) } });  // 16 with the 2 experimental apps
  await hub.page.getByRole('searchbox', { name: 'Search my apps' }).fill('zoom');
  await expect(hub.apps.locator('.tile')).toHaveCount(1);
  await hub.hold(hub.tile('Zoom'));
  await button(options(hub, 'Zoom'), 'Remove Zoom').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(15);
});

test('two tabs stay in step', async ({ hub, context }) => {
  await hub.open({ saved });
  const other = await context.newPage();
  await other.goto('/');
  await other.locator('#app-list').getByRole('link', { name: 'Open Gmail' }).click({ button: 'right' });
  await other.locator('#app-list').getByRole('button', { name: 'Remove Gmail' }).click();
  await expect.poll(async () => { await hub.page.clock.runFor(50); return hub.tile('Gmail').count(); }).toBe(0);
});

test('everything can be done with the keyboard', async ({ hub, context }) => {
  await hub.open({ saved });
  await hub.tile('Gmail').focus();
  await hub.tile('Gmail').dispatchEvent('contextmenu');  // what the keyboard's menu key sends
  await expect(button(options(hub, 'Gmail'), 'Make Gmail a favorite')).toBeFocused();
  await hub.page.keyboard.press('Escape');
  await expect(hub.tile('Gmail')).toBeFocused();
  const opened = context.waitForEvent('page');
  await hub.tile('Easy Weather').focus();  // a web link on every device
  await hub.page.keyboard.press('Enter');
  await opened;
});
