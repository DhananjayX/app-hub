// Runs action(+1) for a swipe to the left (next) and action(-1) for a swipe to the right (back).
// Only for fingers and pens. The area needs `touch-action: pan-y`, so the page still scrolls up and down.
const MIN_DISTANCE = 50;

export function onSwipe(area, action) {
  let start = null;
  area.addEventListener('pointerdown', event => {
    // A second finger means zooming, not swiping.
    start = event.pointerType === 'mouse' || !event.isPrimary ? null : { x: event.clientX, y: event.clientY };
  });
  area.addEventListener('pointercancel', () => { start = null; });
  area.addEventListener('pointerup', event => {
    if (!start) return;
    const across = event.clientX - start.x, down = event.clientY - start.y;
    start = null;
    if (Math.abs(across) >= MIN_DISTANCE && Math.abs(across) > 2 * Math.abs(down)) action(across < 0 ? 1 : -1);
  });
}
