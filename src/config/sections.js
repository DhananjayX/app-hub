// The tabs. "All" shows every app; the others hold what the user puts in them.
// Sections are remembered by id, so names can change freely. Never change an id.
// `fixed` sections cannot be renamed or removed. A section with an `icon` shows it instead of its name, until the user renames it.
export const ALL = { id: 'all', name: 'All', fixed: true };
export const FAVORITES_ID = 'favorites';

export const DEFAULT_SECTIONS = [
  { id: FAVORITES_ID, name: 'Favorites', icon: 'heart', fixed: true },
  { id: 'travel', name: 'Travel', icon: 'drive', fixed: true },
  { id: 'money', name: '$' },
  { id: 'social', name: 'Social', icon: 'chats' },
];

export const MAX_SECTIONS = 12;
export const MAX_NAME_LENGTH = 16;
