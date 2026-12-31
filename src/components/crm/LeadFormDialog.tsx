import { useState } from "react";
import { crmApi, type CrmMeta, type Lead, type LeadPriority, type LeadSource } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import CommonModal from "../ui/CommonModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { LEAD_PRIORITIES, LEAD_SOURCES, PRIORITY_META, SOURCE_LABEL } from "./lead-labels.ts";
import TagsInput from "./TagsInput.tsx";

const NOBODY = "NONE";

/** Adds a lead by hand (a call, a walk-in, WhatsApp…) or edits one's details. */
export default function LeadFormDialog({ meta, lead, onClose, onSaved }: { meta: CrmMeta; lead?: Lead; onClose: () => void; onSaved: (lead: Lead) => void }) {
  const editing = Boolean(lead);
  const [websiteId, setWebsiteId] = useState(lead?.websiteId ?? meta.websites[0]?.id ?? "");
  const [name, setName] = useState(lead?.name ?? "");
  const [phone, setPhone] = useState(lead?.phone ?? "");
  const [email, setEmail] = useState(lead?.email ?? "");
  const [company, setCompany] = useState(lead?.company ?? "");
  const [subject, setSubject] = useState(lead?.subject ?? "");
  const [message, setMessage] = useState("");
  const [source, setSource] = useState<LeadSource>(lead?.source ?? "PHONE");
  const [priority, setPriority] = useState<LeadPriority>(lead?.priority ?? "MEDIUM");
  const [tags, setTags] = useState<string[]>(lead?.tags ?? []);
  // Staff always own the leads they add.
  const [ownerId, setOwnerId] = useState(meta.role === "STAFF" ? meta.me.id : NOBODY);
  const [teamId, setTeamId] = useState(NOBODY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!name.trim()) return setError("Enter the lead's name.");
    if (!phone.trim() && !email.trim()) return setError("Add a phone number or an email so you can contact them.");
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    setSaving(true);
    setError(null);
    try {
      const details = { name: name.trim(), phone: phone.trim() || null, email: email.trim() || null, company: company.trim() || null, source, priority, tags };
      onSaved(
        lead
          ? await crmApi.update(lead.id, { ...details, ...(subject.trim() ? { subject: subject.trim() } : {}) })
          : await crmApi.create({ ...details, websiteId, subject: subject.trim() || null, message: message.trim() || null, ownerId: ownerId === NOBODY ? null : ownerId, teamId: teamId === NOBODY ? null : teamId }),
      );
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={editing ? "Edit lead" : "New lead"}
      subtitle={editing ? lead!.referenceId : "For a call, WhatsApp message, walk-in or any lead that didn't come from your website."}
      primaryAction={{ label: editing ? "Save" : "Add lead", onPress: save, isPending: saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Name" name="lead-name" value={name} onChange={setName} isRequired autoFocus />
          <TextInput label="Company" name="lead-company" value={company} onChange={setCompany} placeholder="Optional" />
          <TextInput label="Phone" name="lead-phone" type="tel" value={phone} onChange={setPhone} />
          <TextInput label="Email" name="lead-email" type="email" value={email} onChange={setEmail} />
          <SelectInput label="Source" value={source} onChange={setSource} options={LEAD_SOURCES.map((value) => ({ value, label: SOURCE_LABEL[value] }))} />
          <SelectInput label="Priority" value={priority} onChange={setPriority} options={LEAD_PRIORITIES.map((value) => ({ value, label: PRIORITY_META[value].label }))} />
        </div>
        <TextInput label="What they want" name="lead-subject" value={subject} onChange={setSubject} placeholder="e.g. Office interior, 3 rooms" />
        {!editing && <TextAreaInput label="Notes from the conversation" name="lead-message" value={message} onChange={setMessage} rows={3} placeholder="Optional" />}
        <TagsInput value={tags} onChange={setTags} suggestions={meta.tags} />
        {!editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            {meta.websites.length > 1 && (
              <SelectInput label="Website" value={websiteId} onChange={setWebsiteId} options={meta.websites.map((site) => ({ value: site.id, label: site.name }))} />
            )}
            {meta.role !== "STAFF" && (
              <SelectInput
                label="Owner"
                value={ownerId}
                onChange={setOwnerId}
                options={[{ value: NOBODY, label: "Not assigned" }, ...meta.people.map((person) => ({ value: person.id, label: person.id === meta.me.id ? `${person.fullName} (me)` : person.fullName }))]}
              />
            )}
            {meta.role !== "STAFF" && meta.teams.length > 0 && (
              <SelectInput label="Sales team" value={teamId} onChange={setTeamId} options={[{ value: NOBODY, label: "No team" }, ...meta.teams.map((team) => ({ value: team.id, label: team.name }))]} />
            )}
          </div>
        )}
      </div>
    </CommonModal>
  );
}
