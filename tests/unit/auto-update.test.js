import test from 'node:test';
import assert from 'node:assert/strict';
import { autoUpdate } from '../../src/shared/auto-update.js';

function setUp({ controller = {}, busy = false } = {}) {
  const worker = Object.assign(new EventTarget(), { controller }), page = Object.assign(new EventTarget(), { hidden: false });
  const state = { reloads: 0, busy };
  autoUpdate({ worker, page, isBusy: () => state.busy, reload: () => { state.reloads++; } });
  const fire = (target, type) => target.dispatchEvent(new Event(type));
  return { state, touch: () => fire(page, 'pointerdown'), update: () => fire(worker, 'controllerchange'), show: visible => { page.hidden = !visible; fire(page, 'visibilitychange'); } };
}

test('a new version shows at once when nothing was touched', () => {
  const { state, update } = setUp();
  update();
  assert.equal(state.reloads, 1);
});

test('while the hub is in use, it waits until the hub is out of sight, and reloads once', () => {
  const { state, touch, update, show } = setUp();
  touch(); update();
  assert.equal(state.reloads, 0);
  show(false); show(true); show(false);
  assert.equal(state.reloads, 1);
});

test('an open window such as Add is never interrupted, and without an update nothing reloads', () => {
  const { state, touch, update, show } = setUp({ busy: true });
  show(false); show(true);
  touch(); update(); show(false);
  assert.equal(state.reloads, 0);
});

test('the first visit does not reload', () => {
  const { state, update } = setUp({ controller: null });
  update();
  assert.equal(state.reloads, 0);
});
