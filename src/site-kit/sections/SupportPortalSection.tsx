import { SectionShell } from "../primitives.tsx";
import { useStaticRender } from "../render-mode.tsx";
import { SupportPortal } from "../support-portal-widget.tsx";
import { SUPPORT_TICKETS_SCRIPT } from "../support-tickets-script.ts";
import type { SectionOf } from "../types.ts";

/**
 * The Support portal: visitors sign in with a code emailed to them, then see My tickets. Every website taking
 * tickets gets it at /my-tickets; in the editor the owner picks the design and the state to show.
 */
export default function SupportPortalSection({ section }: { section: SectionOf<"support_portal"> }) {
  const isStatic = useStaticRender();
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-support-portal" label={section.data.heading || "My tickets"}>
      <SupportPortal data={section.data} preview={!isStatic} />
      {isStatic && <script dangerouslySetInnerHTML={{ __html: SUPPORT_TICKETS_SCRIPT }} />}
    </SectionShell>
  );
}
