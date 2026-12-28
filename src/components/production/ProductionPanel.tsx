import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { Link2, Pencil, Plus, ScanLine, Search, Upload } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { productionApi, type ProductionJob, type ProductionRelease } from "../../api/production.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import ConnectSketchUpDialog from "./ConnectSketchUpDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import ReleaseRow from "./ReleaseRow.tsx";
import TextEditDialog from "./TextEditDialog.tsx";
import UploadReleaseDialog from "./UploadReleaseDialog.tsx";

type Dialog =
  | { kind: "connect" }
  | { kind: "upload"; job: ProductionJob | null }
  | { kind: "label"; job: ProductionJob }
  | { kind: "note"; release: ProductionRelease }
  | { kind: "delete"; release: ProductionRelease }
  | null;

const jobName = (job: ProductionJob) => job.label ?? job.project;

/**
 * Production QR of one website: SketchUp release packages, each at its own secret link on the website's address.
 * The release page prints the panel labels; scanning a label opens that panel. Every revision is kept.
 */
export default function ProductionPanel({ website }: { website: WebsiteDetail }) {
  const api = useMemo(() => productionApi(website.id), [website.id]);
  const siteUrl = getLiveSiteUrl(website.subdomain, website.customDomain);
  const [jobs, setJobs] = useState<ProductionJob[] | null>(null);
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .list()
      .then(setJobs)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [api]);
  useEffect(load, [load]);

  async function run(action: () => Promise<ProductionJob[]>) {
    setBusy(true);
    setError(null);
    try {
      setJobs(await action());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const words = search.trim().toLowerCase();
  const shown = (jobs ?? []).filter((job) =>
    [job.label, job.project, ...job.releases.flatMap((release) => [release.revision, release.note])].join(" ").toLowerCase().includes(words),
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-line bg-surface p-5">
        <div className="min-w-0 max-w-2xl">
          <h2 className="text-base font-semibold text-ink">SketchUp QR</h2>
          <p className="mt-1 text-sm text-ink-body">
            Send panels from SketchUp with our extension. Each upload becomes the next revision with its own secret link on your website.
            Press Print labels to print a QR sticker for every panel. Old revisions stay, so labels already printed keep working.
          </p>
          {!website.publishedAt && <p className="mt-2 text-sm text-amber-800">Publish the website first: links only work on a published website.</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onPress={() => setDialog({ kind: "connect" })}>
            <Link2 className="size-4" aria-hidden /> Connect SketchUp
          </Button>
          <Button variant="outline" onPress={() => setDialog({ kind: "upload", job: null })}>
            <Upload className="size-4" aria-hidden /> Upload zip
          </Button>
        </div>
      </div>

      {error && <FormAlert status="danger">{error}</FormAlert>}
      {notice && <FormAlert status="success">{notice}</FormAlert>}

      {jobs === null ? (
        !error && (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        )
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
          <ScanLine className="mx-auto size-8 text-ink-muted" aria-hidden />
          <p className="mt-3 font-medium text-ink">No releases yet</p>
          <p className="mt-1 text-sm text-ink-muted">Press Connect SketchUp to install the extension, then upload from SketchUp.</p>
        </div>
      ) : (
        <>
          {jobs.length > 3 && (
            <label className="flex max-w-sm items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
              <Search className="size-4 text-ink-muted" aria-hidden />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search jobs, revisions or notes"
                className="min-w-0 flex-1 bg-transparent outline-none"
                aria-label="Search jobs"
              />
            </label>
          )}
          {shown.map((job) => (
            <article key={job.id} className="overflow-hidden rounded-xl border border-line bg-surface">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    {jobName(job)}
                    <button
                      type="button"
                      onClick={() => setDialog({ kind: "label", job })}
                      className="text-ink-muted hover:text-ink"
                      aria-label={`Change the label of ${jobName(job)}`}
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                  </p>
                  <p className="text-xs text-ink-muted">
                    SketchUp project {job.project} · {job.releases.length} {job.releases.length === 1 ? "revision" : "revisions"}
                  </p>
                </div>
                <Button size="sm" variant="outline" onPress={() => setDialog({ kind: "upload", job })}>
                  <Plus className="size-4" aria-hidden /> New revision
                </Button>
              </header>
              <ul className="divide-y divide-line">
                {job.releases.map((release) => (
                  <ReleaseRow
                    key={release.id}
                    release={release}
                    url={`${siteUrl}${release.path}`}
                    busy={busy}
                    onNote={() => setDialog({ kind: "note", release })}
                    onLive={(live) => void run(() => api.updateRelease(release.id, { live }))}
                    onPage={(page) => void run(() => api.updateRelease(release.id, { page }))}
                    onDelete={() => setDialog({ kind: "delete", release })}
                  />
                ))}
              </ul>
            </article>
          ))}
          {!shown.length && <p className="text-sm text-ink-muted">No jobs match “{search}”.</p>}
        </>
      )}

      {dialog?.kind === "connect" && (
        <ConnectSketchUpDialog
          api={api}
          onClose={() => {
            setDialog(null);
            load();
          }}
        />
      )}
      {dialog?.kind === "upload" && (
        <UploadReleaseDialog
          api={api}
          job={dialog.job}
          onClose={() => setDialog(null)}
          onUploaded={(next) => {
            setJobs(next);
            setNotice("Uploaded. Press Print labels on the new revision to print its stickers.");
          }}
        />
      )}
      {dialog?.kind === "label" && (
        <TextEditDialog
          title="Job label"
          label="Label"
          description={`Your own name for the job. Empty shows the SketchUp project name, ${dialog.job.project}. Links don't change.`}
          initial={dialog.job.label ?? ""}
          onClose={() => setDialog(null)}
          onSave={async (label) => setJobs(await api.setLabel(dialog.job.id, label))}
        />
      )}
      {dialog?.kind === "note" && (
        <TextEditDialog
          title={`Note for ${dialog.release.revision}`}
          label="Note"
          description="What this revision is or what changed. Only you see it."
          initial={dialog.release.note ?? ""}
          onClose={() => setDialog(null)}
          onSave={async (note) => setJobs(await api.updateRelease(dialog.release.id, { note }))}
        />
      )}
      <ConfirmDialog
        isOpen={dialog?.kind === "delete"}
        tone="danger"
        title={dialog?.kind === "delete" ? `Delete ${dialog.release.revision}?` : ""}
        confirmLabel="Delete"
        isPending={busy}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          if (dialog?.kind !== "delete") return;
          const id = dialog.release.id;
          setDialog(null);
          void run(() => api.removeRelease(id));
        }}
      >
        <p className="text-sm text-ink-body">Its files are removed for good, and labels printed for it will never open again.</p>
      </ConfirmDialog>
    </section>
  );
}
