import { useState, type FormEvent } from "react";
import { Button } from "@heroui/react";
import { KeyRound } from "lucide-react";
import { authApi } from "../../api/auth.ts";
import { ApiError, errorMessage } from "../../api/http.ts";
import { useAuth } from "../../auth/auth-context.ts";
import { PASSWORD_HINT, validatePassword } from "../../auth/validation.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TextInput from "../ui/TextInput.tsx";

type Feedback = { status: "success" | "danger"; message: string } | null;

/** Signed-in password change (client and staff account pages). */
export default function ChangePasswordSection() {
  const { setSessionUser } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validatePassword(newPassword);
    setError(validationError);
    setFeedback(null);
    if (validationError) return;

    setSaving(true);
    try {
      const { user } = await authApi.changePassword({ newPassword });
      setSessionUser(user);
      setNewPassword("");
      setFeedback({ status: "success", message: "Password changed. Other devices have been signed out." });
    } catch (err) {
      if (err instanceof ApiError) setError(err.fieldErrors().newPassword);
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-line bg-surface p-6 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
          <KeyRound className="size-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Password</h2>
          <p className="text-xs text-ink-muted">Changing it signs you out on every other device.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 flex max-w-md flex-col gap-4">
        <TextInput
          label="New password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          error={error}
          description={PASSWORD_HINT}
          isRequired
        />
        {feedback && <FormAlert status={feedback.status}>{feedback.message}</FormAlert>}
        <div>
          <Button type="submit" isPending={saving}>
            Save password
          </Button>
        </div>
      </form>
    </section>
  );
}
