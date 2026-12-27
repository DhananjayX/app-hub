// An app as the user sees it: its icon, the tile that opens it, the options shown after holding it,
// and the tile that removes it while editing.
import { el, icon } from './dom.js';
import { onPressAndHold } from './press-and-hold.js';

// White is hard to read on a light color such as yellow.
function isLight(color) {
  const [red, green, blue] = [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16));
  return (red * 299 + green * 587 + blue * 114) / 1000 > 165;
}

// An app has a picture, a white logo, a drawing, or else its first letter.
function appPicture({ name = '', letter = name[0], logo, logoFills, mark, icon: drawing }) {
  if (logo) return el('img', { src: logo, alt: '', draggable: 'false', class: logoFills && 'fills' });
  if (mark || drawing) return icon(mark ?? drawing, mark && 'brands');
  return el('b', { 'aria-hidden': 'true' }, letter);
}

export const appIcon = (app, scale = 1) =>
  el('span', { class: `app-icon ${isLight(app.color) ? 'light' : ''}`, vars: { '--app-color': app.color, '--scale': scale } }, appPicture(app));

// Tapping opens the app. It is a real link, so the phone can hand it over to the installed app.
function openTile({ app, href, favorite, note, scale, key }, { onOpen, onHold }) {
  const tile = el('a', {
    class: 'tile', href, 'data-key': key, draggable: 'false',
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
function optionsTile({ app, favorite, key, canFavorite = true, canRemove }, { onFavorite, onRemove }) {
  const option = (kind, iconName, label, action) =>
    el('button', { type: 'button', class: `option ${kind}`, 'aria-label': label, onclick: () => action(app) }, el('span', {}, icon(iconName)));
  return el('div', { class: 'tile options', 'data-key': key, role: 'group', 'aria-label': `Options for ${app.name}` },
    canFavorite && option(favorite ? 'favorite on' : 'favorite', 'heart', favorite ? `Remove ${app.name} from favorites` : `Make ${app.name} a favorite`, onFavorite),
    appIcon(app),
    canRemove && option('remove', 'bin', `Remove ${app.name}`, onRemove));
}

const removeTile = ({ app, scale, key }, { onRemove }) =>
  el('button', { type: 'button', class: 'tile removable', 'data-key': key, 'aria-label': `Remove ${app.name}`, onclick: () => onRemove(app) },
    el('span', { class: 'tile-frame' }, appIcon(app, scale), el('span', { class: 'badge' }, icon('minus'))),
    el('span', {}, app.name));

// `actions` is { onOpen(app), onHold(key), onFavorite(app), onRemove(app) }.
export function appTile(tile, actions) {
  const build = tile.editing && tile.canRemove ? removeTile : tile.showOptions ? optionsTile : openTile;
  return build(tile, actions);
}
