// The few apps suggested for this time of day.
import { openTile } from '../../shared/app-tile.js';
import { replaceContents } from '../../shared/dom.js';

export function createForNow(root, { hrefFor, onOpen, onHold }) {
  const tiles = root.querySelector('.tiles');
  return {
    render({ apps, isFavorite }) {
      root.hidden = apps.length === 0;
      replaceContents(tiles, ...apps.map(app =>
        openTile({ app, href: hrefFor(app), favorite: isFavorite(app), key: `now ${app.id}`, onOpen, onHold })));
    },
  };
}
