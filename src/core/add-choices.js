// What the Add screen offers: a few apps that suit the section, everything of one kind, or what the user types.
import { CATEGORIES } from '../config/categories.js';
import { ALL, DEFAULT_SECTIONS, STARTERS } from '../config/sections.js';
import { LISTED_APPS, LISTED_SITES, findApps, hostOf, isWholeSite, lookOfSite } from './catalog.js';
import { mostUsedFirst, totalOpens, webLinkId } from './hub.js';
import { best } from './search.js';
import { isInSection } from './sections.js';
import { times } from './wording.js';

const MAX_FOUND = 10;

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

// Apps and websites for what is typed so far, best first, each app followed by its own website.
// The user's own apps come first among equally good matches. Gives a list of { app, note } and { link, look, note }.
export function searchToAdd(hub, query) {
  const own = findApps(hub, [...hub.apps, ...hub.removed]), ownIds = new Set(own.map(app => app.id));
  const hostName = app => {
    const host = hostOf(app.links.web);
    return query.includes('.') ? host : host.slice(0, host.lastIndexOf('.'));  // or "co" would find every .com
  };
  const found = best([...new Set([...own, ...LISTED_APPS, ...LISTED_SITES])], query,
    app => ({ names: [app.name, hostName(app)], words: `${app.words ?? ''} ${CATEGORIES[app.category] ?? ''}` }), MAX_FOUND);

  const websiteOf = app => {
    const url = new URL(app.links.web).href, name = hostOf(url);
    const isNew = !ownIds.has(webLinkId(url)) && (!app.id || isWholeSite(app));
    return isNew && !app.id?.startsWith('link:') && { link: { url, name }, look: lookOfSite(url), note: app.id ? 'Website' : app.name };
  };
  return found.flatMap(app => [app.id && withNote(hub)(app), websiteOf(app)]).filter(Boolean);
}
