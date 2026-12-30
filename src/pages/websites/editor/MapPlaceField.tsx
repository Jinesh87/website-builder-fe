import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { websitesApi } from "../../../api/websites.ts";
import { clearImportedMap, readMapPlace, setImportedMap } from "../../../site-kit/imported-map.ts";
import type { ImportedHtmlData } from "../../../site-kit/types.ts";
import { TextField } from "./fields.tsx";

/** The temple's map: type the place or paste its Google Maps link, and the live map shows on the page. */
export function MapPlaceField({
  data,
  mediaKey,
  place,
  onChange,
}: {
  data: ImportedHtmlData;
  mediaKey: string;
  /** The place shown now; empty while the block still has its picture. */
  place: string;
  onChange: (data: ImportedHtmlData) => void;
}) {
  const [draft, setDraft] = useState(place);
  const [error, setError] = useState<string>();
  const [opening, setOpening] = useState(false);
  useEffect(() => setDraft(place), [place]);

  async function show() {
    setError(undefined);
    let found = readMapPlace(draft);
    if ("shortLink" in found) {
      setOpening(true);
      try {
        found = readMapPlace(await websitesApi.openMapLink(found.shortLink));
      } catch (err) {
        found = { error: err instanceof Error ? err.message : "This link could not be opened. Type the temple's name and town instead." };
      } finally {
        setOpening(false);
      }
    }
    if ("place" in found) {
      onChange(setImportedMap(data, mediaKey, found));
      setDraft(found.place);
    } else {
      setError("error" in found ? found.error : "This link could not be opened. Type the temple's name and town instead.");
    }
  }

  const unchanged = draft.trim() === place;
  return (
    <div className="space-y-2">
      <TextField
        label="Map location"
        value={draft}
        onChange={(value) => {
          setDraft(value);
          setError(undefined);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          if (draft.trim() && !unchanged && !opening) void show();
        }}
        placeholder="Temple name and town, or Google Maps link"
        maxLength={3000}
        error={error}
        hint="In Google Maps open the temple, choose Share → Copy link, and paste it here."
      />
      <button
        type="button"
        onClick={() => void show()}
        disabled={opening || !draft.trim() || unchanged}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-ed-lg bg-ed-accent px-3 py-2 text-ed-xs font-semibold text-white transition-opacity disabled:opacity-40"
      >
        <MapPin className="size-3.5" aria-hidden /> {opening ? "Opening link…" : place ? "Update map" : "Show live map"}
      </button>
      {place ? (
        <button type="button" onClick={() => onChange(clearImportedMap(data, mediaKey))} className="text-ed-2xs font-medium text-ed-muted hover:underline">
          Use a picture instead
        </button>
      ) : null}
    </div>
  );
}
