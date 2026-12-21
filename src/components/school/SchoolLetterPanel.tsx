import { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { errorMessage } from "../../api/http.ts";
import { schoolApi, type SchoolLetter } from "../../api/school.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { TextField, areaClass, labelClass } from "../institute/institute-fields.tsx";
import FormAlert from "../ui/FormAlert.tsx";

/** Shop → Admission letter: the words of the letter a parent gets when the admission is confirmed. */
export default function SchoolLetterPanel({ website }: { website: WebsiteDetail }) {
  const [letter, setLetter] = useState<SchoolLetter | null>(null);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function show(next: SchoolLetter) {
    setLetter(next);
    setSaved(JSON.stringify(next));
  }
  useEffect(() => {
    schoolApi(website.id)
      .content()
      .then((reply) => show(reply.content.letter))
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [website.id]);

  if (!letter) return error ? <FormAlert status="danger">{error}</FormAlert> : <Spinner size="sm" />;
  const set = (patch: Partial<SchoolLetter>) => {
    setDone(false);
    setLetter({ ...letter, ...patch });
  };
  const dirty = JSON.stringify(letter) !== saved;

  async function save(next: SchoolLetter) {
    setBusy(true);
    setError(null);
    try {
      show((await schoolApi(website.id).save({ letter: next })).content.letter);
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <section className="space-y-3 rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Admission letter</h2>
        <p className="text-sm text-ink-body">
          When you confirm an admission, the parent can open and print this letter in the Parent Portal. The child, class, parents and
          admission number are filled in by themselves.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Admission number starts with" max={20} value={letter.prefix} onChange={(prefix) => set({ prefix })} placeholder="GIS-ADM-" />
          <TextField label="School address" max={300} value={letter.address} onChange={(address) => set({ address })} />
          <TextField label="Academic year begins" max={60} value={letter.yearStarts} onChange={(yearStarts) => set({ yearStarts })} placeholder="1 June 2027" />
          <TextField label="Orientation day" max={60} value={letter.orientation} onChange={(orientation) => set({ orientation })} placeholder="28 May 2027" />
          <TextField label="Signed by" max={120} value={letter.signatory} onChange={(signatory) => set({ signatory })} />
          <TextField label="Position" max={120} value={letter.role} onChange={(role) => set({ role })} placeholder="Principal" />
        </div>
        <label className={labelClass}>
          Text under the details
          <textarea className={areaClass} maxLength={2000} value={letter.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
      </section>
      {error && <FormAlert status="danger">{error}</FormAlert>}
      {done && !dirty && <FormAlert status="success">Saved.</FormAlert>}
      <Button isDisabled={!dirty || busy} isPending={busy} onPress={() => save(letter)}>
        Save
      </Button>
    </div>
  );
}
