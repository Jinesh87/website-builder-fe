/** The "Booking calendar" section: open appointment times for every visitor; sign-in only to book. */
export const BOOKING_VARIANTS = ["split", "stacked"] as const;
export type BookingVariant = (typeof BOOKING_VARIANTS)[number];

export type BookingData = {
  /** split: calendar beside the times. stacked: calendar above the times, narrower. */
  variant?: BookingVariant;
  heading?: string;
  text?: string;
  /** Link to the visitor's account, where they reschedule or cancel. Empty hides it. */
  myLinkLabel?: string;
};
