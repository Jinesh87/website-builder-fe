import { useEffect, useState } from "react";
import Allowed from "../../../auth/Allowed.tsx";
import { Button } from "@heroui/react";
import { Plus, Trash2 } from "lucide-react";
import { PAYMENT_METHODS, type AccountsApi } from "../../../api/accounts.ts";
import { EXPENSE_CATEGORIES, expenseCategoryLabel, type Expense } from "../../../api/accounts-books.ts";
import { errorMessage } from "../../../api/http.ts";
import { useDebouncedValue } from "../../../hooks/use-debounced-value.ts";
import PosPeriodBar from "../../shop/pos/PosPeriodBar.tsx";
import { periodRange, type DayRange, type PosPeriod } from "../../shop/pos/pos-period.ts";
import ShopSearchField from "../../shop/ShopSearchField.tsx";
import { formatInr } from "../../shop/shop-format.ts";
import ConfirmDialog from "../../ui/ConfirmDialog.tsx";
import SelectInput from "../../ui/SelectInput.tsx";
import { formatDay, todayInIndia } from "../accounts-draft.ts";
import { Card, ListState, Pager } from "../accounts-ui.tsx";
import { useList } from "../use-list.ts";
import ExpenseDialog from "./ExpenseDialog.tsx";

const CATEGORY_OPTIONS = [{ value: "", label: "All expenses" }, ...EXPENSE_CATEGORIES];

/** Accounts → Expenses: rent, salaries, electricity and the like, month by month. */
export default function ExpensesSection({ api }: { api: AccountsApi }) {
  const today = todayInIndia();
  const [period, setPeriod] = useState<{ period: PosPeriod; range: DayRange }>({ period: "month", range: periodRange("month", today) });
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Expense | "new" | null>(null);
  const [removing, setRemoving] = useState<Expense | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { from, to } = period.range;
  useEffect(() => setPage(1), [query, category, from, to]);
  const { data, error, reload } = useList(
    () => api.expenses({ search: query, category, from, to, page }),
    `${query}|${category}|${from}|${to}|${page}`,
  );

  async function remove(expense: Expense) {
    setBusy(true);
    setProblem(null);
    try {
      await api.removeExpense(expense.id);
      reload();
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  }

  return (
    <div className="space-y-4">
      <PosPeriodBar period={period.period} range={period.range} today={today} onChange={(next, range) => setPeriod({ period: next, range })} />
      <Card
        title="Expenses"
        text={data && data.total > 0 ? `${formatInr(data.sumPaise)} in ${data.total} ${data.total === 1 ? "expense" : "expenses"}` : "Rent, salaries, electricity and other running costs."}
        actions={
          <>
            <ShopSearchField value={search} onChange={setSearch} label="Paid to, note or reference" />
            <SelectInput ariaLabel="Type of expense" className="w-48" value={category} onChange={setCategory} options={CATEGORY_OPTIONS} />
            <Allowed to="accounts.edit">
<Button size="sm" onPress={() => setEditing("new")}>
              <Plus className="size-4" aria-hidden /> Add expense
            </Button>
</Allowed>
          </>
        }
      >
        <ListState error={error ?? problem} loading={!data} empty={data?.expenses.length === 0 ? (query || category ? "No expenses match." : "No expenses in this period.") : null} />
        {data && data.expenses.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-ink-muted">
                  <th className="px-5 py-2 font-medium">For</th>
                  <th className="px-3 py-2 font-medium">Paid to</th>
                  <th className="px-3 py-2 font-medium">Paid by</th>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 text-right font-medium">Amount</th>
                  <th className="px-5 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.expenses.map((expense) => (
                  <tr key={expense.id} onClick={() => setEditing(expense)} className="cursor-pointer hover:bg-canvas">
                    <td className="max-w-64 px-5 py-3">
                      <button type="button" className="font-medium text-ink hover:underline">
                        {expenseCategoryLabel(expense.category)}
                      </button>
                      {expense.note && <p className="truncate text-xs text-ink-muted">{expense.note}</p>}
                    </td>
                    <td className="max-w-48 truncate px-3 py-3 text-ink-body">{expense.paidTo ?? "—"}</td>
                    <td className="px-3 py-3 text-ink-body">{PAYMENT_METHODS.find((option) => option.value === expense.method)?.label}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-ink-muted">{formatDay(expense.spentOn)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink">
                      <p className="font-medium">{formatInr(expense.amountPaise)}</p>
                      {expense.gstPaise > 0 && <p className="text-xs text-ink-muted">{formatInr(expense.gstPaise)} GST</p>}
                    </td>
                    <td className="px-5 py-3 text-right" onClick={(event) => event.stopPropagation()}>
                      <Allowed to="accounts.delete">
<Button size="sm" variant="ghost" isIconOnly aria-label="Delete this expense" onPress={() => setRemoving(expense)}>
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
</Allowed>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <Pager {...data} onPage={setPage} />}
      </Card>
      {editing && (
        <ExpenseDialog
          api={api}
          expense={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      <ConfirmDialog
        isOpen={removing !== null}
        title="Delete this expense?"
        confirmLabel="Delete"
        tone="danger"
        isPending={busy}
        onConfirm={() => removing && remove(removing)}
        onCancel={() => setRemoving(null)}
      >
        {removing && `${expenseCategoryLabel(removing.category)}, ${formatInr(removing.amountPaise)}, ${formatDay(removing.spentOn)}. This can't be undone.`}
      </ConfirmDialog>
    </div>
  );
}
