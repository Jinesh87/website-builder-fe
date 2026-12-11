/**
 * The designs of the "Raise a ticket" section (card, split, help centre, compact, banner). Every design holds the
 * same TicketForm, so SUPPORT_TICKETS_SCRIPT runs them all; the help centre adds category tiles that the script
 * fills from the website's ticket categories. Plain CSS: live pages have no Tailwind.
 */
import type { ReactNode } from "react";
import { parseRichText } from "./rich-text.tsx";
import { TicketForm } from "./support-tickets-widget.tsx";
import { DEFAULT_SUPPORT_STEPS, type SupportTicketsData } from "./support-tickets-types.ts";
import { tileIcon } from "./support-tile-icons.ts";

const CSS = `
.wb-tks-intro { margin-bottom: 24px; }
.wb-tks-intro.is-center { text-align: center; }
.wb-tks-intro .wb-muted { margin-top: 8px; }
.wb-tks-mylink { margin-top: 14px; font-size: .92rem; color: var(--wb-muted, #6b7280); }
.wb-tks-mylink a { color: var(--wb-primary, #2563eb); }
.wb-tks-card { max-width: 760px; margin: 0 auto; }
.wb-tks-card .wb-tks-mylink { text-align: center; }

.wb-tks-split { display: grid; gap: 40px; align-items: start; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); }
@media (max-width: 860px) { .wb-tks-split { grid-template-columns: minmax(0, 1fr); gap: 28px; } }
.wb-tks-steps-title { margin: 28px 0 14px; font-family: var(--wb-font-heading, inherit); font-size: 1.05rem; }
.wb-tks-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px; }
.wb-tks-step { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; align-items: start; }
.wb-tks-step-n { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--wb-primary, #2563eb); color: var(--wb-on-primary, #fff); font-weight: 700; font-size: .9rem; }
.wb-tks-step strong { display: block; margin-top: 6px; }
.wb-tks-step p { margin: 2px 0 0; color: var(--wb-muted, #6b7280); font-size: .92rem; line-height: 1.5; }
.wb-tks-reach { margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--wb-border, #e5e7eb); display: grid; gap: 10px; font-size: .95rem; }
.wb-tks-reach span { display: block; font-size: .78rem; text-transform: uppercase; letter-spacing: .06em; color: var(--wb-muted, #6b7280); }
.wb-tks-reach a { color: var(--wb-primary, #2563eb); text-decoration: none; }

.wb-tks-help { max-width: 980px; margin: 0 auto; }
.wb-tks-help .wb-tks-intro .wb-heading { font-size: calc(var(--wb-heading-size, 2rem) * 1.15); }
.wb-tks-tiles-title { margin: 0 0 14px; text-align: center; font-weight: 600; }
.wb-tks-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-bottom: 28px; }
.wb-tks-tiles > .wb-tks-tile { flex: 1 1 170px; max-width: 220px; }
.wb-tks-panel { scroll-margin-top: 110px; }
.wb-tks-tile { display: grid; justify-items: center; gap: 10px; padding: 22px 14px; border: 1px solid var(--wb-border, #e5e7eb); border-radius: calc(var(--wb-radius, 12px) + 2px); background: var(--wb-surface, var(--wb-bg, #fff)); color: var(--wb-text, #111827); font: inherit; font-weight: 600; cursor: pointer; transition: border-color .15s, transform .15s, box-shadow .15s; }
.wb-tks-tile:hover { border-color: var(--wb-primary, #2563eb); transform: translateY(-2px); box-shadow: 0 10px 24px -16px rgba(15, 23, 42, .45); }
.wb-tks-tile.is-active { border-color: var(--wb-primary, #2563eb); box-shadow: 0 0 0 2px var(--wb-primary, #2563eb) inset; }
.wb-tks-tile-icon { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 50%; background: color-mix(in srgb, var(--wb-primary, #2563eb) 12%, transparent); color: var(--wb-primary, #2563eb); }
.wb-tks-tile-icon svg { width: 22px; height: 22px; }
.wb-tks-help[data-wb-tk-await] .wb-tks-panel { display: none; }
.wb-tks-help .wb-tks-mylink { text-align: center; }

.wb-tks-compact { max-width: 640px; }
.wb-tks-compact .wb-tks-intro { margin-bottom: 14px; }
.wb-tks-compact .wb-tks-intro .wb-heading { font-size: calc(var(--wb-heading-size, 2rem) * .7); }
.wb-tks-compact .wb-tkf { border: 0; padding: 0; background: transparent; border-radius: 0; }

.wb-tks-banner-band { border-radius: calc(var(--wb-radius, 12px) * 2); background: var(--wb-primary, #2563eb); color: var(--wb-on-primary, #fff); padding: 56px 28px 150px; text-align: center; }
.wb-tks-banner-band .wb-heading, .wb-tks-banner-band .wb-muted { color: inherit; }
.wb-tks-banner-band .wb-muted { opacity: .88; }
.wb-tks-banner-band .wb-tks-intro { margin: 0 auto; max-width: 720px; }
.wb-tks-banner-form { position: relative; max-width: 780px; margin: -118px auto 0; padding: 0 16px; }
.wb-tks-banner-form .wb-tkf { background: var(--wb-bg, #fff); box-shadow: 0 24px 50px -28px rgba(15, 23, 42, .5); padding: 26px; }
.wb-tks-banner .wb-tks-mylink { text-align: center; }
`;

export function SupportDesignStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}

type DesignProps = {
  data: SupportTicketsData;
  /** The form, inert in the editor. */
  form: ReactNode;
  myTicketsHref: string;
  /** Editor canvas: sample tiles stand in for the website's categories. */
  editor: boolean;
};

function Intro({ data, center }: { data: SupportTicketsData; center?: boolean }) {
  if (!data.heading && !data.text) return null;
  return (
    <div className={`wb-tks-intro${center ? " is-center" : ""}`}>
      {data.heading && <h2 className="wb-heading">{parseRichText(data.heading)}</h2>}
      {data.text && <p className="wb-muted">{parseRichText(data.text)}</p>}
    </div>
  );
}

function MyTicketsLink({ data, href }: { data: SupportTicketsData; href: string }) {
  if (data.showMyTicketsLink === false) return null;
  return (
    <p className="wb-tks-mylink">
      Already raised a ticket? <a href={href}>See My tickets</a>
    </p>
  );
}

function CardDesign({ data, form, myTicketsHref }: DesignProps) {
  return (
    <div className="wb-tks-card">
      <Intro data={data} center />
      {form}
      <MyTicketsLink data={data} href={myTicketsHref} />
    </div>
  );
}


function SplitDesign({ data, form, myTicketsHref }: DesignProps) {
  const steps = data.steps?.length ? data.steps : DEFAULT_SUPPORT_STEPS;
  const reach = [
    data.contactEmail && { label: "Email", value: data.contactEmail, href: `mailto:${data.contactEmail}` },
    data.contactPhone && { label: "Phone", value: data.contactPhone, href: `tel:${data.contactPhone.replace(/[^\d+]/g, "")}` },
    data.hours && { label: "Hours", value: data.hours },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];
  return (
    <div className="wb-tks-split">
      <div>
        <Intro data={data} />
        <h3 className="wb-tks-steps-title">{data.stepsHeading || "How it works"}</h3>
        <ol className="wb-tks-steps">
          {steps.map((step, index) => (
            <li key={index} className="wb-tks-step">
              <span className="wb-tks-step-n" aria-hidden>
                {index + 1}
              </span>
              <div>
                <strong>{step.title}</strong>
                {step.text && <p>{step.text}</p>}
              </div>
            </li>
          ))}
        </ol>
        {reach.length > 0 && (
          <div className="wb-tks-reach">
            {reach.map((item) => (
              <div key={item.label}>
                <span>{item.label}</span>
                {item.href ? <a href={item.href}>{item.value}</a> : item.value}
              </div>
            ))}
          </div>
        )}
        <MyTicketsLink data={data} href={myTicketsHref} />
      </div>
      <div>{form}</div>
    </div>
  );
}

const SAMPLE_TILES = ["Billing", "Technical", "Delivery"];

function HelpCentreDesign({ data, form, myTicketsHref, editor }: DesignProps) {
  const other = data.otherTileLabel || "Something else";
  return (
    <div className="wb-tks-help" data-wb-tk-helpcentre data-wb-tk-await={editor ? undefined : ""} data-wb-tk-other={other}>
      <Intro data={data} center />
      <p className="wb-tks-tiles-title" data-wb-tk-tilestitle hidden={!editor}>
        {data.tilesHeading || "What do you need help with?"}
      </p>
      <div className="wb-tks-tiles" data-wb-tk-tiles>
        {editor &&
          [...SAMPLE_TILES, other].map((name) => (
            <button key={name} type="button" className="wb-tks-tile" tabIndex={-1}>
              <span className="wb-tks-tile-icon" dangerouslySetInnerHTML={{ __html: tileIcon(name) }} />
              {name}
            </button>
          ))}
      </div>
      <div className="wb-tks-panel" data-wb-tk-panel>
        {form}
      </div>
      <MyTicketsLink data={data} href={myTicketsHref} />
    </div>
  );
}

function CompactDesign({ data, form, myTicketsHref }: DesignProps) {
  return (
    <div className="wb-tks-compact">
      <Intro data={data} />
      {form}
      <MyTicketsLink data={data} href={myTicketsHref} />
    </div>
  );
}

function BannerDesign({ data, form, myTicketsHref }: DesignProps) {
  return (
    <div className="wb-tks-banner">
      <div className="wb-tks-banner-band">
        <Intro data={data} center />
      </div>
      <div className="wb-tks-banner-form">{form}</div>
      <MyTicketsLink data={data} href={myTicketsHref} />
    </div>
  );
}

export function SupportTicketsDesign(props: DesignProps) {
  switch (props.data.variant) {
    case "split":
      return <SplitDesign {...props} />;
    case "help-centre":
      return <HelpCentreDesign {...props} />;
    case "compact":
      return <CompactDesign {...props} />;
    case "banner":
      return <BannerDesign {...props} />;
    default:
      return <CardDesign {...props} />;
  }
}

/** The form every design shows. */
export function SupportForm({ data }: { data: SupportTicketsData }) {
  return <TicketForm submitLabel={data.submitLabel} successHeading={data.successHeading} successText={data.successText} />;
}
