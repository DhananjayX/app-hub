// All the user's apps, with tabs to group them and an Edit mode to remove them.
import { times } from '../../core/wording.js';
import { animateMoves, prefersStill } from '../../shared/animate-moves.js';
import { openTile, removeTile } from '../../shared/app-tile.js';
import { el, replaceContents } from '../../shared/dom.js';

const TABS = [['used', 'Most used'], ['favorites', 'Favorites'], ['time', 'Time'], ['category', 'Theme']];
const SLIDE = { duration: 260, easing: 'ease-out' }, SLIDE_FROM = 60;
const SMALLEST = 0.76;  // size of an app that was never opened, next to the most used one

const position = grouping => TABS.findIndex(([id]) => id === grouping);

export function createAppList(root, { hrefFor, onOpen, onHold, onRemove, onPickGrouping, onToggleEdit, onFindInAdd }) {
  const groupsBox = root.querySelector('.groups'), editButton = root.querySelector('.edit');
  const tabs = TABS.map(([grouping, label]) => el('button', { type: 'button', onclick: () => onPickGrouping(grouping) }, label));
  root.querySelector('.tabs').append(...tabs);
  editButton.addEventListener('click', onToggleEdit);

  // A new tab slides in from its own side; anything else lets the tiles glide to their places.
  let shown;
  function draw(grouping, contents) {
    const redraw = () => replaceContents(groupsBox, ...contents);
    const side = Math.sign(position(grouping) - position(shown ?? grouping));
    shown = grouping;
    if (!side) return animateMoves(groupsBox, redraw);
    redraw();
    if (prefersStill()) return;
    groupsBox.animate([{ opacity: 0, transform: `translateX(${side * SLIDE_FROM}px)` }, { opacity: 1, transform: 'none' }], SLIDE);
  }

  function hint({ grouping, query, groups, isEmpty }) {
    if (isEmpty) return el('p', { class: 'hint' }, 'Your hub is empty. Tap Add to choose some apps.');
    if (query && !groups.length) {
      return el('div', {},
        el('p', { class: 'hint' }, `No app called “${query}” in your hub.`),
        el('button', { type: 'button', class: 'button', onclick: () => onFindInAdd(query) }, 'Look for it in Add'));
    }
    if (!query && grouping === 'favorites') {
      return el('p', { class: 'hint' }, groups.length ? 'Press and hold any app to add or remove a favorite.' : 'Press and hold any app to make it a favorite.');
    }
    return null;
  }

  function groupSection(group, { editing, isFavorite, totalOf, mostOpens }) {
    const tiles = group.apps.map(app => {
      const shared = { app, key: `${group.id} ${app.id}`, scale: mostOpens ? SMALLEST + (1 - SMALLEST) * (totalOf(app) / mostOpens) : 1 };
      return editing
        ? removeTile({ ...shared, onRemove })
        : openTile({ ...shared, href: hrefFor(app), favorite: isFavorite(app), note: group.count(app) ? times(group.count(app)) : 'new', onOpen, onHold });
    });
    return el('section', {}, el('h2', {}, group.title, group.note && el('small', {}, group.note)), el('div', { class: 'tiles' }, ...tiles));
  }

  return {
    render(view) {
      tabs.forEach((tab, index) => tab.setAttribute('aria-pressed', TABS[index][0] === view.grouping));
      root.classList.toggle('editing', view.editing);
      editButton.textContent = view.editing ? 'Done' : 'Edit';
      editButton.hidden = view.isEmpty;
      const contents = [...view.groups.map(group => groupSection(group, view)), hint(view)].filter(Boolean);
      draw(view.grouping, contents);
    },
  };
}
