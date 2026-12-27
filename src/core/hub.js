// The user's hub as plain data, and the changes that can be made to its apps. Sections are in sections.js.
// Nothing here touches the screen or storage: each function takes a hub and returns a new one.
import { ALL, FAVORITES_ID } from '../config/sections.js';
import { TIME_BLOCKS } from '../config/time-blocks.js';
import { isInSection, putInSection, startingSections, takeFromSection } from './sections.js';

export const emptyHub = () => ({
  apps: [],                      // ids of apps in the hub
  removed: [],                   // ids taken out, latest first
  sections: startingSections(),  // { id, name, apps }; a removed app keeps its places, so it comes back to them
  section: ALL.id,               // the one on screen
  webLinks: {},                  // id -> { name, url } for links the user added
  opens: {},                     // id -> number of opens in each time block
});

const without = (list, id) => list.filter(item => item !== id);
const noOpens = () => TIME_BLOCKS.map(() => 0);

export const opensOf = (hub, id) => hub.opens[id] ?? noOpens();
export const totalOpens = (hub, id) => opensOf(hub, id).reduce((sum, count) => sum + count, 0);
export const mostUsedFirst = (hub, apps) => [...apps].sort((a, b) => totalOpens(hub, b.id) - totalOpens(hub, a.id));

// Adds to the hub, and also to a section when one is given.
export function addApp(hub, id, sectionId = ALL.id) {
  const added = hub.apps.includes(id) ? hub : { ...hub, apps: [...hub.apps, id], removed: without(hub.removed, id) };
  return sectionId === ALL.id ? added : putInSection(added, sectionId, id);
}

// Taken out of All, an app leaves the hub. Taken out of a section, it stays in All.
export function removeApp(hub, id, sectionId = ALL.id) {
  if (!isInSection(hub, sectionId, id)) return hub;
  if (sectionId !== ALL.id) return takeFromSection(hub, sectionId, id);
  return { ...hub, apps: without(hub.apps, id), removed: [id, ...without(hub.removed, id)] };
}

export const webLinkId = url => `link:${url}`;

export function addWebLink(hub, { url, name }, sectionId = ALL.id) {
  const id = webLinkId(url);
  return addApp({ ...hub, webLinks: { ...hub.webLinks, [id]: { name, url } } }, id, sectionId);
}

export const isFavorite = (hub, id) => isInSection(hub, FAVORITES_ID, id);
export const toggleFavorite = (hub, id) => (isFavorite(hub, id) ? takeFromSection(hub, FAVORITES_ID, id) : addApp(hub, id, FAVORITES_ID));

export function recordOpen(hub, id, block) {
  return { ...hub, opens: { ...hub.opens, [id]: opensOf(hub, id).with(block, opensOf(hub, id)[block] + 1) } };
}

// Everyone starts with the owner's experimental apps in All. Once removed from there they stay out.
export const withOwnApps = (hub, ownApps) => ownApps.filter(app => !hub.removed.includes(app.id)).reduce((result, app) => addApp(result, app.id), hub);
