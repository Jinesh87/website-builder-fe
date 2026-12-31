import { ChevronsLeft, ChevronsRight, type LucideIcon } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import BrandLogo from "../components/BrandLogo.tsx";
import ShellNavEntry from "./shell/ShellNavEntry.tsx";
import ShellUserCard from "./shell/ShellUserCard.tsx";
import { useCollapsedNav } from "./useCollapsedNav.ts";
import { useSidebarFolded } from "./useSidebarFolded.ts";

export type ShellNavItem = {
  label: string;
  icon: LucideIcon | React.ComponentType<{ className?: string; size?: number | string; variant?: "glossy" | "gradient" | "solid" | "current" }>;
  /** Omit for sections that aren't built yet; they render as disabled. */
  to?: string;
  end?: boolean;
  /** Extra path prefixes that also mark this item active (e.g. detail pages). */
  activePrefixes?: string[];
  /** Count of items waiting for attention; hidden when zero. */
  badge?: number;
  badgeTone?: "brand" | "amber";
  children?: ShellNavChild[];
  /** Sub-links show all the time with a chevron to fold them away (remembered per browser). */
  collapsible?: boolean;
};

export type ShellNavChild = {
  label: string;
  /** Page path with the query that picks the view, e.g. "/shop?section=orders". */
  to: string;
  /** Active when the page is open without that query (the page's default view). */
  isDefault?: boolean;
  /** Other values of the link's query that also mark it active, e.g. every tab of Shop → Settings. */
  alsoActiveFor?: string[];
};

type AppShellProps = {
  /** "navy" is the dark style on a deep navy background (clients). */
  tone: "light" | "dark" | "navy";
  nav: ShellNavItem[];
  roleLabel: string;
  /** Small caption under the logo (e.g. "Super Admin"). */
  caption?: string;
};

export default function AppShell({ tone, nav, roleLabel, caption }: AppShellProps) {
  const { pathname, search } = useLocation();
  const searchParams = new URLSearchParams(search);
  const collapsedNav = useCollapsedNav();
  const { folded: railMode, toggle: toggleRail } = useSidebarFolded();
  const dark = tone !== "light";
  const darkSurface = tone === "navy" ? "bg-gradient-to-b from-[#14246b] to-[#0d1747]" : "bg-ink";

  return (
    <div className="fixed inset-0 flex overflow-hidden bg-canvas text-ink" data-theme="light">
      <aside
        className={`relative flex h-full shrink-0 flex-col border-r py-5 transition-[width] duration-200 ${
          railMode ? "w-[72px] px-3" : "w-64 px-3"
        } ${dark ? `border-transparent text-white ${darkSurface}` : "border-line bg-surface"}`}
      >
        <button
          type="button"
          onClick={toggleRail}
          aria-label={railMode ? "Expand sidebar" : "Fold sidebar to icons"}
          title={railMode ? "Expand sidebar" : "Fold sidebar"}
          className={`absolute -right-3 top-8 z-20 grid size-6 cursor-pointer place-items-center rounded-full border shadow-sm transition-colors ${
            dark ? `border-white/20 text-white/70 hover:text-white ${tone === "navy" ? "bg-[#14246b]" : "bg-ink"}` : "border-line bg-surface text-ink-muted hover:border-brand hover:text-brand"
          }`}
        >
          {railMode ? <ChevronsRight className="size-3.5" aria-hidden /> : <ChevronsLeft className="size-3.5" aria-hidden />}
        </button>

        <div className={`shrink-0 ${railMode ? "flex justify-center" : "px-2"}`}>
          {railMode ? (
            <Link to="/" aria-label="Home">
              <img src="/favicon.svg" alt="" width={36} height={36} className="size-9" />
            </Link>
          ) : (
            <BrandLogo tone={dark ? "light" : "dark"} />
          )}
          {caption && !railMode && (
            <p
              className={`mt-2 font-mono text-[10px] uppercase tracking-[0.2em] ${
                dark ? "text-white/50" : "text-ink-muted"
              }`}
            >
              {caption}
            </p>
          )}
        </div>

        <nav
          aria-label="Main"
          className={`mt-6 flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden ${railMode ? "items-center" : "pr-1"}`}
        >
          {nav.map((item) => (
            <ShellNavEntry
              key={item.label}
              item={item}
              dark={dark}
              railMode={railMode}
              pathname={pathname}
              search={searchParams}
              linksFolded={collapsedNav.isCollapsed(item.label)}
              onToggleLinks={() => collapsedNav.toggle(item.label)}
            />
          ))}
        </nav>

        <ShellUserCard dark={dark} roleLabel={roleLabel} railMode={railMode} />
      </aside>

      <main className="min-w-0 flex-1 h-full overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
