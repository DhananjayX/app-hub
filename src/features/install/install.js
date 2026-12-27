// The "Add to home screen?" card that floats at the bottom, as in Easy Weather.
// It appears after a few seconds unless the hub is already installed. "Install app" in the footer brings it back.
import { installSteps } from '../../core/install-help.js';

const SHOW_AFTER_MS = 5000;                   // let people see their apps first
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;    // "Not now" lasts a week
const SNOOZE_KEY = 'hub.installSnoozedUntil', INSTALLED_KEY = 'hub.installed';

// The card still works, without remembering, when the browser blocks saving.
const read = (storage, key) => { try { return Number(storage.getItem(key)) || 0; } catch { return 0; } };
const write = (storage, key, value) => { try { storage.setItem(key, String(value)); } catch { /* not saved */ } };

const runsAsApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function createInstall({ card, againButton, storage }) {
  // On Android the installed app and Chrome share saved data, so this also tells Chrome. iPhones keep them apart.
  if (runsAsApp()) { write(storage, INSTALLED_KEY, 1); return; }

  const steps = card.querySelector('.install-steps'), [installButton, laterButton] = card.querySelectorAll('button');
  const help = installSteps(navigator);
  let offer = null;       // the browser's own install prompt; it can be used once
  let ready = false;
  let installed = read(storage, INSTALLED_KEY) === 1;
  let snoozedUntil = read(storage, SNOOZE_KEY);

  function render() {
    const possible = ready && !installed && Boolean(offer || help), snoozed = Date.now() < snoozedUntil;
    card.hidden = !possible || snoozed;
    againButton.hidden = !possible || !snoozed;
  }
  function setInstalled(value) { installed = value; write(storage, INSTALLED_KEY, Number(value)); render(); }
  function snoozeUntil(time) { snoozedUntil = time; write(storage, SNOOZE_KEY, time); render(); }
  function showSteps() {
    steps.textContent = help;
    steps.hidden = false;
    installButton.hidden = true;
  }

  // Browsers only offer this when the hub is not installed, for example after it was removed.
  addEventListener('beforeinstallprompt', event => { event.preventDefault(); offer = event; setInstalled(false); });
  addEventListener('appinstalled', () => setInstalled(true));
  installButton.addEventListener('click', () => {
    if (!offer) return showSteps();
    offer.prompt();
    offer = null;
    card.hidden = true;
  });
  laterButton.addEventListener('click', () => snoozeUntil(Date.now() + SNOOZE_MS));
  againButton.addEventListener('click', () => snoozeUntil(0));

  setTimeout(async () => {
    try {
      const apps = await navigator.getInstalledRelatedApps?.();  // Chrome on Android
      if (apps?.length && !offer) setInstalled(true);
    } catch { /* not supported here */ }
    ready = true;
    render();
  }, SHOW_AFTER_MS);
}
