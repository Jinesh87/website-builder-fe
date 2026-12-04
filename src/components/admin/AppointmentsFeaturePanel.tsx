import { useState } from "react";
import { Label, Switch } from "@heroui/react";
import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";

/** Super Admin: lets a company turn appointment booking on for its websites. */
export default function AppointmentsFeaturePanel({ client, onChange }: { client: Client; onChange: (client: Client) => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle(appointmentsFeatureEnabled: boolean) {
    setSaving(true);
    setError(null);
    try {
      onChange(await adminClientsApi.setAppointmentsFeature(client.id, appointmentsFeatureEnabled));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold text-ink">Appointments</h2>
      <p className="mt-1 max-w-2xl text-sm text-ink-body">
        Allow this company to take appointments on its websites. They turn it on per website and add the time slots
        visitors can book. A website takes either shop orders or appointments, not both.
      </p>
      <div className="mt-4">
        <Switch isSelected={client.appointmentsFeatureEnabled} onChange={toggle} isDisabled={saving}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Appointments available for this company</Label>
          </Switch.Content>
        </Switch>
      </div>
      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
    </section>
  );
}
