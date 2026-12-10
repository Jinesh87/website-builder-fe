import { Button, Modal } from "@heroui/react";
import { getLiveSiteDomain } from "../../utils/live-url.ts";

export type AddressQuestion =
  /** The name changed: should the address follow it? */
  | { kind: "rename"; name: string; suggested: string }
  /** The address was typed in by hand: confirm the move. */
  | { kind: "move"; to: string };

type Props = {
  question: AddressQuestion;
  current: string;
  /** null = keep the current address. */
  onAnswer: (subdomain: string | null) => void;
  onCancel: () => void;
};

/** Asked on Save in website Settings before the address changes (links to the old address stop working). */
export default function AddressChangeDialog({ question, current, onAnswer, onCancel }: Props) {
  const to = question.kind === "rename" ? question.suggested : question.to;
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onCancel()}>
      <Modal.Container size="md">
        <Modal.Dialog aria-label="Website address">
          <Modal.Header>
            <Modal.Heading>{question.kind === "rename" ? "Change the address too?" : "Change the website address?"}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="space-y-3 text-sm text-ink-body">
            {question.kind === "rename" && (
              <p>
                You renamed the website to <b>{question.name}</b>. Its address is still <b>{getLiveSiteDomain(current)}</b>.
              </p>
            )}
            <p>
              New address: <b>{getLiveSiteDomain(to)}</b>
            </p>
            <p className="text-ink-muted">
              If the address changes, the old one stops working straight away, so links already shared (WhatsApp, Instagram,
              Google) will break.
            </p>
          </Modal.Body>
          <Modal.Footer className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onPress={onCancel}>
              Cancel
            </Button>
            {question.kind === "rename" && (
              <Button variant="outline" onPress={() => onAnswer(null)}>
                No, keep {current}
              </Button>
            )}
            <Button onPress={() => onAnswer(to)}>{question.kind === "rename" ? `Yes, change to ${to}` : "Change address"}</Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
