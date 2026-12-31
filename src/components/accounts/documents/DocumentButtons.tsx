import { useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Download, Mail, Printer } from "lucide-react";
import { errorMessage } from "../../../api/http.ts";
import { downloadBlob } from "../../../utils/download.ts";
import { printHtml } from "../../../utils/print-html.ts";
import CommonModal from "../../ui/AppModal.tsx";
import FormAlert from "../../ui/FormAlert.tsx";
import TextInput from "../../ui/TextInput.tsx";

/** Print, PDF and Email for an invoice or quotation. */
export default function DocumentButtons({
  name,
  number,
  savedEmail,
  html,
  pdf,
  email,
  onMessage,
}: {
  name: "invoice" | "quotation";
  number: string;
  savedEmail: string | null;
  html: () => Promise<string>;
  pdf: () => Promise<Blob>;
  email: (to: string) => Promise<{ to: string }>;
  onMessage: (message: { status: "success" | "danger"; text: string } | null) => void;
}) {
  const [busy, setBusy] = useState<"print" | "pdf" | null>(null);
  const [emailing, setEmailing] = useState(false);

  async function output(kind: "print" | "pdf") {
    setBusy(kind);
    onMessage(null);
    try {
      if (kind === "print") printHtml(await html());
      else downloadBlob(await pdf(), `${name}-${number.replace(/[^A-Za-z0-9-]+/g, "-")}.pdf`);
    } catch (err) {
      onMessage({ status: "danger", text: errorMessage(err) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <Button size="sm" variant="outline" onPress={() => void output("print")} isPending={busy === "print"}>
        <Printer className="size-4" aria-hidden /> Print
      </Button>
      <Button size="sm" variant="outline" onPress={() => void output("pdf")} isPending={busy === "pdf"}>
        <Download className="size-4" aria-hidden /> PDF
      </Button>
      <Allowed to="accounts.edit">
<Button size="sm" variant="outline" onPress={() => setEmailing(true)}>
        <Mail className="size-4" aria-hidden /> Email
      </Button>
</Allowed>
      {emailing && (
        <EmailDialog
          name={name}
          savedEmail={savedEmail}
          email={email}
          onClose={() => setEmailing(false)}
          onSent={(to) => {
            setEmailing(false);
            onMessage({ status: "success", text: `Sent to ${to}.` });
          }}
        />
      )}
    </>
  );
}

function EmailDialog({
  name,
  savedEmail,
  email,
  onClose,
  onSent,
}: {
  name: string;
  savedEmail: string | null;
  email: (to: string) => Promise<{ to: string }>;
  onClose: () => void;
  onSent: (to: string) => void;
}) {
  const [to, setTo] = useState(savedEmail ?? "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setSending(true);
    setError(null);
    try {
      onSent((await email(to.trim())).to);
    } catch (err) {
      setError(errorMessage(err));
      setSending(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="sm"
      title={`Email the ${name}`}
      subtitle={`The customer gets the ${name} as a PDF.`}
      primaryAction={{ label: "Send", onPress: send, isPending: sending, isDisabled: sending || !to.trim() }}
      secondaryAction={{ label: "Close", onPress: onClose }}
    >
      <div className="space-y-4">
        <TextInput label="Send to" name="to" type="email" value={to} onChange={setTo} autoFocus />
        {error && <FormAlert status="danger">{error}</FormAlert>}
      </div>
    </CommonModal>
  );
}
