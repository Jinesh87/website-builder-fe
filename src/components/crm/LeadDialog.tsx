import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Link } from "react-router-dom";
import { Mail, MessageCircle, Pencil, Phone, Trash2 } from "lucide-react";
import { crmApi, type CrmMeta, type Lead, type LeadDetail, type LeadPriority, type LeadStage } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import CommonModal from "../ui/CommonModal.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import { LEAD_PRIORITIES, LEAD_STAGES, ORIGIN_LABEL, PRIORITY_META, SOURCE_LABEL, STAGE_META } from "./lead-labels.ts";
import LeadActivityForm from "./LeadActivityForm.tsx";
import LeadFiles from "./LeadFiles.tsx";
import LeadFollowUps from "./LeadFollowUps.tsx";
import LeadFormDialog from "./LeadFormDialog.tsx";
import LeadReplyModal from "./LeadReplyModal.tsx";
import LeadSalesCard from "./LeadSalesCard.tsx";
import LeadTimeline from "./LeadTimeline.tsx";
import TagsInput from "./TagsInput.tsx";

const NOBODY = "NONE";

/** Digits for a wa.me link; Indian numbers without a country code get 91. */
function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 py-1.5 text-sm">
      <dt className="w-24 shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  );
}

type Props = { leadId: string; meta: CrmMeta; onClose: () => void; onChanged: (lead: Lead) => void; onDeleted: (id: string) => void };

/** One lead: move it through the stages, give it to someone, log calls and see everything that happened. */
export default function LeadDialog({ leadId, meta, onClose, onChanged, onDeleted }: Props) {
  const [detail, setDetail] = useState<LeadDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [losing, setLosing] = useState(false);
  const [lostReason, setLostReason] = useState("");
  const [editing, setEditing] = useState(false);
  const [replying, setReplying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const manager = meta.role !== "STAFF";
  // Refreshes the list row; kept in a ref so a new function from the page doesn't reload the lead.
  const changed = useRef(onChanged);
  changed.current = onChanged;

  const load = useCallback(() => {
    crmApi
      .get(leadId)
      .then((data) => {
        setDetail(data);
        changed.current(data.lead);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [leadId]);

  useEffect(load, [load]);

  async function run(name: string, action: () => Promise<Lead>, done?: string) {
    setBusy(name);
    setError(null);
    setNotice(null);
    try {
      await action();
      load();
      if (done) setNotice(done);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const lead = detail?.lead;
  // Staff in the lead's team pick up a lead nobody has taken.
  const canTake = Boolean(lead && !manager && !lead.owner && lead.team && meta.teams.some((team) => team.id === lead.team!.id && team.memberIds.includes(meta.me.id)));

  function changeStage(stage: LeadStage) {
    if (!lead || stage === lead.stage) return;
    if (stage === "LOST") {
      setLosing(true);
      setLostReason("");
      return;
    }
    setLosing(false);
    void run("stage", () => crmApi.update(lead.id, { stage }), `Moved to ${STAGE_META[stage].label}.`);
  }

  return (
    <>
      <CommonModal
        isOpen={!editing && !replying && !deleting}
        onClose={onClose}
        size="lg"
        title={lead ? lead.name : "Lead"}
        subtitle={lead ? `${lead.referenceId} · ${lead.subject}` : undefined}
        secondaryAction={{ label: "Close", onPress: onClose }}
      >
        {!detail || !lead ? (
          error ? <FormAlert status="danger">{error}</FormAlert> : <div className="grid place-items-center py-10"><Spinner /></div>
        ) : (
          <div className="space-y-5">
            {error && <FormAlert status="danger">{error}</FormAlert>}
            {notice && <FormAlert status="success">{notice}</FormAlert>}

            <div className={`grid gap-3 ${manager && meta.teams.length ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}>
              <SelectInput label="Stage" value={losing ? "LOST" : lead.stage} onChange={changeStage} options={LEAD_STAGES.map((value) => ({ value, label: STAGE_META[value].label }))} isDisabled={busy !== null} />
              <SelectInput
                label="Priority"
                value={lead.priority}
                onChange={(priority: LeadPriority) => run("priority", () => crmApi.update(lead.id, { priority }))}
                options={LEAD_PRIORITIES.map((value) => ({ value, label: PRIORITY_META[value].label }))}
                isDisabled={busy !== null}
              />
              {manager ? (
                <SelectInput
                  label="Owner"
                  value={lead.owner?.id ?? NOBODY}
                  onChange={(value: string) => run("owner", () => crmApi.assign(lead.id, value === NOBODY ? null : value), value === NOBODY ? "Not assigned any more." : "Owner changed.")}
                  options={[{ value: NOBODY, label: "Not assigned" }, ...meta.people.map((person) => ({ value: person.id, label: person.id === meta.me.id ? `${person.fullName} (me)` : person.fullName }))]}
                  isDisabled={busy !== null}
                />
              ) : (
                <div className="flex flex-col gap-1.5 text-sm">
                  <span className="font-medium text-ink">Owner</span>
                  <span className="text-ink-body">
                    {lead.owner?.fullName ?? "Not assigned"}
                    {lead.team && <span className="text-ink-muted"> · {lead.team.name}</span>}
                  </span>
                </div>
              )}
              {manager && meta.teams.length > 0 && (
                <SelectInput
                  label="Sales team"
                  value={lead.team?.id ?? NOBODY}
                  onChange={(value: string) => run("team", () => crmApi.setTeam(lead.id, value === NOBODY ? null : value), value === NOBODY ? "Taken off the team." : "Given to the team.")}
                  options={[{ value: NOBODY, label: "No team" }, ...meta.teams.map((team) => ({ value: team.id, label: team.name }))]}
                  isDisabled={busy !== null}
                />
              )}
            </div>
            {manager && meta.people.length <= 1 && (
              <p className="-mt-2 text-xs text-ink-muted">
                To give leads to staff, open <Link to="/team" className="text-brand hover:underline">Team</Link> and set "Which leads can they see?" for them.
              </p>
            )}
            {canTake && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/25 bg-brand-soft/40 px-4 py-3 text-sm">
                <span className="text-ink">
                  This lead was given to <strong>{lead.team?.name}</strong>. Nobody has taken it yet.
                </span>
                <Button size="sm" isPending={busy === "take"} onPress={() => run("take", () => crmApi.take(lead.id), "It's yours now.")}>
                  Take it
                </Button>
              </div>
            )}

            {losing && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                <label className="text-sm font-medium text-ink" htmlFor="lost-reason">
                  Why was it lost?
                </label>
                <input
                  id="lost-reason"
                  value={lostReason}
                  onChange={(event) => setLostReason(event.target.value)}
                  maxLength={300}
                  placeholder="e.g. Price too high, chose another company, no reply"
                  className="mt-1.5 h-9 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink"
                />
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="danger"
                    isPending={busy === "stage"}
                    isDisabled={!lostReason.trim()}
                    onPress={() => run("stage", () => crmApi.update(lead.id, { stage: "LOST", lostReason: lostReason.trim() }), "Marked lost.").then(() => setLosing(false))}
                  >
                    Mark lost
                  </Button>
                  <Button size="sm" variant="secondary" onPress={() => setLosing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
            {lead.stage === "LOST" && lead.lostReason && !losing && <FormAlert status="warning">Lost: {lead.lostReason}</FormAlert>}

            <div className="flex flex-wrap gap-2">
              {lead.phone && (
                <>
                  <a href={`tel:${lead.phone}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-sm text-ink hover:bg-canvas">
                    <Phone className="size-4" aria-hidden /> Call
                  </a>
                  <a href={`https://wa.me/${whatsappNumber(lead.phone)}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-sm text-ink hover:bg-canvas">
                    <MessageCircle className="size-4" aria-hidden /> WhatsApp
                  </a>
                </>
              )}
              {lead.email && (
                <Button size="sm" variant="secondary" onPress={() => setReplying(true)}>
                  <Mail className="size-4" aria-hidden /> Email
                </Button>
              )}
              <Button size="sm" variant="secondary" onPress={() => setEditing(true)}>
                <Pencil className="size-4" aria-hidden /> Edit
              </Button>
              {manager && (
                <Button size="sm" variant="ghost" className="text-rose-700" onPress={() => setDeleting(true)}>
                  <Trash2 className="size-4" aria-hidden /> Delete
                </Button>
              )}
            </div>

            <dl className="divide-y divide-line rounded-xl border border-line px-4 py-1">
              {lead.phone && <Fact label="Phone">{lead.phone}</Fact>}
              {lead.email && <Fact label="Email">{lead.email}</Fact>}
              {lead.company && <Fact label="Company">{lead.company}</Fact>}
              <Fact label="Source">
                {SOURCE_LABEL[lead.source]}
                {lead.source === "WEBSITE" && ` · ${ORIGIN_LABEL[lead.origin]}`}
                {meta.websites.length > 1 && ` · ${lead.websiteName}`}
              </Fact>
              <Fact label="Received">
                {formatWhen(lead.createdAt)}
                {lead.createdBy && ` · added by ${lead.createdBy.fullName}`}
              </Fact>
            </dl>

            <TagsInput value={lead.tags} suggestions={meta.tags} onChange={(tags) => run("tags", () => crmApi.update(lead.id, { tags }))} />

            {(lead.message || lead.fields.length > 0) && (
              <section>
                <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">What they asked</h3>
                {lead.fields.length > 0 ? (
                  <dl className="mt-2 space-y-1 rounded-xl bg-canvas px-4 py-3">
                    {lead.fields.map((field, index) => (
                      <Fact key={`${field.label}-${index}`} label={field.label}>
                        <span className="whitespace-pre-wrap">{field.value}</span>
                      </Fact>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap rounded-xl bg-canvas px-4 py-3 text-sm text-ink-body">{lead.message}</p>
                )}
              </section>
            )}
            <LeadSalesCard lead={lead} quotations={detail.quotations} onChanged={load} onError={setError} onNotice={setNotice} />
            <LeadFiles lead={lead} files={detail.files} meta={meta} onChanged={load} onError={setError} />

            <LeadFollowUps lead={lead} followUps={detail.followUps} meta={meta} onChanged={load} />

            <section className="space-y-3">
              <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">Log what happened</h3>
              <LeadActivityForm
                lead={lead}
                onError={setError}
                onSaved={() => {
                  setError(null);
                  load();
                }}
              />
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-medium uppercase tracking-wide text-ink-muted">History</h3>
              <LeadTimeline activity={detail.activity} />
            </section>
          </div>
        )}
      </CommonModal>

      {editing && lead && (
        <LeadFormDialog
          meta={meta}
          lead={lead}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            setNotice("Saved.");
            load();
          }}
        />
      )}
      {replying && lead?.email && (
        <LeadReplyModal
          lead={lead as Lead & { email: string }}
          onClose={() => setReplying(false)}
          onSent={() => {
            setReplying(false);
            setNotice(`Email sent to ${lead.email}.`);
            load();
          }}
        />
      )}
      <ConfirmDialog
        isOpen={deleting}
        title="Delete this lead?"
        confirmLabel="Delete"
        tone="danger"
        isPending={busy === "delete"}
        onCancel={() => setDeleting(false)}
        onConfirm={async () => {
          if (!lead) return;
          setBusy("delete");
          try {
            await crmApi.remove(lead.id);
            onDeleted(lead.id);
          } catch (err) {
            setError(errorMessage(err));
            setDeleting(false);
          } finally {
            setBusy(null);
          }
        }}
      >
        {lead?.name}'s lead, its history and any files they sent are deleted for good. To keep it out of the way instead, move it to Lost or Spam.
      </ConfirmDialog>
    </>
  );
}
