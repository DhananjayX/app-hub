// The owner's experimental web apps, shown first and with a yellow background. They always stay in the experimental panel.
// Everyone also gets them in All, where they can be removed like any other app.
// To add one: copy an entry, give it a new id that never changes, and put its icon in assets/logos/.
// `logoFills` is for a logo that already has its own background. New files also go in the list in sw.js.
export const OWN_APPS = [
  {
    id: 'easy-weather',
    name: 'Easy Weather',
    category: 'everyday',
    logo: 'assets/logos/easy-weather.png',
    logoFills: true,
    color: '#1665a8',
    links: { web: 'https://dhananjayx.github.io/easy-weather/' },
  },
  {
    id: 'easy-to-do',
    name: 'Easy To-Do',
    category: 'work',
    logo: 'assets/logos/easy-to-do.svg',
    logoFills: true,
    color: '#0f766e',
    links: { web: 'https://dhananjayx.github.io/sift/' },
  },
];
