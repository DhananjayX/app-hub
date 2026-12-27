// The user's hub as plain data, and every change that can be made to it.
// Nothing here touches the screen or storage: each function takes a hub and returns a new one.
import { TIME_BLOCKS } from '../config/time-blocks.js';

// In the order of the tabs on screen.
export const GROUPINGS = ['used', 'favorites', 'time', 'category'];

export const emptyHub = () => ({
  apps: [],              // ids of apps in the hub
  removed: [],           // ids taken out, latest first
  favorites: [],         // ids; kept when an app is removed, so it comes back as a favorite
  webLinks: {},          // id -> { name, url } for links the user added
  opens: {},             // id -> number of opens in each time block
  grouping: GROUPINGS[0],
});

const without = (list, id) => list.filter(item => item !== id);
const noOpens = () => TIME_BLOCKS.map(() => 0);

export const opensOf = (hub, id) => hub.opens[id] ?? noOpens();
export const totalOpens = (hub, id) => opensOf(hub, id).reduce((sum, count) => sum + count, 0);
export const isFavorite = (hub, id) => hub.favorites.includes(id);

export function addApp(hub, id) {
  if (hub.apps.includes(id)) return hub;
  return { ...hub, apps: [...hub.apps, id], removed: without(hub.removed, id) };
}

export function removeApp(hub, id) {
  if (!hub.apps.includes(id)) return hub;
  return { ...hub, apps: without(hub.apps, id), removed: [id, ...without(hub.removed, id)] };
}

export const webLinkId = url => `link:${url}`;

export function addWebLink(hub, { url, name }) {
  const id = webLinkId(url);
  return addApp({ ...hub, webLinks: { ...hub.webLinks, [id]: { name, url } } }, id);
}

export function toggleFavorite(hub, id) {
  return { ...hub, favorites: isFavorite(hub, id) ? without(hub.favorites, id) : [...hub.favorites, id] };
}

export function recordOpen(hub, id, block) {
  return { ...hub, opens: { ...hub.opens, [id]: opensOf(hub, id).with(block, opensOf(hub, id)[block] + 1) } };
}

export const setGrouping = (hub, grouping) => (GROUPINGS.includes(grouping) ? { ...hub, grouping } : hub);

// Moves to the grouping before (-1) or after (+1) this one, stopping at the ends.
export const stepGrouping = (hub, step) => setGrouping(hub, GROUPINGS[GROUPINGS.indexOf(hub.grouping) + step]);

// Adds the owner's apps, including ones released later, but never brings back one the user removed.
export function withOwnApps(hub, ownApps) {
  return ownApps.filter(app => !hub.removed.includes(app.id)).reduce((result, app) => addApp(result, app.id), hub);
}
