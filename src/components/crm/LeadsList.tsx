import type { Lead } from "../../api/crm.ts";
import { timeAgo } from "../enquiries/enquiry-labels.ts";
import { followUpWhen, ORIGIN_LABEL, SOURCE_LABEL } from "./lead-labels.ts";
import { PriorityPill, StagePill, TagChips } from "./LeadBadges.tsx";

const TH = "px-4 py-2.5 text-left text-xs font-medium uppercase tracking-wide text-ink-muted";
const TD = "px-4 py-3 align-top";

/** The next planned step, red when overdue. */
function NextStep({ lead }: { lead: Lead }) {
  const next = lead.nextFollowUp;
  if (!next) return <span className="text-ink-muted">—</span>;
  return (
    <div className={next.overdue ? "text-rose-700" : "text-ink-body"} title={next.note}>
      <div className="whitespace-nowrap font-medium">{followUpWhen(next.dueAt)}</div>
      <div className="max-w-[14rem] truncate text-xs text-ink-muted">{next.note}</div>
    </div>
  );
}

function sourceText(lead: Lead) {
  return lead.source === "WEBSITE" ? ORIGIN_LABEL[lead.origin] : SOURCE_LABEL[lead.source];
}

/** A table on wide screens, cards on a phone. Unread leads are bold. */
export default function LeadsList({ leads, onOpen, showWebsite }: { leads: Lead[]; onOpen: (lead: Lead) => void; showWebsite: boolean }) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-canvas/60">
            <tr>
              <th className={TH}>Lead</th>
              <th className={TH}>Enquiry</th>
              <th className={TH}>Stage</th>
              <th className={TH}>Priority</th>
              <th className={TH}>Owner</th>
              <th className={TH}>Next follow-up</th>
              <th className={`${TH} text-right`}>Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {leads.map((lead) => (
              <tr key={lead.id} onClick={() => onOpen(lead)} className="cursor-pointer hover:bg-canvas/50">
                <td className={TD}>
                  <button type="button" className={`text-left text-ink hover:underline ${lead.read ? "" : "font-semibold"}`} onClick={() => onOpen(lead)}>
                    {!lead.read && <span className="mr-1.5 inline-block size-2 rounded-full bg-brand align-middle" aria-label="Unread" />}
                    {lead.name}
                  </button>
                  <div className="text-xs text-ink-muted">{[lead.company, lead.phone ?? lead.email].filter(Boolean).join(" · ")}</div>
                </td>
                <td className={`${TD} max-w-xs`}>
                  <div className="truncate text-ink-body">{lead.subject}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                    <span>{lead.referenceId}</span>·<span>{sourceText(lead)}</span>
                    {showWebsite && <>· <span>{lead.websiteName}</span></>}
                  </div>
                  <div className="mt-1">
                    <TagChips tags={lead.tags} />
                  </div>
                </td>
                <td className={TD}>
                  <StagePill stage={lead.stage} />
                </td>
                <td className={TD}>
                  <PriorityPill priority={lead.priority} />
                </td>
                <td className={`${TD} text-ink-body`}>
                  {lead.owner?.fullName ?? <span className="text-ink-muted">Not assigned</span>}
                  {lead.team && <div className="text-xs text-ink-muted">{lead.team.name}</div>}
                </td>
                <td className={TD}>
                  <NextStep lead={lead} />
                </td>
                <td className={`${TD} whitespace-nowrap text-right text-ink-muted`}>{timeAgo(lead.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-2 md:hidden">
        {leads.map((lead) => (
          <li key={lead.id}>
            <button type="button" onClick={() => onOpen(lead)} className="w-full rounded-xl border border-line bg-surface p-3 text-left active:bg-canvas">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className={`truncate text-ink ${lead.read ? "" : "font-semibold"}`}>
                    {!lead.read && <span className="mr-1.5 inline-block size-2 rounded-full bg-brand align-middle" aria-label="Unread" />}
                    {lead.name}
                  </div>
                  <div className="truncate text-xs text-ink-muted">{lead.subject}</div>
                </div>
                <StagePill stage={lead.stage} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                <PriorityPill priority={lead.priority} />
                <span>{sourceText(lead)}</span>·<span>{lead.owner?.fullName ?? "Not assigned"}</span>·<span>{timeAgo(lead.createdAt)}</span>
              </div>
              {lead.tags.length > 0 && (
                <div className="mt-2">
                  <TagChips tags={lead.tags} />
                </div>
              )}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
