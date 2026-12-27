// Which kind of device this is, and which of an app's links suits it.
export function detectPlatform({ userAgent = '', maxTouchPoints = 0 } = {}) {
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'iphone';
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return 'iphone';  // iPads say they are Macs
  return /Android/.test(userAgent) ? 'android' : 'computer';
}

// Asks Android for one exact app, with its Play Store page as the fallback. A plain web address could open the website.
function androidAppLink(link, packageName) {
  const [scheme, rest] = link.split('://');
  const store = encodeURIComponent(`https://play.google.com/store/apps/details?id=${packageName}`);
  return `intent://${rest}#Intent;scheme=${scheme};package=${packageName};S.browser_fallback_url=${store};end`;
}

export function linkFor(app, platform) {
  const link = app.links[platform] ?? app.links.web;
  return platform === 'android' && app.androidPackage ? androidAppLink(link, app.androidPackage) : link;
}
