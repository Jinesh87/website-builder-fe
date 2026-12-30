import { useState } from "react";
import { Button } from "@heroui/react";
import { X } from "lucide-react";

/** A room in the form: existing rooms keep their id so renaming keeps their bookings. */
export type RoomNumberItem = { id?: string; number: string };

const MAX_RANGE = 500;

/**
 * "101-110" → 101 … 110, "A1-A5" → A1 … A5, "007-009" keeps the zeros; commas or spaces separate several.
 * Returns null with a reason when a range can't be read.
 */
export function expandNumbers(text: string): { numbers: string[] } | { error: string } {
  const numbers: string[] = [];
  for (const part of text.split(/[,\s]+/).map((item) => item.trim()).filter(Boolean)) {
    const range = /^([^\d-]*)(\d+)-([^\d-]*)(\d+)$/.exec(part);
    if (!range) {
      if (part.length > 20) return { error: "A room number can be up to 20 characters." };
      numbers.push(part);
      continue;
    }
    const [, prefix, startText, endPrefix, endText] = range;
    if (endPrefix && endPrefix !== prefix) return { error: `Use the same letters on both sides of ${part}.` };
    const start = Number(startText);
    const end = Number(endText);
    if (end < start) return { error: `${part} counts backwards.` };
    if (end - start + 1 > MAX_RANGE) return { error: `Add up to ${MAX_RANGE} rooms at a time.` };
    for (let n = start; n <= end; n += 1) numbers.push(`${prefix}${String(n).padStart(startText!.length, "0")}`);
  }
  return { numbers };
}

/** Room numbers as chips: type a number (or a range like 101-110) and press Enter; click a chip to rename it. */
export default function RoomNumbersField({ value, onChange, error }: { value: RoomNumberItem[]; onChange: (rooms: RoomNumberItem[]) => void; error?: string }) {
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const taken = (number: string, except = -1) => value.some((room, index) => index !== except && room.number.toLowerCase() === number.toLowerCase());

  function add() {
    const result = expandNumbers(text);
    if ("error" in result) return setProblem(result.error);
    const fresh = result.numbers.filter((number, index, list) => !taken(number) && list.findIndex((item) => item.toLowerCase() === number.toLowerCase()) === index);
    if (result.numbers.length && !fresh.length) return setProblem("Those rooms are already listed.");
    onChange([...value, ...fresh.map((number) => ({ number }))]);
    setText("");
    setProblem(null);
  }

  function rename(index: number) {
    const number = draft.trim();
    setEditing(null);
    if (!number || number === value[index]!.number) return;
    if (number.length > 20) return setProblem("A room number can be up to 20 characters.");
    if (taken(number, index)) return setProblem(`Room ${number} is already listed.`);
    onChange(value.map((room, at) => (at === index ? { ...room, number } : room)));
    setProblem(null);
  }

  return (
    <div>
      <p className="text-sm font-medium text-ink">
        Room numbers <span className="font-normal text-ink-muted">· {value.length} room{value.length === 1 ? "" : "s"}</span>
      </p>
      <p className="text-xs text-ink-muted">Type a number, or a run like 101-110, and press Enter. Click a number to rename it.</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {value.map((room, index) =>
          editing === index ? (
            <input
              key={room.id ?? `new-${room.number}`}
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={() => rename(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  rename(index);
                }
                if (event.key === "Escape") setEditing(null);
              }}
              aria-label={`Rename room ${room.number}`}
              className="h-7 w-24 rounded-full border border-primary bg-surface px-2.5 text-sm"
              maxLength={20}
            />
          ) : (
            <span key={room.id ?? `new-${room.number}`} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface py-0.5 pl-2.5 pr-1.5 text-sm">
              <button
                type="button"
                className="font-medium text-ink hover:underline"
                onClick={() => {
                  setEditing(index);
                  setDraft(room.number);
                }}
              >
                {room.number}
              </button>
              <button type="button" aria-label={`Remove room ${room.number}`} onClick={() => onChange(value.filter((_, at) => at !== index))} className="text-ink-muted hover:text-ink">
                <X className="size-3.5" aria-hidden />
              </button>
            </span>
          ),
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
          placeholder="101 or 101-110"
          aria-label="New room numbers"
          className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-3 text-sm"
          maxLength={200}
        />
        <Button size="sm" variant="outline" onPress={add}>
          Add
        </Button>
      </div>
      {(problem || error) && <p className="mt-1 text-xs text-danger">{problem ?? error}</p>}
    </div>
  );
}
