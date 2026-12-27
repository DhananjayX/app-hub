// Holds one value and tells listeners when it changes.
export function createStore(value) {
  const listeners = new Set();
  return {
    get: () => value,
    update(change) {
      const next = change(value);
      if (next === value) return;
      value = next;
      for (const listener of listeners) listener(value);
    },
    subscribe(listener) { listeners.add(listener); },
  };
}
