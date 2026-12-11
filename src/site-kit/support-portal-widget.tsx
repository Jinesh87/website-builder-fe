/**
 * The Support portal on live websites: sign in with an emailed code (no password, separate from shop and
 * appointment accounts), then My tickets. SUPPORT_TICKETS_SCRIPT (setupPortal) runs it.
 */
import { parseRichText } from "./rich-text.tsx";
import { SupportTicketsStyles, TicketsBox } from "./support-tickets-widget.tsx";
import type { SupportPortalData } from "./support-tickets-types.ts";

const CSS = `
.wb-tkp { max-width: 820px; margin: 0 auto; }
.wb-tkp [hidden] { display: none !important; }
.wb-tkp-intro { text-align: center; margin-bottom: 24px; }
.wb-tkp-intro .wb-muted { margin-top: 8px; }
.wb-tkp-signin { max-width: 460px; margin: 0 auto; }
.wb-tkp-signin .wb-tk-title { text-align: center; }
.wb-tkp-signin .wb-tk-sub { text-align: center; }
.wb-tkp-signin .wb-tk-btn { width: 100%; margin-top: 14px; }
.wb-tkp-code input { letter-spacing: .4em; font-size: 1.3rem; text-align: center; }
.wb-tkp-row { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 12px; }
.wb-tkp-who { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; font-size: .92rem; color: var(--wb-muted, #6b7280); }
.wb-tkp-who b { color: var(--wb-text, #111827); }
.wb-tkp-loading { text-align: center; color: var(--wb-muted, #6b7280); }
`;

export const SUPPORT_PORTAL_DEFAULTS: Required<SupportPortalData> = {
  heading: "My tickets",
  text: "Follow your support requests and reply to our team.",
  signInHeading: "Sign in to see your tickets",
  signInText: "Enter the email you used for your ticket. We'll send you a 6-digit code, no password needed.",
};

/** `preview` (editor canvas): the sign-in step, inert. */
export function SupportPortal({ data, preview }: { data: SupportPortalData; preview?: boolean }) {
  const copy = { ...SUPPORT_PORTAL_DEFAULTS, ...Object.fromEntries(Object.entries(data).filter(([, value]) => value)) };
  return (
    <div className="wb-tkp" data-wb-portal>
      <SupportTicketsStyles />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="wb-tkp-intro">
        {copy.heading && <h1 className="wb-heading">{parseRichText(copy.heading)}</h1>}
        {copy.text && <p className="wb-muted">{parseRichText(copy.text)}</p>}
      </div>
      <p className="wb-tkp-loading" data-wb-portal-loading hidden={preview}>
        Loading…
      </p>
      <fieldset disabled={preview} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
        <div className="wb-tkp-signin wb-tk-card" data-wb-portal-signin hidden={!preview}>
          <form data-wb-portal-email noValidate>
            <h2 className="wb-tk-title">{parseRichText(copy.signInHeading)}</h2>
            <p className="wb-tk-sub">{parseRichText(copy.signInText)}</p>
            <label className="wb-tkf-field">
              Email
              <input name="email" type="email" maxLength={255} autoComplete="email" required />
            </label>
            <input name="_wb_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
            <button type="submit" className="wb-tk-btn">
              Email me a code
            </button>
            <p className="wb-tk-msg" role="status" data-wb-portal-msg hidden />
          </form>
          <form className="wb-tkp-code" data-wb-portal-code noValidate hidden>
            <h2 className="wb-tk-title">Check your email</h2>
            <p className="wb-tk-sub">
              We sent a 6-digit code to <b data-wb-portal-sentto />. It works for 10 minutes.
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
      </fieldset>
      <div data-wb-portal-state="member" hidden>
        <TicketsBox
          headStart={
            <span className="wb-tkp-who">
              <span>
                Signed in as <b data-wb-portal-who />
              </span>
              <button type="button" className="wb-tk-link" data-wb-portal-signout>
                Sign out
              </button>
            </span>
          }
        />
      </div>
    </div>
  );
}
