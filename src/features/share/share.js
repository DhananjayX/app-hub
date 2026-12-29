// The Share button in the footer. Phones open their own share menu, which lists every app the person has.
// Elsewhere, or if that menu fails, a small window offers a few apps and a link to copy.
import { SITE } from '../../config/site.js';
import { shareLinks } from '../../core/share-links.js';
import { el, icon } from '../../shared/dom.js';

const COPY = 'Copy link', COPIED = 'Link copied';

export function createShare({ button, dialog }) {
  const details = { title: SITE.name, text: SITE.shareText, url: SITE.url };
  const links = shareLinks(details);
  const logo = file => el('img', { src: `assets/logos/${file}.svg`, alt: '' });
  const choice = (href, picture, name) => el('a', { href, target: '_blank', rel: 'noopener', onclick: () => dialog.close() }, picture, name);
  const copyLabel = el('span', {}, COPY);
  const link = el('p', { class: 'share-link' }, SITE.url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.url);
      copyLabel.textContent = COPIED;
    } catch { copyLabel.textContent = 'Couldn’t copy. Select the link below'; }  // some browsers inside apps block copying
  }
  dialog.querySelector('.share-choices').append(
    choice(links.whatsapp, logo('whatsapp'), 'WhatsApp'),
    choice(links.gmail, logo('gmail'), 'Gmail'),
    choice(links.x, icon('x', 'brands'), 'X (Twitter)'),
    choice(links.facebook, logo('facebook'), 'Facebook'),
    el('button', { type: 'button', onclick: copy }, icon('link'), copyLabel),
  );
  dialog.querySelector('.share-choices').after(link);

  function openWindow() { copyLabel.textContent = COPY; dialog.showModal(); }
  // Computers have a share menu too, but it rarely lists these apps.
  const usePhoneMenu = () => Boolean(navigator.share) && matchMedia('(pointer: coarse)').matches;

  button.prepend(icon('share'));
  button.addEventListener('click', async () => {
    if (!usePhoneMenu()) { openWindow(); return; }
    try { await navigator.share(details); } catch (error) {
      // AbortError: they closed the menu. InvalidStateError: it is already open.
      if (!['AbortError', 'InvalidStateError'].includes(error.name)) openWindow();
    }
  });
  dialog.querySelector('.done').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}
