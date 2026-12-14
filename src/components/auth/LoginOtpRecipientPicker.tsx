import { useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Check, Mail } from "lucide-react";
import type { LoginOtpOption } from "../../api/auth.ts";
import { formatCountdown } from "../../hooks/use-countdown.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Props = {
  options: LoginOtpOption[];
  /** The inbox the last code went to, if any (preselected when switching inboxes). */
  currentId: number | null;
  sending: boolean;
  /** Seconds before another code can be sent (0 = now). */
  cooldown: number;
  error: string | null;
  onSend: (optionId: number) => void;
  /** Shown when a code was already sent: back to the code screen without sending again. */
  onCancel?: () => void;
};

/** Past this many inboxes the list scrolls inside its box, so "Send code" stays on screen. */
const SCROLL_AFTER = 4;

const describe = (option: LoginOtpOption) => option.label || (option.isAccount ? "Account email" : "Other email");

/** Accounts with several inboxes: choose which one gets the login code. */
export default function LoginOtpRecipientPicker({ options, currentId, sending, cooldown, error, onSend, onCancel }: Props) {
  const [selected, setSelected] = useState<number | null>(currentId ?? (options.length > 0 ? options[0].id : null));
  const listRef = useRef<HTMLDivElement>(null);
  const scrolls = options.length > SCROLL_AFTER;

  // When switching inboxes from a long list, show the one the last code went to.
  useEffect(() => {
    if (scrolls) listRef.current?.querySelector('[aria-checked="true"]')?.scrollIntoView({ block: "nearest" });
  }, [scrolls]);

  return (
    <form
      className="mt-7"
      onSubmit={(event) => {
        event.preventDefault();
        if (selected !== null) onSend(selected);
      }}
    >
      <div className="text-center">
        <Mail className="mx-auto size-8 text-brand" aria-hidden />
        <h3 className="mt-3 text-lg font-semibold text-ink">Where should we send your login code?</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-body">Pick the inbox you can open now. Only that inbox gets the code.</p>
      </div>

      <div
        ref={listRef}
        role="radiogroup"
        aria-label="Send the code to"
        className={`mt-5 grid gap-2 ${scrolls ? "max-h-72 overflow-y-auto overscroll-contain rounded-xl border border-line p-2" : ""}`}
      >
        {options.map((option) => {
          const isSelected = option.id === selected;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(option.id)}
              className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors cursor-pointer ${
                isSelected ? "border-brand bg-brand-soft/40" : "border-line bg-surface hover:border-ink-muted/50 hover:bg-canvas/40"
              }`}
            >
              <span
                className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  isSelected ? "border-brand bg-brand text-white" : "border-line"
                }`}
                aria-hidden
              >
                {isSelected && <Check className="size-3 stroke-[3]" />}
              </span>
              <span className="min-w-0">
                <span className={`block truncate text-sm font-semibold ${isSelected ? "text-brand" : "text-ink"}`}>{option.email}</span>
                <span className="block truncate text-xs text-ink-muted">{describe(option)}</span>
              </span>
            </button>
          );
        })}
      </div>

      {scrolls && <p className="mt-2 text-center text-xs text-ink-muted">{options.length} emails · scroll to see them all</p>}

      <Button type="submit" fullWidth className="mt-6" isPending={sending} isDisabled={selected === null || cooldown > 0 || sending}>
        {cooldown > 0 ? `Send code (in ${formatCountdown(cooldown)})` : "Send code"}
      </Button>

      {error && (
        <div className="mt-4">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      {onCancel && (
        <p className="mt-4 text-center text-xs text-ink-muted">
          <button type="button" className="font-medium text-brand hover:underline" onClick={onCancel}>
            Back to entering the code
          </button>
        </p>
      )}
    </form>
  );
}
