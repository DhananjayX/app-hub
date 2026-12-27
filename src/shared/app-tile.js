// An app as the user sees it: its icon, and the tile with a name under it.
import { el, icon } from './dom.js';
import { onPressAndHold } from './press-and-hold.js';

export const appIcon = (app, scale = 1) =>
  el('span', { class: 'app-icon', vars: { '--app-color': app.color, '--scale': scale } }, icon(app.icon));

const badge = (kind, iconName) => el('span', { class: `badge ${kind}` }, icon(iconName));

// Tapping opens the app. It is a real link, so the phone can hand it over to the installed app.
export function openTile({ app, href, favorite, note, scale, key, onOpen, onHold }) {
  const isWebPage = href.startsWith('https:');
  const tile = el('a', {
    class: 'tile', href, 'data-key': key, draggable: 'false',
    target: isWebPage && '_blank', rel: 'noopener noreferrer',
    'aria-label': `Open ${app.name}${favorite ? ', favorite' : ''}`,
    onclick: () => onOpen(app),
  },
  el('span', { class: 'tile-frame' }, appIcon(app, scale), favorite && badge('favorite', 'star')),
  el('span', {}, app.name),
  note && el('small', {}, note));
  onPressAndHold(tile, () => onHold(app));
  return tile;
}

export const removeTile = ({ app, scale, key, onRemove }) =>
  el('button', { class: 'tile', type: 'button', 'data-key': key, 'aria-label': `Remove ${app.name}`, onclick: () => onRemove(app) },
    el('span', { class: 'tile-frame' }, appIcon(app, scale), badge('remove', 'minus')),
    el('span', {}, app.name));
