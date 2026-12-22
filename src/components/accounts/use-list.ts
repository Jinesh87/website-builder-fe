import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../../api/http.ts";

/** Loads a list page and again whenever `key` changes or `reload` is called. The last answer stays while the next loads. */
export function useList<T>(load: () => Promise<T>, key: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const latest = useRef(load);
  latest.current = load;

  useEffect(() => {
    let cancelled = false;
    latest
      .current()
      .then((next) => {
        if (cancelled) return;
        setData(next);
        setError(null);
      })
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [key, round]);

  const reload = useCallback(() => setRound((current) => current + 1), []);
  return { data, error, reload, setData };
}
