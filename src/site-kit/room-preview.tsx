import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

/** A room type as the public rooms API lists it (no dates: free is null). */
export type PreviewRoom = {
  id: string;
  name: string;
  kind: "AC" | "NON_AC";
  description: string | null;
  facilities: string[];
  images: string[];
  singlePaise: number;
  doublePaise: number;
  maxChildren: number;
  free: number | null;
};

type Source = { websiteId: string; apiUrl: string };

const RoomsPreviewContext = createContext<Source | null>(null);

/** Editor and draft preview: lets the Room booking section show this website's real rooms. Null when the app is off. */
export function RoomsPreviewProvider({ source, children }: { source: Source | null; children: ReactNode }) {
  return <RoomsPreviewContext.Provider value={source}>{children}</RoomsPreviewContext.Provider>;
}

const cache = new Map<string, Promise<PreviewRoom[]>>();

function load(source: Source): Promise<PreviewRoom[]> {
  const key = `${source.apiUrl}|${source.websiteId}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = fetch(`${source.apiUrl}/shop/${source.websiteId}/rooms`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { rooms: [] }))
      .then((json: { rooms?: PreviewRoom[] }) => json.rooms ?? [])
      .catch(() => []);
    cache.set(key, pending);
    // Fresh numbers the next time the section mounts, e.g. after editing rooms in another tab.
    setTimeout(() => cache.delete(key), 30_000);
  }
  return pending;
}

/** The website's rooms for the editor preview: null while loading or outside the editor, [] when none are set up. */
export function usePreviewRooms(): PreviewRoom[] | null {
  const source = useContext(RoomsPreviewContext);
  const [rooms, setRooms] = useState<PreviewRoom[] | null>(null);
  useEffect(() => {
    if (!source) return;
    let live = true;
    load(source).then((list) => live && setRooms(list));
    return () => {
      live = false;
    };
  }, [source]);
  return source ? rooms : null;
}
