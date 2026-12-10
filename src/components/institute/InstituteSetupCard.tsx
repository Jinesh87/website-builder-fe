import { Button } from "@heroui/react";
import { GraduationCap } from "lucide-react";
import { useState } from "react";
import { errorMessage } from "../../api/http.ts";
import { instituteApi } from "../../api/institute.ts";
import { websitesApi, type WebsiteDetail } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";

/**
 * Fashion Institute websites made before Courses / Workshops existed: one click adds both sections, the course
 * and workshop pages, and links the existing course fee products.
 */
export default function InstituteSetupCard({ website, onChange }: { website: WebsiteDetail; onChange: (website: WebsiteDetail) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function setUp() {
    setBusy(true);
    setError(null);
    try {
      await instituteApi(website.id).setUp();
      onChange(await websitesApi.get(website.id));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-ed-accent/30 bg-ed-accent/5 p-5">
      <div className="flex flex-wrap items-start gap-4">
        <GraduationCap className="mt-0.5 size-5 shrink-0 text-ed-accent" aria-hidden />
        <div className="min-w-0 flex-1 space-y-1.5 text-sm text-ink-body">
          <h2 className="text-base font-semibold text-ink">Set up Courses &amp; Workshops</h2>
          <p>
            This website was made from the Fashion Institute template before Courses and Workshops were added. Set them up
            to manage every course (its own page, application fee, seat reservation, full fee, seats and batches) and every
            workshop from Shop.
          </p>
          <ul className="list-disc space-y-0.5 pl-5 text-ink-muted">
            <li>The separate course and workshop pages become one course page and one workshop page, filled for each one.</li>
            <li>Your edits on Home, Courses, Workshops and other pages are kept.</li>
            <li>The shared “Application fee” product goes: each course gets its own application fee.</li>
            {website.publishedAt && <li>The website is published again straight away.</li>}
          </ul>
        </div>
        <Button size="sm" onPress={setUp} isPending={busy}>
          Set up now
        </Button>
      </div>
      {error && (
        <div className="mt-3">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
    </section>
  );
}
