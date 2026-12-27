// Which kind of device this is, and which of an app's links suits it.
export function detectPlatform({ userAgent = '', maxTouchPoints = 0 } = {}) {
  if (/iPhone|iPad|iPod/.test(userAgent)) return 'iphone';
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return 'iphone';  // iPads say they are Macs
  return /Android/.test(userAgent) ? 'android' : 'computer';
}

export const linkFor = (app, platform) => app.links[platform] ?? app.links.web;
