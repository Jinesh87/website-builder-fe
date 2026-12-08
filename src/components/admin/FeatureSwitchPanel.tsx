import { useState, type ReactNode } from "react";
import { Label, Switch } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import FormAlert from "../ui/FormAlert.tsx";

type Props = {
  title: string;
  description: string;
  label: string;
  isSelected: boolean;
  /** Saves the new value; errors are shown under the switch. */
  onToggle: (value: boolean) => Promise<void>;
  /** Extra settings shown under the switch. */
  children?: ReactNode;
};

/** Super Admin: a card with one on/off switch for a company feature. */
export default function FeatureSwitchPanel({ title, description, label, isSelected, onToggle, children }: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle(value: boolean) {
    setSaving(true);
    setError(null);
    try {
      await onToggle(value);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 max-w-2xl text-sm text-ink-body">{description}</p>
      <div className="mt-4">
        <Switch isSelected={isSelected} onChange={(value) => void toggle(value)} isDisabled={saving}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">{label}</Label>
          </Switch.Content>
        </Switch>
      </div>
      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      {children}
    </section>
  );
}
