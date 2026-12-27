// An app as the user sees it: its icon, the tile that opens it, and the options shown after holding it.
import { el, icon } from './dom.js';
import { onPressAndHold } from './press-and-hold.js';

export const appIcon = (app, scale = 1) =>
  el('span', { class: 'app-icon', vars: { '--app-color': app.color, '--scale': scale } }, icon(app.icon));

// Tapping opens the app. It is a real link, so the phone can hand it over to the installed app.
function openTile({ app, href, favorite, note, scale, key }, { onOpen, onHold }) {
  const tile = el('a', {
    class: 'tile', href, 'data-key': key, draggable: 'false',
    target: href.startsWith('https:') && '_blank', rel: 'noopener noreferrer',
    'aria-label': `Open ${app.name}${favorite ? ', favorite' : ''}`,
    onclick: () => onOpen(app),
  },
  el('span', { class: 'tile-frame' }, appIcon(app, scale), favorite && el('span', { class: 'badge' }, icon('star'))),
  el('span', {}, app.name),
  note && el('small', {}, note));
  onPressAndHold(tile, () => onHold(key));
  return tile;
}

// The app made small, with favorite above it and remove below it.
function optionsTile({ app, favorite, key }, { onFavorite, onRemove }) {
  const option = (kind, iconName, label, action) =>
    el('button', { type: 'button', class: `option ${kind}`, 'aria-label': label, onclick: () => action(app) }, el('span', {}, icon(iconName)));
  return el('div', { class: 'tile options', 'data-key': key, role: 'group', 'aria-label': `Options for ${app.name}` },
    option(favorite ? 'favorite on' : 'favorite', 'star', favorite ? `Remove ${app.name} from favorites` : `Make ${app.name} a favorite`, onFavorite),
    appIcon(app),
    option('remove', 'bin', `Remove ${app.name}`, onRemove));
}

// `actions` is { onOpen(app), onHold(key), onFavorite(app), onRemove(app) }.
export const appTile = (tile, actions) => (tile.showOptions ? optionsTile : openTile)(tile, actions);
