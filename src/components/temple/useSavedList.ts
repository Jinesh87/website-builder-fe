import { useEffect, useState } from "react";
import { errorMessage } from "../../api/http.ts";

/** Loads a list, keeps an editable draft of it and saves it back (Temple Connect admin panels). */
export function useSavedList<T>(load: () => Promise<T[]>, save: (list: T[]) => Promise<T[]>, key: string) {
  const [saved, setSaved] = useState<T[] | null>(null);
  const [draft, setDraft] = useState<T[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    load()
      .then((list) => {
        setSaved(list);
        setDraft(list);
      })
      .catch((err: unknown) => setError(errorMessage(err)));
    // load is rebuilt every render; the website id (key) is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(saved);

  function change(list: T[]) {
    setDone(false);
    setDraft(list);
  }

  function edit(index: number, patch: Partial<T>) {
    if (draft) change(draft.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function move(index: number, delta: -1 | 1) {
    if (!draft) return;
    const list = [...draft];
    const [item] = list.splice(index, 1);
    list.splice(index + delta, 0, item!);
    change(list);
  }

  /** Saves this list: for a draft changed just now, which `submit` does not see yet. */
  async function saveList(list: T[] | null) {
    if (!list) return;
    setSaving(true);
    setError(null);
    try {
      const next = await save(list);
      setSaved(next);
      setDraft(next);
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return { draft, saved, dirty, saving, error, done, change, edit, move, saveList, submit: () => saveList(draft), discard: () => change(saved ?? []) };
}
