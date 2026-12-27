// Runs `action` when an element is held, or right-clicked on a computer.
// The tap that ends a hold is swallowed, and scrolling cancels the hold.
const HOLD_MS = 500;
const MOVE_LIMIT = 10;  // a finger is never perfectly still

export function onPressAndHold(element, action) {
  let timer, held = false, startX = 0, startY = 0;
  const cancel = () => clearTimeout(timer);
  const hold = () => { cancel(); held = true; action(); };

  element.addEventListener('pointerdown', event => {
    cancel();
    held = false;
    if (event.button !== 0) return;
    [startX, startY] = [event.clientX, event.clientY];
    timer = setTimeout(hold, HOLD_MS);
  });
  element.addEventListener('pointermove', event => {
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > MOVE_LIMIT) cancel();
  });
  for (const name of ['pointerup', 'pointercancel', 'pointerleave']) element.addEventListener(name, cancel);

  // Android sends this during a hold, sometimes before our own timer ends.
  element.addEventListener('contextmenu', event => {
    event.preventDefault();
    if (!held) hold();
  });
  element.addEventListener('click', event => {
    if (!held || event.detail === 0) return;  // detail 0 is the keyboard
    held = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
}
