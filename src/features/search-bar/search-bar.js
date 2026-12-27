// The bar at the bottom: search the hub, or open the Add screen.
export function createSearchBar(root, { onSearch, onAdd }) {
  const input = root.querySelector('input');
  input.addEventListener('input', () => onSearch(input.value.trim()));
  root.querySelector('.button').addEventListener('click', () => onAdd());
  return { clear() { input.value = ''; onSearch(''); } };
}
