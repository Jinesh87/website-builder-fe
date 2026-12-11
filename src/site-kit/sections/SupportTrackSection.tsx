import { SectionShell } from "../primitives.tsx";
import { parseRichText } from "../rich-text.tsx";
import { SUPPORT_PORTAL_PATH } from "../support-tickets-types.ts";
import type { SectionOf } from "../types.ts";

const CSS = `
.wb-tkt { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 28px; padding: 24px 28px; border-radius: calc(var(--wb-radius, 12px) + 4px); }
.wb-tkt.is-light { border: 1px solid var(--wb-border, #e5e7eb); background: var(--wb-surface, var(--wb-bg, #fff)); color: var(--wb-text, #111827); }
.wb-tkt.is-brand { background: var(--wb-primary, #2563eb); color: var(--wb-on-primary, #fff); }
.wb-tkt-title { margin: 0; font-family: var(--wb-font-heading, inherit); font-size: 1.2rem; font-weight: 700; }
.wb-tkt-text { margin: 4px 0 0; opacity: .82; font-size: .95rem; }
.wb-tkt-btn { display: inline-flex; align-items: center; gap: 8px; border-radius: 999px; padding: 11px 22px; font-weight: 600; text-decoration: none; white-space: nowrap; }
.wb-tkt.is-light .wb-tkt-btn { background: var(--wb-primary, #2563eb); color: var(--wb-on-primary, #fff); }
.wb-tkt.is-brand .wb-tkt-btn { background: var(--wb-on-primary, #fff); color: var(--wb-primary, #2563eb); }
`;

/** Slim "Already raised a ticket? Track it" band that links to the Support portal (My tickets). */
export default function SupportTrackSection({ section }: { section: SectionOf<"support_track"> }) {
  const data = section.data;
  const href = SUPPORT_PORTAL_PATH;
  const variant = data.variant === "brand" ? "brand" : "light";
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-support-track" label={data.heading || "Track my tickets"}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className={`wb-tkt is-${variant}`}>
        <div>
          {data.heading && <p className="wb-tkt-title">{parseRichText(data.heading)}</p>}
          {data.text && <p className="wb-tkt-text">{parseRichText(data.text)}</p>}
        </div>
        <a className="wb-tkt-btn" href={href}>
          {data.buttonLabel || "Track my tickets"} <span aria-hidden>→</span>
        </a>
      </div>
    </SectionShell>
  );
}
