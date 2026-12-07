import { useState } from "react";
import { Button, Label, Switch } from "@heroui/react";
import { ImagePlus, MessageCircle, Plus, X } from "lucide-react";
import { CHATBOT_LIMITS, type ChatbotSettings } from "../../api/chatbot.ts";
import { CHATBOT_EXTRAS_ENABLED } from "../../config/features.ts";
import type { ChatWidgetAppearance } from "../../features/chat-widget/chat-widget.js";
import MediaPickerDialog from "../media/MediaPickerDialog.tsx";
import TextInput from "../ui/TextInput.tsx";

const STYLES: { value: ChatWidgetAppearance["launcherStyle"]; label: string; hint: string }[] = [
  { value: "bubble", label: "Bubble", hint: "Round button" },
  { value: "pill", label: "Pill", hint: "Icon and label" },
  { value: "bar", label: "Card", hint: "Label and subtitle" },
  { value: "minimal", label: "Minimal", hint: "Outlined circle" },
];

const SWATCHES = ["#2563eb", "#0f766e", "#16a34a", "#9333ea", "#db2777", "#ea580c", "#111827"];

type Props = {
  value: ChatbotSettings;
  onChange: (patch: Partial<ChatbotSettings>) => void;
  clientId: string;
  websiteId: string;
};

/** Launcher style, colour, corner, avatar, labels and suggested questions. */
export default function ChatbotLookForm({ value, onChange, clientId, websiteId }: Props) {
  const look = value.appearance;
  const [picking, setPicking] = useState(false);
  const set = (patch: Partial<ChatWidgetAppearance>) => onChange({ appearance: { ...look, ...patch } });

  function setSuggestion(index: number, text: string) {
    set({ suggestions: look.suggestions.map((item, at) => (at === index ? text : item)) });
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-ink">Chat button</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STYLES.map((style) => {
            const active = look.launcherStyle === style.value;
            return (
              <button
                key={style.value}
                type="button"
                aria-pressed={active}
                onClick={() => set({ launcherStyle: style.value })}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  active ? "border-ed-accent bg-ed-accent/5 ring-2 ring-ed-accent/15" : "border-line hover:border-ed-border-strong"
                }`}
              >
                <span className="block text-sm font-medium text-ink">{style.label}</span>
                <span className="block text-xs text-ink-muted">{style.hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-1 block text-sm font-medium text-ink">Colour</span>
          <div className="flex flex-wrap items-center gap-2">
            {SWATCHES.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Use ${color}`}
                aria-pressed={look.primaryColor.toLowerCase() === color}
                onClick={() => set({ primaryColor: color })}
                className={`size-7 rounded-full border-2 ${look.primaryColor.toLowerCase() === color ? "border-ink" : "border-white shadow"}`}
                style={{ background: color }}
              />
            ))}
            <input
              type="color"
              aria-label="Custom colour"
              value={look.primaryColor}
              onChange={(event) => set({ primaryColor: event.target.value })}
              className="size-8 cursor-pointer rounded border border-line bg-transparent"
            />
          </div>
        </div>
        <div>
          <span className="mb-1 block text-sm font-medium text-ink">Corner</span>
          <div className="flex gap-2">
            {(["left", "right"] as const).map((position) => (
              <Button
                key={position}
                size="sm"
                variant={look.position === position ? "primary" : "outline"}
                onPress={() => set({ position })}
              >
                Bottom {position}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Button label" name="buttonLabel" value={look.buttonLabel} onChange={(buttonLabel) => set({ buttonLabel })} />
        <TextInput label="Subtitle" name="subtitle" value={look.subtitle} onChange={(subtitle) => set({ subtitle })} />
      </div>

      {CHATBOT_EXTRAS_ENABLED && (
        <>
          <div>
            <span className="mb-1 block text-sm font-medium text-ink">Assistant photo</span>
            <div className="flex items-center gap-3">
              <span className="flex size-12 items-center justify-center overflow-hidden rounded-full border border-line bg-canvas">
                {look.avatarUrl ? (
                  <img src={look.avatarUrl} alt="" className="size-full object-cover" />
                ) : (
                  <MessageCircle className="size-5 text-ink-muted" aria-hidden />
                )}
              </span>
              <Button size="sm" variant="outline" onPress={() => setPicking(true)}>
                <ImagePlus className="size-4" aria-hidden />
                {look.avatarUrl ? "Change" : "Choose photo"}
              </Button>
              {look.avatarUrl && (
                <Button size="sm" variant="ghost" onPress={() => set({ avatarUrl: "" })}>
                  Remove
                </Button>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="mb-1 text-sm font-medium text-ink">Suggested questions</legend>
            <p className="mb-2 text-xs text-ink-muted">Shown as buttons before the visitor types. Up to {CHATBOT_LIMITS.suggestions}.</p>
            <div className="space-y-2">
              {look.suggestions.map((text, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={text}
                    maxLength={80}
                    onChange={(event) => setSuggestion(index, event.target.value)}
                    placeholder="e.g. What are your opening hours?"
                    aria-label={`Suggested question ${index + 1}`}
                    className="h-9 flex-1 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink focus:border-ed-accent focus:outline-none focus:ring-2 focus:ring-ed-accent/15"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    aria-label="Remove question"
                    onPress={() => set({ suggestions: look.suggestions.filter((_, at) => at !== index) })}
                  >
                    <X className="size-4" aria-hidden />
                  </Button>
                </div>
              ))}
              {look.suggestions.length < CHATBOT_LIMITS.suggestions && (
                <Button size="sm" variant="outline" onPress={() => set({ suggestions: [...look.suggestions, ""] })}>
                  <Plus className="size-4" aria-hidden />
                  Add question
                </Button>
              )}
            </div>
          </fieldset>

          <Switch isSelected={look.hideOnMobile} onChange={(hideOnMobile) => set({ hideOnMobile })}>
            <Switch.Content>
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Label className="text-sm text-ink">Hide on phones</Label>
            </Switch.Content>
          </Switch>
        </>
      )}

      {picking && (
        <MediaPickerDialog
          clientId={clientId}
          websiteId={websiteId}
          kind="IMAGE"
          onPick={(file) => {
            set({ avatarUrl: file.url });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
