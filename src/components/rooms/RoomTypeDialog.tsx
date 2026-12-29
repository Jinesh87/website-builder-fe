import { useState } from "react";
import { Button } from "@heroui/react";
import { ImagePlus, X } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { RoomType, RoomTypeInput } from "../../api/rooms.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";

const SUGGESTED_FACILITIES = ["Wi-Fi", "TV", "Hot water", "Air conditioning", "Attached bathroom", "Room service", "Parking", "Breakfast"];

const toRupees = (paise: number) => (paise ? String(paise / 100) : "");
const toPaise = (value: string) => Math.round(Number(value) * 100);
const wholeNumber = (value: string) => /^\d+$/.test(value.trim());
const price = (value: string) => /^\d+(\.\d{1,2})?$/.test(value.trim());

type Form = { name: string; kind: "AC" | "NON_AC"; description: string; facilities: string[]; images: string[]; roomCount: string; single: string; double: string; maxChildren: string; active: boolean };

/** Add or change one room type: name, AC or not, rooms, prices, photos and facilities. */
export default function RoomTypeDialog({
  room,
  clientId,
  websiteId,
  onSave,
  onClose,
}: {
  room: RoomType | null;
  clientId: string;
  websiteId: string;
  onSave: (input: RoomTypeInput) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState<Form>({
    name: room?.name ?? "",
    kind: room?.kind ?? "AC",
    description: room?.description ?? "",
    facilities: room?.facilities ?? [],
    images: room?.images ?? [],
    roomCount: room ? String(room.roomCount) : "",
    single: toRupees(room?.singlePaise ?? 0),
    double: toRupees(room?.doublePaise ?? 0),
    maxChildren: String(room?.maxChildren ?? 2),
    active: room?.active ?? true,
  });
  const [facility, setFacility] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const set = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));

  function addFacility(value: string) {
    const item = value.trim();
    if (item && !form.facilities.includes(item)) set({ facilities: [...form.facilities, item] });
    setFacility("");
  }

  async function save() {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Enter a name, e.g. Deluxe AC Room.";
    if (!wholeNumber(form.roomCount) || Number(form.roomCount) < 1) next.roomCount = "Enter how many rooms of this type you have.";
    if (!price(form.single)) next.single = "Enter the price per night for one guest.";
    if (!price(form.double)) next.double = "Enter the price per night for two guests.";
    if (!wholeNumber(form.maxChildren)) next.maxChildren = "Enter a number, 0 for none.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: form.name.trim(),
        kind: form.kind,
        description: form.description.trim() || null,
        facilities: form.facilities,
        images: form.images,
        roomCount: Number(form.roomCount),
        singlePaise: toPaise(form.single),
        doublePaise: toPaise(form.double),
        maxChildren: Number(form.maxChildren),
        active: form.active,
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={room ? `Edit ${room.name}` : "Add a room type"}
      primaryAction={{ label: room ? "Save" : "Add room type", onPress: save, isPending: saving, isDisabled: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
          <TextInput name="name" label="Name" placeholder="Deluxe AC Room" value={form.name} onChange={(name) => set({ name })} error={errors.name} isRequired autoFocus />
          <SelectInput
            label="Type"
            value={form.kind}
            onChange={(kind) => set({ kind })}
            options={[
              { value: "AC", label: "AC" },
              { value: "NON_AC", label: "Non-AC" },
            ]}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <TextInput name="roomCount" label="Rooms of this type" value={form.roomCount} onChange={(roomCount) => set({ roomCount })} error={errors.roomCount} isRequired />
          <TextInput name="single" label="Single, ₹ / night" description="One guest" value={form.single} onChange={(single) => set({ single })} error={errors.single} isRequired />
          <TextInput name="double" label="Double, ₹ / night" description="Two guests" value={form.double} onChange={(double) => set({ double })} error={errors.double} isRequired />
          <TextInput name="maxChildren" label="Children per room" value={form.maxChildren} onChange={(maxChildren) => set({ maxChildren })} error={errors.maxChildren} />
        </div>
        <TextAreaInput name="description" label="Description" rows={3} value={form.description} onChange={(description) => set({ description })} />

        <div>
          <p className="text-sm font-medium text-ink">Facilities</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {form.facilities.map((item) => (
              <span key={item} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-sm">
                {item}
                <button type="button" aria-label={`Remove ${item}`} onClick={() => set({ facilities: form.facilities.filter((value) => value !== item) })} className="text-ink-muted hover:text-ink">
                  <X className="size-3.5" aria-hidden />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={facility}
              onChange={(event) => setFacility(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addFacility(facility);
                }
              }}
              placeholder="Add a facility and press Enter"
              aria-label="New facility"
              className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-sm"
              maxLength={60}
            />
            <Button size="sm" variant="outline" onPress={() => addFacility(facility)}>Add</Button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SUGGESTED_FACILITIES.filter((item) => !form.facilities.includes(item)).map((item) => (
              <button key={item} type="button" onClick={() => addFacility(item)} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-ink-body hover:bg-gray-200">
                + {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-ink">Photos</p>
          <p className="text-xs text-ink-muted">The first photo is the cover. Up to 12.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {form.images.map((url, index) => (
              <div key={url} className="relative size-24 overflow-hidden rounded-lg border border-line">
                <img src={url} alt="" className="size-full object-cover" />
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => set({ images: form.images.filter((value) => value !== url) })}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => set({ images: [url, ...form.images.filter((value) => value !== url)] })}
                    className="absolute inset-x-1 bottom-1 rounded bg-black/60 py-0.5 text-[11px] text-white"
                  >
                    Make cover
                  </button>
                )}
              </div>
            ))}
            {form.images.length < 12 && (
              <button
                type="button"
                onClick={() => setPicking(true)}
                className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-line text-xs text-ink-muted hover:text-ink"
              >
                <ImagePlus className="size-5" aria-hidden /> Add photo
              </button>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={form.active} onChange={(event) => set({ active: event.target.checked })} />
          Guests can book this room type
        </label>
      </div>
      {picking && (
        <MediaPickerDialog
          clientId={clientId}
          websiteId={websiteId}
          kind="IMAGE"
          onClose={() => setPicking(false)}
          onPick={(file) => {
            if (!form.images.includes(file.url)) set({ images: [...form.images, file.url] });
            setPicking(false);
          }}
        />
      )}
    </CommonModal>
  );
}
