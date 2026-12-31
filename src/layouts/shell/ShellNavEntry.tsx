import { ChevronDown } from "lucide-react";
import { NavLink } from "react-router-dom";
import type { ShellNavChild, ShellNavItem } from "../AppShell.tsx";
import SidebarHoverLabel from "./SidebarHoverLabel.tsx";

/** Sub-link is active when the path matches and every query value in its link is in the address. */
function isChildActive(child: ShellNavChild, pathname: string, search: URLSearchParams): boolean {
  const [path, query = ""] = child.to.split("?");
  if (pathname !== path) return false;
  return [...new URLSearchParams(query)].every(([key, value]) => {
    if (!search.has(key)) return Boolean(child.isDefault);
    const current = search.get(key) ?? "";
    return current === value || Boolean(child.alsoActiveFor?.includes(current));
  });
}

/** On the same page, keep the rest of the address (e.g. the chosen website) and swap only the link's own values. */
function childHref(child: ShellNavChild, pathname: string, search: URLSearchParams): string {
  const [path, query = ""] = child.to.split("?");
  if (pathname !== path) return child.to;
  const next = new URLSearchParams(search);
  for (const [key, value] of new URLSearchParams(query)) next.set(key, value);
  return `${path}?${next.toString()}`;
}

type Props = {
  item: ShellNavItem;
  dark: boolean;
  /** Whole sidebar folded down to icons. */
  railMode: boolean;
  pathname: string;
  search: URLSearchParams;
  /** This item's own sub-links folded away. */
  linksFolded: boolean;
  onToggleLinks: () => void;
};

export default function ShellNavEntry({ item, dark, railMode, pathname, search, linksFolded, onToggleLinks }: Props) {
  const { label, icon: Icon, to, end, activePrefixes, badge, badgeTone, children, collapsible } = item;
  const active =
    (to ? (end ? pathname === to : pathname.startsWith(to)) : false) ||
    (activePrefixes?.some((prefix) => pathname.startsWith(prefix)) ?? false);
  const foldable = Boolean(children?.length && collapsible) && !railMode;
  const showChildren = Boolean(children) && !railMode && (foldable ? !linksFolded : active);
  const badgeText = badge ? (badge > 99 ? "99+" : String(badge)) : "";
  const badgeColour = badgeTone === "amber" ? "bg-amber-600 text-amber-50" : "bg-brand text-white";

  const rowClass = `group relative flex items-center rounded-lg text-sm transition-all duration-150 ${
    railMode ? "size-11 justify-center" : "gap-3 px-3 py-2"
  } ${
    active
      ? dark
        ? "bg-white/10 font-semibold text-white before:bg-white"
        : "bg-brand-soft font-semibold text-brand shadow-[inset_0_0_0_1px_rgb(36_71_199/0.08)] before:bg-brand"
      : dark
        ? "text-white/70 hover:bg-white/5 hover:text-white before:bg-transparent"
        : "text-ink-body hover:bg-canvas hover:text-ink before:bg-transparent"
  } before:absolute before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:transition-colors before:left-0${railMode ? " before:hidden" : ""}${foldable ? " pr-9" : ""}`;

  const iconClass = `size-[18px] shrink-0 transition-colors ${
    active ? (dark ? "text-white" : "text-brand") : dark ? "text-white/60 group-hover:text-white" : "text-ink-muted group-hover:text-ink"
  }`;

  return (
    <div className="relative flex flex-col gap-0.5">
      {foldable && (
        <button
          type="button"
          onClick={onToggleLinks}
          aria-expanded={!linksFolded}
          aria-label={linksFolded ? `Show ${label} links` : `Hide ${label} links`}
          title={linksFolded ? "Expand" : "Collapse"}
          className={`absolute right-1 top-1.5 z-10 grid size-7 cursor-pointer place-items-center rounded-md transition-colors ${
            dark ? "text-white/60 hover:bg-white/10 hover:text-white" : "text-ink-muted hover:bg-surface hover:text-ink"
          }`}
        >
          <ChevronDown className={`size-4 transition-transform ${linksFolded ? "-rotate-90" : ""}`} aria-hidden />
        </button>
      )}

      <SidebarHoverLabel label={badgeText ? `${label} (${badgeText})` : label} enabled={railMode}>
        {to ? (
          <NavLink to={to} end={end} aria-label={railMode ? label : undefined} className={rowClass}>
            <Icon className={iconClass} aria-hidden />
            {!railMode && <span className="truncate">{label}</span>}
            {badgeText &&
              (railMode ? (
                <span className={`absolute right-1 top-1 grid min-w-4 place-items-center rounded-full px-1 text-[9px] font-semibold leading-4 ring-2 ${dark ? "ring-black/30" : "ring-surface"} ${badgeColour}`}>
                  {badgeText}
                  <span className="sr-only"> new</span>
                </span>
              ) : (
                <span className={`ml-auto min-w-5 shrink-0 rounded-full px-1.5 text-center text-[11px] font-semibold leading-5 ${badgeColour}`}>
                  {badgeText}
                  <span className="sr-only"> new</span>
                </span>
              ))}
          </NavLink>
        ) : (
          <span
            aria-disabled="true"
            title="Coming soon"
            className={`flex cursor-not-allowed items-center rounded-lg text-sm ${railMode ? "size-11 justify-center" : "gap-3 px-3 py-2"} ${
              dark ? "text-white/35" : "text-ink-muted/70"
            }`}
          >
            <Icon className="size-[18px] shrink-0" aria-hidden />
            {!railMode && (
              <>
                <span className="truncate">{label}</span>
                <span className="ml-auto shrink-0 text-[10px] uppercase tracking-wider">Soon</span>
              </>
            )}
          </span>
        )}
      </SidebarHoverLabel>

      {children && showChildren && (
        <div className={`ml-[21px] flex flex-col gap-0.5 border-l pl-3 pt-0.5 pb-1 ${dark ? "border-white/10" : "border-line"}`}>
          {children.map((sub) => {
            const subActive = isChildActive(sub, pathname, search);
            return (
              <NavLink
                key={sub.to}
                to={childHref(sub, pathname, search)}
                className={`relative rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                  subActive
                    ? dark
                      ? "bg-white/10 font-semibold text-white"
                      : "bg-brand-soft font-semibold text-brand"
                    : dark
                      ? "text-white/60 hover:bg-white/5 hover:text-white"
                      : "text-ink-muted hover:bg-canvas hover:text-ink"
                }`}
              >
                {subActive && <span className={`absolute -left-[13.5px] top-1/2 size-1.5 -translate-y-1/2 rounded-full ${dark ? "bg-white" : "bg-brand"}`} aria-hidden />}
                {sub.label}
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}
