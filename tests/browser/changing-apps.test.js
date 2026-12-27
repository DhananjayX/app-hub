import { expect, opensAt, test } from './hub-page.js';

const saved = { apps: ['gmail', 'youtube'], opens: { gmail: opensAt(1, 9) } };
const button = (scope, name) => scope.getByRole('button', { name, exact: true });

test('remove, undo, remove again, then add back from the top with its history', async ({ hub }) => {
  await hub.open({ saved });
  await button(hub.page, 'Edit').click();
  await button(hub.page, 'Remove Gmail').click();
  await expect(button(hub.page, 'Remove Gmail')).toHaveCount(0);
  await button(hub.toast, 'Undo').click();
  await button(hub.page, 'Remove Gmail').click();
  await button(hub.page, 'Add').click();
  await expect(hub.add.locator('section').nth(1)).toContainText('You had these before');
  await expect(hub.add.locator('section').nth(1).locator('li').first()).toContainText('Opened 9 times');
  await button(hub.add, 'Add Gmail').click();
  await expect(button(hub.add, 'Added Gmail')).toBeDisabled();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('Gmail')).toContainText('9 times');
});

test('a removed owner app stays removed after a reload', async ({ hub }) => {
  await hub.open({ saved });
  await button(hub.page, 'Edit').click();
  await button(hub.page, 'Remove Easy Weather').click();
  await expect(button(hub.page, 'Remove Easy Weather')).toHaveCount(0);
  await hub.page.reload();
  await expect(hub.tile('Gmail')).toBeVisible();
  await expect(hub.tile('Easy Weather')).toHaveCount(0);
});

test('add a web link once, and refuse unsafe ones', async ({ hub }) => {
  await hub.open();
  await button(hub.page, 'Add').click();
  const input = hub.add.getByRole('searchbox');
  await button(hub.add, 'Add link Any website or web app').click();
  await expect(input).toBeFocused();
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

test('holding marks a favorite without opening the app, and holding again undoes it', async ({ hub, context }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  await expect(hub.toast).toContainText('Gmail is now a favorite');
  await expect(hub.tile('Gmail')).toHaveAccessibleName('Open Gmail, favorite');
  await hub.hold(hub.tile('Gmail'));
  await expect(hub.tile('Gmail')).toHaveAccessibleName('Open Gmail');
  expect(context.pages()).toHaveLength(1);
  expect((await hub.savedData()).opens.gmail).toEqual(opensAt(1, 9));
});

test('Android’s own hold signal marks a favorite once', async ({ hub }) => {
  await hub.open({ saved });
  await hub.tile('Gmail').dispatchEvent('pointerdown', { button: 0 });
  await hub.page.clock.runFor(450);
  await hub.tile('Gmail').dispatchEvent('contextmenu');
  await hub.page.clock.runFor(500);
  expect((await hub.savedData()).favorites).toEqual(['gmail']);
});

test('moving a finger to scroll does not mark a favorite', async ({ hub }) => {
  await hub.open({ saved });
  const tile = hub.tile('Gmail');
  await tile.dispatchEvent('pointerdown', { button: 0, clientX: 50, clientY: 500 });
  await tile.dispatchEvent('pointermove', { clientX: 50, clientY: 470 });
  await hub.page.clock.runFor(1000);
  await expect(tile).toHaveAccessibleName('Open Gmail');
});

test('search forgives a typing mistake and offers Add when nothing is found', async ({ hub }) => {
  await hub.open({ saved });
  const search = hub.page.getByRole('searchbox', { name: 'Search my apps' });
  await search.fill('yuotube');
  await expect(hub.apps.locator('.tile')).toHaveCount(1);
  await expect(hub.tile('YouTube')).toBeVisible();
  await search.fill('spotify');
  await button(hub.page, 'Look for it in Add').click();
  await expect(button(hub.add, 'Add Spotify')).toBeVisible();
});

test('two tabs stay in step', async ({ hub, context }) => {
  await hub.open({ saved });
  const other = await context.newPage();
  await other.goto('/');
  await other.getByRole('button', { name: 'Edit' }).click();
  await other.getByRole('button', { name: 'Remove Gmail' }).click();
  await expect.poll(async () => { await hub.page.clock.runFor(50); return hub.tile('Gmail').count(); }).toBe(0);
});

test('everything can be done with the keyboard', async ({ hub, context }) => {
  await hub.open({ saved });
  await button(hub.page, 'Edit').focus();
  await hub.page.keyboard.press('Enter');
  await expect(button(hub.page, 'Done')).toBeFocused();
  await hub.page.keyboard.press('Enter');
  const opened = context.waitForEvent('page');
  await hub.tile('YouTube').focus();  // a web link on every device
  await hub.page.keyboard.press('Enter');
  await opened;
});
