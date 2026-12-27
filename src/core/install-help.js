// Phones do not let a page install itself. Some browsers offer a prompt; the rest need the user to follow steps.
import { detectPlatform } from './platform.js';

const OPENED_INSIDE_AN_APP = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)/;

// Returns the steps to show, or null where the hub can only be installed through the browser's own prompt.
export function installSteps(device) {
  const platform = detectPlatform(device), { userAgent } = device;
  if (platform === 'computer') return null;
  if (OPENED_INSIDE_AN_APP.test(userAgent) || (platform === 'iphone' && !/Safari\//.test(userAgent))) {
    return `First open this page in ${platform === 'iphone' ? 'Safari' : 'Chrome'}: look for “Open in browser” in this app’s menu.`;
  }
  return platform === 'iphone'
    ? 'Tap the Share button in your browser (you may need to tap ⋯ first), scroll down and tap “Add to Home Screen”, then “Add”.'
    : 'Tap your browser’s menu (⋮), then “Add to Home screen” or “Install app”.';
}
