// The DhananjayX footer, the same as in Easy Weather, with the privacy text.
import { SITE } from '../../config/site.js';
import { el } from '../../shared/dom.js';

export function fillFooter(root) {
  root.querySelector('.dx').href = SITE.sourceUrl;
  root.querySelector('.legal').append(
    `© ${SITE.year} ${SITE.maker}. No ads. Use, share and change it under the `,
    el('a', { href: SITE.licenseUrl }, SITE.licenseName),
    '. No warranty.',
  );
}
