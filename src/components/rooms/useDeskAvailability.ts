import { useEffect, useState } from "react";
import { errorMessage } from "../../api/http.ts";
import type { DeskAvailability, RoomsApi, StayInput } from "../../api/rooms.ts";

/** Free rooms and rates for the stay, fetched a moment after the dates stop changing. */
export function useDeskAvailability(api: RoomsApi, stay: StayInput, exceptBookingId?: string, enabled = true) {
  const [availability, setAvailability] = useState<DeskAvailability | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    if (!stay.checkIn || !stay.checkOut || stay.checkOut <= stay.checkIn) {
      setAvailability(null);
      setError(stay.checkIn && stay.checkOut ? "Check-out must be after check-in." : null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(() => {
      api
        .deskAvailability({ ...stay, ...(exceptBookingId ? { exceptBookingId } : {}) })
        .then((next) => {
          if (cancelled) return;
          setAvailability(next);
          setError(null);
        })
        .catch((err: unknown) => !cancelled && setError(errorMessage(err)))
        .finally(() => !cancelled && setLoading(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [api, stay, exceptBookingId, enabled]);

  return { availability, error, loading };
}
