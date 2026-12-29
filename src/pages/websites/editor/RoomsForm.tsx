import {
  ROOM_SEARCH_DEFAULTS,
  ROOMS_DEFAULTS,
  roomFilterOn,
  type RoomFilterPosition,
  type RoomFilters,
  type RoomSearchData,
  type RoomSearchVariant,
  type RoomsData,
  type RoomsVariant,
} from "../../../site-kit/room-booking-types.ts";
import { CheckboxField, FormGroup, ImageField, SelectField, TextAreaField, TextField } from "./fields.tsx";

const ROOM_DESIGNS: { value: RoomsVariant; label: string }[] = [
  { value: "cards", label: "Cards: a card per room type" },
  { value: "rows", label: "Wide rows: photo left, prices right" },
  { value: "gallery", label: "Photo gallery: big photos, price badge" },
  { value: "compact", label: "Compact list: one slim line per room" },
  { value: "engine", label: "Booking engine: summary box on the right" },
  { value: "luxury", label: "Luxury: large alternating photos" },
  { value: "dark", label: "Dark elegant: dark with gold" },
];

const FILTERS: { key: keyof RoomFilters; label: string }[] = [
  { key: "kind", label: "AC / Non-AC" },
  { key: "price", label: "Sort by price and max price" },
  { key: "facilities", label: "Facilities (Wi-Fi, Breakfast…)" },
  { key: "fits", label: "Fits my group" },
  { key: "soldOut", label: "Hide sold out" },
];

const POSITIONS: { value: RoomFilterPosition; label: string }[] = [
  { value: "top", label: "Bar above the rooms" },
  { value: "side", label: "Column on the left" },
];

const SEARCH_DESIGNS: { value: RoomSearchVariant; label: string }[] = [
  { value: "bar", label: "Slim bar" },
  { value: "card", label: "Card with heading" },
  { value: "photo", label: "On a photo" },
  { value: "slim", label: "Slim one line" },
];

/** Builder settings of the Room booking section. Rooms, prices and payments come from the Rooms page. */
export default function RoomsForm({ data, onChange }: { data: RoomsData; onChange: (data: RoomsData) => void }) {
  const set = (patch: Partial<RoomsData>) => onChange({ ...data, ...patch });
  return (
    <FormGroup
      title="Room booking"
      description="Guests choose dates, see free rooms with prices, enter their details and pay online. Set up room types, prices and payments on the Rooms page."
    >
      <SelectField label="Design" value={data.variant ?? "cards"} options={ROOM_DESIGNS} onChange={(variant) => set({ variant })} />
      <TextField label="Heading" value={data.heading ?? ""} onChange={(heading) => set({ heading })} maxLength={160} />
      <TextAreaField label="Text" value={data.text ?? ""} onChange={(text) => set({ text })} rows={2} maxLength={400} />
      <TextField label="Search button" value={data.searchLabel ?? ROOMS_DEFAULTS.searchLabel!} onChange={(searchLabel) => set({ searchLabel })} maxLength={40} />
      <TextField label="Continue button" value={data.continueLabel ?? ROOMS_DEFAULTS.continueLabel!} onChange={(continueLabel) => set({ continueLabel })} maxLength={40} />
      <TextField label="Pay button" value={data.payLabel ?? ROOMS_DEFAULTS.payLabel!} onChange={(payLabel) => set({ payLabel })} maxLength={40} />
      <p className="pt-2 text-sm font-medium text-ink">Filters for guests</p>
      {FILTERS.map((filter) => (
        <CheckboxField
          key={filter.key}
          label={filter.label}
          checked={roomFilterOn(data.filters, filter.key)}
          onChange={(on) => set({ filters: { ...data.filters, [filter.key]: on } })}
        />
      ))}
      <SelectField
        label="Where the filters sit"
        value={data.filterPosition ?? "top"}
        options={POSITIONS}
        onChange={(filterPosition) => set({ filterPosition })}
      />
    </FormGroup>
  );
}

/** Builder settings of the Room search bar: where it sends guests and its words. */
export function RoomSearchForm({ data, onChange }: { data: RoomSearchData; onChange: (data: RoomSearchData) => void }) {
  const set = (patch: Partial<RoomSearchData>) => onChange({ ...data, ...patch });
  return (
    <FormGroup
      title="Room search bar"
      description="Guests pick dates and guests here; the button opens your Room booking page with them filled in."
    >
      <SelectField label="Design" value={data.variant ?? "bar"} options={SEARCH_DESIGNS} onChange={(variant) => set({ variant })} />
      {data.variant === "photo" && (
        <ImageField label="Photo behind the box" value={data.backgroundImage} onChange={(backgroundImage) => set({ backgroundImage })} optional dimensionHint="1600 × 900 or larger" />
      )}
      <TextField label="Heading (empty hides it)" value={data.heading ?? ""} onChange={(heading) => set({ heading })} maxLength={160} />
      <TextAreaField label="Text" value={data.text ?? ""} onChange={(text) => set({ text })} rows={2} maxLength={300} />
      <TextField label="Button" value={data.buttonLabel ?? ROOM_SEARCH_DEFAULTS.buttonLabel!} onChange={(buttonLabel) => set({ buttonLabel })} maxLength={40} />
      <TextField
        label="Room booking page"
        hint="The address of the page with the Room booking section, e.g. /rooms."
        value={data.targetPath ?? ROOM_SEARCH_DEFAULTS.targetPath!}
        onChange={(targetPath) => set({ targetPath })}
        maxLength={300}
      />
    </FormGroup>
  );
}
