/**
 * Phone app (PWA) screens are hidden for now: Search Console comes first.
 * Turn them back on with VITE_PWA_UI=true (the backend PWA support stays in place either way).
 */
export const PWA_UI_ENABLED = import.meta.env.VITE_PWA_UI?.trim() === "true";

/**
 * Temporary: hides appointment bookings until their release — the owner's Bookings and Settings tabs and the
 * visitor's "Book an appointment / My appointments" on the live account page. Time slots stay as they are.
 * (The backend has the matching APPOINTMENT_BOOKINGS_ENABLED switch for the live site's sign-in pages.)
 */
export const APPOINTMENT_BOOKINGS_ENABLED = false;

/**
 * Temporary (2026-12-09): hides the newsletter quota (Hosting plan "Newsletter emails per month" and the quota
 * note on the Newsletter page) and the Subscribers tab until they're shown again. Remove this switch then.
 */
export const NEWSLETTER_QUOTA_AND_SUBSCRIBERS_UI = false;
