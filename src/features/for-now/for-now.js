// The few apps suggested for this time of day, with the Add button beside the title.
import { appTile } from '../../shared/app-tile.js';
import { replaceContents } from '../../shared/dom.js';

export function createForNow(root, { hrefFor, tileActions, onAdd }) {
  const title = root.querySelector('h2'), tiles = root.querySelector('.tiles');
  root.querySelector('.button').addEventListener('click', onAdd);
  return {
    render({ apps, isFavorite, optionsKey }) {
      title.textContent = apps.length ? 'For now' : 'My apps';
      tiles.hidden = apps.length === 0;
      replaceContents(tiles, ...apps.map(app => {
        const key = `now ${app.id}`;
        return appTile({ app, key, href: hrefFor(app), favorite: isFavorite(app), showOptions: key === optionsKey }, tileActions);
      }));
    },
  };
}
