import { useState, type ReactNode } from "react";

type Props = {
  label: string;
  /** Only show the label while the sidebar is folded to icons. */
  enabled: boolean;
  children: ReactNode;
};

/**
 * Name bubble beside an icon in the folded sidebar. Uses a fixed position so the
 * scrolling menu can't clip it.
 */
export default function SidebarHoverLabel({ label, enabled, children }: Props) {
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);

  if (!enabled) return <>{children}</>;

  return (
    <div
      onMouseEnter={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setAt({ top: box.top + box.height / 2, left: box.right + 10 });
      }}
      onMouseLeave={() => setAt(null)}
      onFocusCapture={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        setAt({ top: box.top + box.height / 2, left: box.right + 10 });
      }}
      onBlurCapture={() => setAt(null)}
    >
      {children}
      {at && (
        <span
          role="tooltip"
          style={{ top: at.top, left: at.left }}
          className="pointer-events-none fixed z-[60] -translate-y-1/2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1 text-xs font-medium text-white shadow-lg"
        >
          {label}
        </span>
      )}
    </div>
  );
}
