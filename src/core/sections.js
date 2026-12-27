// The user's sections: which there are, and which apps are in each. An app can be in several.
// Every app in a section is also in All. Each function takes a hub and returns a new one.
import { ALL, DEFAULT_SECTIONS, MAX_NAME_LENGTH, MAX_SECTIONS } from '../config/sections.js';

const DEFAULTS = new Map(DEFAULT_SECTIONS.map(section => [section.id, section]));

export const startingSections = () => DEFAULT_SECTIONS.map(({ id, name }) => ({ id, name, apps: [] }));
export const isFixed = id => id === ALL.id || Boolean(DEFAULTS.get(id)?.fixed);

// A renamed section shows its new name, not the old icon.
const iconOf = ({ id, name }) => (DEFAULTS.get(id)?.name === name ? DEFAULTS.get(id).icon : undefined);
// Everything the screen needs, "All" first: { id, name, icon, fixed }.
export const listSections = hub => [ALL, ...hub.sections.map(section => ({ id: section.id, name: section.name, icon: iconOf(section), fixed: isFixed(section.id) }))];
export const currentSection = hub => listSections(hub).find(section => section.id === hub.section) ?? ALL;

const change = (hub, id, update) => ({ ...hub, sections: hub.sections.map(section => (section.id === id ? { ...section, ...update(section) } : section)) });

// ---- Apps in a section ----
export function appIdsIn(hub, sectionId) {
  if (sectionId === ALL.id) return hub.apps;
  const inside = hub.sections.find(section => section.id === sectionId)?.apps ?? [];
  return hub.apps.filter(id => inside.includes(id));
}
export const isInSection = (hub, sectionId, appId) => appIdsIn(hub, sectionId).includes(appId);
export const putInSection = (hub, sectionId, appId) => change(hub, sectionId, ({ apps }) => ({ apps: [...new Set([...apps, appId])] }));
export const takeFromSection = (hub, sectionId, appId) => change(hub, sectionId, ({ apps }) => ({ apps: apps.filter(id => id !== appId) }));

// ---- The sections themselves ----
export const showSection = (hub, id) => (listSections(hub).some(section => section.id === id) ? { ...hub, section: id } : hub);

// Moves to the section before (-1) or after (+1) this one, stopping at the ends.
export function stepSection(hub, step) {
  const sections = listSections(hub), next = sections[sections.findIndex(section => section.id === hub.section) + step];
  return next ? showSection(hub, next.id) : hub;
}

// Returns a usable name, or null if it is empty or already taken by another section.
function usableName(hub, text, ownId) {
  const name = text.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH).trim();
  const taken = listSections(hub).some(section => section.id !== ownId && section.name.toLowerCase() === name.toLowerCase());
  return name && !taken ? name : null;
}

export function addSection(hub, text) {
  const name = usableName(hub, text);
  if (!name || hub.sections.length >= MAX_SECTIONS) return hub;
  let number = 1;
  while (hub.sections.some(section => section.id === `own-${number}`)) number++;
  return { ...hub, sections: [...hub.sections, { id: `own-${number}`, name, apps: [] }] };
}

export function renameSection(hub, id, text) {
  const name = usableName(hub, text, id);
  return name && !isFixed(id) ? change(hub, id, () => ({ name })) : hub;
}

// The apps stay in All.
export function removeSection(hub, id) {
  if (isFixed(id)) return hub;
  return { ...hub, sections: hub.sections.filter(section => section.id !== id), section: hub.section === id ? ALL.id : hub.section };
}

// ---- Saved data ----
// Checks saved sections, brings back missing fixed ones, and moves in favorites saved before there were sections.
export function repairSections(saved, oldFavorites, idList) {
  if (!Array.isArray(saved)) return startingSections().map(section => (section.id === 'favorites' ? { ...section, apps: oldFavorites } : section));
  const usable = new Map(saved
    .filter(section => typeof section?.id === 'string' && typeof section.name === 'string' && section.name.trim() && section.id !== ALL.id)
    .map(({ id, name, apps }) => [id, { id, name: isFixed(id) ? DEFAULTS.get(id).name : name.slice(0, MAX_NAME_LENGTH), apps: idList(apps) }]));
  const missing = startingSections().filter(({ id }) => isFixed(id) && !usable.has(id));
  return [...missing, ...usable.values()].slice(0, MAX_SECTIONS);
}
