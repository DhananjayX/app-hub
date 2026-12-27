// Saves the hub in this browser and reads it back. Saved data may be missing, old or damaged.
import { TIME_BLOCKS } from '../config/time-blocks.js';
import { emptyHub } from './hub.js';
import { parseWebLink } from './links.js';
import { repairSections } from './sections.js';

// This web address may be shared with other apps, so every key starts with the hub's own prefix.
export const KEY = 'hub.data';
export const DAMAGED_KEY = 'hub.damaged';

const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value);
const entriesOf = value => (isObject(value) ? Object.entries(value) : []);
const idList = value => (Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string'))] : []);
const isCounts = value => Array.isArray(value) && value.length === TIME_BLOCKS.length
  && value.every(count => Number.isSafeInteger(count) && count >= 0);

// Keeps every part that is usable and drops the rest.
export function repair(data) {
  const apps = idList(data.apps), sections = repairSections(data.sections, idList(data.favorites), idList);
  const links = entriesOf(data.webLinks)
    .filter(([, link]) => typeof link?.name === 'string' && typeof link.url === 'string' && parseWebLink(link.url));
  return {
    apps,
    removed: idList(data.removed).filter(id => !apps.includes(id)),
    sections,
    section: sections.some(({ id }) => id === data.section) ? data.section : emptyHub().section,
    webLinks: Object.fromEntries(links.map(([id, { name, url }]) => [id, { name, url }])),
    opens: Object.fromEntries(entriesOf(data.opens).filter(([, counts]) => isCounts(counts))),
  };
}

// Returns { hub, damaged }. Unreadable data is set aside, not thrown away.
export function load(storage) {
  let text = null;
  try {
    text = storage.getItem(KEY);
    if (text === null) return { hub: emptyHub(), damaged: false };
    const data = JSON.parse(text);
    if (!isObject(data)) throw new TypeError('Saved hub is not an object');
    return { hub: repair(data), damaged: false };
  } catch {
    try { if (text !== null) storage.setItem(DAMAGED_KEY, text); } catch { /* storage is blocked */ }
    return { hub: emptyHub(), damaged: text !== null };
  }
}

// Returns false when the browser refused, for example in some private windows or when storage is full.
export function save(storage, hub) {
  try { storage.setItem(KEY, JSON.stringify(hub)); return true; } catch { return false; }
}
