// The tabs. "All" shows every app; the others hold what the user puts in them.
// Sections are remembered by id, so names can change freely. Never change an id.
// `fixed` sections cannot be renamed or removed. A section with an `icon` shows it instead of its name, until the user renames it.
// `starters` are the app ids suggested first when adding to that section. Sections without them use STARTERS.
export const ALL = { id: 'all', name: 'All', fixed: true };
export const FAVORITES_ID = 'favorites';

export const DEFAULT_SECTIONS = [
  { id: FAVORITES_ID, name: 'Favorites', icon: 'heart', fixed: true },
  { id: 'travel', name: 'Travel', icon: 'drive', fixed: true, starters: ['google-maps', 'waze', 'spotify', 'youtube-music', 'uber', 'gasbuddy', 'audible', 'google-flights'] },
  { id: 'money', name: '$', starters: ['paypal', 'venmo', 'cash-app', 'google-wallet', 'chase', 'bank-of-america', 'robinhood', 'splitwise'] },
  { id: 'social', name: 'Social', icon: 'chats', starters: ['whatsapp', 'instagram', 'facebook', 'x', 'tiktok', 'snapchat', 'messenger', 'reddit'] },
];

export const STARTERS = ['whatsapp', 'youtube', 'instagram', 'google-maps', 'amazon', 'gmail', 'x', 'spotify'];

export const MAX_SECTIONS = 12;
export const MAX_NAME_LENGTH = 16;
