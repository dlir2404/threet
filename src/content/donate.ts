import { dayOf, isArrival } from '../shared/donate';
import { store } from './store';

/**
 * Asks for a donation when the user arrives at a site: once per tab, never while reading on, and
 * not again today if they ticked that. Waits for the guide or the update dialog to close.
 */
const SHOWN_KEY = 'threet:donate';

function shownInTab(): boolean {
  try {
    return sessionStorage.getItem(SHOWN_KEY) === '1';
  } catch {
    return true; // can't remember it, so don't risk asking on every page
  }
}

export function startDonate() {
  const { settings } = store.state;
  const arrival = isArrival({
    shownInTab: shownInTab(),
    referrer: document.referrer,
    host: location.host,
    hiddenOn: settings.donateHiddenOn,
    today: dayOf(new Date()),
  });
  if (!arrival) return;
  let done = false;
  const open = () => {
    const s = store.state;
    if (done || !s.visible || !s.settings.enabled || s.boss || s.help || s.updateOpen || s.lightbox) return;
    done = true;
    try {
      sessionStorage.setItem(SHOWN_KEY, '1');
    } catch {
      /* storage blocked */
    }
    store.set({ donateOpen: true });
  };
  store.subscribe(open);
  open();
}
