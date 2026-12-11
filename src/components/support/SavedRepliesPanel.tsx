import { useState } from "react";
import { Button, toast } from "@heroui/react";
import { MessageSquareText, Plus } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { supportApi, type SavedReply } from "../../api/support.ts";
import CommonModal from "../ui/AppModal.tsx";
import ConfirmDialog from "../ui/ConfirmDialog.tsx";
import FormAlert from "../ui/FormAlert.tsx";
import RowActionsMenu from "../ui/RowActionsMenu.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";

type Props = { replies: SavedReply[]; onChange: (replies: SavedReply[]) => void };

/** Ready-made answers the team inserts into replies. {name} becomes the customer's first name. */
export default function SavedRepliesPanel({ replies, onChange }: Props) {
  const [editing, setEditing] = useState<SavedReply | "new" | null>(null);
  const [removing, setRemoving] = useState<SavedReply | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function confirmRemove() {
    if (!removing) return;
    try {
      await supportApi.removeSavedReply(removing.id);
      onChange(replies.filter((reply) => reply.id !== removing.id));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-ink-body">
          Answers you send often. Your team picks them from "Insert saved reply" when replying. Write <code>{"{name}"}</code> for the
          customer's first name.
        </p>
        <Button onPress={() => setEditing("new")}>
          <Plus className="size-4" aria-hidden />
          New saved reply
        </Button>
      </div>
      {error && (
        <div className="mt-4 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}
      <section className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {replies.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <MessageSquareText className="mx-auto size-8 text-ink-muted" aria-hidden />
            <p className="mt-3 font-medium text-ink">No saved replies yet</p>
          </div>
        ) : (
          replies.map((reply) => (
            <div key={reply.id} className="flex items-start justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <p className="font-medium text-ink">{reply.title}</p>
                <p className="mt-1 line-clamp-2 text-sm whitespace-pre-wrap text-ink-muted">{reply.body}</p>
              </div>
              <RowActionsMenu
                ariaLabel={`Actions for ${reply.title}`}
                items={[
                  { id: "edit", label: "Edit" },
                  { id: "remove", label: "Delete", danger: true },
                ]}
                onAction={(action) => (action === "edit" ? setEditing(reply) : setRemoving(reply))}
              />
            </div>
          ))
        )}
      </section>

      {editing && (
        <SavedReplyModal
          reply={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            const exists = replies.some((reply) => reply.id === saved.id);
            onChange(exists ? replies.map((reply) => (reply.id === saved.id ? saved : reply)) : [...replies, saved]);
            setEditing(null);
            toast.success("Saved");
          }}
        />
      )}
      <ConfirmDialog
        isOpen={removing !== null}
        title="Delete saved reply?"
        confirmLabel="Delete"
        tone="danger"
        onConfirm={confirmRemove}
        onCancel={() => setRemoving(null)}
      >
        "{removing?.title}" will be removed for your whole team.
      </ConfirmDialog>
    </div>
  );
}

function SavedReplyModal({ reply, onClose, onSaved }: { reply?: SavedReply; onClose: () => void; onSaved: (reply: SavedReply) => void }) {
  const [title, setTitle] = useState(reply?.title ?? "");
  const [body, setBody] = useState(reply?.body ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const input = { title: title.trim(), body: body.trim() };
      onSaved(reply ? await supportApi.updateSavedReply(reply.id, input) : await supportApi.addSavedReply(input));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <CommonModal
      isOpen
      onClose={onClose}
      size="lg"
      title={reply ? "Edit saved reply" : "New saved reply"}
      primaryAction={{ label: "Save", onPress: save, isPending: saving, isDisabled: !title.trim() || !body.trim() || saving }}
      secondaryAction={{ label: "Cancel", onPress: onClose }}
    >
      <div className="space-y-4">
        {error && <FormAlert status="danger">{error}</FormAlert>}
        <TextInput label="Title" name="saved-reply-title" value={title} onChange={setTitle} isRequired autoFocus />
        <TextAreaInput label="Reply" name="saved-reply-body" value={body} onChange={setBody} rows={8} isRequired description="{name} becomes the customer's first name." />
      </div>
    </CommonModal>
  );
}
