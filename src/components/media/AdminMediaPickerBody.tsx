import { useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { ChevronLeft, Copy } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { mediaApi, type MediaFile, type MediaKind } from "../../api/media.ts";
import { useMediaClientName } from "../../hooks/use-media-client-name.ts";
import FormAlert from "../ui/FormAlert.tsx";
import MediaClientGrid from "./MediaClientGrid.tsx";
import MediaLibrary from "./MediaLibrary.tsx";

type Props = {
  /** The client whose website or template is being built; the picked file must end up in their library. */
  clientId: string;
  websiteId?: string;
  kind: MediaKind;
  onPick: (file: MediaFile) => void;
};

/**
 * Super Admin's media picker: opens on the client's own library, and "All clients" shows every client as a
 * folder, like the Media page. A file picked from another client is copied into this client's library first
 * (or the copy made last time is reused), and the copy is what gets used.
 */
export default function AdminMediaPickerBody({ clientId, websiteId, kind, onPick }: Props) {
  /** Whose library is open; "" = the client folders. */
  const [browsing, setBrowsing] = useState(clientId);
  const [opened, setOpened] = useState<{ id: string; name: string } | null>(null);
  const [copying, setCopying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const targetName = useMediaClientName(clientId, null);
  const browsingName = useMediaClientName(browsing, opened);
  const otherClient = browsing !== "" && browsing !== clientId;

  async function pick(file: MediaFile) {
    if (file.clientId === clientId) return onPick(file);
    setCopying(true);
    setError(null);
    try {
      onPick(await mediaApi.copyToClient(file.id, { clientId, websiteId }));
    } catch (err) {
      setError(errorMessage(err));
      setCopying(false);
    }
  }

  function open(id: string) {
    setError(null);
    setBrowsing(id);
  }

  return (
    <div className="relative flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {browsing ? (
          <Button size="sm" variant="outline" onPress={() => open("")} isDisabled={copying}>
            <ChevronLeft className="size-4" aria-hidden /> All clients
          </Button>
        ) : (
          clientId && (
            <Button size="sm" variant="outline" onPress={() => open(clientId)}>
              <ChevronLeft className="size-4" aria-hidden /> Back to {targetName ?? "this client"}
            </Button>
          )
        )}
        <p className="text-sm font-medium text-ink">{browsing ? (browsingName ?? "…") : "All clients"}</p>
      </div>

      {(otherClient || !browsing) && (
        <p className="flex items-start gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink-body">
          <Copy className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
          <span>
            A file you pick from another client is copied into {targetName ?? "this client"}'s media library, and the copy
            is used. Picking the same file again uses the same copy.
          </span>
        </p>
      )}
      {error && <FormAlert status="danger">{error}</FormAlert>}

      {browsing ? (
        <MediaLibrary
          key={browsing}
          clientId={browsing}
          // Uploads here are tagged with the website only in its own client's library.
          websiteId={otherClient ? undefined : websiteId}
          onlyKind={kind}
          onPick={(file) => void pick(file)}
          requiresClient
        />
      ) : (
        <MediaClientGrid
          onOpen={(client) => {
            setOpened({ id: client.id, name: client.name });
            open(client.id);
          }}
        />
      )}

      {copying && (
        <div className="absolute inset-0 z-10 grid place-items-center rounded-xl bg-surface/70">
          <div className="flex items-center gap-2 text-sm text-ink">
            <Spinner size="sm" /> Copying to {targetName ?? "this client"}…
          </div>
        </div>
      )}
    </div>
  );
}
