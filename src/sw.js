// Keeps a full copy of the hub on the device so it opens instantly and offline.
// Publishing replaces __VERSION__, which makes devices fetch the new copy as one complete set.
const PREFIX = 'app-hub-', CACHE = `${PREFIX}__VERSION__`;

// Every file in this folder. A test fails if one is missing.
const FILES = [
  './',
  'assets/hub-icon.svg',
  'assets/logos/easy-to-do.svg',
  'assets/logos/easy-weather.png',
  'assets/logos/facebook.svg',
  'assets/logos/gmail.svg',
  'assets/logos/google-calendar.svg',
  'assets/logos/google-drive.svg',
  'assets/logos/google-maps.svg',
  'assets/logos/google-photos.svg',
  'assets/logos/instagram.svg',
  'assets/logos/netflix.svg',
  'assets/logos/paypal.svg',
  'assets/logos/spotify.svg',
  'assets/logos/telegram.svg',
  'assets/logos/uber.svg',
  'assets/logos/whatsapp.svg',
  'assets/logos/youtube.svg',
  'assets/logos/zoom.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'assets/icon-full-180.png',
  'assets/icon-full-512.png',
  'assets/brands.svg',
  'assets/icons.svg',
  'config/app-directory.js',
  'config/categories.js',
  'config/own-apps.js',
  'config/popular-apps.js',
  'config/sections.js',
  'config/site-directory.js',
  'config/site.js',
  'config/time-blocks.js',
  'config/version.js',
  'core/add-choices.js',
  'core/catalog.js',
  'core/hub.js',
  'core/install-help.js',
  'core/links.js',
  'core/moon.js',
  'core/platform.js',
  'core/search.js',
  'core/sections.js',
  'core/share-links.js',
  'core/site-lookup.js',
  'core/sky-facts.js',
  'core/storage.js',
  'core/store.js',
  'core/time.js',
  'core/version.js',
  'core/wording.js',
  'features/add-apps/add-apps.css',
  'features/add-apps/add-apps.js',
  'features/add-apps/add-row.js',
  'features/app-list/app-list.css',
  'features/app-list/app-list.js',
  'features/footer/footer.css',
  'features/footer/footer.js',
  'features/edit-sections/edit-sections.css',
  'features/edit-sections/edit-sections.js',
  'features/experimental-apps/experimental-apps.css',
  'features/experimental-apps/experimental-apps.js',
  'features/install/install.css',
  'features/install/install.js',
  'features/search-bar/search-bar.css',
  'features/search-bar/search-bar.js',
  'features/share/share.css',
  'features/share/share.js',
  'features/sky/sky.css',
  'features/sky/sky.js',
  'main.js',
  'manifest.webmanifest',
  'shared/animate-moves.js',
  'shared/auto-update.js',
  'shared/app-tile.js',
  'shared/dom.js',
  'shared/press-and-hold.js',
  'shared/swipe.js',
  'shared/toast.js',
  'styles/base.css',
  'styles/components.css',
  'styles/sky-colors.css',
  'styles/theme.css',
];

async function saveCopy() {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
  await self.skipWaiting();
}

// Other apps on this web address have their own copies, so only the hub's old ones are deleted.
async function deleteOldCopies() {
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
  await self.clients.claim();
}

async function answer(request) {
  const cache = await caches.open(CACHE);
  return await cache.match(request, { ignoreSearch: true }) ?? fetch(request);
}

self.addEventListener('install', event => event.waitUntil(saveCopy()));
self.addEventListener('activate', event => event.waitUntil(deleteOldCopies()));
self.addEventListener('fetch', event => {
  const isOurs = new URL(event.request.url).origin === location.origin;
  if (event.request.method === 'GET' && isOurs) event.respondWith(answer(event.request));
});
