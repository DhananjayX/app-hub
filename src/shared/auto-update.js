// Shows a newly published version of the hub without the user having to open it twice.
// Reloads at once if nothing has been touched yet, otherwise the next time the hub is out of sight.
export function autoUpdate({ worker, page, isBusy, reload }) {
  if (!worker.controller) return;  // the first visit already has the newest version
  let touched = false, waiting = false;
  for (const type of ['pointerdown', 'keydown']) page.addEventListener(type, () => { touched = true; }, { once: true });
  const tryReload = () => { if (waiting && !isBusy() && (!touched || page.hidden)) { waiting = false; reload(); } };
  worker.addEventListener('controllerchange', () => { waiting = true; tryReload(); });
  page.addEventListener('visibilitychange', tryReload);
}
