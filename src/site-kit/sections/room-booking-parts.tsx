import { roomFilterOn, type RoomFilters } from "../room-booking-types.ts";
import type { PreviewRoom } from "../room-preview.tsx";

/** Sample rooms for the editor when the website has none yet; the published page lists the rooms from the Rooms page. */
export const SAMPLE_ROOMS: PreviewRoom[] = [
  { id: "s1", name: "Deluxe AC Room", kind: "AC", description: "Air-conditioned room with a queen bed and work desk.", facilities: ["Wi-Fi", "TV", "Hot water"], images: [], singlePaise: 150000, doublePaise: 200000, maxChildren: 2, free: 4 },
  { id: "s2", name: "Standard Non-AC Room", kind: "NON_AC", description: "Bright, airy room with a fan and attached bath.", facilities: ["Wi-Fi", "Hot water"], images: [], singlePaise: 90000, doublePaise: 120000, maxChildren: 1, free: 2 },
];

export const inr = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/** One room type in the editor preview. Same markup as ROOMS_SCRIPT draws on the live page. */
export function PreviewRoomCard({ room, picked }: { room: PreviewRoom; picked: number }) {
  const free = room.free ?? 4;
  const from = Math.min(room.singlePaise, room.doublePaise);
  return (
    <article className="wb-room">
      <div className="wb-room-photo">
        {room.images[0] ? <img src={room.images[0]} alt={room.name} loading="lazy" /> : <div className="wb-room-photo-empty">{room.name.charAt(0)}</div>}
        {room.images.length > 1 && (
          <>
            <button type="button" className="is-prev" aria-label="Previous photo">‹</button>
            <button type="button" className="is-next" aria-label="Next photo">›</button>
            <span className="wb-room-count">1 / {room.images.length}</span>
          </>
        )}
        <span className="wb-room-badge">From <b>{inr(from)}</b> / night</span>
      </div>
      <div className="wb-room-body">
        <div className="wb-room-title">
          <h3>{room.name}</h3>
          <span className="wb-room-kind">{room.kind === "NON_AC" ? "Non-AC" : "AC"}</span>
        </div>
        {room.description && <p className="wb-room-desc">{room.description}</p>}
        {room.facilities.length > 0 && (
          <ul className="wb-room-facilities">
            {room.facilities.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
        {room.free != null && (
          <p className={`wb-room-free${free <= 2 ? " is-low" : ""}`}>{free <= 2 ? `Only ${free} ${free === 1 ? "room" : "rooms"} left` : `${free} rooms free`}</p>
        )}
        <div className="wb-room-rates">
          {([["Single", "1 guest", room.singlePaise], ["Double", "2 guests", room.doublePaise]] as const).map(([label, guests, price], rate) => (
            <div key={label} className="wb-room-rate">
              <div>
                <b>{inr(price)}</b> <small>{label} · {guests} · per night</small>
              </div>
              <span className="wb-room-step">
                <button type="button" disabled={!(picked && rate === 1)}>−</button>
                <output>{picked && rate === 1 ? picked : 0}</output>
                <button type="button">+</button>
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

/**
 * Filters guests use on the rooms list. ROOMS_SCRIPT wires them on the live page and fills the facility chips;
 * the editor fills the chips from the rooms it shows.
 */
export function RoomFilterBar({ filters, facilities, kinds }: { filters: RoomFilters | undefined; facilities?: string[]; kinds?: number }) {
  const on = (key: keyof RoomFilters) => roomFilterOn(filters, key);
  if (!(["kind", "price", "facilities", "fits", "soldOut"] as const).some(on)) return null;
  return (
    <div className="wb-rooms-filters" data-wb-rooms-filters="">
      <div className="wb-rf-head">
        <strong>Filter rooms</strong>
        <button type="button" className="wb-rooms-link" data-rf-clear="">Clear</button>
      </div>
      {on("kind") && (
        <div className="wb-rf-group" data-rf-kind-group="" hidden={kinds !== undefined && kinds < 2}>
          <span className="wb-rf-label">Room type</span>
          <div className="wb-rf-seg">
            <button type="button" data-rf-kind="" className="is-on">All</button>
            <button type="button" data-rf-kind="AC">AC</button>
            <button type="button" data-rf-kind="NON_AC">Non-AC</button>
          </div>
        </div>
      )}
      {on("price") && (
        <>
          <label className="wb-rf-group">
            <span className="wb-rf-label">Sort</span>
            <select data-rf-sort="" defaultValue="">
              <option value="">Recommended</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </label>
          <label className="wb-rf-group wb-rf-range">
            <span className="wb-rf-label">
              Max price <output data-rf-max-out="">Any</output>
            </span>
            <input type="range" data-rf-max="" min={0} max={100} defaultValue={100} />
          </label>
        </>
      )}
      {on("facilities") && (
        <div className="wb-rf-group" data-rf-facilities-group="" hidden={facilities !== undefined && facilities.length === 0}>
          <span className="wb-rf-label">Facilities</span>
          <div className="wb-rf-chips" data-rf-facilities="">
            {(facilities ?? []).map((item) => (
              <button key={item} type="button" data-rf-fac={item}>{item}</button>
            ))}
          </div>
        </div>
      )}
      {(on("fits") || on("soldOut")) && (
        <div className="wb-rf-group wb-rf-checks">
          {on("fits") && (
            <label className="wb-rf-check"><input type="checkbox" data-rf-fits="" /> Fits my group</label>
          )}
          {on("soldOut") && (
            <label className="wb-rf-check"><input type="checkbox" data-rf-soldout="" /> Hide sold out</label>
          )}
        </div>
      )}
    </div>
  );
}
