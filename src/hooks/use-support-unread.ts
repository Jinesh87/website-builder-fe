import { useEffect, useState } from "react";
import { supportApi } from "../api/support.ts";

const POLL_MS = 60_000;
const CHANGED_EVENT = "support-tickets:changed";

/** Tells the sidebar badge to refresh after a ticket was read or answered. */
export function emitSupportUnreadChanged(): void {
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

/** Tickets with customer activity nobody has opened; polls while the tab is visible. Off → always 0. */
export function useSupportUnread(enabled: boolean): number {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = () => {
      supportApi
        .unread()
        .then((count) => !cancelled && setUnread(count))
        .catch(() => undefined);
    };
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    window.addEventListener(CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener(CHANGED_EVENT, load);
    };
  }, [enabled]);

  return enabled ? unread : 0;
}
