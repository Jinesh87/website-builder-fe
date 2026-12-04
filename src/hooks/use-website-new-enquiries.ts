import { useCallback, useEffect, useState } from "react";
import { websiteEnquiriesApi } from "../api/enquiries.ts";

const POLL_MS = 60_000;

/** Enquiries of one website still marked New, for its tab badge; polls while the page is visible. */
export function useWebsiteNewEnquiries(websiteId: string | null): { count: number; reload: () => void } {
  const [count, setCount] = useState(0);

  const reload = useCallback(() => {
    if (!websiteId) return;
    websiteEnquiriesApi(websiteId)
      .summary()
      .then((summary) => setCount(summary.newCount))
      .catch(() => undefined);
  }, [websiteId]);

  useEffect(() => {
    reload();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") reload();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [reload]);

  return { count, reload };
}
