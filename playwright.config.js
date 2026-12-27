// Browser tests. They use the Chrome that is already installed, pretending to be each kind of device.
import { defineConfig, devices } from '@playwright/test';

const PORT = 8099;
const inChrome = device => ({ ...devices[device], defaultBrowserType: undefined, channel: 'chrome' });

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: true,
  workers: 3,
  timeout: 15_000,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}`, timezoneId: 'America/New_York' },
  webServer: { command: `node tests/browser/server.js ${PORT}`, url: `http://127.0.0.1:${PORT}`, stderr: 'ignore' },
  projects: [
    { name: 'android', use: inChrome('Pixel 7') },
    { name: 'iphone', use: inChrome('iPhone 15') },
    { name: 'computer', use: { channel: 'chrome', viewport: { width: 1280, height: 800 } } },
  ],
});
