// The band at the bottom of the page: the DhananjayX badge, grouped links, and the copyright line.
import { SITE } from '../../config/site.js';
import { VERSION } from '../../config/version.js';
import { versionText } from '../../core/version.js';
import { el } from '../../shared/dom.js';

export function createFooter(root, { privacyDialog }) {
  const link = (text, href) => el('a', { href }, text);
  root.querySelector('.dx').href = SITE.sourceUrl;
  root.querySelector('.about-links').prepend(link('Source code', SITE.sourceUrl));
  root.querySelector('.legal-links').append(
    el('button', { type: 'button', onclick: () => privacyDialog.showModal() }, 'Privacy and terms'),
    link(SITE.licenseName, SITE.licenseUrl),
  );
  root.querySelector('.contact-links').append(link(SITE.email, `mailto:${SITE.email}`));
  root.querySelector('.copyright').textContent = `© ${SITE.year} ${SITE.maker}. No ads. No warranty.`;
  root.querySelector('.version').textContent = versionText(VERSION);
  privacyDialog.querySelector('.button').addEventListener('click', () => privacyDialog.close());
  privacyDialog.addEventListener('click', event => { if (event.target === privacyDialog) privacyDialog.close(); });
}
