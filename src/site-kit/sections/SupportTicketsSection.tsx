import { SectionShell } from "../primitives.tsx";
import { useStaticRender } from "../render-mode.tsx";
import { SUPPORT_TICKETS_SCRIPT } from "../support-tickets-script.ts";
import { SupportDesignStyles, SupportForm, SupportTicketsDesign } from "../support-tickets-designs.tsx";
import { SupportTicketsStyles } from "../support-tickets-widget.tsx";
import { SUPPORT_PORTAL_PATH } from "../support-tickets-types.ts";
import type { SectionOf } from "../types.ts";

/**
 * "Raise a ticket" on a page, in the design the owner picked. Live pages run SUPPORT_TICKETS_SCRIPT, which sends
 * the ticket and shows the reference; the editor shows the same form, inert. Tickets work once the owner turns
 * them on for the website.
 */
export default function SupportTicketsSection({ section }: { section: SectionOf<"support_tickets"> }) {
  const data = section.data;
  const isStatic = useStaticRender();
  const myTicketsHref = SUPPORT_PORTAL_PATH;
  const form = (
    <fieldset disabled={!isStatic} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
      <SupportForm data={data} />
    </fieldset>
  );
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-support-tickets" label={data.heading || "Support"}>
      <SupportTicketsStyles />
      <SupportDesignStyles />
      <SupportTicketsDesign data={data} form={form} myTicketsHref={myTicketsHref} editor={!isStatic} />
      {isStatic && <script dangerouslySetInnerHTML={{ __html: SUPPORT_TICKETS_SCRIPT }} />}
    </SectionShell>
  );
}
