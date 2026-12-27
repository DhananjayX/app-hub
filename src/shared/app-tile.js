// An app as the user sees it: its icon, the tile that opens it, the options shown after holding it,
// and the tile that removes it while editing.
import { el, icon } from './dom.js';
import { onPressAndHold } from './press-and-hold.js';

export const appIcon = (app, scale = 1) =>
  el('span', { class: 'app-icon', vars: { '--app-color': app.color, '--scale': scale } },
    app.logo ? el('img', { src: app.logo, alt: '', draggable: 'false', class: app.logoFills && 'fills' }) : icon(app.icon));

const tileClass = (app, kind = '') => `tile ${kind} ${app.experimental ? 'experimental' : ''}`;

// Tapping opens the app. It is a real link, so the phone can hand it over to the installed app.
function openTile({ app, href, favorite, note, scale, key }, { onOpen, onHold }) {
  const tile = el('a', {
    class: tileClass(app), href, 'data-key': key, draggable: 'false',
    target: href.startsWith('https:') && '_blank', rel: 'noopener noreferrer',
    'aria-label': `Open ${app.name}${favorite ? ', favorite' : ''}`,
    onclick: () => onOpen(app),
  },
  el('span', { class: 'tile-frame' }, appIcon(app, scale)),
  el('span', {}, app.name),
  note && el('small', {}, note));
  onPressAndHold(tile, () => onHold(key));
  return tile;
}

// The app made small, with favorite above it and remove below it.
function optionsTile({ app, favorite, key }, { onFavorite, onRemove }) {
  const option = (kind, iconName, label, action) =>
    el('button', { type: 'button', class: `option ${kind}`, 'aria-label': label, onclick: () => action(app) }, el('span', {}, icon(iconName)));
  return el('div', { class: tileClass(app, 'options'), 'data-key': key, role: 'group', 'aria-label': `Options for ${app.name}` },
    option(favorite ? 'favorite on' : 'favorite', 'star', favorite ? `Remove ${app.name} from favorites` : `Make ${app.name} a favorite`, onFavorite),
    appIcon(app),
    !app.experimental && option('remove', 'bin', `Remove ${app.name}`, onRemove));
}

const removeTile = ({ app, scale, key }, { onRemove }) =>
  el('button', { type: 'button', class: tileClass(app, 'removable'), 'data-key': key, 'aria-label': `Remove ${app.name}`, onclick: () => onRemove(app) },
    el('span', { class: 'tile-frame' }, appIcon(app, scale), el('span', { class: 'badge' }, icon('minus'))),
    el('span', {}, app.name));

// Experimental apps are fixed: they can be favorites but never removed.
// `actions` is { onOpen(app), onHold(key), onFavorite(app), onRemove(app) }.
export function appTile(tile, actions) {
  const build = tile.editing && !tile.app.experimental ? removeTile : tile.showOptions ? optionsTile : openTile;
  return build(tile, actions);
}
