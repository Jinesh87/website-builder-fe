import { useWebsitePicker } from "./use-website-picker.ts";

/** Browser storage for the last appointments website picked. */
const SELECTED_WEBSITE_KEY = "appointments:selectedWebsiteId";

/** The client's websites that have the appointments feature, and the one chosen in `?website=<id>`. */
export function useAppointmentWebsites() {
  return useWebsitePicker(SELECTED_WEBSITE_KEY, (item) => item.appointmentsFeatureEnabled, "appointments");
}
