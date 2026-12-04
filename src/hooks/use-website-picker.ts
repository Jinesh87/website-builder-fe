import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { errorMessage } from "../api/http.ts";
import { websitesApi, type WebsiteSummary } from "../api/websites.ts";

function storedWebsiteId(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeWebsiteId(key: string, id: string): void {
  try {
    localStorage.setItem(key, id);
  } catch {
    // Storage blocked (private mode): the choice just isn't remembered.
  }
}

/**
 * The client's websites (those `filter` keeps) and the one chosen in `?website=<id>`. Without one in the
 * URL, the website last picked under `storageKey` is used, then the first website.
 * `filterKey` names the filter; change it when the filter changes so the list reloads.
 */
export function useWebsitePicker(storageKey: string, filter: (website: WebsiteSummary) => boolean, filterKey = "") {
  const [searchParams, setSearchParams] = useSearchParams();
  const [websites, setWebsites] = useState<WebsiteSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    websitesApi
      .list({ pageSize: 100 })
      .then((result) => !cancelled && setWebsites(result.items.filter(filter)))
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
    // The filter is identified by filterKey, so callers can pass an inline function.
  }, [filterKey]);

  const requestedId = searchParams.get("website");
  const fromUrl = websites?.find((item) => item.id === requestedId)?.id;
  const remembered = storedWebsiteId(storageKey);
  const selectedId = fromUrl ?? websites?.find((item) => item.id === remembered)?.id ?? websites?.[0]?.id ?? null;

  // Remember a website picked here (it arrives through the URL) for next time.
  useEffect(() => {
    if (fromUrl) storeWebsiteId(storageKey, fromUrl);
  }, [fromUrl, storageKey]);

  /** Switches website; other query params are dropped so it opens on its default view. */
  function selectWebsite(id: string) {
    storeWebsiteId(storageKey, id);
    setSearchParams({ website: id }, { replace: true });
  }

  return { websites, error, selectedId, selectWebsite };
}
