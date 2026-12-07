/**
 * Phone app (PWA) screens are hidden for now: Search Console comes first.
 * Turn them back on with VITE_PWA_UI=true (the backend PWA support stays in place either way).
 */
export const PWA_UI_ENABLED = import.meta.env.VITE_PWA_UI?.trim() === "true";

/** Temporary: hides the newer chatbot extras until their release (this flag is removed then). */
export const CHATBOT_EXTRAS_ENABLED = false;
