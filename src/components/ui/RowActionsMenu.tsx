import { Dropdown, Label } from "@heroui/react";
import type { Key } from "react";
import { MoreHorizontal } from "lucide-react";

export type RowActionItem<T extends string> = { id: T; label: string; danger?: boolean };

/** The "⋯" menu at the end of a table row. */
export default function RowActionsMenu<T extends string>({
  ariaLabel,
  items,
  busy = false,
  onAction,
}: {
  ariaLabel: string;
  items: RowActionItem<T>[];
  busy?: boolean;
  onAction: (action: T) => void;
}) {
  return (
    <Dropdown>
      <Dropdown.Trigger
        aria-label={ariaLabel}
        isDisabled={busy}
        className="grid size-8 cursor-pointer place-items-center rounded-lg text-ink-muted transition-colors hover:bg-canvas hover:text-ink disabled:cursor-wait disabled:opacity-60"
      >
        <MoreHorizontal className="size-4.5" aria-hidden />
      </Dropdown.Trigger>
      <Dropdown.Popover className="min-w-56 rounded-lg border border-ed-border bg-surface p-1 shadow-ed-pop z-(--z-ed-popover)">
        <Dropdown.Menu onAction={(key: Key) => onAction(key as T)} className="flex flex-col gap-0.5 outline-none">
          {items.map((item) => (
            <Dropdown.Item
              key={item.id}
              id={item.id}
              textValue={item.label}
              className={`flex w-full cursor-pointer items-center rounded-md px-2.5 py-1.5 text-sm outline-none transition-colors select-none ${
                item.danger ? "hover:bg-ed-danger-soft" : "hover:bg-canvas"
              }`}
            >
              <Label className={`flex-1 cursor-pointer truncate font-inherit ${item.danger ? "text-ed-danger" : "text-ink"}`}>
                {item.label}
              </Label>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
