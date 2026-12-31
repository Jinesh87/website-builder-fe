import { useEffect, useState } from "react";
import { websiteEnquiryCountsApi, type WebsiteEnquiryCounts } from "../api/enquiries.ts";

const POLL_MS = 60_000;
const CHANGED_EVENT = "website-enquiries:changed";
const EMPTY: WebsiteEnquiryCounts = { total: 0, byWebsite: {} };

/** Tells the sidebar badge and website picker to refresh after an enquiry changes. */
export function announceWebsiteEnquiriesChanged(): void {
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

/** New enquiries across the client's websites; polls while the tab is visible. */
export function useWebsiteEnquiryCounts(enabled = true): WebsiteEnquiryCounts {
  const [counts, setCounts] = useState(EMPTY);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const load = () => {
      websiteEnquiryCountsApi()
        .then((result) => !cancelled && setCounts(result))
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

  return counts;
}
