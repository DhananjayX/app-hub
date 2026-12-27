// A short message at the bottom that goes away by itself.
import { el } from './dom.js';

const SHOW_MS = 2500;

export function createToast(container) {
  let timer;
  function hide() { clearTimeout(timer); container.replaceChildren(); }
  function show(message) {
    hide();
    container.append(el('div', { class: 'toast' }, message));
    timer = setTimeout(hide, SHOW_MS);
  }
  return { show, hide };
}
