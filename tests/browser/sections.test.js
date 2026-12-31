import { expect, opensAt, test } from './hub-page.js';

const saved = { apps: ['gmail', 'youtube'], favorites: ['youtube'], opens: { gmail: opensAt(1, 9) } };
const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const tab = (hub, name) => button(hub.page.locator('.tabs'), name);
const tabNames = hub => hub.page.locator('.tabs button').evaluateAll(tabs => tabs.map(item => item.getAttribute('aria-label')));

async function openEditor(hub) {
  await button(hub.page, 'Edit sections').click();
  return hub.page.locator('#edit-sections');
}

test('adding in a section puts the app there and in All, and is remembered', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  expect(await tabNames(hub)).toEqual(['All', 'Favorites', 'Travel', '$', 'Social']);
  await tab(hub, 'Travel').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(0);
  await expect(hub.apps.locator('.hint')).toHaveCount(0);  // the dotted square is enough
  await button(hub.page, 'Add apps to Travel').click();
  await expect(hub.add.getByRole('heading', { name: 'Add to Travel' })).toBeVisible();
  await button(hub.add, 'Add Google Maps').click();  // new to the hub
  await button(hub.add, 'Add Gmail').click();        // already in All
  await expect(button(hub.add, 'Added Gmail')).toBeDisabled();
  await button(hub.add, 'Done').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(2);
  await hub.page.reload();
  await expect(tab(hub, 'Travel')).toHaveAttribute('aria-pressed', 'true');
  await expect(hub.apps.locator('.tile')).toHaveCount(2);
  await tab(hub, 'All').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(5);  // with the 2 experimental apps
});

test('every section ends with a dotted square, the size of an app, that adds to it', async ({ hub }) => {
  await hub.open({ saved: { ...saved, opens: {} } });
  const last = hub.apps.locator('.tiles > :last-child');
  await expect(last).toHaveAccessibleName('Add an app');
  const size = locator => locator.evaluate(node => [node.offsetWidth, node.offsetHeight]);  // the final size, also while it is still growing into place
  expect(await size(last.locator('span'))).toEqual(await size(hub.tile('Gmail').locator('.app-icon')));
  for (const name of ['Favorites', 'Travel', '$', 'Social']) {
    await tab(hub, name).click();
    await expect(last).toHaveAccessibleName(`Add an app to ${name}`);
  }
  await last.click();
  await expect(hub.add.getByRole('heading', { name: 'Add to Social' })).toBeVisible();
  await button(hub.add, 'Add Gmail').click();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('Gmail')).toBeVisible();
  await button(hub.page, 'Edit apps').click();  // removing: nothing to add
  await expect(button(hub.page, 'Add an app to Social')).toHaveCount(0);
});

test('the pencil shows only when the section has apps, and removing the last one ends editing', async ({ hub }) => {
  await hub.open({ saved });
  await tab(hub, 'Travel').click();
  await expect(button(hub.page, 'Edit apps')).toBeHidden();
  await expect(button(hub.page, 'Edit sections')).toBeVisible();
  await tab(hub, 'Favorites').click();
  await button(hub.page, 'Edit apps').click();
  await button(hub.apps, 'Remove YouTube').click();
  await expect(hub.apps.locator('.edit')).toBeHidden();
  await tab(hub, 'All').click();
  await expect(button(hub.page, 'Edit apps')).toBeVisible();  // no longer editing
});

test('favorites saved by an older version are in Favorites, with no repeated label', async ({ hub }) => {
  await hub.open({ saved });
  await tab(hub, 'Favorites').click();
  await expect(hub.apps.locator('.tile')).toHaveCount(1);
  await expect(hub.tile('YouTube')).toBeVisible();
  await expect(hub.apps.locator('.apps')).not.toContainText('Favorites');
});

test('adding in Favorites makes a favorite', async ({ hub }) => {
  await hub.open({ saved });
  await tab(hub, 'Favorites').click();
  await button(hub.page, 'Add apps to Favorites').click();
  await button(hub.add, 'Add Google Maps').click();
  await expect(button(hub.add, 'Added Google Maps')).toBeDisabled();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('Google Maps')).toHaveAccessibleName('Open Google Maps, favorite');
});

test('removing in a section keeps the app in All', async ({ hub }) => {
  await hub.open({ saved });
  await tab(hub, 'Favorites').click();
  await hub.hold(hub.tile('YouTube'));
  await button(hub.apps, 'Remove YouTube').click();
  await expect(hub.toast).toHaveText('YouTube removed from Favorites');
  await expect(hub.tile('YouTube')).toHaveCount(0);
  await tab(hub, 'All').click();
  await expect(hub.tile('YouTube')).toHaveAccessibleName('Open YouTube');
});

test('a web link can be added to a section', async ({ hub }) => {
  await hub.open({ saved });
  await tab(hub, 'Social').click();
  await button(hub.page, 'Add apps to Social').click();
  await hub.add.getByRole('searchbox').fill('bbc.com');
  await button(hub.add, 'Add bbc.com').click();
  await expect(button(hub.add, 'Added bbc.com')).toBeDisabled();
  await button(hub.add, 'Done').click();
  await expect(hub.tile('bbc.com')).toBeVisible();
});

test('sections can be renamed, added and removed, but not the fixed ones', async ({ hub }) => {
  await hub.open({ saved });
  const editor = await openEditor(hub);
  await expect(editor.getByText('Always here')).toHaveCount(3);
  await editor.getByLabel('Name of $').fill('Bank');
  await editor.getByLabel('Name of $').press('Enter');
  await editor.getByLabel('New section').fill('Games');
  await button(editor, 'Add').click();
  await editor.getByLabel('New section').fill('games');
  await button(editor, 'Add').click();
  await expect(editor.getByRole('status')).toContainText('already taken');
  await button(editor, 'Remove Social').click();
  await expect(editor.getByLabel('Name of Social')).toBeVisible();  // the first tap only asks
  await button(editor, 'Really remove Social').click();
  await button(editor, 'Done').click();
  await expect(editor).toBeHidden();
  await expect(tab(hub, 'Games')).toBeVisible();
  expect(await tabNames(hub)).toEqual(['All', 'Favorites', 'Travel', 'Bank', 'Games']);
  await hub.page.reload();
  await expect(tab(hub, 'Bank')).toBeVisible();
  expect(await tabNames(hub)).toEqual(['All', 'Favorites', 'Travel', 'Bank', 'Games']);
});

test('with many sections the tabs scroll, the page does not, and no more than 12 fit', async ({ hub }) => {
  const sections = Array.from({ length: 10 }, (_, i) => ({ id: `own-${i + 1}`, name: `A long section ${i}`, apps: [] }));
  await hub.open({ saved: { ...saved, sections, section: 'own-10' } });
  await expect(tab(hub, 'A long section 9')).toBeInViewport();
  expect(await hub.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const editor = await openEditor(hub);
  await expect(editor.getByLabel('New section')).toBeHidden();
});
