import { Button, Label, Switch } from "@heroui/react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { emptyZoneDraft, INDIA_STATES, type ZoneDraft } from "./delivery-zones.ts";
import { MoneyInput } from "./delivery-ui.tsx";

const MAX_ZONES = 100;
const field = "h-10 w-full min-w-0 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink disabled:opacity-50";

/** Delivery tab, "charge by area": the list of zones, each with its PIN codes or states and its charge. */
export default function ShopDeliveryZonesEditor({
  zones,
  disabled,
  onChange,
}: {
  zones: ZoneDraft[];
  disabled: boolean;
  onChange: (zones: ZoneDraft[]) => void;
}) {
  const update = (index: number, patch: Partial<ZoneDraft>) =>
    onChange(zones.map((zone, i) => (i === index ? { ...zone, ...patch } : zone)));
  const move = (index: number, by: number) => {
    const target = index + by;
    if (target < 0 || target >= zones.length) return;
    const next = [...zones];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="grid gap-3">
      {zones.length > 1 && (
        <p className="text-xs text-ink-muted">
          An address in more than one zone gets the closest match: an exact PIN code, then the longest PIN beginning, then
          the state. On a tie, the zone higher in the list wins.
        </p>
      )}

      {zones.length === 0 && (
        <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-sm text-ink-muted">
          No zones yet. Add one, for example "Kochi city" with PIN codes 682*, or "Rest of Kerala" with the state Kerala.
        </p>
      )}

      {zones.map((zone, index) => (
        <fieldset
          key={zone.key}
          disabled={disabled}
          className={`grid gap-3 rounded-lg border p-4 disabled:opacity-60 ${zone.active ? "border-line" : "border-dashed border-line bg-canvas/60"}`}
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid min-w-48 flex-1 gap-1 text-sm font-medium text-ink">
              Zone name
              <input
                type="text"
                maxLength={36}
                placeholder="Kochi city"
                value={zone.name}
                onChange={(event) => update(index, { name: event.target.value })}
                className={field}
              />
            </label>
            <MoneyInput
              label="Charge"
              className="w-36"
              value={zone.fee}
              placeholder="0 = free"
              onChange={(fee) => update(index, { fee })}
            />
            <MoneyInput
              label="Free from"
              className="w-40"
              value={zone.freeAbove}
              placeholder="Shop's amount"
              onChange={(freeAbove) => update(index, { freeAbove })}
            />
            <Switch isSelected={zone.active} isDisabled={disabled} onChange={(active) => update(index, { active })}>
              <Switch.Content>
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <Label className="text-sm text-ink">{zone.active ? "On" : "Off"}</Label>
              </Switch.Content>
            </Switch>
            <div className="ml-auto flex gap-1">
              <Button size="sm" variant="ghost" aria-label="Move zone up" isDisabled={disabled || index === 0} onPress={() => move(index, -1)}>
                <ChevronUp size={16} aria-hidden />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Move zone down"
                isDisabled={disabled || index === zones.length - 1}
                onPress={() => move(index, 1)}
              >
                <ChevronDown size={16} aria-hidden />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label="Remove zone"
                isDisabled={disabled}
                onPress={() => onChange(zones.filter((_, i) => i !== index))}
              >
                <Trash2 size={16} aria-hidden />
              </Button>
            </div>
          </div>

          <label className="grid gap-1 text-sm font-medium text-ink">
            PIN codes
            <textarea
              rows={2}
              placeholder="682001, 682016, 683*"
              value={zone.pins}
              onChange={(event) => update(index, { pins: event.target.value })}
              className="rounded-lg border border-ed-border bg-surface px-3 py-2 text-sm font-normal text-ink"
            />
            <span className="text-xs font-normal text-ink-muted">
              Separate with commas. A full 6-digit code matches that PIN only. The first digits with * match every PIN
              starting that way, so 683* covers 683001 to 683999.
            </span>
          </label>

          <div className="grid gap-1 text-sm font-medium text-ink">
            States
            <div className="flex flex-wrap items-center gap-2">
              {zone.states.map((state) => (
                <span key={state} className="inline-flex items-center gap-1 rounded-full bg-canvas px-3 py-1 text-xs font-normal text-ink">
                  {state}
                  <button
                    type="button"
                    aria-label={`Remove ${state}`}
                    className="text-ink-muted hover:text-ink"
                    onClick={() => update(index, { states: zone.states.filter((name) => name !== state) })}
                  >
                    ×
                  </button>
                </span>
              ))}
              <select
                aria-label="Add a state"
                value=""
                onChange={(event) => {
                  const state = event.target.value;
                  if (state && !zone.states.includes(state)) update(index, { states: [...zone.states, state] });
                }}
                className={`${field} !w-56`}
              >
                <option value="">Add a state…</option>
                {INDIA_STATES.filter((state) => !zone.states.includes(state)).map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs font-normal text-ink-muted">
              Every address in the state, unless its PIN code is in another zone.
            </span>
          </div>
        </fieldset>
      ))}

      <div>
        <Button size="sm" variant="outline" isDisabled={disabled || zones.length >= MAX_ZONES} onPress={() => onChange([...zones, emptyZoneDraft()])}>
          <Plus size={14} aria-hidden /> Add zone
        </Button>
      </div>
    </div>
  );
}
