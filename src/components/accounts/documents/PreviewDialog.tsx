import { useEffect, useState } from "react";
import { errorMessage } from "../../../api/http.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import { ListState } from "../accounts-ui.tsx";

/**
 * The invoice or quotation as it will print, before it is saved. Drawn by the server with the same code as the
 * print and PDF; nothing is saved until Save is pressed here or on the form.
 */
export default function PreviewDialog({
  title,
  load,
  saveLabel,
  saving,
  onSave,
  onClose,
}: {
  title: string;
  load: () => Promise<string>;
  saveLabel: string;
  saving: boolean;
  onSave: () => void;
  onClose: () => void;
}) {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    load().then(
      // The page's own Download link can't work in the frame, so it is hidden here.
      (next) => live && setHtml(next.replace("</head>", "<style>.no-print{display:none!important}</style></head>")),
      (err) => live && setError(errorMessage(err)),
    );
    return () => {
      live = false;
    };
    // Loaded once, for the form as it was when Preview was pressed.
  }, []);

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={title}
      subtitle="As it will print. Nothing is saved yet."
      primaryAction={{ label: saveLabel, onPress: onSave, isPending: saving, isDisabled: saving || !html }}
      secondaryAction={{ label: "Back to editing", onPress: onClose }}
    >
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {!html && !error && <ListState error={null} loading empty={null} />}
      {html && (
        <iframe
          title={title}
          srcDoc={html}
          sandbox=""
          className="h-[70vh] w-full rounded-md border border-line bg-white"
        />
      )}
    </CommonModal>
  );
}
