import { useEffect, useRef, useState } from "react";
import { useMay } from "../../auth/use-may.ts";
import { Button, SearchField, Spinner } from "@heroui/react";
import { Download, Mail, Trash2 } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { NewsletterApi, Subscriber, SubscriberList, SubscriberStatus } from "../../api/newsletter.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import { datedFilename, downloadBlob } from "../../utils/download.ts";
import { formatWhen } from "../enquiries/enquiry-labels.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TablePagination from "../ui/TablePagination.tsx";
import { SOURCE_LABEL, SUBSCRIBER_STATUS } from "./newsletter-labels.ts";

type Tab = SubscriberStatus | "ALL";

const TABS: { key: Tab; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "SUBSCRIBED", label: "Subscribed" },
  { key: "UNSUBSCRIBED", label: "Unsubscribed" },
];

const COUNT_KEY = { SUBSCRIBED: "subscribed", UNSUBSCRIBED: "unsubscribed" } as const;

const TH = "px-3 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5";
const TD = "px-3 py-3 align-top first:pl-5 last:pr-5";

/** Everyone who signed up on the website, with search, a status filter, CSV download and remove. */
export default function SubscribersTable({ api, onChanged }: { api: NewsletterApi; onChanged: () => void }) {
  const [tab, setTab] = useState<Tab>("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [data, setData] = useState<SubscriberList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const { isStaff } = useMay();
  const [exporting, setExporting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Subscriber | null>(null);
  const [deleting, setDeleting] = useState(false);
  const latestRequest = useRef(0);

  const status = tab === "ALL" ? undefined : tab;

  useEffect(() => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    api
      .subscribers({ status, search: debouncedSearch, page, pageSize })
      .then((result) => {
        if (requestId !== latestRequest.current) return;
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => requestId === latestRequest.current && setError(errorMessage(err)))
      .finally(() => requestId === latestRequest.current && setLoading(false));
  }, [api, status, debouncedSearch, page, pageSize, refreshKey]);

  async function exportCsv() {
    setExporting(true);
    setError(null);
    try {
      downloadBlob(await api.exportSubscribers({ status, search: debouncedSearch }), datedFilename("newsletter-subscribers", "csv"));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setExporting(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.removeSubscriber(pendingDelete.id);
      setPendingDelete(null);
      setRefreshKey((key) => key + 1);
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const counts = data?.counts;
  const total = counts ? counts.subscribed + counts.unsubscribed : 0;

  return (
    <div>
      <div role="tablist" aria-label="Filter by status" className="flex items-center gap-1 overflow-x-auto border-b border-line pb-px">
        {TABS.map(({ key, label }) => {
          const active = tab === key;
          const count = counts ? (key === "ALL" ? total : counts[COUNT_KEY[key]]) : null;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setTab(key);
                setPage(1);
              }}
              className={`-mb-px flex shrink-0 items-center gap-2 rounded-t-lg border-b-2 px-4 py-2.5 text-sm whitespace-nowrap ${
                active ? "border-primary bg-surface font-semibold text-ink" : "border-transparent font-medium text-ink-muted hover:text-ink"
              }`}
            >
              {label}
              {count !== null && <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-muted">{count}</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SearchField
          aria-label="Search subscribers"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          className="w-full max-w-sm"
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Search by email" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        {!isStaff && (
        <Button size="sm" variant="outline" onPress={() => void exportCsv()} isPending={exporting} isDisabled={!data || data.total === 0}>
          <Download className="size-4" aria-hidden />
          Download CSV
        </Button>
        )}
        {loading && data && <Spinner size="sm" aria-label="Updating" />}
      </div>

      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      <section className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        {!data ? (
          <div className="grid place-items-center py-16">{loading && <Spinner aria-label="Loading subscribers" />}</div>
        ) : data.items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
              <Mail className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-base font-semibold text-ink">
              {debouncedSearch ? `No subscribers match "${debouncedSearch}"` : "No subscribers here yet"}
            </h2>
            <p className="mt-1 text-sm text-ink-body">
              {debouncedSearch ? "Try another part of the email address." : "People who sign up on your website will show up here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead className="border-b border-line bg-canvas/60 text-xs text-ink-muted">
                <tr>
                  <th scope="col" className={TH}>Email</th>
                  <th scope="col" className={TH}>Status</th>
                  <th scope="col" className={TH}>Signed up from</th>
                  <th scope="col" className={TH}>Signed up</th>
                  <th scope="col" className={`${TH} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((item) => {
                  const meta = SUBSCRIBER_STATUS[item.status];
                  return (
                    <tr key={item.id}>
                      <td className={`${TD} font-medium text-ink`}>{item.email}</td>
                      <td className={TD}>
                        <span title={meta.hint} className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${meta.pill}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className={`${TD} text-ink-body`}>
                        {(item.source && SOURCE_LABEL[item.source]) ?? "Website"}
                        {item.pagePath && <span className="block text-xs text-ink-muted">{item.pagePath}</span>}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-ink-body`}>{formatWhen(item.createdAt)}</td>
                      <td className={`${TD} text-right`}>
                        {!isStaff && (
                        <Button size="sm" variant="ghost" aria-label={`Remove ${item.email}`} onPress={() => setPendingDelete(item)}>
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {data && data.total > 0 && (
        <div className="mt-4">
          <TablePagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            itemLabel="subscribers"
            isDisabled={loading}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title="Remove this subscriber?"
        subtitle={pendingDelete?.email}
        confirmLabel="Remove"
        tone="danger"
        isPending={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      >
        They won't get your newsletters any more. They can sign up again on your website at any time.
      </ConfirmDialog>
    </div>
  );
}
