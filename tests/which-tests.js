// Decides which tests a change needs, on top of the 12 base tests that always run.
// The first rule that matches a file wins. Files that match no rule need every test, to be safe.
const ALL = ['unit', 'opening', 'changing-apps', 'finding-apps', 'time-and-order', 'sections', 'install-and-swipe'];

const RULES = [
  [/\.md$|^docs\/|^LICENSE$|^\.gitignore$|^scripts\/|^\.github\//, []],
  [/^tests\/unit\//, ['unit']],
  [/^tests\/browser\/([\w-]+)\.test\.js$/, match => [match[1]]],
  [/^src\/assets\/logos\//, ['unit', 'opening']],
  [/^src\/config\/(own-apps|site|version)\.js$/, ['unit', 'opening']],
  [/^src\/config\/(app-directory|site-directory|popular-apps|categories)\.js$|^src\/assets\/brands\.svg$|^src\/core\/(add-choices|site-lookup)\.js$/, ['unit', 'opening', 'finding-apps']],
  [/^src\/features\/(sky|experimental-apps)\/|^src\/config\/time-blocks|^src\/core\/(time|moon|sky-facts)\.js$/, ['unit', 'time-and-order']],
  [/^src\/features\/(add-apps|search-bar)\/|^src\/core\/(links|search)\.js$/, ['unit', 'changing-apps', 'finding-apps']],
  [/^src\/shared\/(press-and-hold|app-tile|toast)\.js$/, ['unit', 'changing-apps', 'sections']],
  [/^src\/features\/edit-sections\/|^src\/(config|core)\/sections\.js$/, ['unit', 'sections', 'install-and-swipe']],
  [/^src\/features\/app-list\//, ['unit', 'changing-apps', 'time-and-order', 'sections']],
  [/^src\/features\/install\/|^src\/core\/install-help\.js$|^src\/shared\/(swipe|auto-update)\.js$|^src\/(sw\.js|manifest)|\.png$/, ['unit', 'install-and-swipe']],
  [/^src\/features\/(footer|share)\/|^src\/core\/(share-links|platform|storage|catalog|version)\.js$/, ['unit', 'opening']],
];

export function testsFor(files) {
  const needed = new Set(files.flatMap(file => {
    for (const [pattern, tests] of RULES) {
      const match = file.match(pattern);
      if (match) return typeof tests === 'function' ? tests(match) : tests;
    }
    return ALL;
  }));
  return ALL.filter(name => needed.has(name));
}
