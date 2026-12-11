/**
 * The Support portal on live websites: sign in with an emailed code (no password, separate from shop and
 * appointment accounts), then My tickets, in the design the owner picked (classic, dashboard, sidebar,
 * timeline, minimal). SUPPORT_TICKETS_SCRIPT (setupPortal, setupBox) runs it; the ticket list and
 * conversation come from support-portal-templates.ts on the live page and in the editor alike.
 * In the editor the owner picks which state to design (`data.preview`); it shows sample tickets.
 */
import type { ReactNode } from "react";
import { parseRichText } from "./rich-text.tsx";
import { supportPortalTemplates, type PortalMessage, type PortalTicket } from "./support-portal-templates.ts";
import type { SupportPortalData, SupportPortalPreview, SupportPortalVariant } from "./support-tickets-types.ts";
import { FILE_ACCEPT, SupportTicketsStyles, TicketForm } from "./support-tickets-widget.tsx";
import { SUPPORT_PORTAL_CSS } from "./support-portal-styles.ts";

export const SUPPORT_PORTAL_DEFAULTS = {
  heading: "My tickets",
  text: "Follow your support requests and reply to our team.",
  signInHeading: "Sign in to see your tickets",
  signInText: "Enter the email you used for your ticket. We'll send you a 6-digit code, no password needed.",
};

const BENEFITS = ["Every reply in one place", "Reply and add photos or files", "No password: we email you a code"];

const hour = (h: number) => new Date(Date.UTC(2026, 11, 8, h, 30)).toISOString();
const SAMPLE_TICKETS: PortalTicket[] = [
  {
    reference: "T-1003",
    number: 1003,
    subject: "Order arrived damaged",
    status: "WAITING_ON_CUSTOMER",
    category: "Delivery",
    unread: true,
    lastMessageAt: hour(9),
    createdAt: hour(4),
    latest: { fromTeam: true, text: "Sorry about that! Could you send a photo of the box so we can arrange a replacement?" },
  },
  {
    reference: "T-1002",
    number: 1002,
    subject: "Invoice copy needed",
    status: "IN_PROGRESS",
    category: "Billing",
    unread: false,
    lastMessageAt: hour(6),
    createdAt: hour(5),
    latest: { fromTeam: false, text: "Please send the GST invoice for my last order." },
  },
  {
    reference: "T-1001",
    number: 1001,
    subject: "Change my delivery address",
    status: "RESOLVED",
    category: null,
    unread: false,
    lastMessageAt: hour(3),
    createdAt: hour(1),
    latest: { fromTeam: true, text: "Done, your order will go to the new address." },
  },
];
const SAMPLE_MESSAGES: PortalMessage[] = [
  { author: "CUSTOMER", authorName: "You", body: "My order came today but the box was crushed and one item is broken.", createdAt: hour(4), attachments: [{ id: "a", fileName: "box-photo.jpg" }] },
  { author: "STAFF", authorName: "Priya", body: "Sorry about that! Could you send a photo of the box so we can arrange a replacement?", createdAt: hour(9) },
];

const templates = supportPortalTemplates();
const html = (value: string) => ({ __html: value });

type Props = { data: SupportPortalData; preview?: boolean };

/** `preview` (editor canvas): shows `data.preview` with sample tickets, inert. */
export function SupportPortal({ data, preview }: Props) {
  const variant: SupportPortalVariant = data.variant ?? "classic";
  const state: SupportPortalPreview = data.preview ?? "list";
  const copy = { ...SUPPORT_PORTAL_DEFAULTS, ...Object.fromEntries(Object.entries(data).filter(([, value]) => typeof value === "string" && value)) };
  const signingIn = state === "signin" || state === "code";
  const classes = ["wb-tkp", `wb-tkp-v-${variant}`];
  if (preview) classes.push(signingIn ? "is-signin" : "is-member", state === "ticket" ? "is-reading" : "", state === "new" ? "is-new" : "");
  const intro = (
    <>
      {copy.heading && <h1 className="wb-heading">{parseRichText(copy.heading)}</h1>}
      {copy.text && <p className="wb-muted">{parseRichText(copy.text)}</p>}
    </>
  );
  return (
    <div className={classes.filter(Boolean).join(" ")} data-wb-portal data-wb-portal-variant={variant}>
      <SupportTicketsStyles />
      <style dangerouslySetInnerHTML={html(SUPPORT_PORTAL_CSS)} />
      <div className="wb-tkp-intro">{intro}</div>
      <p className="wb-tkp-loading" data-wb-portal-loading hidden={preview}>
        Loading…
      </p>
      <fieldset disabled={preview} className="wb-tkp-fieldset">
        <SignIn copy={copy} variant={variant} hidden={!preview || !signingIn} codeStep={preview && state === "code"} intro={intro} />
        <div className="wb-tkp-member" data-wb-portal-state="member" hidden={!preview || signingIn}>
          <Member variant={variant} sample={preview ? state : null} />
        </div>
      </fieldset>
    </div>
  );
}

function SignIn({
  copy,
  variant,
  hidden,
  codeStep,
  intro,
}: {
  copy: typeof SUPPORT_PORTAL_DEFAULTS;
  variant: SupportPortalVariant;
  hidden: boolean;
  codeStep?: boolean;
  intro: ReactNode;
}) {
  return (
    <div className="wb-tkp-signin" data-wb-portal-signin hidden={hidden}>
      {variant === "sidebar" && (
        <aside className="wb-tkp-aside">
          {intro}
          <ul className="wb-tkp-benefits">
            {BENEFITS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </aside>
      )}
      <div className="wb-tkp-signbox">
        <form data-wb-portal-email noValidate hidden={codeStep}>
          <h2 className="wb-tk-title">{parseRichText(copy.signInHeading)}</h2>
          <p className="wb-tk-sub">{parseRichText(copy.signInText)}</p>
          <div className="wb-tkp-emailrow">
            <label className="wb-tkf-field">
              Email
              <input name="email" type="email" maxLength={255} autoComplete="email" required placeholder="you@example.com" />
            </label>
            <button type="submit" className="wb-tk-btn">
              Email me a code
            </button>
          </div>
          <input name="_wb_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
          <p className="wb-tk-msg" role="status" data-wb-portal-msg hidden />
        </form>
        <form className="wb-tkp-code" data-wb-portal-code noValidate hidden={!codeStep}>
          <h2 className="wb-tk-title">Check your email</h2>
          <p className="wb-tk-sub">
            We sent a 6-digit code to <b data-wb-portal-sentto>{codeStep ? "you@example.com" : ""}</b>. It works for 10 minutes.
          </p>
          <label className="wb-tkf-field">
            Code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="\d{6}" required />
          </label>
          <button type="submit" className="wb-tk-btn">
            Sign in
          </button>
          <div className="wb-tkp-row">
            <button type="button" className="wb-tk-link" data-wb-portal-change>
              Use a different email
            </button>
            <button type="button" className="wb-tk-link" data-wb-portal-resend>
              Send a new code
            </button>
          </div>
          <p className="wb-tk-msg" role="status" data-wb-portal-msg hidden />
        </form>
      </div>
      {variant === "dashboard" && (
        <ul className="wb-tkp-chips">
          {BENEFITS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

const FILTERS = [
  ["all", "All"],
  ["open", "Open"],
  ["waiting", "Waiting for you"],
  ["done", "Resolved"],
] as const;

/** Signed-in view. `sample`: the editor state to show with sample tickets; null on the live page (script fills it). */
function Member({ variant, sample }: { variant: SupportPortalVariant; sample: SupportPortalPreview | null }) {
  const reading = sample === "ticket";
  const detail = { ...SAMPLE_TICKETS[0]!, messages: SAMPLE_MESSAGES };
  return (
    <div className="wb-tk wb-tkp-box" data-wb-tickets>
      <div className="wb-tkp-top">
        <span className="wb-tkp-who">
          <span>
            Signed in as <b data-wb-portal-who>{sample ? "you@example.com" : ""}</b>
          </span>
          <button type="button" className="wb-tk-link" data-wb-portal-signout>
            Sign out
          </button>
        </span>
        <button type="button" className="wb-tk-btn" data-wb-tk-new>
          Raise a ticket
        </button>
      </div>
      {variant === "dashboard" && (
        <>
          <div className="wb-tkp-stats" data-wb-tk-stats dangerouslySetInnerHTML={html(sample ? templates.stats(SAMPLE_TICKETS) : "")} />
          <div className="wb-tkp-filters" role="tablist" aria-label="Filter tickets">
            {FILTERS.map(([key, label]) => (
              <button key={key} type="button" role="tab" className={`wb-tkp-filter${key === "all" ? " is-active" : ""}`} data-filter={key} aria-selected={key === "all"}>
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="wb-tkp-body">
        <div className="wb-tkp-listview" data-wb-tk-listview>
          <p className="wb-tk-empty" data-wb-tk-none hidden>
            You haven't raised any tickets yet.
          </p>
          <ul
            className="wb-tk-list"
            data-wb-tk-list
            dangerouslySetInnerHTML={html(sample ? templates.list(SAMPLE_TICKETS, variant, reading ? detail.number : null) : "")}
          />
        </div>
        <div className="wb-tkp-pane">
          <p className="wb-tkp-placeholder">Choose a ticket to see the conversation.</p>
          <div className="wb-tkp-detail" data-wb-tk-detail hidden={!reading}>
            <button type="button" className="wb-tk-link wb-tkp-back" data-wb-tk-back>
              ← All my tickets
            </button>
            <div data-wb-tk-detailbody dangerouslySetInnerHTML={html(reading ? templates.detail(detail, variant) : "")} />
            <form data-wb-tk-reply noValidate>
              <label className="wb-tkf-field">
                Reply
                <textarea name="body" rows={4} maxLength={10000} required />
              </label>
              <label className="wb-tkf-field" style={{ marginTop: 10 }}>
                Attachments (optional)
                <input name="files" type="file" multiple accept={FILE_ACCEPT} />
              </label>
              <div className="wb-tk-actions">
                <button type="submit" className="wb-tk-btn">
                  Send reply
                </button>
              </div>
              <p className="wb-tk-msg" role="status" data-wb-tk-replymsg hidden />
            </form>
          </div>
          <div className="wb-tkp-new" data-wb-tk-newform hidden={sample !== "new"}>
            <TicketForm heading="Raise a ticket" text="Tell us what you need help with." signedInOnly cancelable />
          </div>
        </div>
      </div>
    </div>
  );
}
