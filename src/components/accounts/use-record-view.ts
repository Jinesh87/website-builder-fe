import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { RECORD_PARAM, type RecordSection } from "./accounts-sections.ts";

/** What a section shows: its list, a form, or one record. */
export type RecordView = { kind: "list" } | { kind: "new" } | { kind: "open"; id: string } | { kind: "edit"; id: string };

/** A section's view. A record named in the address opens once; going back or reloading shows the list. */
export function useRecordView(section: RecordSection) {
  const [searchParams, setSearchParams] = useSearchParams();
  const param = RECORD_PARAM[section];
  const linked = searchParams.get(param);
  const [view, setView] = useState<RecordView>(linked ? { kind: "open", id: linked } : { kind: "list" });

  useEffect(() => {
    if (!linked) return;
    setView({ kind: "open", id: linked });
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.delete(param);
        return params;
      },
      { replace: true },
    );
  }, [linked, param, setSearchParams]);

  return [view, setView] as const;
}

/** Opens a record in another Accounts section, e.g. a customer's invoice. */
export function useOpenRecord() {
  const [, setSearchParams] = useSearchParams();
  return useCallback(
    (section: RecordSection, id: string) =>
      setSearchParams((current) => {
        const params = new URLSearchParams(current);
        params.set("section", section);
        params.set(RECORD_PARAM[section], id);
        return params;
      }),
    [setSearchParams],
  );
}
