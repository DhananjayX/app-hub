// The Add screen: a few suggestions, one button for each kind of app, and a search for any app or website.
import { looksLikeLink, parseWebLink } from '../../core/links.js';
import { el, icon, replaceContents } from '../../shared/dom.js';
import { addRow } from './add-row.js';

const ADDING_MS = 600;  // long enough to see that something is happening
const SHORT_LIST = 4;   // rows shown before "Show all"
const MIN_LOOK_UP = 2;  // letters

// getChoices() returns { title, inHub, before, suggested }, ofKind(kind) and search(text) a list.
// Apps are { app, note } and websites are { link, look, note }. lookUp(text) asks the internet for more sites.
// isAdded and isLinkAdded say whether something is already in the section being added to.
export function createAddApps(dialog, { kinds, getChoices, ofKind, search, lookUp, lookOfSite, isAdded, isLinkAdded, onAdd, onAddLink }) {
  const input = dialog.querySelector('input'), list = dialog.querySelector('.choices'), kindBar = dialog.querySelector('.kinds');
  const doneButton = dialog.querySelector('.done');
  // Both stay the same while things are added, so that rows do not jump.
  let choices, found = null;
  let kind = null, online = null;
  let expanded = new Set(), justAdded = null;
  const adding = new Set();

  // ---- Rows ----
  // Shows a spinner for a moment before the app is really added, then plays the effect once.
  function addAfterPause(key, add) {
    adding.add(key);
    render();
    setTimeout(() => { adding.delete(key); add(); justAdded = key; render(); justAdded = null; }, ADDING_MS);
  }
  const stateOf = (key, added) => (adding.has(key) ? 'adding' : justAdded === key ? 'just-added' : added ? 'added' : 'add');

  const appRow = ({ app, note }) => addRow({ look: app, name: app.name, note, state: stateOf(app.id, isAdded(app)), onAdd: () => addAfterPause(app.id, () => onAdd(app)) });
  const siteRow = ({ link, look = lookOfSite(link.url), note = 'Website' }) =>
    addRow({ look, name: link.name, note, state: stateOf(link.url, isLinkAdded(link)), onAdd: () => addAfterPause(link.url, () => onAddLink(link)) });

  // ---- Sections ----
  const section = (title, rows, ...more) => rows.length > 0 && el('section', {}, title && el('h2', {}, title), el('ul', {}, ...rows), ...more);

  function shortSection(title, items) {
    if (items.length <= SHORT_LIST + 1 || expanded.has(title)) return section(title, items.map(appRow));
    const showAll = () => { expanded.add(title); render(); };
    return section(title, items.slice(0, SHORT_LIST).map(appRow), el('button', { type: 'button', class: 'text-button', onclick: showAll }, `Show all ${items.length}`));
  }

  const startSections = () => (kind
    ? [section(kinds[kind], ofKind(kind).map(appRow))]
    : [shortSection('In your hub', choices.inHub), shortSection('You had these before', choices.before), section('Suggested', choices.suggested.map(appRow))]);

  // ---- Search ----
  // Gives the row for a pasted address, unless it is one of the websites already found.
  function typedLink(text) {
    const link = parseWebLink(text);
    if (!link) return el('p', { class: 'hint' }, 'That link can’t be added. Use a web address that starts with https.');
    const isFound = found.some(item => item.link?.name === link.name) && new URL(link.url).pathname === '/';
    return !isFound && section('', [siteRow({ link })]);
  }

  // Asks only when tapped, and ignores an answer that arrives after the text has changed.
  async function askOnline(text) {
    const asked = online = { status: 'busy' };
    render();
    try { asked.sites = await lookUp(text); asked.status = 'done'; } catch { asked.status = 'failed'; }
    if (online === asked) render();
  }

  function onlineSection(text) {
    if (online?.status === 'busy') return el('p', { class: 'hint', role: 'status' }, 'Looking…');
    if (online?.status === 'done' && online.sites.length) return section('Found online', online.sites.map(siteRow));
    if (online?.status === 'done') return el('p', { class: 'hint', role: 'status' }, 'Nothing found. Paste its web address above to add it.');
    return el('section', { class: 'look-up' },
      online && el('p', { class: 'hint', role: 'status' }, 'Couldn’t look online. Check your connection.'),
      el('button', { type: 'button', class: 'text-button', 'data-key': 'look up', onclick: () => askOnline(text) }, icon('search'), online ? 'Try again' : `Find “${text}” online`),
      el('small', {}, 'Sends this word to Wikidata, the free database behind Wikipedia.'));
  }

  function searchSections(text) {
    found ??= search(text);
    const isLink = looksLikeLink(text);
    return [
      isLink && typedLink(text),
      section('', found.map(item => (item.app ? appRow(item) : siteRow(item)))),
      !isLink && text.length >= MIN_LOOK_UP && onlineSection(text),
    ];
  }

  // ---- Screen ----
  function render() {
    const text = input.value.trim();
    kindBar.hidden = Boolean(text);
    for (const button of kindBar.children) button.setAttribute('aria-pressed', String(button.dataset.kind === kind));
    const sections = (text ? searchSections(text) : startSections()).filter(Boolean);
    replaceContents(list, ...(sections.length ? sections : [el('p', { class: 'hint' }, 'Type the name of an app or website.')]));
  }

  function pickKind(name) {
    kind = kind === name ? null : name;
    dialog.scrollTop = 0;
    render();
  }

  kindBar.append(...Object.entries(kinds).map(([id, name]) => el('button', { type: 'button', 'data-kind': id, onclick: () => pickKind(id) }, name)));
  doneButton.append(el('span', {}, icon('check')));
  doneButton.addEventListener('click', () => dialog.close());
  input.addEventListener('input', () => { online = found = null; dialog.scrollTop = 0; render(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  return {
    open() {
      choices = getChoices();
      kind = online = found = null;
      expanded = new Set();
      dialog.querySelector('h2').textContent = choices.title;
      input.value = '';
      render();
      dialog.showModal();
      dialog.scrollTop = kindBar.scrollLeft = 0;
    },
  };
}
