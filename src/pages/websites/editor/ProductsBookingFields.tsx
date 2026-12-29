import type { ProductsBookingForm, ProductsData } from "../../../site-kit/index.ts";
import { BOOKING_FORM_DEFAULTS } from "../../../site-kit/sections/ProductBookingList.tsx";
import { CheckboxField, TextField } from "./fields.tsx";

const TEXTS: { key: keyof ProductsBookingForm; label: string }[] = [
  { key: "title", label: "Form heading" },
  { key: "productLabel", label: "Product field label" },
  { key: "nameLabel", label: "Name field label" },
  { key: "optionLabel", label: "Option field label (e.g. Birth star)" },
  { key: "optionPlaceholder", label: "Option field placeholder" },
  { key: "dateLabel", label: "Date field label" },
  { key: "phoneLabel", label: "Mobile number field label" },
  { key: "countLabel", label: "Count field label" },
  { key: "totalLabel", label: "Total label" },
  { key: "submitLabel", label: "Submit button" },
  { key: "bookLabel", label: "Button on each row" },
];

/** Product list "booking" design: the booking form's words and which fields it shows. */
export function ProductsBookingFields({ data, onChange }: { data: ProductsData; onChange: (data: ProductsData) => void }) {
  const form = { ...BOOKING_FORM_DEFAULTS, ...(data.booking ?? {}) };
  const set = (patch: Partial<ProductsBookingForm>) => onChange({ ...data, booking: { ...(data.booking ?? {}), ...patch } });
  return (
    <>
      <CheckboxField label="Ask for an option (e.g. Birth star)" checked={form.showOption} onChange={(showOption: boolean) => set({ showOption })} />
      <CheckboxField label="Ask for a date" checked={form.showDate} onChange={(showDate: boolean) => set({ showDate })} />
      <CheckboxField label="Ask for a mobile number (required)" checked={form.showPhone} onChange={(showPhone: boolean) => set({ showPhone })} />
      {TEXTS.filter(({ key }) => (key.startsWith("option") ? form.showOption : key === "dateLabel" ? form.showDate : key === "phoneLabel" ? form.showPhone : true)).map(({ key, label }) => (
        <TextField key={key} label={label} value={String(form[key] ?? "")} onChange={(value: string) => set({ [key]: value })} maxLength={80} />
      ))}
    </>
  );
}
