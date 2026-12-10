import { Button, Modal } from "@heroui/react";
import type { MediaFile, MediaKind } from "../../api/media.ts";
import { useAuth } from "../../auth/auth-context.ts";
import AdminMediaPickerBody from "./AdminMediaPickerBody.tsx";
import MediaLibrary from "./MediaLibrary.tsx";

type MediaPickerDialogProps = {
  clientId: string;
  websiteId?: string;
  kind: MediaKind;
  onPick: (file: MediaFile) => void;
  onClose: () => void;
};

/**
 * Choose an existing file or upload a new one. Mount only while open.
 * Super Admin can also pick from any client's library (copied into this client's library first).
 */
export default function MediaPickerDialog({ clientId, websiteId, kind, onPick, onClose }: MediaPickerDialogProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "SUPER_ADMIN" && Boolean(clientId);
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="cover" scroll="inside">
        <Modal.Dialog aria-label="Media library">
          <Modal.Header>
            <Modal.Heading>Choose {kind === "IMAGE" ? "an image" : "a file"}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            {isAdmin ? (
              <AdminMediaPickerBody clientId={clientId} websiteId={websiteId} kind={kind} onPick={onPick} />
            ) : (
              <MediaLibrary clientId={clientId} websiteId={websiteId} onlyKind={kind} onPick={onPick} />
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline" onPress={onClose}>
              Cancel
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
