// The user's apps: a tab for each section, the Edit and Add buttons, and the apps of the section on screen.
import { times } from '../../core/wording.js';
import { animateMoves, prefersStill } from '../../shared/animate-moves.js';
import { appTile } from '../../shared/app-tile.js';
import { el, icon, replaceContents } from '../../shared/dom.js';

const SLIDE = { duration: 260, easing: 'ease-out' }, SLIDE_FROM = 60;
const SMALLEST = 0.76;  // size of an app that was never opened, next to the most used one

export function createAppList(root, { hrefFor, tileActions, onShowSection, onAdd, onToggleEdit, onEditSections }) {
  const tabs = root.querySelector('.tabs'), box = root.querySelector('.apps');
  const addButton = root.querySelector('.add'), editButton = root.querySelector('.edit'), sectionsButton = root.querySelector('.sections-button');
  addButton.append(el('span', {}, icon('plus')));
  addButton.addEventListener('click', onAdd);
  editButton.addEventListener('click', onToggleEdit);
  sectionsButton.addEventListener('click', onEditSections);

  function drawButtons({ editing, section }) {
    addButton.setAttribute('aria-label', section.id === 'all' ? 'Add apps' : `Add apps to ${section.name}`);
    editButton.setAttribute('aria-pressed', editing);
    editButton.setAttribute('aria-label', editing ? 'Done' : 'Edit apps');
    editButton.replaceChildren(el('span', {}, icon(editing ? 'check' : 'pencil')));
    sectionsButton.hidden = !editing;
  }

  function drawTabs({ sections, section }) {
    replaceContents(tabs, ...sections.map(item => el('button', {
      type: 'button', 'data-key': `tab ${item.id}`, 'aria-pressed': String(item.id === section.id), 'aria-label': item.name,
      onclick: () => onShowSection(item.id),
    }, item.icon ? icon(item.icon) : item.name)));
    // Keep the chosen tab in sight when there are more than fit.
    const chosen = tabs.querySelector('[aria-pressed=true]');
    tabs.scrollLeft = chosen.offsetLeft - (tabs.clientWidth - chosen.offsetWidth) / 2;
  }

  // A new section slides in from its own side; anything else lets the tiles glide to their places.
  let shown;
  function drawApps({ sections, section }, contents) {
    const redraw = () => replaceContents(box, ...contents);
    const position = id => sections.findIndex(item => item.id === id);
    const side = shown === undefined ? 0 : Math.sign(position(section.id) - position(shown));
    shown = section.id;
    if (!side) return animateMoves(box, redraw);
    redraw();
    if (prefersStill()) return;
    box.animate([{ opacity: 0, transform: `translateX(${side * SLIDE_FROM}px)` }, { opacity: 1, transform: 'none' }], SLIDE);
  }

  function hintText({ section, query, apps, nothingAdded, showHoldTip, editing }) {
    if (query) return apps.length ? '' : `No app called “${query}” in your hub.`;
    if (section.id !== 'all' && !apps.length) return `Nothing in ${section.name} yet. Tap + to add apps.`;
    if (nothingAdded) return 'Tap + to add the apps you use.';
    if (editing) return `Tap the apps you want to remove${section.id === 'all' ? '' : ` from ${section.name}`}, then tap the check mark.`;
    return showHoldTip ? 'Press and hold an app to remove it or make it a favorite.' : '';
  }

  // The dotted square after the last app. It is not an app, so searching and removing leave it out.
  function addTile({ section }) {
    return el('button', {
      type: 'button', class: 'add-tile', 'data-key': 'add tile', onclick: onAdd,
      'aria-label': section.id === 'all' ? 'Add an app' : `Add an app to ${section.name}`,
    }, el('span', {}, icon('plus')), 'Add');
  }

  function tileFor(app, { section, query, isFavorite, canRemove, opensOf, mostOpens, optionsKey, editing }) {
    const key = `list ${app.id}`, opens = opensOf(app);
    return appTile({
      app, key, href: hrefFor(app), favorite: isFavorite(app),
      note: opens ? times(opens) : 'new',
      scale: mostOpens ? SMALLEST + (1 - SMALLEST) * (opens / mostOpens) : 1,
      showOptions: key === optionsKey, editing,
      canFavorite: section.id !== 'favorites' || Boolean(query),  // there, removing it does the same
      canRemove: canRemove(app),
    }, tileActions);
  }

  return {
    render(view) {
      drawButtons(view);
      drawTabs(view);
      const hint = hintText(view);
      const tiles = view.apps.map(app => tileFor(app, view));
      if (!view.query && !view.editing) tiles.push(addTile(view));
      drawApps(view, [
        tiles.length > 0 && el('div', { class: 'tiles' }, ...tiles),
        hint && el('p', { class: 'hint' }, hint),
      ].filter(Boolean));
    },
  };
}
