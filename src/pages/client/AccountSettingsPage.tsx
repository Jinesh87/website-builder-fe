import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Chip, Spinner } from "@heroui/react";
import { Check, Info, KeyRound, Mail, UserCog } from "lucide-react";
import { clientAiSettingsApi, type ClientAiSettings } from "../../api/ai-models.ts";
import { authApi } from "../../api/auth.ts";
import { ApiError, errorMessage } from "../../api/http.ts";
import { useAuth } from "../../auth/auth-context.ts";
import { PASSWORD_HINT, validatePassword } from "../../auth/validation.ts";
import ContactDetailsSection from "../../components/account/ContactDetailsSection.tsx";
import OwnAiKeySection from "../../components/account/OwnAiKeySection.tsx";
import AiModelPicker from "../../components/ai/AiModelPicker.tsx";
import AiSparklesIcon from "../../components/icons/AiSparklesIcon.tsx";
import PageHeader from "../../components/app/PageHeader.tsx";
import ClientEmailPanel from "../../components/client/ClientEmailPanel.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";
import TextInput from "../../components/ui/TextInput.tsx";

type Feedback = { status: "success" | "danger"; message: string } | null;
type AccountTab = "general" | "ai" | "email";
const ACCOUNT_TABS: readonly AccountTab[] = ["general", "ai", "email"];

function parseTab(param: string | null): AccountTab {
  return ACCOUNT_TABS.find((tab) => tab === param) ?? "general";
}

export default function AccountSettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: AccountTab = parseTab(tabParam);

  const [settings, setSettings] = useState<ClientAiSettings | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  /** null = follow the platform default. */
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function setTab(tab: AccountTab) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === "general") {
        next.delete("tab");
      } else {
        next.set("tab", tab);
      }
      return next;
    });
  }

  useEffect(() => {
    let cancelled = false;
    clientAiSettingsApi
      .get()
      .then((loaded) => {
        if (cancelled) return;
        setSettings(loaded);
        setSelected(loaded.model);
      })
      .catch((err: unknown) => !cancelled && setLoadError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, []);

  async function save(model: string | null) {
    setSaving(true);
    setFeedback(null);
    try {
      const saved = await clientAiSettingsApi.update(model);
      setSettings(saved);
      setSelected(saved.model);
      setFeedback({ status: "success", message: `AI requests will now use ${saved.effectiveModel}.` });
    } catch (err) {
      setFeedback({ status: "danger", message: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  }

  const defaultModel = settings?.models.find((model) => model.id === settings.defaultModel);
  const usingDefault = selected === null;
  const dirty = settings !== null && selected !== settings.model;

  return (
    <div className="px-6 py-8 sm:px-8 max-w-5xl">
      <PageHeader
        title="Account settings"
        description={
          activeTab === "general"
            ? "Manage your contact details and account password."
            : activeTab === "ai"
              ? "Choose the AI model used for AI website building and editor copilot."
              : "Configure how contact forms on your published websites send email."
        }
        actions={
          activeTab === "ai" && settings ? (
            <Chip color="success">Active: {settings.effectiveModel}</Chip>
          ) : undefined
        }
      />

      {/* Tabs Bar */}
      <div className="mt-6 flex items-center gap-2 border-b border-line pb-px" role="tablist" aria-label="Account settings tabs">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "general"}
          onClick={() => setTab("general")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-all rounded-t-lg border-b-2 -mb-px cursor-pointer ${
            activeTab === "general"
              ? "border-brand text-brand bg-brand-soft/40 shadow-xs font-semibold"
              : "border-transparent text-ink-muted hover:text-ink hover:bg-surface/50 font-medium"
          }`}
        >
          <UserCog className="size-4 shrink-0" />
          <span>General</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "ai"}
          onClick={() => setTab("ai")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-all rounded-t-lg border-b-2 -mb-px cursor-pointer ${
            activeTab === "ai"
              ? "border-brand text-brand bg-brand-soft/40 shadow-xs font-semibold"
              : "border-transparent text-ink-muted hover:text-ink hover:bg-surface/50 font-medium"
          }`}
        >
          <AiSparklesIcon className="size-4 shrink-0" variant="glossy" />
          <span>AI Model</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "email"}
          onClick={() => setTab("email")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-all rounded-t-lg border-b-2 -mb-px cursor-pointer ${
            activeTab === "email"
              ? "border-brand text-brand bg-brand-soft/40 shadow-xs font-semibold"
              : "border-transparent text-ink-muted hover:text-ink hover:bg-surface/50 font-medium"
          }`}
        >
          <Mail className="size-4 shrink-0" />
          <span>Email</span>
        </button>
      </div>

      {activeTab === "general" && (
        <>
          <ContactDetailsSection />
          <ChangePasswordSection />
        </>
      )}

      {activeTab === "ai" && (
        <>
          {loadError && (
            <div className="mt-6 max-w-2xl">
              <FormAlert status="danger">{loadError}</FormAlert>
            </div>
          )}

          {!settings && !loadError && (
            <div className="grid place-items-center py-20">
              <Spinner aria-label="Loading AI settings" />
            </div>
          )}

          {settings && (
            <section className="mt-8 rounded-xl border border-line bg-surface p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <AiSparklesIcon className="size-5" variant="glossy" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-ink">AI model</h2>
                  <p className="text-xs text-ink-muted">
                    Used for AI website building and the AI assistant in the editor. Currently using{" "}
                    <span className="font-mono font-medium text-ink">{settings.effectiveModel}</span>.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-ink-body">
                <Info className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
                <div className="space-y-1">
                  <p className="font-semibold text-ink">Cost is different for each model.</p>
                  <p>
                    AI usage is charged per token (small pieces of text sent to and written by the AI). Smarter models charge
                    more per token, and reasoning models also spend extra "thinking" tokens on every request, so the same
                    edit can cost many times more. The ≈× figure is an estimate of the cost of a typical request compared
                    with the cheapest model.
                  </p>
                </div>
              </div>

              {!settings.configured && (
                <div className="mt-4">
                  <FormAlert status="warning">
                    The AI assistant isn't set up on this platform yet. Your choice will apply once it is.
                  </FormAlert>
                </div>
              )}

              <button
                type="button"
                aria-pressed={usingDefault}
                onClick={() => setSelected(null)}
                className={`mt-5 flex w-full items-center justify-between gap-3 rounded-xl border-2 p-4 text-left transition-all cursor-pointer ${
                  usingDefault
                    ? "border-brand bg-brand-soft/40 shadow-sm ring-2 ring-brand/20"
                    : "border-line bg-surface hover:border-ink-muted/50 hover:bg-canvas/40"
                }`}
              >
                <div>
                  <p className={`text-sm font-semibold ${usingDefault ? "text-brand" : "text-ink"}`}>
                    Platform default
                  </p>
                  <p className="text-xs text-ink-body">
                    Use the model chosen by the platform administrator
                    {defaultModel ? ` (${defaultModel.label})` : ` (${settings.defaultModel})`}.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {usingDefault && (
                    <span className="flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
                      <Check className="size-3 stroke-[2.5]" aria-hidden />
                      Selected
                    </span>
                  )}
                  <span
                    className={`grid size-5 place-items-center rounded-full border-2 transition-all ${
                      usingDefault ? "border-brand bg-brand text-white" : "border-line-strong bg-surface"
                    }`}
                    aria-hidden
                  >
                    {usingDefault && <Check className="size-3 stroke-[3]" />}
                  </span>
                </div>
              </button>

              <div className="mt-3">
                <AiModelPicker models={settings.models} value={selected} onChange={setSelected} />
              </div>

              {feedback && (
                <div className="mt-5">
                  <FormAlert status={feedback.status}>{feedback.message}</FormAlert>
                </div>
              )}

              <div className="mt-5 flex items-center gap-3">
                <Button isPending={saving} isDisabled={!dirty} onPress={() => void save(selected)}>
                  Save AI model
                </Button>
                {dirty && (
                  <Button variant="ghost" isDisabled={saving} onPress={() => setSelected(settings.model)}>
                    Discard
                  </Button>
                )}
              </div>
            </section>
          )}
          <OwnAiKeySection />
        </>
      )}

      {activeTab === "email" && <ClientEmailPanel />}
    </div>
  );
}

function ChangePasswordSection() {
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
