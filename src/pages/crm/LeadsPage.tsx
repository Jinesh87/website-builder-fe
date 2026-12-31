import { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Inbox, Plus } from "lucide-react";
import { crmApi, type CrmMeta, type Lead, type LeadFilter, type LeadPage } from "../../api/crm.ts";
import { errorMessage } from "../../api/http.ts";
import PageHeader from "../../components/app/PageHeader.tsx";
import LeadDialog from "../../components/crm/LeadDialog.tsx";
import LeadFilters from "../../components/crm/LeadFilters.tsx";
import LeadFormDialog from "../../components/crm/LeadFormDialog.tsx";
import LeadsList from "../../components/crm/LeadsList.tsx";
import LeadStageTabs from "../../components/crm/LeadStageTabs.tsx";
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

  const loadMeta = useCallback(() => {
    crmApi
      .meta()
      .then(setMeta)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, []);
  useEffect(loadMeta, [loadMeta]);

  const load = useCallback(() => {
    crmApi
      .list({ ...filter, search: debounced })
      .then((data) => {
        setPage(data);
        setError(null);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [filter, debounced]);
  useEffect(() => {
    if (meta) load();
  }, [meta, load]);

  const update = (patch: LeadFilter) => setFilter((current) => ({ ...current, ...patch, page: patch.page ?? 1 }));
  const changed = (lead: Lead) => {
    setPage((current) => (current ? { ...current, items: current.items.map((item) => (item.id === lead.id ? lead : item)) } : current));
    announceWebsiteEnquiriesChanged();
  };

  if (!meta) {
    return <div className="px-6 py-8 sm:px-8">{error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner />}</div>;
  }

  return (
    <div className="space-y-5 px-4 py-6 sm:px-8 sm:py-8">
      <PageHeader
        title="Leads"
        description={meta.role === "STAFF" ? "The leads you look after." : "Every enquiry from your website, plus the leads your team adds by hand."}
        actions={
          <Button onPress={() => setCreating(true)}>
            <Plus className="size-4" aria-hidden /> New lead
          </Button>
        }
      />
      <LeadStageTabs value={(filter.stage === "OPEN" ? "ALL" : filter.stage) ?? "ALL"} counts={page?.counts ?? null} onChange={(stage) => update({ stage })} />
      <LeadFilters meta={meta} filter={filter} search={search} onSearch={(value) => { setSearch(value); setFilter((current) => ({ ...current, page: 1 })); }} onChange={update} />
      {error && <FormAlert status="danger">{error}</FormAlert>}

      {!page ? (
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
