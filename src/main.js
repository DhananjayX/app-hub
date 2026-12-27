// Starts the hub: connects the saved data and the core logic to the features on the page.
// Features never talk to each other. They call the actions below, and everything is redrawn from the result.
import { OWN_APPS } from './config/own-apps.js';
import { POPULAR_APPS } from './config/popular-apps.js';
import { SITE } from './config/site.js';
import { CATEGORIES } from './config/categories.js';
import { findApps } from './core/catalog.js';
import { groupApps } from './core/groups.js';
import * as Hub from './core/hub.js';
import { detectPlatform, linkFor } from './core/platform.js';
import { matches } from './core/search.js';
import { KEY, load, save } from './core/storage.js';
import { createStore } from './core/store.js';
import { isHabit, suggest } from './core/suggestions.js';
import { blockAt } from './core/time.js';
import { times } from './core/wording.js';
import { createAddApps } from './features/add-apps/add-apps.js';
import { createAppList } from './features/app-list/app-list.js';
import { createFooter } from './features/footer/footer.js';
import { createExperimentalApps } from './features/experimental-apps/experimental-apps.js';
import { createInstall } from './features/install/install.js';
import { createSearchBar } from './features/search-bar/search-bar.js';
import { createSky } from './features/sky/sky.js';
import { onSwipe } from './shared/swipe.js';
import { createToast } from './shared/toast.js';

const byId = id => document.getElementById(id);
const currentBlock = () => blockAt(new Date());

// ---- Data ----
// Some browsers throw as soon as storage is mentioned; the hub then works without saving.
const storage = (() => { try { return localStorage; } catch { return null; } })();
const saved = load(storage);
const hub = createStore(Hub.withOwnApps(saved.hub, OWN_APPS));             // kept between visits
const view = createStore({ block: currentBlock(), query: '', optionsKey: null, editing: false });  // forgotten on leaving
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
  toast.show(`${app.name} is ${Hub.isFavorite(hub.get(), app.id) ? 'now' : 'no longer'} a favorite`, () => changeHub(Hub.toggleFavorite, app.id));
}

function removeApp(app) {
  closeOptions();
  changeHub(Hub.removeApp, app.id);
  toast.show(`${app.name} removed`, () => changeHub(Hub.addApp, app.id));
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

function addChoices() {
  const current = hub.get(), before = findApps(current, current.removed), wasRemoved = app => current.removed.includes(app.id);
  const opens = app => Hub.totalOpens(current, app.id);
  return {
    before: before.map(app => ({ app, note: opens(app) ? `Opened ${times(opens(app))}. Your history comes back too.` : 'Never opened' })),
    popular: POPULAR_APPS.filter(app => !wasRemoved(app)).map(app => ({ app, note: CATEGORIES[app.category] })),
  };
}

// ---- Features ----
const sky = createSky(byId('sky'), { onPickTime: block => setView({ block }) });
const experimentalApps = createExperimentalApps(byId('experimental-apps'), {
  hrefFor, tileActions, onAdd: openAdd,
  onToggleEdit: () => setView({ editing: !view.get().editing }),
});
const addApps = createAddApps(byId('add-apps'), {
  getChoices: addChoices,
  isInHub: app => hub.get().apps.includes(app.id),
  isLinkInHub: link => hub.get().apps.includes(Hub.webLinkId(link.url)),
  onAdd: app => changeHub(Hub.addApp, app.id),
  onAddLink: link => changeHub(Hub.addWebLink, link),
});
const searchBar = createSearchBar(byId('search-bar'), { onSearch: query => setView({ query }) });
const appList = createAppList(byId('app-list'), {
  hrefFor, tileActions,
  onPickGrouping: grouping => changeHub(Hub.setGrouping, grouping),
});
createFooter(byId('footer'), { privacyDialog: byId('privacy') });
createInstall({ card: byId('install'), againButton: byId('install-again'), storage });

// Swiping the sky or the apps moves between the tabs. Search results have no tabs.
for (const area of [byId('sky'), byId('main')]) {
  onSwipe(area, step => { if (!view.get().query) changeHub(Hub.stepGrouping, step); });
}

function openAdd() {
  toast.hide();
  setView({ editing: false });
  searchBar.clear();
  addApps.open();
}

// ---- Drawing ----
function skyText(best, block) {
  if (best && isHabit(hub.get(), best, block)) return `You usually open ${best.name} at this time.`;
  return 'Open apps here and I’ll learn your habits.';
}

function render() {
  const current = hub.get(), { block, optionsKey } = view.get();
  const apps = findApps(current, current.apps);
  const hasOwnChoices = apps.some(app => !app.experimental);  // experimental apps cannot be removed
  const { editing } = view.get(), canEdit = hasOwnChoices || editing;
  const canSearch = apps.length > SITE.searchAppearsAbove, query = canSearch ? view.get().query : '';
  const arranged = { ...current, opens: arrangedBy };
  const found = apps.filter(app => matches(app.name, query));
  const [best] = suggest(current, apps, block, 1);
  const isFavorite = app => Hub.isFavorite(current, app.id), totalOf = app => Hub.totalOpens(arranged, app.id);

  sky.render({ block, text: skyText(best, block) });
  experimentalApps.render({
    apps: query ? [] : apps.filter(app => app.experimental),
    isFavorite, optionsKey, editing, canEdit,
  });
  searchBar.render({ visible: canSearch });
  appList.render({
    groups: groupApps(arranged, found, block, query ? 'used' : current.grouping),
    grouping: current.grouping, query, optionsKey, editing, isEmpty: !hasOwnChoices,
    showHoldTip: !current.favorites.length && !current.removed.length,  // until they have used it once
    isFavorite, totalOf, mostOpens: Math.max(0, ...apps.map(totalOf)),
  });
}

// Drawing waits a moment so that a tapped link is still on the page while the browser follows it.
let drawing;
function renderSoon() { clearTimeout(drawing); drawing = setTimeout(render); }
hub.subscribe(renderSoon);
view.subscribe(renderSoon);

// Go back to the real time of day when the user returns, and when a new part of the day starts.
let lastBlock = currentBlock();
function followClock() {
  if (currentBlock() === lastBlock) return;
  lastBlock = currentBlock();
  setView({ block: lastBlock });
}
setInterval(followClock, 60_000);
let leftAt = Date.now();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { leftAt = Date.now(); return; }
  if (Date.now() - leftAt > REARRANGE_AFTER_MS) arrangedBy = hub.get().opens;
  setView({ block: lastBlock = currentBlock() });
});

// Another tab changed the hub: use its version so that neither overwrites the other.
// Other apps on the same web address also save data, so look only at the hub's own.
addEventListener('storage', event => {
  if (event.key === KEY || event.key === null) hub.update(() => Hub.withOwnApps(load(storage).hub, OWN_APPS));
});

render();
// Keeps a copy of the hub on the device, for opening offline. Off on localhost, where it would hide your latest edits.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
if (saved.damaged) toast.show('Your saved hub couldn’t be read, so it was reset');
