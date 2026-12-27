// Makes tiles glide to their new places when a list is redrawn. Tiles are matched by data-key.
const MOVE = { duration: 420, easing: 'cubic-bezier(.2, .9, .3, 1.15)' };
const APPEAR = { duration: 260, easing: 'ease-out' };

const placesIn = container => new Map([...container.querySelectorAll('[data-key]')].map(tile => [tile.dataset.key, tile.getBoundingClientRect()]));

export const prefersStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function animateMoves(container, redraw) {
  if (prefersStill()) return redraw();
  const before = placesIn(container);
  redraw();
  for (const tile of container.querySelectorAll('[data-key]')) {
    const from = before.get(tile.dataset.key), to = tile.getBoundingClientRect();
    if (!from) tile.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }], APPEAR);
    else if (from.left !== to.left || from.top !== to.top) {
      tile.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], MOVE);
    }
  }
}
