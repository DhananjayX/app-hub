// Finds the official website of anything that is not in our own list, using Wikidata, the free database behind Wikipedia.
// Runs only when the user asks, because what they typed is sent there. Everything that comes back is untrusted.
import { hostOf } from './catalog.js';
import { parseWebLink } from './links.js';

const API = 'https://www.wikidata.org/w/api.php', TIMEOUT_MS = 8000;
const MAX_SEARCHED = 12, MAX_SHOWN = 6, MAX_NAME = 40;
const OFFICIAL_WEBSITE = 'P856';

async function ask(fetch, question) {
  const response = await fetch(`${API}?${new URLSearchParams({ format: 'json', origin: '*', ...question })}`, { signal: AbortSignal.timeout(TIMEOUT_MS), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`Wikidata answered ${response.status}`);
  return response.json();
}

// Big companies list one site for each country: prefer the one marked as best, then a .com.
function pickSite(claims) {
  const links = claims
    .filter(claim => claim.rank !== 'deprecated' && typeof claim.mainsnak?.datavalue?.value === 'string')
    .map(claim => ({ preferred: claim.rank === 'preferred', link: parseWebLink(claim.mainsnak.datavalue.value.replace(/^http:/, 'https:')) }))
    .filter(({ link }) => link);
  return (links.find(({ preferred }) => preferred) ?? links.find(({ link }) => link.name.endsWith('.com')) ?? links[0])?.link;
}

// Returns a list of { link: { url, name }, note }. Throws when there is no connection.
export async function lookUpSites(query, fetch) {
  const { search = [] } = await ask(fetch, { action: 'wbsearchentities', search: query, language: 'en', uselang: 'en', limit: MAX_SEARCHED });
  const found = await Promise.all(search.map(async ({ id, label = '', description = '' }) => {
    const { claims } = await ask(fetch, { action: 'wbgetclaims', entity: id, property: OFFICIAL_WEBSITE });
    const link = pickSite(claims?.[OFFICIAL_WEBSITE] ?? []);
    return link && { link: { url: link.url, name: label.slice(0, MAX_NAME) || link.name }, note: [hostOf(link.url), description].filter(Boolean).join(', ') };
  }));
  const seen = new Set();
  return found.filter(item => item && !seen.has(item.link.url) && seen.add(item.link.url)).slice(0, MAX_SHOWN);
}
