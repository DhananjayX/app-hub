// One line of the Add screen: an app or website with a + that turns into a check mark.
import { appIcon } from '../../shared/app-tile.js';
import { el, icon } from '../../shared/dom.js';

const LABEL = { add: 'Add', adding: 'Adding', added: 'Added', 'just-added': 'Added' };

// `state` is add, adding, added or just-added. The last one plays the effect.
export function addRow({ look, name, note, state, onAdd }) {
  const button = el('button', { type: 'button', class: `add-button ${state}`, disabled: state !== 'add', 'data-key': `add ${name} ${note}`, 'aria-label': `${LABEL[state]} ${name}`, onclick: onAdd },
    el('span', {}, state === 'adding' ? el('i', { class: 'spinner' }) : icon(state === 'add' ? 'plus' : 'check')));
  return el('li', { class: state }, appIcon(look), el('p', {}, name, el('small', {}, note)), button);
}
