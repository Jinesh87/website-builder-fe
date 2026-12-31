import { useState } from "react";
import { amountLabels, amountsProblem, parseAmounts, splitButton } from "./festival-amounts.ts";

const inputClass =
  "h-9 w-full rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/50 shadow-ed-xs focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15";

/**
 * Shop → Festivals: the Sponsor button's words and its amounts, in one box: "Sponsor ₹101, ₹2,001, ₹5,001".
 * Each amount is its own button on the site: "Sponsor ₹101", "Sponsor ₹2,001" (shop-festival-sponsor-script.ts).
 */
export default function FestivalAmountsField({ button, amounts, linked, maxLength, onChange }: {
  /** The button's text on the site, which has a price only when there is one amount. */
  button: string;
  amounts: string;
  /** It has a sponsorship. Without one, words alone are fine: the button opens the Festival sevas list. */
  linked: boolean;
  maxLength: number;
  onChange: (typed: string) => void;
}) {
  // What is being typed stays as typed; it is tidied when the box is left.
  const [typed, setTyped] = useState<string | null>(null);
  const shown = typed ?? (button ? `${splitButton(button).words} ${amounts.trim()}`.trim() : "");
  const list = parseAmounts(splitButton(shown).amounts);
  const plain = !linked && !splitButton(shown).amounts;
  const problem = shown.trim() && !plain ? amountsProblem(list) : null;
  return (
    <label className="grid gap-1 text-xs font-medium text-ink">
      Sponsor button and amounts (put a comma between amounts: each one gets its own button; leave empty for no button)
      <input
        className={inputClass}
        value={shown}
        maxLength={maxLength}
        placeholder="Sponsor ₹101, ₹2001, ₹5001"
        onChange={(e) => {
          setTyped(e.target.value);
          onChange(e.target.value);
        }}
        onBlur={() => setTyped(null)}
      />
      {problem ? (
        <span className="font-normal text-ed-danger">{problem}</span>
      ) : shown.trim() && !plain ? (
        <span className="font-normal text-ink-body">
          {list.length > 1 ? "Buttons on the site: " : "Button on the site: "}
          <b>{amountLabels(list).map((label) => `${splitButton(shown).words || "Sponsor"} ${label}`).join("  ·  ")}</b>
        </span>
      ) : null}
    </label>
  );
}
