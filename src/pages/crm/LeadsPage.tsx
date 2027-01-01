import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Spinner } from "@heroui/react";
import { Inbox, Plus, UsersRound } from "lucide-react";
import { crmApi, type CrmMeta, type Lead, type LeadBoard as Board, type LeadFilter, type LeadPage, type LeadStage } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import PageHeader from "../../components/app/PageHeader.tsx";
import FollowUpAlert from "../../components/crm/FollowUpAlert.tsx";
import FollowUpCalendar from "../../components/crm/FollowUpCalendar.tsx";
import CrmReports from "../../components/crm/reports/CrmReports.tsx";
import LeadBoard from "../../components/crm/LeadBoard.tsx";
import LeadDialog from "../../components/crm/LeadDialog.tsx";
import LeadFilters from "../../components/crm/LeadFilters.tsx";
import LeadFormDialog from "../../components/crm/LeadFormDialog.tsx";
import LeadsList from "../../components/crm/LeadsList.tsx";
import LeadStageTabs from "../../components/crm/LeadStageTabs.tsx";
import LeadViewTabs, { type LeadViewMode } from "../../components/crm/LeadViewTabs.tsx";
import { STAGE_META } from "../../components/crm/lead-labels.ts";
import LostReasonModal from "../../components/crm/LostReasonModal.tsx";
import TeamsDialog from "../../components/crm/TeamsDialog.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";
import TablePagination from "../../components/ui/TablePagination.tsx";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import { announceWebsiteEnquiriesChanged } from "../../hooks/use-website-enquiry-counts.ts";

/** CRM app: every enquiry is a lead. Owner and managers see all of them; staff see the ones they own. */
export default function LeadsPage() {
  const [meta, setMeta] = useState<CrmMeta | null>(null);
  const [filter, setFilter] = useState<LeadFilter>({ stage: "ALL", sort: "newest", page: 1, pageSize: 25 });
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim(), 350);
  const [page, setPage] = useState<LeadPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState<LeadViewMode>(() => (localStorage.getItem("crm-leads-view") as LeadViewMode | null) ?? "list");
  const [board, setBoard] = useState<Board | null>(null);
  const [losing, setLosing] = useState<Lead | null>(null);
  const [moving, setMoving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [calendarKey, setCalendarKey] = useState(0);
  const [teamsOpen, setTeamsOpen] = useState(false);
  const [params, setParams] = useSearchParams();

  // A bell alert links to /leads?lead=<id>: open that lead, then tidy the address.
  useEffect(() => {
    const linked = params.get("lead");
    if (!linked) return;
    setOpenId(linked);
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.delete("lead");
      return next;
    }, { replace: true });
  }, [params, setParams]);

  const loadMeta = useCallback(() => {
    crmApi
      .meta()
      .then(setMeta)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, []);
  useEffect(loadMeta, [loadMeta]);
  // Reports are for managers: staff who had it picked in this browser see the list.
  useEffect(() => {
    if (meta?.role === "STAFF" && view === "reports") setView("list");
  }, [meta, view]);

  const load = useCallback(() => {
    const current = { ...filter, search: debounced };
    // The list also brings the follow-up counts shown above every view.
    crmApi
      .list(current)
      .then((data) => {
        setPage(data);
        setError(null);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
    if (view === "board") {
      crmApi
        .board(current)
        .then(setBoard)
        .catch((err: unknown) => setError(errorMessage(err)));
    }
    if (view === "calendar") setCalendarKey((key) => key + 1);
  }, [filter, debounced, view]);
  useEffect(() => {
    if (meta) load();
  }, [meta, load]);

  const update = (patch: LeadFilter) => setFilter((current) => ({ ...current, ...patch, page: patch.page ?? 1 }));
  const changed = (lead: Lead) => {
    setPage((current) => (current ? { ...current, items: current.items.map((item) => (item.id === lead.id ? lead : item)) } : current));
    announceWebsiteEnquiriesChanged();
  };
  const pickView = (next: LeadViewMode) => {
    localStorage.setItem("crm-leads-view", next);
    setView(next);
  };

  /** Board: a card dropped on another column. Lost asks why first. */
  async function move(lead: Lead, stage: LeadStage, lostReason?: string) {
    if (stage === "LOST" && lostReason === undefined) return setLosing(lead);
    setMoving(true);
    setNotice(null);
    // Show it in the new column straight away; the reload puts it in its proper place.
    setBoard((current) =>
      current && {
        columns: current.columns.map((column) => {
          const without = column.items.filter((item) => item.id !== lead.id);
          if (column.stage === stage) return { ...column, total: column.total + 1, items: [{ ...lead, stage }, ...without] };
          return without.length !== column.items.length ? { ...column, total: column.total - 1, items: without } : column;
        }),
      },
    );
    try {
      await crmApi.update(lead.id, { stage, ...(lostReason ? { lostReason } : {}) });
      setNotice(`${lead.name} moved to ${STAGE_META[stage].label}.`);
      announceWebsiteEnquiriesChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setMoving(false);
      setLosing(null);
      load();
    }
  }

  if (!meta) {
    return <div className="px-6 py-8 sm:px-8">{error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner />}</div>;
  }

  return (
    <div className="space-y-5 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        title="Leads"
        description={meta.role === "STAFF" ? "The leads you look after." : "Every enquiry from your website, plus the leads your team adds by hand."}
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <LeadViewTabs value={view} onChange={pickView} reports={meta.role !== "STAFF"} />
            {meta.role !== "STAFF" && (
              <Button variant="secondary" onPress={() => setTeamsOpen(true)}>
                <UsersRound className="size-4" aria-hidden /> Teams
              </Button>
            )}
            <Button onPress={() => setCreating(true)}>
              <Plus className="size-4" aria-hidden /> New lead
            </Button>
          </div>
        }
      />
      {page && view !== "reports" && <FollowUpAlert overdue={page.followUps.overdue} today={page.followUps.today} active={filter.followUp} onPick={(followUp) => { if (view === "calendar") pickView("list"); update({ followUp }); }} />}
      {view === "list" && <LeadStageTabs value={(filter.stage === "OPEN" ? "ALL" : filter.stage) ?? "ALL"} counts={page?.counts ?? null} onChange={(stage) => update({ stage })} />}
      {(view === "list" || view === "board") && (
        <LeadFilters meta={meta} filter={filter} search={search} onSearch={(value) => { setSearch(value); setFilter((current) => ({ ...current, page: 1 })); }} onChange={update} />
      )}
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {notice && view === "board" && <FormAlert status="success">{notice}</FormAlert>}

      {view === "reports" ? (
        <CrmReports meta={meta} />
      ) : view === "calendar" ? (
        <FollowUpCalendar meta={meta} onOpen={setOpenId} refreshKey={calendarKey} />
      ) : view === "board" ? (
        !board ? (
          <div className="grid place-items-center py-16">
            <Spinner />
          </div>
        ) : (
          <LeadBoard board={board} onOpen={(lead) => setOpenId(lead.id)} onMove={(lead, stage) => void move(lead, stage)} />
        )
      ) : !page ? (
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      ) : page.items.length === 0 ? (
        <section className="rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
            <Inbox className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">No leads here</h2>
          <p className="mt-1 text-sm text-ink-body">
            {meta.role === "STAFF" ? "Leads given to you show up here." : "Enquiries from your website forms show up here. Add calls and walk-ins with New lead."}
          </p>
        </section>
      ) : (
        <>
          <LeadsList leads={page.items} onOpen={(lead) => setOpenId(lead.id)} showWebsite={meta.websites.length > 1} />
          <TablePagination
            page={page.page}
            pageSize={page.pageSize}
            total={page.total}
            onPageChange={(next) => update({ page: next })}
            onPageSizeChange={(pageSize) => update({ pageSize })}
            itemLabel="leads"
          />
        </>
      )}

      {openId && (
        <LeadDialog
          leadId={openId}
          meta={meta}
          onClose={() => {
            setOpenId(null);
            load();
            loadMeta();
          }}
          onChanged={changed}
          onDeleted={() => {
            setOpenId(null);
            load();
            announceWebsiteEnquiriesChanged();
          }}
        />
      )}
      {losing && <LostReasonModal leadName={losing.name} isPending={moving} onCancel={() => setLosing(null)} onConfirm={(reason) => void move(losing, "LOST", reason)} />}
      {teamsOpen && <TeamsDialog meta={meta} onClose={() => { setTeamsOpen(false); load(); }} onChanged={loadMeta} />}
      {creating && (
        <LeadFormDialog
          meta={meta}
          onClose={() => setCreating(false)}
          onSaved={(lead) => {
            setCreating(false);
            setOpenId(lead.id);
            load();
            loadMeta();
          }}
        />
      )}
    </div>
  );
}
