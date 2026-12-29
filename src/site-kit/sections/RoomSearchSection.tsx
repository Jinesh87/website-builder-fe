import type { CSSProperties } from "react";
import { ROOMS_SCRIPT } from "../room-booking-script.ts";
import { ROOMS_CSS } from "../room-booking-styles.ts";
import { ROOM_DESIGNS_CSS } from "../room-booking-designs.ts";
import { ROOM_SEARCH_DEFAULTS, ROOM_SEARCH_VARIANTS, type RoomSearchVariant } from "../room-booking-types.ts";
import { SectionShell } from "../primitives.tsx";
import { parseRichText } from "../rich-text.tsx";
import { useStaticRender } from "../render-mode.tsx";
import { useShopCatalog } from "../shop-catalog.tsx";
import type { SectionOf } from "../types.ts";

/** "Room search bar": dates and guests that open the Room booking page with them filled in. */
export default function RoomSearchSection({ section }: { section: SectionOf<"room_search"> }) {
  const catalog = useShopCatalog();
  const data = section.data;
  const live = useStaticRender() || Boolean(catalog?.live);
  const heading = data.heading?.trim() ?? "";
  const text = data.text?.trim() ?? "";
  const target = data.targetPath?.trim() || ROOM_SEARCH_DEFAULTS.targetPath!;
  const variant = ROOM_SEARCH_VARIANTS.includes(data.variant as RoomSearchVariant) ? data.variant : "bar";
  const photo = variant === "photo" && data.backgroundImage?.url?.trim();
  const style = photo ? ({ "--wb-rs-photo": `url(${JSON.stringify(photo)})` } as CSSProperties) : undefined;
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-room-search-section" label={heading || "Room search"}>
      <style dangerouslySetInnerHTML={{ __html: ROOMS_CSS + ROOM_DESIGNS_CSS }} />
      <div className={`wb-room-search is-${variant}`} style={style}>
        {heading && <h2>{parseRichText(heading)}</h2>}
        {text && <p>{parseRichText(text)}</p>}
        <form className="wb-room-search-form" {...(live ? { "data-wb-room-search": target } : {})} action={target} method="get">
          <label>Check-in<input type="date" name="checkIn" required /></label>
          <label>Check-out<input type="date" name="checkOut" required /></label>
          <label>Adults<input type="number" name="adults" min={1} max={50} defaultValue={2} required /></label>
          <label>Children<input type="number" name="children" min={0} max={50} defaultValue={0} /></label>
          <button className="wb-room-search-btn" type="submit">{data.buttonLabel || ROOM_SEARCH_DEFAULTS.buttonLabel}</button>
        </form>
      </div>
      {live && <script dangerouslySetInnerHTML={{ __html: ROOMS_SCRIPT }} />}
    </SectionShell>
  );
}
