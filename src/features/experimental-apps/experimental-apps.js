// The owner's own experimental apps, always first. Hidden while searching.
import { SITE } from '../../config/site.js';
import { appTile } from '../../shared/app-tile.js';
import { replaceContents } from '../../shared/dom.js';

export function createExperimentalApps(root, { hrefFor, tileActions }) {
  const tiles = root.querySelector('.tiles');
  root.querySelector('h2').textContent = SITE.experimentalTitle;
  return {
    render({ apps, isFavorite, optionsKey }) {
      root.hidden = apps.length === 0;
      replaceContents(tiles, ...apps.map(app => {
        const key = `experimental ${app.id}`;
        return appTile({ app, key, href: hrefFor(app), favorite: isFavorite(app), showOptions: key === optionsKey }, tileActions);
      }));
    },
  };
}
