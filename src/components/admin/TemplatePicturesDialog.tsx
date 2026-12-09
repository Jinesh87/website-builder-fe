import { useEffect, useMemo, useState } from "react";
import { Button, Modal, Spinner } from "@heroui/react";
import { ImagePlus } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import type { MediaFile } from "../../api/media.ts";
import {
  adminTemplateImagesApi,
  forgetTemplateImageReplacements,
  type TemplateImage,
  type TemplateImages,
} from "../../api/template-images.ts";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import TemplatePicturesPreview from "./TemplatePicturesPreview.tsx";
import {
  isPagePlace,
  pictureFilters,
  previewPageOf,
  snapshotOf,
  undoSteps,
  type PicturesSnapshot,
} from "./template-pictures-session.ts";

type Props = {
  template: { id: string; name: string };
  onClose: () => void;
};

/**
 * Super Admin → Templates → Change pictures: every picture of a built-in template with Replace / Reset.
 * A replacement changes the picture everywhere in the template, for new websites and the gallery;
 * websites already made from it keep theirs. Changes are saved as they're made; Cancel undoes this
 * session's changes. Mount only while open.
 */
export default function TemplatePicturesDialog({ template, onClose }: Props) {
  const api = useMemo(() => adminTemplateImagesApi(template.id), [template.id]);
  const [data, setData] = useState<TemplateImages | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picking, setPicking] = useState<TemplateImage | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // The preview reloads after each change and shows the page of the picture last worked on.
  const [version, setVersion] = useState(0);
  const [previewPage, setPreviewPage] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  /** "" = all pages. */
  const [filter, setFilter] = useState("");
  // The pictures as they were on opening, for Cancel.
  const [snapshot, setSnapshot] = useState<PicturesSnapshot | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .list()
      .then((next) => {
        if (cancelled) return;
        setData(next);
        setSnapshot(snapshotOf(next.images));
      })
      .catch((err: unknown) => !cancelled && setError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function change(image: TemplateImage, action: () => Promise<TemplateImages>) {
    setBusy(image.originalUrl);
    setError(null);
    try {
      setData(await action());
      forgetTemplateImageReplacements();
      setVersion((current) => current + 1);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  function pick(file: MediaFile) {
    const image = picking;
    setPicking(null);
    if (image) void change(image, () => api.replace(image.originalUrl, file.url));
  }

  const replacedCount = data?.images.filter((image) => image.replaced).length ?? 0;
  const filters = useMemo(() => pictureFilters(data?.images ?? []), [data]);
  const shown = data?.images.filter((image) => !filter || image.places.includes(filter)) ?? [];
  const pending = snapshot && data ? undoSteps(snapshot, data.images) : [];

  function focus(image: TemplateImage) {
    setSelected(image.originalUrl);
    const page = previewPageOf(image);
    if (page) setPreviewPage(page);
  }

  function chooseFilter(place: string) {
    setFilter(place);
    if (place && isPagePlace(place)) setPreviewPage(place);
  }

  /** Puts back every picture changed since opening, then closes. */
  async function cancel() {
    if (pending.length === 0) return onClose();
    setCancelling(true);
    setError(null);
    try {
      for (const step of pending) {
        await (step.url ? api.replace(step.originalUrl, step.url) : api.reset(step.originalUrl));
      }
      forgetTemplateImageReplacements();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setData(await api.list().catch(() => data));
      setVersion((current) => current + 1);
      setCancelling(false);
    }
  }

  return (
    <>
      <Modal.Backdrop isOpen onOpenChange={(open) => !open && !cancelling && onClose()}>
        <Modal.Container size="cover" scroll="inside">
          <Modal.Dialog aria-label={`Change pictures of ${template.name}`}>
            <Modal.Header>
              <div>
                <Modal.Heading>Change pictures · {template.name}</Modal.Heading>
                <p className="mt-1 max-w-3xl text-sm text-ink-muted">
                  A new picture is used everywhere this one appears, in new websites and in the gallery; the preview
                  shows it straight away. Websites already made from this template keep their pictures.
                </p>
              </div>
            </Modal.Header>
            <Modal.Body>
              {error && (
                <div className="mb-4">
                  <FormAlert status="danger">{error}</FormAlert>
                </div>
              )}
              {!data && !error && (
                <div className="grid place-items-center py-16">
                  <Spinner aria-label="Loading pictures" />
                </div>
              )}
              {data && data.images.length === 0 && (
                <p className="text-sm text-ink-muted">This template has no pictures.</p>
              )}
              {data && data.images.length > 0 && (
                <div className="grid h-[calc(100vh-15rem)] min-h-[420px] gap-4 lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)]">
                  <div className="flex min-h-0 flex-col gap-2">
                    {filters.length > 1 && (
                      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show pictures of">
                        {["", ...filters].map((place) => (
                          <button
                            key={place || "all"}
                            type="button"
                            aria-pressed={filter === place}
                            onClick={() => chooseFilter(place)}
                            className={`rounded-full border px-2.5 py-1 text-xs ${
                              filter === place
                                ? "border-ed-accent bg-ed-accent/10 font-medium text-ink"
                                : "border-line text-ink-muted hover:text-ink"
                            }`}
                          >
                            {place || "All pages"}
                          </button>
                        ))}
                      </div>
                    )}
                    <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                      {shown.map((image) => (
                        <PictureRow
                          key={image.originalUrl}
                          image={image}
                          selected={selected === image.originalUrl}
                          busy={cancelling ? "" : busy}
                          onSelect={() => focus(image)}
                          onReplace={() => {
                            focus(image);
                            setPicking(image);
                          }}
                          onReset={() => {
                            focus(image);
                            void change(image, () => api.reset(image.originalUrl));
                          }}
                        />
                      ))}
                    </ul>
                  </div>
                  <div className="hidden min-h-0 lg:block">
                    <TemplatePicturesPreview
                      templateId={template.id}
                      version={version}
                      pageName={previewPage}
                      onPageChange={(page) => {
                        setPreviewPage(page);
                        if (filter && page && filters.includes(page)) setFilter(page);
                      }}
                    />
                  </div>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer>
              {replacedCount > 0 && (
                <span className="mr-auto text-sm text-ink-muted">
                  {replacedCount} of {data?.images.length} pictures replaced
                </span>
              )}
              <Button variant="ghost" onPress={() => void cancel()} isDisabled={cancelling || busy !== null}>
                {cancelling ? <Spinner size="sm" /> : null}
                {pending.length > 0
                  ? `Cancel (undo ${pending.length} ${pending.length === 1 ? "change" : "changes"})`
                  : "Cancel"}
              </Button>
              <Button onPress={onClose} isDisabled={cancelling}>
                Done
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
      {picking && data && (
        <MediaPickerDialog clientId={data.mediaClientId} kind="IMAGE" onPick={pick} onClose={() => setPicking(null)} />
      )}
    </>
  );
}

function PictureRow({
  image,
  selected,
  busy,
  onSelect,
  onReplace,
  onReset,
}: {
  image: TemplateImage;
  selected: boolean;
  busy: string | null;
  onSelect: () => void;
  onReplace: () => void;
  onReset: () => void;
}) {
  const empty = !image.url;
  return (
    <li
      className={`flex gap-3 rounded-lg border bg-surface p-2.5 ${selected ? "border-ed-accent ring-2 ring-ed-accent/15" : "border-line"}`}
    >
      <button
        type="button"
        onClick={onSelect}
        title="Show in preview"
        className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-canvas"
      >
        {empty ? (
          <span className="flex flex-col items-center gap-1 text-[11px] text-ink-muted">
            <ImagePlus className="size-5" aria-hidden />
            No picture yet
          </span>
        ) : (
          <img src={image.url} alt={image.alt} className="max-h-full max-w-full object-contain" loading="lazy" />
        )}
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          onClick={onSelect}
          className="truncate text-left text-sm font-medium text-ink"
          title={image.alt}
        >
          {image.product ? `Product: ${image.alt}` : image.alt || "Picture"}
        </button>
        <p className="mt-0.5 line-clamp-2 text-xs text-ink-muted" title={image.places.join(", ")}>
          {image.previewOnly
            ? "Preview product card, on the template preview only; websites made from it don't get it"
            : image.product
              ? "Sample product photo, in Shop → Products of new websites"
              : `${image.spot ? "Empty spot on" : "On"}: ${image.places.join(", ")}`}
        </p>
        {image.replaced && (
          <p className="mt-0.5 text-xs font-medium text-emerald-700">{image.spot ? "Added" : "Replaced"}</p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-1.5">
          <Button size="sm" variant="outline" onPress={onReplace} isDisabled={busy !== null}>
            {busy === image.originalUrl ? <Spinner size="sm" /> : null}
            {empty ? "Add picture" : "Replace"}
          </Button>
          {image.replaced && (
            <Button size="sm" variant="ghost" onPress={onReset} isDisabled={busy !== null}>
              {image.spot ? "Remove" : "Reset"}
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
