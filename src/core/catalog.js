// Looks up the details of any app by id, wherever it comes from.
import { OWN_APPS } from '../config/own-apps.js';
import { POPULAR_APPS } from '../config/popular-apps.js';

export const EXPERIMENTAL_APPS = OWN_APPS.map(app => ({ ...app, experimental: true }));
const LISTED = new Map([...EXPERIMENTAL_APPS, ...POPULAR_APPS].map(app => [app.id, app]));
export const WEB_LINK_LOOK = { category: 'links', icon: 'link', color: '#5a4b8c' };

// Returns undefined for an app that is no longer listed.
export function findApp(hub, id) {
  if (LISTED.has(id)) return LISTED.get(id);
  const link = hub.webLinks[id];
  return link && { id, name: link.name, ...WEB_LINK_LOOK, links: { web: link.url } };
}

export const findApps = (hub, ids) => ids.map(id => findApp(hub, id)).filter(Boolean);
