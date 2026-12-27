// What the Add screen offers: a few apps that suit the section, everything of one kind, or what the user types.
import { CATEGORIES } from '../config/categories.js';
import { ALL, DEFAULT_SECTIONS, STARTERS } from '../config/sections.js';
import { LISTED_APPS, LISTED_SITES, findApps, hostOf, lookOfSite } from './catalog.js';
import { mostUsedFirst, totalOpens, webLinkId } from './hub.js';
import { best } from './search.js';
import { isInSection } from './sections.js';
import { times } from './wording.js';

const MAX_APPS = 8, MAX_SITES = 4;

const withNote = hub => app => {
  const opens = totalOpens(hub, app.id);
  return { app, note: opens ? `Opened ${times(opens)}` : CATEGORIES[app.category] ?? hostOf(app.links.web) };
};

// { title, inHub, before, suggested }; the last three are lists of { app, note }.
export function choicesFor(hub, section) {
  const missing = hub.apps.filter(id => !isInSection(hub, section.id, id)), known = new Set([...hub.apps, ...hub.removed]);
  const starters = DEFAULT_SECTIONS.find(({ id }) => id === section.id)?.starters ?? STARTERS;
  return {
    title: section.id === ALL.id ? 'Add apps' : `Add to ${section.name}`,
    inHub: mostUsedFirst(hub, findApps(hub, missing)).map(withNote(hub)),
    before: findApps(hub, hub.removed).map(withNote(hub)),
    suggested: findApps(hub, starters.filter(id => !known.has(id))).map(withNote(hub)),
  };
}

export const appsOfKind = (hub, category) => LISTED_APPS.filter(app => app.category === category).map(withNote(hub));

// Apps and websites for what is typed so far. The user's own apps come first among equally good matches.
export function searchToAdd(hub, query) {
  const own = findApps(hub, [...hub.apps, ...hub.removed]), apps = [...new Set([...own, ...LISTED_APPS])];
  const isAddress = query.includes('.');
  const found = best(apps, query, app => ({ names: isAddress ? [app.name, hostOf(app.links.web)] : [app.name], words: `${app.words ?? ''} ${CATEGORIES[app.category] ?? ''}` }), MAX_APPS);
  const known = new Set(own.map(app => app.id)), newSites = LISTED_SITES.filter(app => !known.has(webLinkId(new URL(app.links.web).href)));
  const sites = best(newSites, query, app => ({ names: [hostOf(app.links.web), app.name] }), MAX_SITES);
  return {
    apps: found.map(withNote(hub)),
    sites: sites.map(app => ({ link: { url: new URL(app.links.web).href, name: hostOf(app.links.web) }, look: lookOfSite(app.links.web) })),
  };
}
