import { expect, opensAt, test } from './hub-page.js';

const saved = {
  apps: ['gmail', 'youtube', 'paypal'], favorites: ['youtube'],
  opens: { gmail: opensAt(1, 9), youtube: opensAt(6, 5) },
};
const names = locator => locator.locator('.tile').evaluateAll(tiles => tiles.map(tile => tile.getAttribute('aria-label').replace(/^Open |, favorite$/g, '')));

const clock = hub => hub.page.getByRole('heading', { level: 1 }), fact = hub => hub.page.locator('.sky-fact');

test('the sky shows the time, the day and a fact, and a tap shows the next fact', { tag: '@base' }, async ({ hub }) => {
  await hub.open({ saved });
  await expect(clock(hub)).toHaveText('9:00 AM');
  await expect(hub.page.locator('.today')).toHaveText('Sunday, December 27');
  await expect(hub.page.locator('#sky')).not.toContainText('Gmail');  // it no longer talks about apps
  const seen = ['15 h left today', 'New moon in 11 days', 'Day 361 of 365, 4 to go'];
  for (const text of [...seen, seen[0]]) {
    await expect(fact(hub)).toHaveText(text);
    await fact(hub).click();
  }
});

test('the clock moves every minute and the sky changes with the part of the day', async ({ hub }) => {
  await hub.open({ time: new Date('2026-12-27T19:58:30-05:00') });
  const time = () => hub.page.locator('html').getAttribute('data-time');
  await expect(clock(hub)).toHaveText('7:58 PM');
  await expect(hub.page.locator('.sky-title')).toHaveText('App Hub Everything in easy reach');
  expect(await time()).toBe('evening');
  await expect(hub.page.locator('.orb svg')).toBeHidden();
  await hub.page.clock.runFor(90_000);
  await expect(clock(hub)).toHaveText('8:00 PM');
  await expect(hub.page.locator('.sky-title')).toHaveText('App Hub Lined up like stars');
  expect(await time()).toBe('early-night');
  await expect(hub.page.locator('.orb svg')).toBeVisible();  // the moon
  await expect(hub.page.locator('html')).toHaveCSS('color-scheme', 'dark');
});

test('the sun and moon never cover the title', async ({ hub }) => {
  await hub.open({ time: new Date('2026-12-27T05:00:00-05:00') });
  const covered = () => hub.page.evaluate(() => {
    const orb = document.querySelector('.orb'), text = document.createRange();
    text.selectNodeContents(document.querySelector('.sky-title'));
    const sky = orb.offsetParent.getBoundingClientRect(), radius = orb.offsetWidth / 2;
    const x = sky.left + parseFloat(orb.style.left) / 100 * sky.width, y = sky.top + parseFloat(orb.style.top) / 100 * sky.height;
    // The line boxes of the text itself; how far is the middle of the sun from the nearest one?
    return [...text.getClientRects()].filter(box => box.width).some(box =>
      Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom)) < radius - 1);
  });
  for (let hour = 0; hour < 24; hour += 0.5) {
    expect(await covered(), `${hour} hours after 5 am`).toBe(false);
    await hub.page.clock.fastForward(30 * 60_000);
  }
});

test('a minute passing does not close the options of an app', async ({ hub }) => {
  await hub.open({ saved });
  await hub.hold(hub.tile('Gmail'));
  await hub.page.clock.runFor(61_000);
  await expect(hub.apps.getByRole('group', { name: 'Options for Gmail' })).toBeVisible();
});

test('opens are counted in the current part of the day', async ({ hub }) => {
  await hub.open({ saved });
  await hub.tile('PayPal').click();
  expect((await hub.savedData()).opens.paypal).toEqual(opensAt(1, 1));
});

test('experimental apps are yellow only in their own panel', async ({ hub }) => {
  await hub.open({ saved });
  const background = locator => locator.evaluate(node => [node, ...node.querySelectorAll('.tile')].map(item => getComputedStyle(item).backgroundImage + getComputedStyle(item, '::before').backgroundImage).join());
  expect(await background(hub.page.locator('#experimental-apps'))).toContain('gradient');
  expect(await background(hub.apps.locator('.tiles'))).not.toContain('gradient');
});

test('apps keep their places while the hub is open and are rearranged next time', async ({ hub }) => {
  await hub.open({ saved: { apps: ['gmail', 'youtube'], opens: { gmail: opensAt(1, 2), youtube: opensAt(1, 1) } } });
  const before = await names(hub.apps);
  expect(before).toEqual(['Gmail', 'YouTube', 'Easy Weather', 'Easy To-Do']);
  for (let i = 0; i < 3; i++) { await hub.tile('Easy Weather').click(); await hub.page.clock.runFor(500); }
  expect(await names(hub.apps)).toEqual(before);
  await hub.page.reload();
  await expect(hub.tile('Easy Weather')).toContainText('3 times');
  expect(await names(hub.apps)).toEqual(['Easy Weather', 'Gmail', 'YouTube', 'Easy To-Do']);
});
