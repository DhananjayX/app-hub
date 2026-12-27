// The Add screen: apps the user had before, the owner's apps, popular apps, or any web link.
import { SITE } from '../../config/site.js';
import { WEB_LINK_LOOK } from '../../core/catalog.js';
import { looksLikeLink, parseWebLink } from '../../core/links.js';
import { matches } from '../../core/search.js';
import { appIcon } from '../../shared/app-tile.js';
import { el, replaceContents } from '../../shared/dom.js';

const SEARCH_HINT = 'Search, or paste a web link', LINK_HINT = 'Example: bbc.com';

function row({ app, name = app.name, note, label = 'Add', added = false, onclick }) {
  const button = el('button', { type: 'button', class: 'button', disabled: added, 'data-key': `add ${name}`, 'aria-label': `${added ? 'Added' : label} ${name}`, onclick }, added ? 'Added' : label);
  return el('li', {}, appIcon(app), el('p', {}, name, el('small', {}, note)), button);
}

const section = (title, rows) => rows.length > 0 && el('section', {}, title && el('h2', {}, title), el('ul', {}, ...rows));

// `getChoices` returns { before, own, popular }: lists of { app, note }.
export function createAddApps(dialog, { getChoices, isInHub, isLinkInHub, onAdd, onAddLink }) {
  const input = dialog.querySelector('input'), list = dialog.querySelector('.choices');
  let choices;  // fixed while the screen is open, so rows do not jump when something is added

  const appRows = items => items
    .filter(({ app }) => matches(app.name, input.value))
    .map(({ app, note }) => row({ app, note, added: isInHub(app), onclick() { onAdd(app); render(); } }));

  function askForLink() { input.placeholder = LINK_HINT; input.focus(); }

  function linkSection(text) {
    if (!text) return section('', [row({ app: WEB_LINK_LOOK, name: 'Any website or web app', note: 'Paste or type its link', label: 'Add link', onclick: askForLink })]);
    if (!looksLikeLink(text)) return null;
    const link = parseWebLink(text);
    if (!link) return el('p', { class: 'hint' }, 'That link can’t be added. Use a web address that starts with https.');
    const added = isLinkInHub(link);
    return section('Web link', [row({ app: WEB_LINK_LOOK, name: link.name, note: added ? 'Already in your hub' : 'Opens this website', added, onclick() { onAddLink(link); render(); } })]);
  }

  function render() {
    const sections = [
      linkSection(input.value.trim()),
      section('You had these before', appRows(choices.before)),
      section(`Made by ${SITE.maker}`, appRows(choices.own)),
      section('Popular apps', appRows(choices.popular)),
    ].filter(Boolean);
    replaceContents(list, ...(sections.length ? sections : [el('p', { class: 'hint' }, 'Nothing found. Paste its web link above to add it.')]));
  }

  input.addEventListener('input', render);
  dialog.querySelector('.done').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  return {
    open(query = '') {
      choices = getChoices();
      input.value = query;
      input.placeholder = SEARCH_HINT;
      render();
      dialog.showModal();
      dialog.scrollTop = 0;
    },
  };
}
