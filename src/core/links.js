// Rules for the web links people add. Anything typed here is untrusted.
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const PUBLIC_HOST = /^[^.]+(\.[^.]+)+$/;
const MAX_LENGTH = 2000;

// Does this look like an attempt at a link, not a search for a name?
export function looksLikeLink(text) {
  const value = text.trim();
  return !/\s/.test(value) && /[.:]/.test(value);
}

// Returns { url, name } for a safe https link, or null.
export function parseWebLink(text) {
  const value = text.trim();
  if (!looksLikeLink(value) || value.length > MAX_LENGTH) return null;
  let url;
  try { url = new URL(HAS_SCHEME.test(value) ? value : `https://${value}`); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || !PUBLIC_HOST.test(url.hostname)) return null;
  return { url: url.href, name: url.hostname.replace(/^www\./, '') };
}
