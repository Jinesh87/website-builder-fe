import { useCallback, useEffect, useState } from "react";
import { Button, Chip, Spinner } from "@heroui/react";
import { PartyPopper, Plus } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { festivalsApi, type Festival, type FestivalStatus } from "../../api/festivals.ts";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import RowActionsMenu from "../ui/RowActionsMenu.tsx";
import { formatWhen, fromNow } from "../offers/offer-dates.ts";
import { DECORATIONS, EFFECTS, presetFor } from "./festival-presets.ts";
import FestivalFormModal from "./FestivalFormModal.tsx";

const STATUS: Record<FestivalStatus, { label: string; color: "success" | "accent" | "warning" | "default" }> = {
  live: { label: "Showing now", color: "success" },
  scheduled: { label: "Scheduled", color: "accent" },
  paused: { label: "Paused", color: "warning" },
  ended: { label: "Ended", color: "default" },
};

type Action = "edit" | "pause" | "resume" | "delete";

function timing(festival: Festival): string {
  if (festival.status === "scheduled") return `Goes up ${fromNow(festival.startsAt)}`;
  if (festival.status === "live") return `Comes down ${fromNow(festival.endsAt)}`;
  if (festival.status === "paused") return "Paused";
  return "Taken down automatically";
}

function looks(festival: Festival): string {
  return [
    festival.showGreeting ? "Greeting banner" : null,
    festival.decoration !== "none" ? DECORATIONS.find((item) => item.value === festival.decoration)?.label : null,
    festival.effect !== "none" ? EFFECTS.find((item) => item.value === festival.effect)?.label : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** The website's festival looks: each goes up on its start date and comes down by itself at the end. */
export default function FestivalsPanel({ websiteId }: { websiteId: string }) {
  const [festivals, setFestivals] = useState<Festival[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<Festival | "new" | null>(null);
  const [removing, setRemoving] = useState<Festival | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    festivalsApi(websiteId)
      .list()
      .then(setFestivals)
      .catch((err: unknown) => setError(errorMessage(err)));
  }, [websiteId]);

  useEffect(load, [load]);

  const onAction = async (festival: Festival, action: Action) => {
    if (action === "edit") return setEditing(festival);
    if (action === "delete") return setRemoving(festival);
    setBusyId(festival.id);
    setError(null);
    try {
      await festivalsApi(websiteId).setPaused(festival.id, action === "pause");
      setNotice(action === "pause" ? `"${festival.greeting}" is paused.` : `"${festival.greeting}" is on again.`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await festivalsApi(websiteId).remove(removing.id);
      setNotice(`"${removing.greeting}" is deleted.`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRemoving(null);
    }
  };

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Festival display</h2>
          <p className="mt-1 text-sm text-ink-muted">Greetings, decorations and effects for Onam, Vishu, Christmas and more. They go up and come down on the dates you set.</p>
        </div>
        <Button variant="primary" onPress={() => setEditing("new")}>
          <Plus className="size-4" aria-hidden /> Add festival
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        {notice && <FormAlert status="success">{notice}</FormAlert>}
      </div>

      {festivals === null && !error ? (
        <div className="flex justify-center py-12">
          <Spinner aria-label="Loading festivals" />
        </div>
      ) : festivals && festivals.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-12 text-center">
          <PartyPopper className="size-8 text-ink-muted" aria-hidden />
          <p className="mt-3 font-medium text-ink">No festivals yet</p>
          <p className="mt-1 max-w-md text-sm text-ink-muted">Add Onam, Christmas or any occasion. Pick the dates and your website dresses up by itself, then goes back to normal.</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-xl border border-line">
          {festivals?.map((festival) => {
            const status = STATUS[festival.status];
            const preset = presetFor(festival.occasion);
            return (
              <li key={festival.id} className={`flex flex-wrap items-center gap-4 p-4 ${festival.status === "ended" ? "opacity-70" : ""}`}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full text-lg" style={{ background: festival.color, boxShadow: `inset 0 -3px 0 ${festival.accent}` }} aria-hidden>
                  {preset.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{festival.greeting}</span>
                    <Chip size="sm" color={status.color}>
                      {status.label}
                    </Chip>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span>{preset.label}</span>
                    <span>
                      {formatWhen(festival.startsAt)} → {formatWhen(festival.endsAt)}
                    </span>
                    <span>{looks(festival)}</span>
                    <span className="font-medium text-ink">{timing(festival)}</span>
                  </div>
                </div>
                <RowActionsMenu<Action>
                  ariaLabel={`Actions for ${festival.greeting}`}
                  busy={busyId === festival.id}
                  items={[
                    { id: "edit", label: festival.status === "ended" ? "Edit or run again" : "Edit" },
                    ...(festival.status === "ended" ? [] : festival.paused ? [{ id: "resume" as const, label: "Turn on" }] : [{ id: "pause" as const, label: "Pause" }]),
                    { id: "delete", label: "Delete", danger: true },
                  ]}
                  onAction={(action) => void onAction(festival, action)}
                />
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <FestivalFormModal
          websiteId={websiteId}
          festival={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setNotice(editing === "new" ? `"${saved.greeting}" is added.` : `"${saved.greeting}" is saved.`);
            setEditing(null);
            load();
          }}
        />
      )}
      <ConfirmDialog isOpen={Boolean(removing)} title="Delete this festival?" confirmLabel="Delete" tone="danger" onConfirm={remove} onCancel={() => setRemoving(null)}>
        <p className="text-sm text-ink-muted">"{removing?.greeting}" is removed from your website and from this list. This can't be undone.</p>
      </ConfirmDialog>
    </section>
  );
}
