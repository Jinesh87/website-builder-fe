/**
 * Phone app (PWA) screens are hidden for now: Search Console comes first.
 * Turn them back on with VITE_PWA_UI=true (the backend PWA support stays in place either way).
 */
export const PWA_UI_ENABLED = import.meta.env.VITE_PWA_UI?.trim() === "true";

/** Temporary: hides the newer chatbot extras until their release (this flag is removed then). */
export const CHATBOT_EXTRAS_ENABLED = false;

/**
 * Temporary: hides appointment bookings until their release — the owner's Bookings and Settings tabs and the
 * visitor's "Book an appointment / My appointments" on the live account page. Time slots stay as they are.
 * (The backend has the matching APPOINTMENT_BOOKINGS_ENABLED switch for the live site's sign-in pages.)
 */
export const APPOINTMENT_BOOKINGS_ENABLED = false;
