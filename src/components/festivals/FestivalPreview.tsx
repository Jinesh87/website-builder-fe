import { useEffect, useRef, useState } from "react";
import { festivalsApi, type FestivalPreviewInput } from "../../api/festivals.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";

const SCREENS = [
  { id: "computer", label: "Computer", width: 1000 },
  { id: "phone", label: "Phone", width: 375 },
] as const;
const HEIGHT = 420;

type Props = { websiteId: string; form: FestivalPreviewInput };

/** The festival exactly as the website shows it (made by the server), with its effect moving, scaled down to fit the form. */
export default function FestivalPreview({ websiteId, form }: Props) {
  const [html, setHtml] = useState("");
  const [screen, setScreen] = useState<(typeof SCREENS)[number]>(SCREENS[0]);
  const [room, setRoom] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const { greeting, message, showGreeting, ribbon, effect, decoration, color, accent } = form;
  const body = useDebouncedValue(JSON.stringify({ greeting, message, showGreeting, ribbon, effect, decoration, color, accent }), 300);

  useEffect(() => {
    let current = true;
    festivalsApi(websiteId)
      .preview(JSON.parse(body) as FestivalPreviewInput)
      .then((next) => current && setHtml(next.html))
      // A half-typed field: the last picture stays.
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [websiteId, body]);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => entry && setRoom(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1, room / screen.width, 300 / HEIGHT);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-sm font-medium text-ink">Preview</span>
        <span className="flex gap-1">
          {SCREENS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={screen.id === item.id}
              onClick={() => setScreen(item)}
              className={`rounded-md px-2 py-1 text-xs ${screen.id === item.id ? "bg-brand-soft font-semibold text-ink" : "text-ink-muted hover:text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </span>
      </div>
      <div ref={box} className="flex justify-center overflow-hidden rounded-lg border border-ed-border bg-canvas" style={{ height: Math.round(HEIGHT * scale) }}>
        <div style={{ width: screen.width * scale, height: HEIGHT * scale }}>
          {/* Scripts run so the effect moves; no same-origin, so the page can't reach the dashboard. */}
          {html && (
            <iframe key={screen.id} title="Festival preview" sandbox="allow-scripts" srcDoc={html} tabIndex={-1} style={{ width: screen.width, height: HEIGHT, border: 0, transform: `scale(${scale})`, transformOrigin: "0 0", pointerEvents: "none" }} />
          )}
        </div>
      </div>
      <p className="mt-1 text-xs text-ink-muted">Moving effects pause for visitors who turn off animations on their device.</p>
    </div>
  );
}
