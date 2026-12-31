import { Smartphone } from "lucide-react";
import { withAppAnswer } from "../../../pages/websites/editor/AppField.tsx";
import { useMay } from "../../../auth/use-may.ts";
import { useEditor } from "../editor-context.ts";

/**
 * Asks once, for sites made from a template the Super Admin marked "Offer phone app":
 * "Do you also want this website as a phone app?". The answer is saved in the theme (Theme → Phone app).
 */
export default function AppOfferBar() {
  const { website, draft, editDraft, notify } = useEditor();
  // The owner's choice.
  const { isStaff } = useMay();
  if (isStaff || !website.appReady || draft.theme.app !== undefined) return null;

  const answer = (enabled: boolean) => {
    editDraft((current) => ({ ...current, theme: withAppAnswer(current.theme, enabled) }));
    notify(
      enabled
        ? "Phone app turned on. Set its name and icon in Theme → Phone app, then publish."
        : "OK, no phone app. You can turn it on later in Theme → Phone app.",
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-ed-border bg-ed-accent/10 px-4 py-2 text-ed-sm">
      <Smartphone className="size-4 text-ed-accent" aria-hidden />
      <span className="flex-1">
        <strong>Do you also want this website as a phone app?</strong> Customers can install it on their phone with its own icon.
      </span>
      <button
        type="button"
        onClick={() => answer(true)}
        className="h-7 rounded-ed bg-ed-accent px-3 font-medium text-white hover:bg-ed-accent-hover cursor-pointer"
      >
        Yes, make it an app
      </button>
      <button type="button" onClick={() => answer(false)} className="h-7 rounded-ed border border-ed-border bg-surface px-3 cursor-pointer">
        No
      </button>
    </div>
  );
}
