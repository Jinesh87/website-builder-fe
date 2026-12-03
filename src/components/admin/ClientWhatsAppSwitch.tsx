import { Label, Switch } from "@heroui/react";

const DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

/**
 * Super Admin's switch for a client's hosting notices on WhatsApp. Locked when the client turned them off
 * themselves (account switch or STOP reply): only the client can turn them on again.
 */
export default function ClientWhatsAppSwitch({
  checked,
  hasPhone,
  optedOutAt,
  onChange,
}: {
  checked: boolean;
  hasPhone: boolean;
  /** ISO date the client opted out, or null. */
  optedOutAt: string | null;
  onChange: (on: boolean) => void;
}) {
  const locked = Boolean(optedOutAt);
  return (
    <div className="flex flex-col gap-1.5">
      <Switch isSelected={locked ? false : checked && hasPhone} isDisabled={locked || !hasPhone} onChange={onChange}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Label className="text-sm font-medium text-ink">Hosting notices on WhatsApp</Label>
        </Switch.Content>
      </Switch>
      <p className="text-xs text-ink-muted">
        {locked
          ? `Turned off by the client on ${DATE.format(new Date(optedOutAt!))}. Only they can turn it on again, from their account settings.`
          : hasPhone
            ? "Renewal reminders, payment receipts and site-offline alerts go to this phone on WhatsApp. The client can turn it off any time."
            : "Add a phone number to send hosting notices on WhatsApp."}
      </p>
    </div>
  );
}
