import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { PackageMinus, Undo2 } from "lucide-react";
import type { Project, ProjectRunsApi, ProjectStockLine, StockChoice } from "../../api/project-runs.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";
import { formatInr } from "../shop/shop-format.ts";
import CommonModal from "../ui/AppModal.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import { formatDay } from "../accounts/accounts-draft.ts";
import { Card } from "../accounts/accounts-ui.tsx";

type Props = { api: ProjectRunsApi; project: Project; run: (work: () => Promise<Project>) => Promise<void> };
const itemName = (item: { productName: string; variantName: string }) =>
  item.variantName && item.variantName !== "Default" ? `${item.productName} (${item.variantName})` : item.productName;

/** Stock taken from the shop's inventory for this project. Taking lowers the shop's stock; returning puts it back. */
export default function ProjectStockCard({ api, project, run }: Props) {
  const [taking, setTaking] = useState(false);
  const [returning, setReturning] = useState<ProjectStockLine | null>(null);
  const { shopOn, stock, totals } = project.accounts;
  if (!shopOn) return null;
  const running = project.status === "ACTIVE" || project.status === "ON_HOLD";

  return (
    <Card
      title="Stock used"
      text={stock.length ? `At cost: ${formatInr(totals.stockCostPaise)}` : "Materials taken from your shop's stock for this job. The shop's stock goes down when you take them."}
      actions={
        running && (
          <Button size="sm" variant="outline" onPress={() => setTaking(true)}>
            <PackageMinus className="size-3.5" /> Take from stock
          </Button>
        )
      }
    >
      {stock.length > 0 && (
        <ul className="divide-y divide-line px-5 py-2 text-sm">
          {stock.map((line) => (
            <li key={line.id} className="flex flex-wrap items-center gap-2 py-2">
              <span className="min-w-0 flex-1 text-ink">{itemName(line)}</span>
              <span className="text-ink-muted">{[line.stageName, formatDay(line.date.slice(0, 10)), line.note].filter(Boolean).join(" · ")}</span>
              <span className="w-24 text-right text-ink">
                {line.quantity}
                {line.unit ? ` ${line.unit}` : ""}
              </span>
              <span className="w-24 text-right text-ink-muted">{line.costPaise != null ? formatInr(line.quantity * line.costPaise) : "No cost"}</span>
              <Button size="sm" variant="ghost" onPress={() => setReturning(line)}>
                <Undo2 className="size-3.5" /> Return
              </Button>
            </li>
          ))}
        </ul>
      )}
      {taking && <TakeDialog api={api} project={project} onClose={() => setTaking(false)} onSave={(input) => run(() => api.takeStock(project.id, input)).then(() => setTaking(false))} />}
      {returning && (
        <ReturnDialog line={returning} onClose={() => setReturning(null)} onSave={(quantity) => run(() => api.returnStock(project.id, returning.id, quantity)).then(() => setReturning(null))} />
      )}
    </Card>
  );
}

type TakeInput = { variantId: string; quantity: number; stageId: string | null; note: string | null };

function TakeDialog({ api, project, onClose, onSave }: { api: ProjectRunsApi; project: Project; onClose: () => void; onSave: (input: TakeInput) => Promise<void> }) {
  const [search, setSearch] = useState("");
  const query = useDebouncedValue(search.trim(), 250);
  const [items, setItems] = useState<StockChoice[] | null>(null);
  const [picked, setPicked] = useState<StockChoice | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [stageId, setStageId] = useState(project.stages.find((stage) => stage.status === "IN_PROGRESS")?.id ?? "none");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    api.stockItems(query).then(setItems).catch(() => setItems([]));
  }, [api, query]);

  const count = Math.round(Number(quantity));
  const problem = !picked ? "Choose an item." : !(count >= 1) ? "Enter how many." : count > picked.inStock ? `Only ${picked.inStock} in stock.` : null;
  async function save() {
    if (problem || !picked) return;
    setSaving(true);
    await onSave({ variantId: picked.variantId, quantity: count, stageId: stageId === "none" ? null : stageId, note: note.trim() || null });
    setSaving(false);
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="md"
      title="Take from stock"
      subtitle="The shop's stock goes down now. Return what isn't used and it goes back."
      subtitleClassName="whitespace-normal!"
      primaryAction={{ label: "Take for this project", onPress: save, isPending: saving, isDisabled: saving || Boolean(problem) }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-3">
        {picked ? (
          <div className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm">
            <span className="text-ink">
              {itemName(picked)} · {picked.inStock} in stock
            </span>
            <button type="button" className="text-xs text-ink-muted underline" onClick={() => setPicked(null)}>
              Change
            </button>
          </div>
        ) : (
          <>
            <TextInput label="Search items" name="stockSearch" value={search} onChange={setSearch} autoFocus />
            {items === null && <p className="text-sm text-ink-muted">Loading…</p>}
            {items?.length === 0 && <p className="text-sm text-ink-muted">No items in stock. Add stock under Shop → Products, or record a purchase in Accounts.</p>}
            <ul className="max-h-60 divide-y divide-line overflow-y-auto">
              {items?.map((item) => (
                <li key={item.variantId}>
                  <button type="button" onClick={() => setPicked(item)} className="flex w-full items-center gap-3 px-1 py-2 text-left text-sm hover:bg-canvas">
                    <span className="flex-1 text-ink">{itemName(item)}</span>
                    <span className="text-ink-muted">
                      {item.inStock}
                      {item.unit ? ` ${item.unit}` : ""} in stock
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput label={`How many${picked?.unit ? ` (${picked.unit})` : ""}`} name="stockQuantity" value={quantity} onChange={(value) => setQuantity(value.replace(/[^\d]/g, ""))} />
          <SelectInput
            label="For stage (optional)"
            value={stageId}
            onChange={setStageId}
            options={[{ value: "none", label: "Whole project" }, ...project.stages.map((stage) => ({ value: stage.id, label: stage.name }))]}
          />
        </div>
        <TextInput label="Note (optional)" name="stockNote" value={note} onChange={setNote} placeholder="e.g. Sent to site with Ravi" />
        {picked && problem && <FormAlert status="warning">{problem}</FormAlert>}
      </div>
    </CommonModal>
  );
}

function ReturnDialog({ line, onClose, onSave }: { line: ProjectStockLine; onClose: () => void; onSave: (quantity: number) => Promise<void> }) {
  const [quantity, setQuantity] = useState(String(line.quantity));
  const [saving, setSaving] = useState(false);
  const count = Math.round(Number(quantity));
  const bad = !(count >= 1) || count > line.quantity;
  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="sm"
      title={`Return ${itemName(line)}`}
      subtitle="It goes back into the shop's stock."
      primaryAction={{
        label: "Return to stock",
        isPending: saving,
        isDisabled: saving || bad,
        onPress: async () => {
          setSaving(true);
          await onSave(count);
          setSaving(false);
        },
      }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <TextInput label={`How many (up to ${line.quantity})`} name="returnQuantity" value={quantity} onChange={(value) => setQuantity(value.replace(/[^\d]/g, ""))} autoFocus />
    </CommonModal>
  );
}
