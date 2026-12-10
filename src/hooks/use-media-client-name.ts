import { useEffect, useState } from "react";
import { mediaApi } from "../api/media.ts";

/**
 * Super Admin: the name of the client whose media library is open. `known` is the client just opened from the
 * client folders; otherwise (e.g. opened straight from a link) the name is looked up.
 */
export function useMediaClientName(clientId: string, known: { id: string; name: string } | null): string | null {
  const [fetched, setFetched] = useState<{ id: string; name: string } | null>(null);
  useEffect(() => {
    if (!clientId || known?.id === clientId) return;
    let cancelled = false;
    mediaApi
      .clients({ id: clientId })
      .then((list) => !cancelled && setFetched({ id: clientId, name: list.clients[0]?.name ?? "Client" }))
      .catch(() => !cancelled && setFetched({ id: clientId, name: "Client" }));
    return () => {
      cancelled = true;
    };
  }, [clientId, known]);
  if (known?.id === clientId) return known.name;
  return fetched?.id === clientId ? fetched.name : null;
}
