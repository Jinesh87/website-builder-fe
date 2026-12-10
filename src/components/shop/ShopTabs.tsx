import { MAIN_SECTIONS, SETTINGS_SECTIONS, isSettingsSection, sectionShown, type ShopSection, type SiteKind } from "./shop-sections.ts";

const tabClass = (active: boolean) =>
  `relative -mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors ${
    active ? "border-ink font-medium text-ink" : "border-transparent text-ink-muted hover:text-ink"
  }`;

/**
 * The Shop page's tabs: the day-to-day views, then "Settings", which has its own row (Shop settings, Invoice
 * template, Order emails, Razorpay, Razorpay logs, WhatsApp offers).
 */
export default function ShopTabs({
  site,
  section,
  onSelect,
  awaitingReturns,
}: {
  site: SiteKind;
  section: ShopSection;
  onSelect: (section: ShopSection) => void;
  awaitingReturns: number;
}) {
  const inSettings = isSettingsSection(section);
  const main = [...MAIN_SECTIONS.filter((tab) => sectionShown(tab.id, site)), { id: "settings" as const, label: "Settings" }];

  return (
    <div className="space-y-2">
      <div role="tablist" aria-label="Shop" className="flex gap-1 overflow-x-auto border-b border-line">
        {main.map(({ id, label }) => {
          const active = id === "settings" ? inSettings : section === id;
          return (
            <button key={id} type="button" role="tab" aria-selected={active} onClick={() => onSelect(id)} className={tabClass(active)}>
              {label}
              {id === "returns" && awaitingReturns > 0 && (
                <span
                  className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-semibold leading-5 text-white"
                  aria-label={`${awaitingReturns} waiting for refund`}
                >
                  {awaitingReturns}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {inSettings && (
        <div role="tablist" aria-label="Shop settings" className="flex gap-1 overflow-x-auto border-b border-line">
          {SETTINGS_SECTIONS.map(({ id, label }) => (
            <button key={id} type="button" role="tab" aria-selected={section === id} onClick={() => onSelect(id)} className={tabClass(section === id)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
