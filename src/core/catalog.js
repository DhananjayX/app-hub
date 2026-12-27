// Looks up the details of any app by id, wherever it comes from.
import { APP_DIRECTORY } from '../config/app-directory.js';
import { OWN_APPS } from '../config/own-apps.js';
import { POPULAR_APPS } from '../config/popular-apps.js';
import { SITE_COLORS, SITE_DIRECTORY } from '../config/site-directory.js';

export const EXPERIMENTAL_APPS = OWN_APPS.map(app => ({ ...app, experimental: true }));
const fromDirectory = ({ site, ...app }) => ({ ...app, links: { web: `https://${site}` } });
export const LISTED_APPS = [...EXPERIMENTAL_APPS, ...POPULAR_APPS, ...APP_DIRECTORY.map(fromDirectory)];
const BY_ID = new Map(LISTED_APPS.map(app => [app.id, app]));

// ---- Websites ----
export const hostOf = url => new URL(url).hostname.replace(/^www\./, '');
const colorFor = name => SITE_COLORS[[...name].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % SITE_COLORS.length];
// Websites without an app of their own. They have no id: once added, they are saved like any other web link.
export const LISTED_SITES = SITE_DIRECTORY.map(site => ({ ...fromDirectory(site), color: colorFor(site.name) }));
// Is the link a whole website, not one page of it?
export const isWholeSite = app => new URL(app.links.web).pathname === '/';
const BY_HOST = new Map([...LISTED_SITES, ...LISTED_APPS].filter(isWholeSite).map(app => [hostOf(app.links.web), app]));

const PLAIN_LINK = { icon: 'link', color: '#5a4b8c' };
// A website looks like its app when we know it.
export function lookOfSite(url) {
  const app = BY_HOST.get(hostOf(url));
  if (!app) return PLAIN_LINK;
  const { name, logo, logoFills, mark, icon, color } = app;
  return { letter: name[0], logo, logoFills, mark, icon, color };
}

// Returns undefined for an app that is no longer listed.
export function findApp(hub, id) {
  if (BY_ID.has(id)) return BY_ID.get(id);
  const link = hub.webLinks[id];
  return link && { ...lookOfSite(link.url), id, name: link.name, links: { web: link.url } };
}

export const findApps = (hub, ids) => ids.map(id => findApp(hub, id)).filter(Boolean);
