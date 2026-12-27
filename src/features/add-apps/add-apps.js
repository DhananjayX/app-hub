// The Add screen: apps the user had before, popular apps, or any web link.
import { WEB_LINK_LOOK } from '../../core/catalog.js';
import { looksLikeLink, parseWebLink } from '../../core/links.js';
import { matches } from '../../core/search.js';
import { appIcon } from '../../shared/app-tile.js';
import { el, icon, replaceContents } from '../../shared/dom.js';

const SEARCH_HINT = 'Search, or paste a web link', LINK_HINT = 'Example: bbc.com';

const ADDING_MS = 600;  // long enough to see that something is happening

// Shows a spinner for a moment before the app is really added.
function addAfterPause(button, add) {
  button.disabled = true;
  button.classList.add('adding');
  button.replaceChildren(el('span', { class: 'spinner' }), 'Adding');
  setTimeout(add, ADDING_MS);
}

function row({ app, name = app.name, note, label = 'Add', added = false, justAdded = false, onclick }) {
  const button = el('button', { type: 'button', class: `button ${justAdded ? 'just-added' : ''}`, disabled: added, 'data-key': `add ${name}`, 'aria-label': `${added ? 'Added' : label} ${name}`, onclick }, ...(added ? [icon('check'), 'Added'] : [label]));
  return el('li', {}, appIcon(app), el('p', {}, name, el('small', {}, note)), button);
}

const section = (title, rows) => rows.length > 0 && el('section', {}, title && el('h2', {}, title), el('ul', {}, ...rows));

// `getChoices` returns { title, inHub, before, popular }; the last three are lists of { app, note }.
// isAdded and isLinkAdded say whether something is already in the section being added to.
export function createAddApps(dialog, { getChoices, isAdded, isLinkAdded, onAdd, onAddLink }) {
  const input = dialog.querySelector('input'), list = dialog.querySelector('.choices');
  let justAdded = null;
  let choices;  // fixed while the screen is open, so rows do not jump when something is added

  const addWith = (key, add) => event => addAfterPause(event.currentTarget, () => { justAdded = key; add(); render(); justAdded = null; });

  const appRows = items => items
    .filter(({ app }) => matches(app.name, input.value))
    .map(({ app, note }) => row({ app, note, added: isAdded(app), justAdded: justAdded === app.id, onclick: addWith(app.id, () => onAdd(app)) }));

  function askForLink() { input.placeholder = LINK_HINT; input.focus(); }

  function linkSection(text) {
    if (!text) return section('', [row({ app: WEB_LINK_LOOK, name: 'Any website or web app', note: 'Paste or type its link', label: 'Add link', onclick: askForLink })]);
    if (!looksLikeLink(text)) return null;
    const link = parseWebLink(text);
    if (!link) return el('p', { class: 'hint' }, 'That link can’t be added. Use a web address that starts with https.');
    const added = isLinkAdded(link);
    return section('Web link', [row({ app: WEB_LINK_LOOK, name: link.name, note: added ? 'Already added' : 'Opens this website', added, justAdded: justAdded === link.url, onclick: addWith(link.url, () => onAddLink(link)) })]);
  }

  function render() {
    const sections = [
      linkSection(input.value.trim()),
      section('In your hub', appRows(choices.inHub)),
      section('You had these before', appRows(choices.before)),
      section('Popular apps', appRows(choices.popular)),
    ].filter(Boolean);
    replaceContents(list, ...(sections.length ? sections : [el('p', { class: 'hint' }, 'Nothing found. Paste its web link above to add it.')]));
  }

  input.addEventListener('input', render);
  dialog.querySelector('.done').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  return {
    open() {
      choices = getChoices();
      dialog.querySelector('h2').textContent = choices.title;
      input.value = '';
      input.placeholder = SEARCH_HINT;
      render();
      dialog.showModal();
      dialog.scrollTop = 0;
    },
  };
}
