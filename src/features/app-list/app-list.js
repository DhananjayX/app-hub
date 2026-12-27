// All the user's apps, with tabs to group them.
import { times } from '../../core/wording.js';
import { animateMoves, prefersStill } from '../../shared/animate-moves.js';
import { appTile } from '../../shared/app-tile.js';
import { el, replaceContents } from '../../shared/dom.js';

const TABS = [['used', 'Most used'], ['category', 'Theme'], ['time', 'Time'], ['favorites', 'Favorites']];
const SLIDE = { duration: 260, easing: 'ease-out' }, SLIDE_FROM = 60;
const SMALLEST = 0.76;  // size of an app that was never opened, next to the most used one

const position = grouping => TABS.findIndex(([id]) => id === grouping);

export function createAppList(root, { hrefFor, tileActions, onPickGrouping }) {
  const groupsBox = root.querySelector('.groups');
  const tabs = TABS.map(([grouping, label]) => el('button', { type: 'button', onclick: () => onPickGrouping(grouping) }, label));
  root.querySelector('.tabs').append(...tabs);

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

  function hintText({ grouping, query, groups, isEmpty, showHoldTip, editing }) {
    if (editing && !isEmpty) return 'Tap the apps you want to remove, then tap the check mark.';
    if (isEmpty) return 'Your hub is empty. Tap Add to choose some apps.';
    if (query) return groups.length ? '' : `No app called “${query}” in your hub.`;
    if (grouping === 'favorites' && !groups.length) return 'No favorites yet. Press and hold an app, then tap the star.';
    return showHoldTip ? 'Press and hold an app to remove it or make it a favorite.' : '';
  }

  function groupSection(group, { isFavorite, totalOf, mostOpens, optionsKey, editing }) {
    const tiles = group.apps.map(app => {
      const key = `${group.id} ${app.id}`, count = group.count(app);
      return appTile({
        app, key, href: hrefFor(app), favorite: isFavorite(app),
        note: count ? times(count) : 'new',
        scale: mostOpens ? SMALLEST + (1 - SMALLEST) * (totalOf(app) / mostOpens) : 1,
        showOptions: key === optionsKey, editing,
      }, tileActions);
    });
    return el('section', {}, el('h2', {}, group.title, group.note && el('small', {}, group.note)), el('div', { class: 'tiles' }, ...tiles));
  }

  return {
    render(view) {
      tabs.forEach((tab, index) => tab.setAttribute('aria-pressed', TABS[index][0] === view.grouping));
      const hint = hintText(view);
      draw(view.grouping, [...view.groups.map(group => groupSection(group, view)), ...(hint ? [el('p', { class: 'hint' }, hint)] : [])]);
    },
  };
}
