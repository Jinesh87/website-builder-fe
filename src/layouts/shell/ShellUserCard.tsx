import { useState } from "react";
import { Button } from "@heroui/react";
import { LogOut } from "lucide-react";
import { useAuth } from "../../auth/auth-context.ts";
import NotificationBell from "../../components/app/NotificationBell.tsx";
import SidebarHoverLabel from "./SidebarHoverLabel.tsx";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

type Props = { dark: boolean; roleLabel: string; railMode: boolean };

/** Signed-in person at the foot of the sidebar, with their alerts and log out. */
export default function ShellUserCard({ dark, roleLabel, railMode }: Props) {
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  if (!user) return null;

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  }

  const avatar = (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold ${
        dark ? "bg-white/15 text-white" : "bg-gradient-to-br from-brand to-indigo-400 text-white shadow-sm"
      }`}
      aria-hidden
    >
      {initials(user.fullName)}
    </span>
  );
  const logoutButton = (
    <Button
      isIconOnly
      size="sm"
      variant="ghost"
      aria-label="Log out"
      isPending={signingOut}
      onPress={handleLogout}
      className={dark ? "text-white/70 hover:text-white" : "text-ink-muted hover:text-rose-600"}
    >
      <LogOut className="size-4" />
    </Button>
  );

  if (railMode) {
    return (
      <div className={`mt-auto flex shrink-0 flex-col items-center gap-2 border-t pt-3 ${dark ? "border-white/10" : "border-line"}`}>
        {/* Staff see only alerts meant for them (leads and follow-ups given to them). */}
        <NotificationBell dark={dark} />
        <SidebarHoverLabel label={`${user.fullName} · ${roleLabel}`} enabled>
          {avatar}
        </SidebarHoverLabel>
        <SidebarHoverLabel label="Log out" enabled>
          {logoutButton}
        </SidebarHoverLabel>
      </div>
    );
  }

  return (
    <div className="mt-auto shrink-0 pt-3">
      <div
        className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${
          dark ? "border-white/10 bg-white/5" : "border-line bg-canvas/60"
        }`}
      >
        {avatar}
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-semibold ${dark ? "text-white" : "text-ink"}`}>{user.fullName}</p>
          <p className={`truncate text-xs ${dark ? "text-white/50" : "text-ink-muted"}`}>{roleLabel}</p>
        </div>
        {/* Staff see only alerts meant for them (leads and follow-ups given to them). */}
        <NotificationBell dark={dark} />
        {logoutButton}
      </div>
    </div>
  );
}
