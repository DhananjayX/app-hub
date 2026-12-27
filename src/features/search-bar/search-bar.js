// Searches the apps in the hub. It only appears once there are enough of them to need it.
export function createSearchBar(root, { onSearch }) {
  const input = root.querySelector('input');
  input.addEventListener('input', () => onSearch(input.value.trim()));
  return {
    render({ visible }) { root.hidden = !visible; },
    clear() { input.value = ''; onSearch(''); },
  };
}
