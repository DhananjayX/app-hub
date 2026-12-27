// The sky at the top: names the time of day and moves the sun or moon. Tapping a dot looks at another time.
import { TIME_BLOCKS } from '../../config/time-blocks.js';
import { el } from '../../shared/dom.js';

const STARS = 26;

// Spreads stars over the sky without lining them up.
const star = (_, i) => el('i', { vars: { left: `${(i * 61.8 + 7) % 100}%`, top: `${(i * i * 7.3 + i * 13 + 4) % 62}%`, 'animation-delay': `-${(i % 7) * 0.6}s` } });

export function createSky(root, { onPickTime }) {
  const title = root.querySelector('h1'), message = root.querySelector('.sky-message');
  root.querySelector('.stars').append(...Array.from({ length: STARS }, star));
  const dots = TIME_BLOCKS.map((block, index) =>
    el('button', { type: 'button', 'aria-label': `${block.name}, ${block.hours}`, onclick: () => onPickTime(index) }, el('i')));
  root.querySelector('.day').append(...dots);

  // Colors the phone's status bar like the sky, once the sky has finished changing.
  const page = document.documentElement, barColor = document.querySelector('meta[name=theme-color]');
  const matchBar = () => { barColor.content = getComputedStyle(page).getPropertyValue('--sky-top'); };
  page.addEventListener('transitionend', event => { if (event.propertyName === '--sky-top') matchBar(); });

  return {
    render({ block, text }) {
      page.dataset.time = TIME_BLOCKS[block].id;
      matchBar();
      title.textContent = TIME_BLOCKS[block].name;
      message.textContent = text;
      dots.forEach((dot, index) => dot.setAttribute('aria-pressed', index === block));
    },
  };
}
