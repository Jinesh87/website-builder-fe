import { useState } from "react";
import { BookmarkPlus } from "lucide-react";
import CommonModal from "../ui/CommonModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

/** Name a newsletter to keep it as one of "My templates". */
export default function SaveTemplateDialog({
  isOpen,
  suggestedName,
  isPending,
  error,
  onSave,
  onClose,
}: {
  isOpen: boolean;
  suggestedName: string;
  isPending: boolean;
  error: string | null;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(suggestedName.slice(0, 80));
  return (
    <CommonModal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      headerDetails={{
        icon: <BookmarkPlus className="size-4.5" />,
        title: "Save as my template",
      }}
      primaryAction={{
        label: "Save template",
        onPress: () => onSave(name.trim()),
        isPending,
        isDisabled: !name.trim() || isPending,
      }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-3">
        <TextInput
          label="Template name"
          name="templateName"
          value={name}
          onChange={(next) => setName(next.slice(0, 80))}
          placeholder="e.g. Monthly offer"
          description="Saves the design and everything written here. Start new newsletters from it under New newsletter."
          autoFocus
        />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
