// The Sections screen: rename, remove and add sections. Fixed ones are listed but cannot be changed.
import { MAX_NAME_LENGTH, MAX_SECTIONS } from '../../config/sections.js';
import { el, icon, replaceContents } from '../../shared/dom.js';

// onAdd and onRename return false when a name cannot be used.
export function createEditSections(dialog, { getSections, onAdd, onRename, onRemove }) {
  const list = dialog.querySelector('ul'), form = dialog.querySelector('form'), message = dialog.querySelector('.section-message');
  const input = form.querySelector('input');
  input.maxLength = MAX_NAME_LENGTH;
  const say = text => { message.textContent = text; };
  const REFUSED = 'Use a name that isn’t empty or already taken.';

  // The first tap asks, the second removes.
  function removeButton(section) {
    let asked = false;
    const button = el('button', { type: 'button', class: 'icon-button', 'aria-label': `Remove ${section.name}` }, el('span', {}, icon('bin')));
    button.addEventListener('click', () => {
      if (asked) { onRemove(section.id); say(`${section.name} removed. Its apps are still in All.`); render(); return; }
      asked = true;
      button.className = 'button danger';
      button.setAttribute('aria-label', `Really remove ${section.name}`);
      button.replaceChildren('Remove?');
    });
    return button;
  }

  function row(section) {
    if (section.fixed) return el('li', {}, section.icon && icon(section.icon), el('span', {}, section.name), el('small', {}, 'Always here'));
    const name = el('input', { type: 'text', value: section.name, maxlength: MAX_NAME_LENGTH, 'aria-label': `Name of ${section.name}`, autocomplete: 'off' });
    name.addEventListener('change', () => { say(onRename(section.id, name.value) ? '' : REFUSED); render(); });
    return el('li', {}, name, removeButton(section));
  }

  function render() {
    const sections = getSections();
    replaceContents(list, ...sections.map(row));
    form.hidden = sections.length > MAX_SECTIONS;  // All is not counted
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const added = onAdd(input.value);
    say(added ? '' : REFUSED);
    if (added) input.value = '';
    render();
  });
  dialog.querySelector('.done').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  return { open() { say(''); input.value = ''; render(); dialog.showModal(); } };
}
