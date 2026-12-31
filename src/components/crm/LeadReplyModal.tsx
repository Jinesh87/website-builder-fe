import { useState } from "react";
import { Send } from "lucide-react";
import { crmApi, type Lead } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import CommonModal from "../ui/CommonModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";

/** Emails the lead from the dashboard; it is saved in the lead's history. */
export default function LeadReplyModal({ lead, onClose, onSent }: { lead: Lead & { email: string }; onClose: () => void; onSent: (lead: Lead) => void }) {
  const firstName = lead.name.split(" ")[0];
  const [subject, setSubject] = useState(`Re: ${lead.subject}`);
  const [message, setMessage] = useState(`Hi ${firstName},\n\n`);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canSend = subject.trim() && message.trim() && message.trim() !== `Hi ${firstName},` && !sending;

  async function send() {
    if (!canSend) return;
    setSending(true);
    setError(null);
    try {
      onSent(await crmApi.reply(lead.id, { subject: subject.trim(), message: message.trim() }));
    } catch (err) {
      setError(errorMessage(err));
      setSending(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title="Email the lead"
      subtitle={`To ${lead.name} · ${lead.email}`}
      primaryAction={{
        label: (
          <span className="flex items-center gap-2">
            <Send className="size-4" aria-hidden /> Send
          </span>
        ),
        onPress: send,
        isPending: sending,
        isDisabled: !canSend,
      }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <TextInput label="Subject" name="lead-reply-subject" value={subject} onChange={setSubject} isRequired />
        <TextAreaInput label="Message" name="lead-reply-message" value={message} onChange={setMessage} rows={9} isRequired />
      </div>
    </CommonModal>
  );
}
