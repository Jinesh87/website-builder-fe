import { ROOMS_SCRIPT } from "../room-booking-script.ts";
import { ROOMS_CSS } from "../room-booking-styles.ts";
import { ROOM_DESIGNS_CSS } from "../room-booking-designs.ts";
import { ROOMS_DEFAULTS, ROOMS_VARIANTS, type RoomsData, type RoomsVariant } from "../room-booking-types.ts";
import { usePreviewRooms } from "../room-preview.tsx";
import { inr, PreviewRoomCard, RoomFilterBar, SAMPLE_ROOMS } from "./room-booking-parts.tsx";
import { SectionShell } from "../primitives.tsx";
import { parseRichText } from "../rich-text.tsx";
import { useStaticRender } from "../render-mode.tsx";
import { useShopCatalog } from "../shop-catalog.tsx";
import type { SectionOf } from "../types.ts";

function SearchForm({ data }: { data: RoomsData }) {
  return (
    <form className="wb-rooms-search" data-wb-rooms-search="">
      <label>Check-in<input type="date" name="checkIn" required /></label>
      <label>Check-out<input type="date" name="checkOut" required /></label>
      <label>Adults<input type="number" name="adults" min={1} max={50} defaultValue={2} required /></label>
      <label>Children<input type="number" name="children" min={0} max={50} defaultValue={0} /></label>
      <button className="wb-rooms-btn" type="submit">{data.searchLabel || ROOMS_DEFAULTS.searchLabel}</button>
    </form>
  );
}

/** Editor and draft preview: the website's real rooms (or samples when it has none yet), one double room picked. */
function Preview({ data }: { data: RoomsData }) {
  const real = usePreviewRooms();
  const rooms = real && real.length ? real : SAMPLE_ROOMS;
  const facilities = [...new Set(rooms.flatMap((room) => room.facilities))];
  const kinds = new Set(rooms.map((room) => room.kind)).size;
  const first = rooms[0];
  return (
    <>
      <SearchForm data={data} />
      <div className="wb-rooms-body">
        <RoomFilterBar filters={data.filters} facilities={facilities} kinds={kinds} />
        <div className="wb-rooms-main">
          <div className="wb-rooms-list">
            {rooms.map((room, index) => <PreviewRoomCard key={room.id} room={room} picked={index === 0 ? 1 : 0} />)}
          </div>
          <div className="wb-rooms-bar">
            <span><strong>1 room · {inr(first.doublePaise)}</strong><br /><small>1 night</small></span>
            <button type="button" className="wb-rooms-btn">{data.continueLabel || ROOMS_DEFAULTS.continueLabel}</button>
          </div>
        </div>
      </div>
      <p className="wb-rooms-note">
        {real && real.length
          ? "Preview with your rooms. Guests see which rooms are free for their dates."
          : "Preview with sample rooms. Add your rooms on the Rooms page; the published page shows them with free rooms and prices."}
      </p>
    </>
  );
}

/** The live flow; ROOMS_SCRIPT fills it. Steps that aren't shown yet stay hidden. */
function LiveBooking({ data }: { data: RoomsData }) {
  return (
    <>
      <SearchForm data={data} />
      <p className="wb-rooms-msg" data-wb-rooms-msg="" role="status" hidden />
      <div className="wb-rooms-body" data-wb-rooms-body="">
        <RoomFilterBar filters={data.filters} />
        <div className="wb-rooms-main">
          <div className="wb-rooms-list" data-wb-rooms-list="" />
          <div className="wb-rooms-bar" data-wb-rooms-bar="" hidden>
            <span data-wb-rooms-bar-text="" />
            <button type="button" className="wb-rooms-btn" data-wb-rooms-next="">{data.continueLabel || ROOMS_DEFAULTS.continueLabel}</button>
          </div>
        </div>
      </div>
      <div className="wb-rooms-panel" data-wb-rooms-guest="" hidden>
        <form className="wb-rooms-card" data-wb-rooms-guest-form="">
          <h3>Your details</h3>
          <div className="wb-rooms-fields">
            <label className="is-wide">Full name<input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
            <label>Mobile number<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required pattern="[+0-9][0-9 \-]{6,18}" maxLength={20} /></label>
            <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
            <label className="is-wide"><span>Address <small>(optional)</small></span><input name="address" autoComplete="street-address" maxLength={500} /></label>
            <label className="is-wide"><span>Special requests <small>(optional)</small></span><textarea name="requests" maxLength={1000} /></label>
          </div>
        </form>
        <div className="wb-rooms-card">
          <h3>Your stay</h3>
          <ul className="wb-rooms-sum" data-wb-rooms-sum="" />
          <p className="wb-rooms-policy" data-wb-rooms-policy="" hidden />
          <div className="wb-rooms-actions">
            <button type="button" className="wb-rooms-btn" data-wb-rooms-pay="">{data.payLabel || ROOMS_DEFAULTS.payLabel}</button>
            <button type="button" className="wb-rooms-link" data-wb-rooms-back="">Change rooms</button>
          </div>
          <p className="wb-rooms-note" style={{ marginTop: 12 }}>Your rooms are held for 15 minutes while you pay. Secure payment by Razorpay.</p>
        </div>
      </div>
      <div className="wb-rooms-card wb-rooms-done" data-wb-rooms-done="" hidden />
      <script dangerouslySetInnerHTML={{ __html: ROOMS_SCRIPT }} />
    </>
  );
}

/** "Room booking": search, free rooms, guest details, payment and confirmation in one section (Room booking app). */
export default function RoomsSection({ section }: { section: SectionOf<"rooms"> }) {
  const catalog = useShopCatalog();
  const data = section.data;
  const live = useStaticRender() || Boolean(catalog?.live);
  const heading = data.heading?.trim() ?? ROOMS_DEFAULTS.heading;
  const text = data.text?.trim() ?? ROOMS_DEFAULTS.text;
  const open = live && catalog?.rooms && catalog.websiteId;
  const variant = ROOMS_VARIANTS.includes(data.variant as RoomsVariant) ? data.variant : "cards";
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-rooms-section" label={heading || "Room booking"}>
      <style dangerouslySetInnerHTML={{ __html: ROOMS_CSS + ROOM_DESIGNS_CSS }} />
      <div className={`wb-rooms is-${variant} has-filters-${data.filterPosition === "side" ? "side" : "top"}`} {...(open ? { "data-wb-rooms": "", "data-wb-rooms-site": catalog.websiteId } : {})}>
        {(heading || text) && (
          <div className="wb-rooms-head">
            {heading && <h2>{parseRichText(heading)}</h2>}
            {text && <p>{parseRichText(text)}</p>}
          </div>
        )}
        {open ? (
          <LiveBooking data={data} />
        ) : live ? (
          <p className="wb-rooms-msg">Online room booking isn't open right now. Please contact us to book.</p>
        ) : (
          <Preview data={data} />
        )}
      </div>
    </SectionShell>
  );
}
