import {
  ALL_SECTIONS,
  MAIN_SECTIONS,
  SETTINGS_SECTIONS,
  isSettingsSection,
  sectionLabel,
  sectionShown,
  type ShopSection,
  type SiteKind,
} from "./shop-sections.ts";

const tabClass = (active: boolean) =>
  `relative -mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors ${
    active
      ? "border-ink font-medium text-ink"
      : "border-transparent text-ink-muted hover:text-ink"
  }`;

/**
 * The Shop tabs. Super Admin: every view in one row. Client Shop page (settingsInSidebar): the day-to-day
 * views, and Shop → Settings in the sidebar shows only its own row (Shop settings, Invoice template, Order emails,
 * Razorpay, Razorpay logs, WhatsApp offers).
 */
export default function ShopTabs({
  site,
  section,
  onSelect,
  awaitingReturns,
  settingsInSidebar = false,
}: {
  site: SiteKind;
  section: ShopSection;
  onSelect: (section: ShopSection) => void;
  awaitingReturns: number;
  settingsInSidebar?: boolean;
}) {
  const inSettings = isSettingsSection(section);
  const main = (settingsInSidebar ? MAIN_SECTIONS : ALL_SECTIONS).filter(
    (tab) => sectionShown(tab.id, site),
  );
  const showMain = !(settingsInSidebar && inSettings);
  const showSettings = settingsInSidebar && inSettings;

  return (
    <div className="space-y-2">
      {showMain && (
        <div
          role="tablist"
          aria-label="Shop"
          className="flex gap-1 overflow-x-auto border-b border-line"
        >
          {main.map((tab) => {
            const { id } = tab;
            const label = sectionLabel(tab, site);
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelect(id)}
                className={tabClass(active)}
              >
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
      )}
      {showSettings && (
        <div
          role="tablist"
          aria-label="Shop settings"
          className="flex gap-1 overflow-x-auto border-b border-line"
        >
          {SETTINGS_SECTIONS.filter((tab) => sectionShown(tab.id, site)).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={section === id}
              onClick={() => onSelect(id)}
              className={tabClass(section === id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
