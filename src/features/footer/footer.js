// The dark band at the very bottom of the page: the DhananjayX name, a few links, the copyright line and the version.
import { SITE } from '../../config/site.js';
import { VERSION } from '../../config/version.js';
import { versionText } from '../../core/version.js';
import { el } from '../../shared/dom.js';

export function createFooter(root, { privacyDialog }) {
  const link = (text, href) => el('a', { href }, text);
  root.querySelector('.dx').href = SITE.sourceUrl;
  root.querySelector('.footer-links').append(
    link('Source code', SITE.sourceUrl),
    el('button', { type: 'button', onclick: () => privacyDialog.showModal() }, 'Privacy and terms'),
    link(SITE.licenseName, SITE.licenseUrl),
  );
  root.querySelector('.copyright').textContent = `© ${SITE.year} ${SITE.maker}`;
  root.querySelector('.version').textContent = versionText(VERSION);
  privacyDialog.querySelector('.button').addEventListener('click', () => privacyDialog.close());
  privacyDialog.addEventListener('click', event => { if (event.target === privacyDialog) privacyDialog.close(); });
}
