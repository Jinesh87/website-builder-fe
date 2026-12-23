import { ImportedHtmlBlock } from "../sections/ImportedHtmlSection.tsx";
import { parseRichText } from "../rich-text.tsx";
import { useState, type CSSProperties, type FormEvent } from "react";
import { safeHref } from "../links.ts";
import { SiteBrand } from "./SiteHeader.tsx";
import { EmailLink, PaymentIconsBar, PhoneLink, SiteIcon, SiteLink, SocialIcon } from "../primitives.tsx";
import { BRAND_ICON_PREFIX, BRAND_ICONS } from "../brand-icons.ts";
import type { FooterData, FooterIconLayout, LinkRef, SectionSettings } from "../types.ts";
import { chromeStyle } from "./chrome.ts";
import FloatingContact from "./FloatingContact.tsx";
import { newsletterFormProps } from "../newsletter-signup.ts";

/** Brand guessed from a social link's name or URL (e.g. "WhatsApp", wa.me/...). */
export function guessBrandIcon(link: LinkRef): string | undefined {
  const text = `${link.label ?? ""} ${link.href ?? ""}`.toLowerCase();
  if (/wa\.me|whatsapp/.test(text)) return `${BRAND_ICON_PREFIX}whatsapp`;
  const key = Object.keys(BRAND_ICONS).find((name) => name.length > 2 && text.includes(name));
  return key ? `${BRAND_ICON_PREFIX}${key}` : undefined;
}

/** The icon picked in the editor wins; otherwise a brand guessed from the name / URL. */
function SocialLinkIcon({ link }: { link: LinkRef }) {
  if (link.iconImage?.url || link.icon) {
    return <span className="wb-social-icon"><SiteIcon name={link.icon || undefined} image={link.iconImage} inline size={15} /></span>;
  }
  const label = (link.label ?? "").toLowerCase();
  // Names the classic footer icons already know keep their look on existing sites.
  if (label === "x" || /facebook|fb|twitter|x\.com|insta|pin|youtube|yt|linkedin|github/.test(label)) {
    return <SocialIcon platform={link.label} />;
  }
  const brand = guessBrandIcon(link);
  if (brand) return <span className="wb-social-icon"><SiteIcon name={brand} inline size={15} /></span>;
  return <SocialIcon platform={link.label} />;
}

const isIconOnlyLink = (link: LinkRef) => Boolean(link.iconOnly && (link.icon || link.iconImage?.url));

/**
 * Splits a column's links into runs, so back-to-back icon-only links can share one row.
 * With the column's "stack" layout every link keeps its own line.
 */
export function groupColumnLinks(links: LinkRef[], layout: FooterIconLayout = "row"): LinkRef[][] {
  const groups: LinkRef[][] = [];
  for (const link of links) {
    const last = groups[groups.length - 1];
    if (layout !== "stack" && last && isIconOnlyLink(link) && isIconOnlyLink(last[0]!)) last.push(link);
    else groups.push([link]);
  }
  return groups;
}

/** A footer column's links: text links one per line, icon-only links side by side (unless stacked). */
function FooterColumnLinks({ column }: { column: FooterData["columns"][number] }) {
  const stack = column.iconLayout === "stack";
  return (
    <ul>
      {groupColumnLinks(column.links, column.iconLayout).map((group) =>
        !stack && isIconOnlyLink(group[0]!) ? (
          <li key={group.map((link) => `${link.label}-${link.href}`).join("|")} className="wb-footer-icon-row">
            {group.map((link) => (
              <SiteLink key={`${link.label}-${link.href}`} link={link} className="wb-muted" />
            ))}
          </li>
        ) : (
          <li key={`${group[0]!.label}-${group[0]!.href}`}>
            <SiteLink link={group[0]!} className="wb-muted" />
          </li>
        ),
      )}
    </ul>
  );
}

function SocialCircleLinks({ social }: { social: LinkRef[] }) {
  if (!social || social.length === 0) return null;
  return (
    <div className="wb-social" aria-label="Social links">
      {social.map((link) => (
        <a
          key={`${link.label}-${link.href}`}
          href={safeHref(link.href)}
          className="wb-social-circle-btn"
          title={link.label}
          target="_blank"
          rel="noopener noreferrer"
        >
          <SocialLinkIcon link={link} />
        </a>
      ))}
    </div>
  );
}

function ContactBlock({ contact }: { contact: NonNullable<FooterData["contact"]> }) {
  const hasDetails = contact.email || contact.phone || contact.address || contact.hours;
  if (!hasDetails) return null;
  return (
    <div className="wb-footer-contact-block">
      {contact.title && <h4 className="wb-footer-col-title">{parseRichText(contact.title)}</h4>}
      {contact.address && <div className="wb-footer-contact-item">{contact.address}</div>}
      {contact.phone && (
        <div className="wb-footer-contact-item">
          <span>Call Us Now:</span>
          <PhoneLink value={contact.phone} />
        </div>
      )}
      {contact.email && (
        <div className="wb-footer-contact-item">
          <span>Email:</span>
          <EmailLink value={contact.email} />
        </div>
      )}
      {contact.hours && <div className="wb-footer-contact-item wb-muted">{contact.hours}</div>}
    </div>
  );
}

function NewsletterBox({
  newsletter,
}: {
  newsletter?: FooterData["newsletter"];
}) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  if (!newsletter?.enabled && !newsletter?.title) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
    }
  }

  return (
    <div className="wb-newsletter-box">
      {newsletter.title && <h4 className="wb-footer-col-title">{parseRichText(newsletter.title)}</h4>}
      {newsletter.description && <p className="wb-muted">{parseRichText(newsletter.description)}</p>}
      {subscribed ? (
        <p className="text-xs font-semibold text-emerald-500">Thank you for subscribing!</p>
      ) : (
        <form onSubmit={handleSubmit} className="wb-newsletter-form" {...newsletterFormProps("footer")}>
          <input
            type="email"
            name="email"
            aria-label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={newsletter.placeholder || "Enter email address"}
            required
            className="wb-newsletter-input"
          />
          <button type="submit" className="wb-newsletter-btn">
            {newsletter.buttonText || "Subscribe"}
          </button>
        </form>
      )}
    </div>
  );
}

function CtaBanner({ banner }: { banner?: FooterData["ctaBanner"] }) {
  if (!banner?.enabled || (!banner.heading && !banner.primaryCta)) return null;
  return (
    <div className="wb-footer-cta-card">
      <div>
        {banner.heading && <h3>{parseRichText(banner.heading)}</h3>}
        {banner.subheading && <p className="wb-muted">{parseRichText(banner.subheading)}</p>}
      </div>
      <div className="wb-actions">
        {banner.primaryCta && <SiteLink link={banner.primaryCta} className="wb-btn wb-btn-primary" />}
        {banner.secondaryCta && <SiteLink link={banner.secondaryCta} className="wb-btn wb-btn-secondary" />}
      </div>
    </div>
  );
}

function LegalLinksList({ legalLinks }: { legalLinks?: LinkRef[] }) {
  if (!legalLinks || legalLinks.length === 0) return null;
  return (
    <ul className="wb-legal-links">
      {legalLinks.map((link) => (
        <li key={`${link.label}-${link.href}`}>
          <SiteLink link={link} />
        </li>
      ))}
    </ul>
  );
}

type SiteFooterProps = {
  footer: FooterData;
  settings?: Partial<SectionSettings>;
  /** Id of the footer section ("site-footer" or a page's own "page-footer"); routes imported forms. */
  sectionId?: string;
};

/** The footer plus its Call / WhatsApp buttons pinned to the side (a footer setting, so every page has them). */
export default function SiteFooter(props: SiteFooterProps) {
  if (props.footer.hidden) return null;
  return (
    <>
      <FooterBody {...props} />
      <FloatingContact data={props.footer.floatingContact} />
    </>
  );
}

function FooterBody({ footer, settings, sectionId = "site-footer" }: SiteFooterProps) {
  if (footer.imported?.html) return <ImportedHtmlBlock data={{ ...footer.imported, chrome: "footer" }} sectionId={sectionId} />;

  const chrome = chromeStyle(settings);
  const themeClass = [
    footer.themeMode === "dark" ? "wb-footer-dark" : footer.themeMode === "light" ? "wb-footer-light" : "",
    chrome.className,
  ]
    .filter(Boolean)
    .join(" ");

  const { contact, newsletter, ctaBanner, paymentMethods, legalLinks, menu = [] } = footer;
  const showPayments = paymentMethods?.enabled !== false;
  const paymentList = paymentMethods?.methods ?? ["paypal", "amex", "discover", "mastercard", "visa"];

  // 1. SIMPLE DESIGN
  if (footer.design === "simple") {
    return (
      <footer className={`wb-footer wb-footer-simple ${themeClass}`} style={chrome.style}>
        <div className="wb-container wb-footer-bottom">
          <div className="wb-footer-bottom-left">
            <span className="wb-footer-copyright">{footer.copyright}</span>
            <LegalLinksList legalLinks={legalLinks} />
          </div>
          <SocialCircleLinks social={footer.social} />
        </div>
      </footer>
    );
  }

  // 2. INLINE SINGLE-BAR DESIGN (Logo left, nav links middle, social icons right)
  if (footer.design === "inline") {
    return (
      <footer className={`wb-footer ${themeClass}`} style={chrome.style}>
        <div className="wb-container">
          <CtaBanner banner={ctaBanner} />
          <div className="wb-footer-inline-bar">
            <SiteBrand siteName={footer.siteName} logo={footer.logo} displayMode={footer.logoDisplay} logoHeight={footer.logoHeight ?? footer.logoSize} />
            {menu.length > 0 && (
              <ul className="wb-footer-nav-row">
                {menu.map((item, idx) => (
                  <li key={`${item.label}-${item.href}`}>
                    <SiteLink link={item} className={idx === 0 ? "wb-active-nav" : ""} />
                  </li>
                ))}
              </ul>
            )}
            <SocialCircleLinks social={footer.social} />
          </div>
          <div className="wb-footer-bottom">
            <div className="wb-footer-bottom-left">
              <span className="wb-footer-copyright">{footer.copyright}</span>
              <LegalLinksList legalLinks={legalLinks} />
            </div>
            {showPayments && <PaymentIconsBar methods={paymentList} />}
          </div>
        </div>
      </footer>
    );
  }

  // 3. CENTERED BRAND DESIGN
  if (footer.design === "centered") {
    return (
      <footer className={`wb-footer ${themeClass}`} style={chrome.style}>
        <div className="wb-container">
          <CtaBanner banner={ctaBanner} />
          <div className="wb-footer-centered-wrap">
            <SiteBrand siteName={footer.siteName} logo={footer.logo} displayMode={footer.logoDisplay} logoHeight={footer.logoHeight ?? footer.logoSize} />
            {footer.tagline && <span className="wb-footer-tagline">{parseRichText(footer.tagline)}</span>}
            {menu.length > 0 && (
              <ul className="wb-footer-nav-row justify-center">
                {menu.map((item, idx) => (
                  <li key={`${item.label}-${item.href}`}>
                    <SiteLink link={item} className={idx === 0 ? "wb-active-nav" : ""} />
                  </li>
                ))}
              </ul>
            )}
            <SocialCircleLinks social={footer.social} />
            {contact && (contact.address || contact.phone || contact.email) && (
              <div className="wb-muted text-xs flex flex-wrap justify-center gap-x-4 gap-y-1">
                {contact.address && <span>{contact.address}</span>}
                {contact.phone && <span>Call: <PhoneLink value={contact.phone} /></span>}
                {contact.email && <span>Email: <EmailLink value={contact.email} /></span>}
              </div>
            )}
          </div>
          <div className="wb-footer-bottom justify-center flex-col sm:flex-row gap-4 text-center">
            <span className="wb-footer-copyright">{footer.copyright}</span>
            <LegalLinksList legalLinks={legalLinks} />
            {showPayments && <PaymentIconsBar methods={paymentList} />}
          </div>
        </div>
      </footer>
    );
  }

  // 4. NEWSLETTER & NAVIGATION DESIGN (Logo/social left, Horizontal links + contact center, Newsletter right)
  if (footer.design === "newsletter") {
    return (
      <footer className={`wb-footer ${themeClass}`} style={chrome.style}>
        <div className="wb-container">
          <CtaBanner banner={ctaBanner} />
          <div className="wb-footer-newsletter-grid">
            <div className="wb-footer-about">
              <SiteBrand siteName={footer.siteName} logo={footer.logo} displayMode={footer.logoDisplay} logoHeight={footer.logoHeight ?? footer.logoSize} />
              {footer.tagline && <span className="wb-footer-tagline">{parseRichText(footer.tagline)}</span>}
              {footer.description && <p className="wb-muted">{parseRichText(footer.description)}</p>}
              <SocialCircleLinks social={footer.social} />
            </div>

            <div className="flex flex-col gap-5">
              {menu.length > 0 && (
                <ul className="wb-footer-nav-row">
                  {menu.map((item, idx) => (
                    <li key={`${item.label}-${item.href}`}>
                      <SiteLink link={item} className={idx === 0 ? "wb-active-nav" : ""} />
                    </li>
                  ))}
                </ul>
              )}
              {contact && <ContactBlock contact={contact} />}
            </div>

            <div className="flex flex-col gap-4">
              <NewsletterBox newsletter={newsletter} />
              {showPayments && <PaymentIconsBar methods={paymentList} />}
            </div>
          </div>

          <div className="wb-footer-bottom">
            <div className="wb-footer-bottom-left">
              <span className="wb-footer-copyright">{footer.copyright}</span>
              <LegalLinksList legalLinks={legalLinks} />
            </div>
            <SocialCircleLinks social={footer.social} />
          </div>
        </div>
      </footer>
    );
  }

  // 5. SPLIT DESIGN (Logo/social left, Nav links middle, Contact + payments right)
  if (footer.design === "split") {
    return (
      <footer className={`wb-footer ${themeClass}`} style={chrome.style}>
        <div className="wb-container">
          <CtaBanner banner={ctaBanner} />
          <div className="wb-footer-split-grid">
            <div className="wb-footer-about">
              <SiteBrand siteName={footer.siteName} logo={footer.logo} displayMode={footer.logoDisplay} logoHeight={footer.logoHeight ?? footer.logoSize} />
              {footer.tagline && <span className="wb-footer-tagline">{parseRichText(footer.tagline)}</span>}
              <SocialCircleLinks social={footer.social} />
              <span className="wb-footer-copyright wb-muted text-xs mt-2">{footer.copyright}</span>
            </div>

            <div>
              {menu.length > 0 && (
                <ul className="wb-footer-nav-row">
                  {menu.map((item, idx) => (
                    <li key={`${item.label}-${item.href}`}>
                      <SiteLink link={item} className={idx === 0 ? "wb-active-nav" : ""} />
                    </li>
                  ))}
                </ul>
              )}
              {footer.columns.length > 0 && (
                <div className="wb-footer-grid mt-6" style={{ "--wb-footer-cols": footer.columns.length } as CSSProperties}>
                  {footer.columns.map((col) => (
                    <div key={col.title} className="wb-footer-col">
                      <h4>{parseRichText(col.title)}</h4>
                      <FooterColumnLinks column={col} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {contact && <ContactBlock contact={contact} />}
              {showPayments && <PaymentIconsBar methods={paymentList} />}
            </div>
          </div>

          <div className="wb-footer-bottom">
            <LegalLinksList legalLinks={legalLinks} />
          </div>
        </div>
      </footer>
    );
  }

  // 6. MEGA / E-COMMERCE FOOTER & 7. CTA-BANNER & 8. STANDARD MULTI-COLUMN
  const isMega = footer.design === "mega";
  const hasContact = Boolean(contact && (contact.email || contact.phone || contact.address || contact.hours));

  return (
    <footer className={`wb-footer ${themeClass}`} style={chrome.style}>
      <div className="wb-container">
        <CtaBanner banner={ctaBanner} />

        <div
          className={isMega ? "wb-footer-mega-grid" : "wb-footer-grid"}
          style={{ "--wb-footer-cols": Math.max(footer.columns.length, 1) } as CSSProperties}
        >
          {/* Brand Col */}
          <div className="wb-footer-about">
            <SiteBrand siteName={footer.siteName} logo={footer.logo} displayMode={footer.logoDisplay} logoHeight={footer.logoHeight ?? footer.logoSize} />
            {footer.tagline && <span className="wb-footer-tagline">{parseRichText(footer.tagline)}</span>}
            {footer.description && <p className="wb-muted">{parseRichText(footer.description)}</p>}
            <SocialCircleLinks social={footer.social} />
          </div>

          {/* Dynamic Link Columns */}
          {footer.columns.map((column) => (
            <div key={column.title} className="wb-footer-col">
              <h4>{parseRichText(column.title)}</h4>
              <FooterColumnLinks column={column} />
            </div>
          ))}

          {/* Contact Col */}
          {hasContact && contact && (
            <div className="wb-footer-col wb-footer-contact-col">
              <h4>{parseRichText(contact.title || "Contact Us")}</h4>
              <ContactBlock contact={contact} />
            </div>
          )}

          {/* Newsletter Box (if enabled and not already top banner) */}
          {isMega && newsletter?.enabled && (
            <div className="wb-footer-col wb-footer-newsletter-col">
              <NewsletterBox newsletter={newsletter} />
            </div>
          )}
        </div>

        {/* Bottom Bar with Copyright & Payment Badges */}
        <div className="wb-footer-bottom">
          <div className="wb-footer-bottom-left">
            <span className="wb-footer-copyright">{footer.copyright}</span>
            <LegalLinksList legalLinks={legalLinks} />
          </div>
          {showPayments && <PaymentIconsBar methods={paymentList} />}
        </div>
      </div>
    </footer>
  );
}
