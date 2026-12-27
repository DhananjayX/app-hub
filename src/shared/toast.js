// A short message at the bottom, with an optional Undo.
import { el } from './dom.js';

const SHOW_MS = 3000, SHOW_WITH_UNDO_MS = 6000;

export function createToast(container) {
  let timer;
  function hide() { clearTimeout(timer); container.replaceChildren(); }
  function show(message, onUndo) {
    hide();
    const undo = onUndo && el('button', { type: 'button', onclick: () => { hide(); onUndo(); } }, 'Undo');
    container.append(el('div', { class: 'toast' }, el('span', {}, message), undo));
    timer = setTimeout(hide, onUndo ? SHOW_WITH_UNDO_MS : SHOW_MS);
  }
  return { show, hide };
}
