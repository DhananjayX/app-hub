// Starts the hub: connects the saved data and the core logic to the features on the page.
// Features never talk to each other. They call the actions below, and everything is redrawn from the result.
import { OWN_APPS } from './config/own-apps.js';
import { ALL } from './config/sections.js';
import { SITE } from './config/site.js';
import { VERSION } from './config/version.js';
import { CATEGORIES } from './config/categories.js';
import { appsOfKind, choicesFor, searchToAdd } from './core/add-choices.js';
import { EXPERIMENTAL_APPS, findApps, lookOfSite } from './core/catalog.js';
import * as Hub from './core/hub.js';
import { detectPlatform, linkFor } from './core/platform.js';
import { matches } from './core/search.js';
import { KEY, load, save } from './core/storage.js';
import { lookUpSites } from './core/site-lookup.js';
import * as Sections from './core/sections.js';
import { createStore } from './core/store.js';
import { blockAt } from './core/time.js';
import { isJustUpdated } from './core/version.js';
import { createAddApps } from './features/add-apps/add-apps.js';
import { createAppList } from './features/app-list/app-list.js';
import { createFooter } from './features/footer/footer.js';
import { createEditSections } from './features/edit-sections/edit-sections.js';
import { createExperimentalApps } from './features/experimental-apps/experimental-apps.js';
import { createInstall } from './features/install/install.js';
import { createSearchBar } from './features/search-bar/search-bar.js';
import { createShare } from './features/share/share.js';
import { createSky } from './features/sky/sky.js';
import { autoUpdate } from './shared/auto-update.js';
import { onSwipe } from './shared/swipe.js';
import { createToast } from './shared/toast.js';

const byId = id => document.getElementById(id);
const currentBlock = () => blockAt(new Date());

// ---- Data ----
// Some browsers throw as soon as storage is mentioned; the hub then works without saving.
const storage = (() => { try { return localStorage; } catch { return null; } })();
const saved = load(storage);
const hub = createStore(Hub.withOwnApps(saved.hub, OWN_APPS));             // kept between visits
const view = createStore({ query: '', optionsKey: null, editing: false });  // forgotten on leaving
const setView = change => view.update(current => ({ ...current, ...change }));

// Apps are arranged by the counts from when the hub was opened, so nothing moves while it is being used.
const REARRANGE_AFTER_MS = 30 * 60 * 1000;  // an installed hub can stay open for days, so also after a long break
let arrangedBy = hub.get().opens;

const toast = createToast(byId('toast'));
let warnedAboutSaving = false;
hub.subscribe(value => {
  if (save(storage, value) || warnedAboutSaving) return;
  warnedAboutSaving = true;
  toast.show('This browser isn’t saving your changes');
});

// ---- Actions ----
const platform = detectPlatform(navigator);
const hrefFor = app => linkFor(app, platform);

const changeHub = (change, ...details) => hub.update(current => change(current, ...details));

function toggleFavorite(app) {
  closeOptions();
  changeHub(Hub.toggleFavorite, app.id);
  toast.show(`${app.name} is ${Hub.isFavorite(hub.get(), app.id) ? 'now' : 'no longer'} a favorite`);
}

// In a section this only takes the app out of that section. In All, and in search results, it leaves the hub.
function removeApp(app) {
  const section = view.get().query ? ALL : Sections.currentSection(hub.get());
  closeOptions();
  changeHub(Hub.removeApp, app.id, section.id);
  toast.show(section.id === ALL.id ? `${app.name} removed` : `${app.name} removed from ${section.name}`);
}

// What can be done with an app's tile, wherever it is shown. A tile's key says which one is being held.
const tileActions = {
  onOpen: app => changeHub(Hub.recordOpen, app.id, currentBlock()),
  onHold: key => setView({ optionsKey: key }),
  onFavorite: toggleFavorite,
  onRemove: removeApp,
};
function closeOptions() { if (view.get().optionsKey) setView({ optionsKey: null }); }
document.addEventListener('pointerdown', event => { if (!event.target.closest('.options')) closeOptions(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeOptions(); });

// ---- Features ----
const sky = createSky(byId('sky'));
const experimentalApps = createExperimentalApps(byId('experimental-apps'), { hrefFor, tileActions });
const addApps = createAddApps(byId('add-apps'), {
  kinds: CATEGORIES,
  getChoices: () => choicesFor(hub.get(), Sections.currentSection(hub.get())),
  ofKind: kind => appsOfKind(hub.get(), kind),
  search: text => searchToAdd(hub.get(), text),
  lookUp: text => lookUpSites(text, (...request) => fetch(...request)),
  lookOfSite,
  isAdded: app => Sections.isInSection(hub.get(), hub.get().section, app.id),
  isLinkAdded: link => Sections.isInSection(hub.get(), hub.get().section, Hub.webLinkId(link.url)),
  onAdd: app => changeHub(Hub.addApp, app.id, hub.get().section),
  onAddLink: link => changeHub(Hub.addWebLink, link, hub.get().section),
});
const searchBar = createSearchBar(byId('search-bar'), { onSearch: query => setView({ query }) });
// Makes a change to the sections and says whether it was accepted.
function changeSections(change, ...details) {
  const before = hub.get();
  changeHub(change, ...details);
  return hub.get() !== before;
}
const editSections = createEditSections(byId('edit-sections'), {
  getSections: () => Sections.listSections(hub.get()),
  onAdd: name => changeSections(Sections.addSection, name),
  onRename: (id, name) => changeSections(Sections.renameSection, id, name),
  onRemove: id => changeSections(Sections.removeSection, id),
});
const appList = createAppList(byId('app-list'), {
  hrefFor, tileActions, onAdd: openAdd,
  onToggleEdit: () => setView({ editing: !view.get().editing }),
  onShowSection: id => changeHub(Sections.showSection, id),
  onEditSections: () => editSections.open(),
});
createFooter(byId('footer'), { privacyDialog: byId('privacy') });
createShare({ button: byId('share-button'), dialog: byId('share') });
createInstall({ card: byId('install'), againButton: byId('install-again'), storage });

// Swiping the sky or the apps moves between the sections. Search results have none.
for (const area of [byId('sky'), byId('main')]) {
  onSwipe(area, step => { if (!view.get().query) changeHub(Sections.stepSection, step); });
}

function openAdd() {
  toast.hide();
  setView({ editing: false });
  searchBar.clear();
  addApps.open();
}

// ---- Drawing ----
function render() {
  const current = hub.get(), { optionsKey, editing } = view.get(), section = Sections.currentSection(current);
  // Experimental apps are always on the page, even when the user took them out of All.
  const apps = findApps(current, [...new Set([...EXPERIMENTAL_APPS.map(app => app.id), ...current.apps])]);
  const canSearch = apps.length > SITE.searchAppearsAbove, query = canSearch ? view.get().query : '';
  const arranged = { ...current, opens: arrangedBy };
  const inSection = findApps(current, Sections.appIdsIn(current, section.id));
  const shown = query ? apps.filter(app => matches(app.name, query)) : inSection;
  // With no apps in the section there is nothing to edit, so editing ends by itself.
  const canEdit = inSection.length > 0;
  if (editing && !canEdit) setView({ editing: false });
  const isFavorite = app => Hub.isFavorite(current, app.id), opensOf = app => Hub.totalOpens(arranged, app.id);

  experimentalApps.render({
    apps: query ? [] : EXPERIMENTAL_APPS,
    isFavorite, optionsKey,
  });
  searchBar.render({ visible: canSearch });
  appList.render({
    sections: Sections.listSections(current), section, query, optionsKey, canEdit, editing: editing && canEdit, isFavorite, opensOf,
    canRemove: app => current.apps.includes(app.id),
    apps: Hub.mostUsedFirst(arranged, shown),
    mostOpens: Math.max(0, ...apps.map(opensOf)),
    // Once they have added an app, until they have used it.
    showHoldTip: apps.some(app => !app.experimental) && !current.removed.length && !apps.some(isFavorite),
  });
}

// Drawing waits a moment so that a tapped link is still on the page while the browser follows it.
let drawing;
function renderSoon() { clearTimeout(drawing); drawing = setTimeout(render); }
hub.subscribe(renderSoon);
view.subscribe(renderSoon);

// The sky follows the clock by itself, exactly on the minute, without redrawing the apps.
const MINUTE = 60_000;
let nextMinute;
function followClock() {
  sky.render(new Date());
  clearTimeout(nextMinute);
  nextMinute = setTimeout(followClock, MINUTE - Date.now() % MINUTE);
}
let leftAt = Date.now();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { leftAt = Date.now(); return; }
  if (Date.now() - leftAt > REARRANGE_AFTER_MS) arrangedBy = hub.get().opens;
  renderSoon();
  followClock();
});

// Another tab changed the hub: use its version so that neither overwrites the other.
// Other apps on the same web address also save data, so look only at the hub's own.
addEventListener('storage', event => {
  if (event.key === KEY || event.key === null) hub.update(() => Hub.withOwnApps(load(storage).hub, OWN_APPS));
});

render();
followClock();
// Keeps a copy of the hub on the device, for opening offline. Off on localhost, where it would hide your latest edits.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  autoUpdate({ worker: navigator.serviceWorker, page: document, isBusy: () => Boolean(document.querySelector('dialog[open]')), reload: () => location.reload() });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
const updated = isJustUpdated(storage, VERSION);
if (saved.damaged) toast.show('Your saved hub couldn’t be read, so it was reset');
else if (updated) toast.show(`Updated to version ${VERSION}`);
