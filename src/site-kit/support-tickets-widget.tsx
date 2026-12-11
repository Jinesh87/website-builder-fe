/**
 * Support tickets on live websites: the "Raise a ticket" form (Support section, and inside the account page)
 * and My Tickets in the Support portal (support-portal-widget.tsx). Pages render the markup; SUPPORT_TICKETS_SCRIPT
 * (support-tickets-script.ts) fills and runs it against /api/shop/:websiteId/support.
 */

import type { ReactNode } from "react";

const CSS = `
.wb-tk { display: grid; gap: 22px; }
.wb-tk[hidden], .wb-tk [hidden], .wb-tkf [hidden] { display: none !important; }
.wb-tk-card, .wb-tkf { border: 1px solid var(--wb-border, #e5e7eb); border-radius: var(--wb-acct-card-r, 14px); background: var(--wb-acct-card, var(--wb-bg, #fff)); padding: 20px; color: var(--wb-text, #111827); }
.wb-tk-title { margin: 0 0 4px; font-family: var(--wb-font-heading, inherit); font-size: 1.15rem; }
.wb-tk-sub { margin: 0 0 14px; color: var(--wb-muted, #6b7280); font-size: .92rem; }
.wb-tk-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.wb-tkf-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.wb-tkf-field { display: grid; gap: 6px; font-size: .9rem; }
.wb-tkf-field.is-wide { grid-column: 1 / -1; }
.wb-tkf-field input, .wb-tkf-field textarea, .wb-tkf-field select { border: 1px solid var(--wb-border, #d1d5db); border-radius: var(--wb-acct-field-r, 10px); padding: 9px 12px; font: inherit; background: transparent; color: inherit; width: 100%; box-sizing: border-box; }
.wb-tkf-field textarea { resize: vertical; min-height: 120px; }
.wb-tkf-hint { font-size: .8rem; color: var(--wb-muted, #6b7280); }
.wb-tkf-who { margin: 0 0 12px; font-size: .9rem; color: var(--wb-muted, #6b7280); }
.wb-tk-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 14px; }
.wb-tk-btn { border: 0; border-radius: 999px; padding: 10px 20px; font: inherit; font-weight: 600; cursor: pointer; background: var(--wb-acct-accent, var(--wb-primary, #2563eb)); color: #fff; }
.wb-tk-btn[disabled] { opacity: .55; cursor: default; }
.wb-tk-link { border: 0; background: none; padding: 0; font: inherit; font-size: .9rem; cursor: pointer; color: var(--wb-acct-accent, var(--wb-primary, #2563eb)); text-decoration: underline; }
.wb-tk-msg { margin: 10px 0 0; font-size: .9rem; }
.wb-tk-msg.is-ok { color: #15803d; } .wb-tk-msg.is-error { color: #b91c1c; }
.wb-tk-done { text-align: center; padding: 10px 0; }
.wb-tk-done strong { display: block; font-size: 1.1rem; margin-bottom: 6px; }
.wb-tk-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.wb-tk-item { width: 100%; text-align: left; display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: space-between; border: 1px solid var(--wb-border, #e5e7eb); border-radius: 12px; padding: 12px 14px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.wb-tk-item:hover { border-color: var(--wb-acct-accent, var(--wb-primary, #2563eb)); }
.wb-tk-subject { font-weight: 600; } .wb-tk-meta { font-size: .85rem; color: var(--wb-muted, #6b7280); }
.wb-tk-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--wb-acct-accent, var(--wb-primary, #2563eb)); margin-right: 6px; vertical-align: middle; }
.wb-tk-badge { display: inline-block; border-radius: 999px; padding: 3px 10px; font-size: .78rem; font-weight: 600; background: color-mix(in srgb, #2563eb 12%, transparent); color: #1d4ed8; }
.wb-tk-badge.is-WAITING_ON_CUSTOMER { background: color-mix(in srgb, #d97706 14%, transparent); color: #b45309; }
.wb-tk-badge.is-RESOLVED { background: color-mix(in srgb, #16a34a 14%, transparent); color: #15803d; }
.wb-tk-badge.is-CLOSED { background: color-mix(in srgb, #64748b 14%, transparent); color: #475569; }
.wb-tk-thread { list-style: none; margin: 14px 0; padding: 0; display: grid; gap: 12px; }
.wb-tk-msgitem { border: 1px solid var(--wb-border, #e5e7eb); border-radius: 12px; padding: 12px 14px; }
.wb-tk-msgitem.is-team { background: color-mix(in srgb, var(--wb-acct-accent, var(--wb-primary, #2563eb)) 6%, transparent); }
.wb-tk-from { display: flex; justify-content: space-between; gap: 10px; font-size: .85rem; color: var(--wb-muted, #6b7280); margin-bottom: 6px; }
.wb-tk-from b { color: var(--wb-text, #111827); }
.wb-tk-body { white-space: pre-wrap; line-height: 1.55; margin: 0; }
.wb-tk-files { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.wb-tk-file { border: 1px solid var(--wb-border, #d1d5db); border-radius: 8px; padding: 5px 10px; font: inherit; font-size: .82rem; background: transparent; color: inherit; cursor: pointer; }
.wb-tk-empty { color: var(--wb-muted, #6b7280); font-size: .92rem; margin: 0; }
`;

export function SupportTicketsStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}

type FormProps = {
  heading?: string;
  text?: string;
  submitLabel?: string;
  successHeading?: string;
  successText?: string;
  /** Inside the account page: only for signed-in visitors, so no name/email fields. */
  signedInOnly?: boolean;
};

const FILE_ACCEPT =
  ".jpg,.jpeg,.png,.gif,.webp,.heic,.heif,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.mp4,.m4v,.mov,.webm,.3gp,.mkv,.avi";

/** The "Raise a ticket" form. Guests fill in name and email; signed-in visitors see who they are. */
export function TicketForm({ heading, text, submitLabel, successHeading, successText, signedInOnly }: FormProps) {
  return (
    <form
      className="wb-tkf"
      data-wb-ticket-form={signedInOnly ? "account" : "section"}
      data-wb-tk-done-heading={successHeading || "Ticket received"}
      data-wb-tk-done-text={successText || "We've emailed you a copy. Sign in with the same email to follow it under My tickets."}
      noValidate
    >
      {heading && <h2 className="wb-tk-title">{heading}</h2>}
      {text && <p className="wb-tk-sub">{text}</p>}
      <p className="wb-tkf-who" data-wb-tk-who hidden />
      <div className="wb-tkf-grid" data-wb-tk-fields>
        {!signedInOnly && (
          <>
            <label className="wb-tkf-field" data-wb-tk-guest>
              Your name
              <input name="name" maxLength={120} autoComplete="name" required />
            </label>
            <label className="wb-tkf-field" data-wb-tk-guest>
              Email
              <input name="email" type="email" maxLength={255} autoComplete="email" required />
            </label>
            <label className="wb-tkf-field" data-wb-tk-guest>
              Phone (optional)
              <input name="phone" type="tel" maxLength={32} autoComplete="tel" />
            </label>
          </>
        )}
        <label className="wb-tkf-field" data-wb-tk-category hidden>
          Category
          <select name="categoryId">
            <option value="">Choose…</option>
          </select>
        </label>
        <label className="wb-tkf-field">
          Priority
          <select name="priority" defaultValue="MEDIUM">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </label>
        <label className="wb-tkf-field is-wide">
          Subject
          <input name="subject" maxLength={200} required />
        </label>
        <label className="wb-tkf-field is-wide">
          How can we help?
          <textarea name="message" rows={5} maxLength={10000} required />
        </label>
        <label className="wb-tkf-field is-wide">
          Attachments (optional)
          <input name="files" type="file" multiple accept={FILE_ACCEPT} />
          <span className="wb-tkf-hint">Photos, videos, PDF, Word, Excel or ZIP. Up to 5 files, 15 MB each.</span>
        </label>
        {!signedInOnly && <input name="_wb_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />}
      </div>
      <div className="wb-tk-actions" data-wb-tk-submitrow>
        <button type="submit" className="wb-tk-btn">
          {submitLabel || "Submit ticket"}
        </button>
      </div>
      <p className="wb-tk-msg" role="status" data-wb-tk-msg hidden />
    </form>
  );
}

/**
 * My Tickets in the Support portal: the visitor's tickets, one open ticket with replies, and a new-ticket form.
 * `headStart` replaces the "My tickets" title at the top left (the portal shows who is signed in there).
 */
export function TicketsBox({ headStart }: { headStart?: ReactNode }) {
  return (
    <div className="wb-tk" data-wb-tickets hidden>
      <SupportTicketsStyles />
      <section className="wb-tk-card" id="tickets" aria-label="My tickets">
        <div data-wb-tk-listview>
          <div className="wb-tk-head">
            {headStart ?? (
              <h2 className="wb-tk-title" id="wb-tk-mine-title">
                My tickets
              </h2>
            )}
            <button type="button" className="wb-tk-btn" data-wb-tk-new>
              Raise a ticket
            </button>
          </div>
          <p className="wb-tk-empty" data-wb-tk-none>
            You haven't raised any tickets yet.
          </p>
          <ul className="wb-tk-list" data-wb-tk-list />
        </div>
        <div data-wb-tk-detail hidden>
          <button type="button" className="wb-tk-link" data-wb-tk-back>
            ← All my tickets
          </button>
          <div data-wb-tk-detailbody />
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
      </section>
      <div data-wb-tk-newform hidden>
        <TicketForm heading="Raise a ticket" text="Tell us what you need help with." signedInOnly />
      </div>
    </div>
  );
}
