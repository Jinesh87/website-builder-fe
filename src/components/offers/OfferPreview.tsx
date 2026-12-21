import { useEffect, useRef, useState } from "react";
import { offersApi, type OfferPreviewInput } from "../../api/offers.ts";
import { useDebouncedValue } from "../../hooks/use-debounced-value.ts";

const SCREENS = [
  { id: "computer", label: "Computer", width: 1000 },
  { id: "phone", label: "Phone", width: 375 },
] as const;

/** The offer exactly as the website shows it (made by the server), scaled down to fit the form. */
export default function OfferPreview({ websiteId, input, onSiteColor }: { websiteId: string; input: OfferPreviewInput; onSiteColor: (color: string) => void }) {
  const [html, setHtml] = useState("");
  const [screen, setScreen] = useState<(typeof SCREENS)[number]>(SCREENS[0]);
  const [room, setRoom] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const body = useDebouncedValue(JSON.stringify(input), 300);

  useEffect(() => {
    let current = true;
    offersApi(websiteId)
      .preview(JSON.parse(body) as OfferPreviewInput)
      .then((next) => {
        if (!current) return;
        setHtml(next.html);
        onSiteColor(next.siteColor);
      })
      // An unfinished field (a half-typed link): the last picture stays.
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [websiteId, body, onSiteColor]);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => entry && setRoom(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const height = input.display === "popup" ? 620 : 420;
  const scale = Math.min(1, room / screen.width, 330 / height);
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
      <div ref={box} className="flex justify-center overflow-hidden rounded-lg border border-ed-border bg-canvas" style={{ height: Math.round(height * scale) }}>
        <div style={{ width: screen.width * scale, height: height * scale }}>
          {/* Scripts stay blocked; same origin only so that uploaded photos load. */}
          {html && (
            <iframe title="Offer preview" sandbox="allow-same-origin" srcDoc={html} tabIndex={-1} style={{ width: screen.width, height, border: 0, transform: `scale(${scale})`, transformOrigin: "0 0", pointerEvents: "none" }} />
          )}
        </div>
      </div>
    </div>
  );
}
