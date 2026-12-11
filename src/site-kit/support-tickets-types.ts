/** Content of the support ticket sections ("Raise a ticket", "Track my tickets", Support portal). Values are only ever appended. */

/** The Support portal page (sign in with an emailed code, then My tickets). Same as the backend's SUPPORT_PORTAL_PATH. */
export const SUPPORT_PORTAL_PATH = "/my-tickets";

export const SUPPORT_TICKETS_VARIANTS = ["card", "split", "help-centre", "compact", "banner"] as const;
export type SupportTicketsVariant = (typeof SUPPORT_TICKETS_VARIANTS)[number];

export type SupportTicketsStep = { title: string; text?: string };

/** Split design: the steps shown until the owner writes their own. */
export const DEFAULT_SUPPORT_STEPS: SupportTicketsStep[] = [
  { title: "Raise a ticket", text: "Tell us what's wrong and attach photos, videos or documents." },
  { title: "We reply by email", text: "Our team picks it up and keeps you posted." },
  { title: "Track it any time", text: "Sign in to see every reply under My tickets." },
];

/** "Raise a ticket" form on a page. */
export type SupportTicketsData = {
  /** Look of the section; sections saved before designs existed are "card". */
  variant?: SupportTicketsVariant;
  heading?: string;
  text?: string;
  submitLabel?: string;
  successHeading?: string;
  successText?: string;
  /** Link to My tickets under the form (default on). */
  showMyTicketsLink?: boolean;
  /** Split: the "How it works" list next to the form. */
  stepsHeading?: string;
  steps?: SupportTicketsStep[];
  /** Split: other ways to reach the business, shown under the steps when filled. */
  contactEmail?: string;
  contactPhone?: string;
  hours?: string;
  /** Help centre: line above the category tiles. */
  tilesHeading?: string;
  /** Help centre: the tile that opens the form without a category. */
  otherTileLabel?: string;
};

export const SUPPORT_TRACK_VARIANTS = ["light", "brand"] as const;
export type SupportTrackVariant = (typeof SUPPORT_TRACK_VARIANTS)[number];

/** Slim "Already raised a ticket? Track it" band linking to My tickets. */
export type SupportTrackData = {
  variant?: SupportTrackVariant;
  heading?: string;
  text?: string;
  buttonLabel?: string;
};

export const SUPPORT_PORTAL_VARIANTS = ["classic", "dashboard", "sidebar", "timeline", "minimal"] as const;
export type SupportPortalVariant = (typeof SUPPORT_PORTAL_VARIANTS)[number];

/** States of the portal the owner can show on the editor canvas. */
export const SUPPORT_PORTAL_PREVIEWS = ["signin", "code", "list", "ticket", "new"] as const;
export type SupportPortalPreview = (typeof SUPPORT_PORTAL_PREVIEWS)[number];

/** The Support portal: sign in with an emailed code, then My tickets. Separate from shop accounts. */
export type SupportPortalData = {
  /** Look of the portal; portals saved before designs existed are "classic". */
  variant?: SupportPortalVariant;
  /** Which state the editor canvas shows; visitors always get the real one. */
  preview?: SupportPortalPreview;
  heading?: string;
  text?: string;
  signInHeading?: string;
  signInText?: string;
};
