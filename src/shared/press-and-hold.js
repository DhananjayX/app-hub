// Runs `action` when an element is held for 1.5 seconds, or at once when right-clicked on a computer.
// While held, the element has the class "holding" so that it can show something is happening.
const HOLD_MS = 1500;
const MOVE_LIMIT = 12;  // a finger is never perfectly still; more than this is a scroll or swipe

// Lifting the finger can count as a tap on whatever the hold has just put under it. This ignores that one tap.
function ignoreTapOnRelease() {
  const events = new AbortController(), options = { capture: true, signal: events.signal };
  const finish = () => events.abort();
  addEventListener('click', event => { event.preventDefault(); event.stopImmediatePropagation(); }, options);
  for (const name of ['pointerup', 'pointercancel']) addEventListener(name, () => setTimeout(finish, 50), options);
  addEventListener('pointerdown', finish, options);  // a new touch is always meant
}

export function onPressAndHold(element, action) {
  let timer, pressing = false, startX = 0, startY = 0;
  function stop() {
    clearTimeout(timer);
    pressing = false;
    element.classList.remove('holding');
  }

  element.addEventListener('pointerdown', event => {
    stop();
    if (event.button !== 0) return;
    pressing = true;
    [startX, startY] = [event.clientX, event.clientY];
    element.classList.add('holding');
    timer = setTimeout(() => { stop(); ignoreTapOnRelease(); action(); }, HOLD_MS);
  });
  element.addEventListener('pointermove', event => {
    if (pressing && Math.hypot(event.clientX - startX, event.clientY - startY) > MOVE_LIMIT) stop();
  });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave']) element.addEventListener(name, stop);

  // Sent by a right-click or the keyboard's menu key, and by Android partway through a hold.
  element.addEventListener('contextmenu', event => {
    event.preventDefault();  // never the browser's own menu
    if (!pressing) action();
  });
}
