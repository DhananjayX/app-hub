// The "Install App Hub?" card, and the "Install app" button in the footer for later.
import { installSteps } from '../../core/install-help.js';

const KEY = 'hub.installAskAgainAt';
const WAIT_MS = 7 * 24 * 60 * 60 * 1000;  // "Not now" lasts a week

const isInstalledApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function createInstall({ card, againButton, storage }) {
  if (isInstalledApp()) return;
  const steps = card.querySelector('.install-steps'), [installButton, laterButton] = card.querySelectorAll('button');
  const help = installSteps(navigator);
  let offer = null;       // the browser's own install prompt; it can be used once
  let installed = false;
  let askAgainAt = 0;
  try { askAgainAt = Number(storage.getItem(KEY)) || 0; } catch { /* saving is blocked */ }

  function render() {
    const possible = !installed && Boolean(offer || help), waiting = Date.now() < askAgainAt;
    card.hidden = !possible || waiting;
    againButton.hidden = !possible || !waiting;
  }
  function askAgain(time) {
    askAgainAt = time;
    try { storage.setItem(KEY, String(time)); } catch { /* it will simply ask next time */ }
    render();
  }
  function showSteps() {
    steps.textContent = help;
    steps.hidden = false;
    installButton.hidden = true;
  }

  addEventListener('beforeinstallprompt', event => { event.preventDefault(); offer = event; installed = false; render(); });
  addEventListener('appinstalled', () => { installed = true; render(); });
  installButton.addEventListener('click', () => {
    if (!offer) return showSteps();
    offer.prompt();
    offer = null;
    render();
  });
  laterButton.addEventListener('click', () => askAgain(Date.now() + WAIT_MS));
  againButton.addEventListener('click', () => { askAgain(0); card.scrollIntoView({ block: 'center' }); });

  render();
  // Chrome on Android can tell that the hub is already installed.
  navigator.getInstalledRelatedApps?.().then(apps => { if (apps.length && !offer) { installed = true; render(); } }).catch(() => {});
}
