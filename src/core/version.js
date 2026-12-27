// Which version of the hub this is, and whether it is newer than the one used last time.
const KEY = 'hub.version';
const isPublished = version => /^\d+$/.test(version);

export const versionText = version => (isPublished(version) ? `Version ${version}` : 'Test version');

// Remembers this version. True when an older one was used before, so not on a first visit.
export function isJustUpdated(storage, version) {
  if (!isPublished(version)) return false;
  try {
    const before = storage.getItem(KEY);
    if (before !== version) storage.setItem(KEY, version);
    return before !== null && Number(version) > Number(before);
  } catch { return false; }  // saving is blocked
}
