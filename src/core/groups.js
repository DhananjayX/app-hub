// Splits the user's apps into the titled groups shown on screen.
// Each group is { id, title, note, apps, count }. The title is empty when the tab already says it all, and count(app) is the number shown under it.
import { CATEGORIES } from '../config/categories.js';
import { TIME_BLOCKS } from '../config/time-blocks.js';
import { isFavorite, opensOf, totalOpens } from './hub.js';

const MAX_PER_BLOCK = 4;
const mostFirst = count => (a, b) => count(b) - count(a);

const GROUPERS = {
  used: (hub, apps, block, count) => [{ id: 'used', title: '', apps, count }],

  favorites: (hub, apps, block, count) =>
    [{ id: 'favorites', title: 'Favorites', apps: apps.filter(app => isFavorite(hub, app.id)), count }],

  category: (hub, apps, block, count) => Object.entries(CATEGORIES)
    .map(([id, title]) => ({ id, title, apps: apps.filter(app => app.category === id), count })),

  // Starts with the current part of the day and goes round the clock.
  time(hub, apps, block, count) {
    const groups = TIME_BLOCKS.map((_, step) => {
      const index = (block + step) % TIME_BLOCKS.length, { id, name, hours } = TIME_BLOCKS[index];
      const inBlock = app => opensOf(hub, app.id)[index];
      return { id, title: name, note: hours, apps: apps.filter(inBlock).sort(mostFirst(inBlock)).slice(0, MAX_PER_BLOCK), count: inBlock };
    });
    return [...groups, { id: 'not-opened', title: 'Not opened yet', apps: apps.filter(app => !count(app)), count }];
  },
};

export function groupApps(hub, apps, block, grouping = hub.grouping) {
  const count = app => totalOpens(hub, app.id);
  const sorted = [...apps].sort(mostFirst(count));
  return GROUPERS[grouping](hub, sorted, block, count).filter(group => group.apps.length);
}
