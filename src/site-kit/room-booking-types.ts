/** The "Room booking" and "Room search bar" sections (Room booking app). Mirrors the backend's site-content types. */
import type { ImageRef } from "./types.ts";

export const ROOMS_VARIANTS = ["cards", "rows", "gallery", "compact", "engine", "luxury", "dark"] as const;
export type RoomsVariant = (typeof ROOMS_VARIANTS)[number];
export const ROOM_SEARCH_VARIANTS = ["bar", "card", "photo", "slim"] as const;
export type RoomSearchVariant = (typeof ROOM_SEARCH_VARIANTS)[number];

export const ROOM_FILTER_POSITIONS = ["top", "side"] as const;
export type RoomFilterPosition = (typeof ROOM_FILTER_POSITIONS)[number];

/** Which filters guests see above (or beside) the rooms. Missing = on. */
export type RoomFilters = {
  /** AC / Non-AC buttons (hidden on its own when every room is the same kind). */
  kind?: boolean;
  /** Sort by price and a "max price" slider. */
  price?: boolean;
  /** Facility chips, from the facilities entered for the rooms. */
  facilities?: boolean;
  /** "Fits my group": only rooms that can take the adults and children searched for. */
  fits?: boolean;
  /** "Hide sold out" for the chosen dates. */
  soldOut?: boolean;
};

/** Search → free rooms → guest details → payment → confirmation, all inside this one section. */
export type RoomsData = {
  /**
   * cards: a card per room type. rows: wide rows, photo left. gallery: big photo slider cards with a price badge.
   * compact: one slim line per room. engine: rooms left, a summary box right that stays in view.
   * luxury: large alternating photo and text. dark: dark background with gold details.
   */
  variant?: RoomsVariant;
  heading?: string;
  text?: string;
  /** Search button, e.g. "Check availability". */
  searchLabel?: string;
  /** Button from the rooms to the guest details, e.g. "Continue". */
  continueLabel?: string;
  /** Pay button, e.g. "Pay & confirm". */
  payLabel?: string;
  filters?: RoomFilters;
  /** top: a filter bar above the rooms. side: a filter column on the left. */
  filterPosition?: RoomFilterPosition;
};

/** Dates and guests, then opens the Room booking page with them filled in (e.g. on the home page banner). */
export type RoomSearchData = {
  /** bar: plain bar. card: card with heading. photo: the box on a full-width photo. slim: one thin line. */
  variant?: RoomSearchVariant;
  /** Photo behind the box (photo design). */
  backgroundImage?: ImageRef;
  heading?: string;
  text?: string;
  buttonLabel?: string;
  /** The page holding the Room booking section. */
  targetPath?: string;
};

export const ROOMS_DEFAULTS: RoomsData = {
  variant: "cards",
  heading: "Book your stay",
  text: "Choose your dates to see free rooms and today's prices.",
  searchLabel: "Check availability",
  continueLabel: "Continue",
  payLabel: "Pay & confirm",
  filters: { kind: true, price: true, facilities: true, fits: true, soldOut: true },
  filterPosition: "top",
};

/** Whether a filter is on: missing counts as on. */
export const roomFilterOn = (filters: RoomFilters | undefined, key: keyof RoomFilters) => filters?.[key] !== false;

export const ROOM_SEARCH_DEFAULTS: RoomSearchData = {
  variant: "bar",
  heading: "Check room availability",
  text: "",
  buttonLabel: "Check availability",
  targetPath: "/rooms",
};
