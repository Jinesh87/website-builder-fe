import { useState } from "react";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

/** One short text to change, such as a job's label or a release's note. Empty clears it. */
export default function TextEditDialog({
  title,
  label,
  description,
  initial,
  onSave,
  onClose,
}: {
  title: string;
  label: string;
  description: string;
  initial: string;
  onSave: (value: string) => Promise<void>;
  onClose: () => void;
}) {
  const [value, setValue] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await onSave(value.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="md"
      title={title}
      primaryAction={{ label: "Save", onPress: save, isPending: saving, isDisabled: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-3">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <TextInput name="text" label={label} description={description} value={value} onChange={setValue} autoFocus />
      </div>
    </CommonModal>
  );
}
