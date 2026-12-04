import { useState } from "react";
import { Label, Switch } from "@heroui/react";
import { authApi, type AuthUser } from "../../api/auth.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";

/**
 * Lets a client get hosting notices (renewals, payments, site offline) on WhatsApp at their saved phone.
 * On by default once a phone is saved (the signup form says so). Turning it off here, or replying STOP,
 * is the client's opt-out: after that the Super Admin can't turn it back on, only the client can.
 */
export default function WhatsAppNoticesToggle({ user, onSaved }: { user: AuthUser; onSaved: (user: AuthUser) => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasPhone = Boolean(user.phone);
  const on = Boolean(user.whatsappNotices) && hasPhone;

  async function change(next: boolean) {
    setSaving(true);
    setError(null);
    try {
      onSaved(await authApi.updateWhatsAppNotices(next));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Switch isSelected={on} isDisabled={!hasPhone || saving} onChange={(next) => void change(next)}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Label className="text-sm font-medium text-ink">Hosting notices on WhatsApp</Label>
        </Switch.Content>
      </Switch>
      <p className="text-xs text-ink-muted">
        {hasPhone
          ? "Renewal reminders, payment receipts and site-offline alerts, sent to this number. Reply STOP any time to turn them off."
          : "Save a phone number to get them; they turn on automatically."}
      </p>
      {error && <FormAlert status="danger">{error}</FormAlert>}
    </div>
  );
}
