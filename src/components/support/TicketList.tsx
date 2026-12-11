import { useEffect, useRef, useState } from "react";
import { SearchField, Spinner } from "@heroui/react";
import { LifeBuoy } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { supportApi, type SupportOverview, type TicketList as TicketListData } from "../../api/support.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import { timeAgo } from "../enquiries/enquiry-labels.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput, { type SelectOption } from "../ui/SelectInput.tsx";
import TablePagination from "../ui/TablePagination.tsx";
import StatusBadge from "./StatusBadge.tsx";
import { PRIORITY_META, STATUS_TABS, type StatusTab } from "./support-labels.ts";

const TH = "px-3 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5";
const TD = "px-3 py-3 align-top first:pl-5 last:pr-5";
const ALL = "";

/** Tickets with status tabs, filters and search. Clicking a row opens it. */
export default function TicketList({ overview, onOpen }: { overview: SupportOverview; onOpen: (id: string) => void }) {
  const [tab, setTab] = useState<StatusTab>("ACTIVE");
  const [websiteId, setWebsiteId] = useState(ALL);
  const [assignee, setAssignee] = useState(ALL);
  const [priority, setPriority] = useState(ALL);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [data, setData] = useState<TicketListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  useEffect(() => {
    const requestId = ++latest.current;
    setLoading(true);
    supportApi
      .list({
        status: tab === "ALL" ? undefined : tab,
        websiteId: websiteId || undefined,
        assignee: assignee || undefined,
        priority: (priority || undefined) as never,
        search: debouncedSearch,
        page,
        pageSize,
      })
      .then((result) => {
        if (requestId !== latest.current) return;
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => requestId === latest.current && setError(errorMessage(err)))
      .finally(() => requestId === latest.current && setLoading(false));
  }, [tab, websiteId, assignee, priority, debouncedSearch, page, pageSize]);

  const counts = data?.counts;
  const countOf = (key: StatusTab) =>
    !counts
      ? null
      : key === "ALL"
        ? Object.values(counts).reduce((a, b) => a + b, 0)
        : key === "ACTIVE"
          ? counts.OPEN + counts.IN_PROGRESS + counts.WAITING_ON_CUSTOMER
          : counts[key];

  const websiteOptions: SelectOption<string>[] = [{ value: ALL, label: "All websites" }, ...overview.websites.map((w) => ({ value: w.id, label: w.name }))];
  const assigneeOptions: SelectOption<string>[] = [
    { value: ALL, label: "Anyone" },
    { value: "me", label: "Assigned to me" },
    ...(overview.me.assignedOnly
      ? []
      : [{ value: "unassigned", label: "Unassigned" }, ...overview.people.filter((p) => p.id !== overview.me.id).map((p) => ({ value: p.id, label: p.fullName }))]),
  ];
  const priorityOptions: SelectOption<string>[] = [
    { value: ALL, label: "Any priority" },
    ...Object.entries(PRIORITY_META).map(([value, meta]) => ({ value, label: meta.label })),
  ];
  const reset = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  return (
    <div>
      <div role="tablist" aria-label="Filter by status" className="flex items-center gap-1 overflow-x-auto border-b border-line pb-px">
        {STATUS_TABS.map(({ key, label }) => {
          const active = tab === key;
          const count = countOf(key);
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => reset(setTab)(key)}
              className={`-mb-px flex shrink-0 items-center justify-center gap-2 rounded-t-lg sm:flex-1 border-b-2 px-4 py-2.5 text-sm whitespace-nowrap ${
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
        <SearchField aria-label="Search tickets" value={search} onChange={reset(setSearch)} className="w-full max-w-xs">
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Search subject, customer or number" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        {overview.websites.length > 1 && (
          <SelectInput ariaLabel="Website" value={websiteId} onChange={reset(setWebsiteId)} options={websiteOptions} className="w-48" />
        )}
        <SelectInput ariaLabel="Assigned to" value={assignee} onChange={reset(setAssignee)} options={assigneeOptions} className="w-48" />
        <SelectInput ariaLabel="Priority" value={priority} onChange={reset(setPriority)} options={priorityOptions} className="w-40" />
        {loading && data && <Spinner size="sm" aria-label="Updating" />}
      </div>

      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      <section className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        {!data ? (
          <div className="grid place-items-center py-16">{loading && <Spinner aria-label="Loading tickets" />}</div>
        ) : data.items.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <LifeBuoy className="mx-auto size-8 text-ink-muted" aria-hidden />
            <p className="mt-3 font-medium text-ink">No tickets here</p>
            <p className="mt-1 text-sm text-ink-muted">
              {overview.me.assignedOnly ? "Tickets assigned to you will show here." : "Tickets your customers raise will show here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-canvas/60 text-xs text-ink-muted">
                <tr>
                  <th className={TH}>Ticket</th>
                  <th className={TH}>Customer</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Priority</th>
                  <th className={TH}>Assigned to</th>
                  <th className={TH}>Last activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((ticket) => (
                  <tr key={ticket.id} onClick={() => onOpen(ticket.id)} className="cursor-pointer hover:bg-canvas/50">
                    <td className={TD}>
                      <div className="flex items-start gap-2">
                        <span className={`mt-1.5 size-2 shrink-0 rounded-full ${ticket.unread ? "bg-primary" : "bg-transparent"}`} aria-hidden />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpen(ticket.id);
                            }}
                            className={`text-left hover:underline ${ticket.unread ? "font-semibold text-ink" : "font-medium text-ink"}`}
                          >
                            {ticket.subject}
                          </button>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {ticket.reference}
                            {ticket.category ? ` · ${ticket.category.name}` : ""}
                            {overview.websites.length > 1 ? ` · ${ticket.website.name}` : ""}
                            {ticket.unread && <span className="sr-only"> (new activity)</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={TD}>
                      <p className="text-ink">{ticket.customerName}</p>
                      <p className="text-xs text-ink-muted">{ticket.customerEmail}</p>
                    </td>
                    <td className={TD}>
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className={`${TD} whitespace-nowrap ${PRIORITY_META[ticket.priority].className}`}>{PRIORITY_META[ticket.priority].label}</td>
                    <td className={`${TD} whitespace-nowrap text-ink-body`}>{ticket.assignee?.fullName ?? <span className="text-ink-muted">Unassigned</span>}</td>
                    <td className={`${TD} whitespace-nowrap text-ink-muted`}>{timeAgo(ticket.lastMessageAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && data.total > 0 && (
          <TablePagination
            page={page}
            pageSize={pageSize}
            total={data.total}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            itemLabel="tickets"
          />
        )}
      </section>
    </div>
  );
}
