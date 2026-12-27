// Shared set-up for the browser tests: opens the hub at a fixed time with chosen saved data.
import { test as base, expect } from '@playwright/test';

export { expect };
const KEY = 'hub.data';
const MORNING = new Date('2026-12-27T09:00:00-05:00');

export const opensAt = (block, count) => Array.from({ length: 8 }, (_, index) => (index === block ? count : 0));

export const test = base.extend({
  hub: async ({ page, context }, use) => {
    // No test reaches a real website, and any error on the page fails the test.
    await context.route(url => url.hostname !== '127.0.0.1', route => route.fulfill({ contentType: 'text/html', body: 'Opened' }));
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

    const apps = page.locator('#app-list');
    await use({
      page, apps,
      add: page.locator('#add-apps'),
      toast: page.locator('#toast'),
      tile: name => apps.getByRole('link', { name: new RegExp(`^Open ${name}`) }),
      async open({ saved, time = MORNING } = {}) {
        await page.clock.install({ time });
        // Only fills in data on the first load, so reloading a page keeps what the test did.
        if (saved !== undefined) {
          await page.addInitScript(([key, text]) => {
            if (location.hostname === '127.0.0.1' && !localStorage.getItem(key)) localStorage.setItem(key, text);
          }, [KEY, typeof saved === 'string' ? saved : JSON.stringify(saved)]);
        }
        await page.goto('/');
        await page.clock.runFor(1000);
      },
      savedData: () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY),
      async hold(locator, ms = 1600) {
        // Like a person, wait until the last change is drawn and the tile has stopped moving.
        await page.clock.runFor(100);
        await locator.evaluate(async tile => {
          const moving = [tile, tile.closest('.groups')].flatMap(element => element?.getAnimations() ?? []);
          await Promise.allSettled(moving.map(animation => animation.finished));
          tile.scrollIntoView({ block: 'center' });  // clear of the search bar
        });
        const box = await locator.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + 30);
        await page.mouse.down();
        await page.clock.runFor(ms);
        await page.mouse.up();
        await page.clock.runFor(300);
      },
    });
    expect(errors).toEqual([]);
  },
});
