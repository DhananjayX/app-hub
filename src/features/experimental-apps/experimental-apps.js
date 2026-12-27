// The owner's own experimental apps, always first, with the Edit and Add buttons beside the title.
import { SITE } from '../../config/site.js';
import { appTile } from '../../shared/app-tile.js';
import { el, icon, replaceContents } from '../../shared/dom.js';

export function createExperimentalApps(root, { hrefFor, tileActions, onAdd, onToggleEdit }) {
  const title = root.querySelector('h2'), tiles = root.querySelector('.tiles');
  const addButton = root.querySelector('.add'), editButton = root.querySelector('.edit');
  addButton.append(el('span', {}, icon('plus')));
  addButton.addEventListener('click', onAdd);
  editButton.addEventListener('click', onToggleEdit);
  return {
    render({ apps, isFavorite, optionsKey, editing, canEdit }) {
      editButton.hidden = !canEdit;
      editButton.setAttribute('aria-pressed', editing);
      editButton.setAttribute('aria-label', editing ? 'Done' : 'Edit apps');
      editButton.replaceChildren(el('span', {}, icon(editing ? 'check' : 'pencil')));
      title.textContent = apps.length ? SITE.experimentalTitle : 'My apps';  // hidden while searching
      tiles.hidden = apps.length === 0;
      replaceContents(tiles, ...apps.map(app => {
        const key = `experimental ${app.id}`;
        return appTile({ app, key, href: hrefFor(app), favorite: isFavorite(app), showOptions: key === optionsKey, editing }, tileActions);
      }));
    },
  };
}
