import { Checkbox, Label } from "@heroui/react";
import { CHATBOT_LIMITS, type ChatbotSettings, type ChatbotTone } from "../../api/chatbot.ts";
import SelectInput from "../ui/SelectInput.tsx";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";
import ChatbotVoiceSwitch from "./ChatbotVoiceSwitch.tsx";

const TONES: { value: ChatbotTone; label: string }[] = [
  { value: "friendly", label: "Friendly" },
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
];

const LANGUAGES = ["auto", "English", "Hindi", "Malayalam", "Tamil", "Telugu", "Kannada", "Marathi", "Bengali", "Gujarati", "Arabic"];

type Props = {
  value: ChatbotSettings;
  onChange: (patch: Partial<ChatbotSettings>) => void;
  pages: { name: string; slug: string }[];
  errors: Record<string, string>;
};

/** Name, greeting, how the assistant talks, where it shows and the daily cap. */
export default function ChatbotSetupForm({ value, onChange, pages, errors }: Props) {
  const hidden = new Set(value.hiddenOnSlugs);
  const shownCount = pages.filter((page) => !hidden.has(page.slug)).length;
  const somePages = shownCount > 0 && shownCount < pages.length;
  const languages = LANGUAGES.includes(value.language) ? LANGUAGES : [...LANGUAGES, value.language];

  function toggleSlug(slug: string, show: boolean) {
    const next = new Set(hidden);
    if (show) next.delete(slug);
    else next.add(slug);
    onChange({ hiddenOnSlugs: [...next] });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Assistant name"
          name="botName"
          value={value.botName}
          onChange={(botName) => onChange({ botName })}
          error={errors.botName}
          isRequired
        />
        <SelectInput label="Tone" value={value.tone} onChange={(tone) => onChange({ tone })} options={TONES} />
      </div>
      <TextAreaInput
        label="Welcome message"
        name="welcomeMessage"
        rows={2}
        value={value.welcomeMessage}
        onChange={(welcomeMessage) => onChange({ welcomeMessage })}
        error={errors.welcomeMessage}
        isRequired
      />
      <SelectInput
        label="Reply language"
        value={value.language}
        onChange={(language) => onChange({ language })}
        options={languages.map((language) => ({ value: language, label: language === "auto" ? "Same as the visitor" : language }))}
      />
      <TextAreaInput
        label="Extra instructions"
        name="instructions"
        rows={4}
        value={value.instructions}
        onChange={(instructions) => onChange({ instructions })}
        placeholder="e.g. Always mention we offer free home delivery in Kochi. Suggest booking a visit for custom orders."
        description="How the assistant should behave. Facts and prices go in Knowledge."
        error={errors.instructions}
      />
      <TextInput
        label="Daily message limit"
        name="dailyMessageLimit"
        value={String(value.dailyMessageLimit)}
        onChange={(text) => onChange({ dailyMessageLimit: Number(text.replace(/\D/g, "")) || 0 })}
        description={`Visitor messages a day before the chat says it's busy (${CHATBOT_LIMITS.dailyMin}–${CHATBOT_LIMITS.dailyMax.toLocaleString()}). Keeps your connects safe.`}
        error={errors.dailyMessageLimit}
      />
      <ChatbotVoiceSwitch value={value} onChange={onChange} />
      {pages.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Show the chat on</legend>
          <Checkbox
            isSelected={shownCount === pages.length}
            isIndeterminate={somePages}
            onChange={(all) => onChange({ hiddenOnSlugs: all ? [] : pages.map((page) => page.slug) })}
            className="mb-2"
          >
            <Checkbox.Content>
              {/* HeroUI draws the "some pages" dash in white on an empty box; fill the box so it shows. */}
              <Checkbox.Control className={somePages ? "!border-ed-accent !bg-ed-accent" : undefined}>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Label className="text-sm font-medium text-ink">All pages</Label>
            </Checkbox.Content>
          </Checkbox>
          <div className="grid gap-2 border-t border-line pt-2 sm:grid-cols-2">
            {pages.map((page) => (
              <Checkbox key={page.slug} isSelected={!hidden.has(page.slug)} onChange={(show) => toggleSlug(page.slug, show)}>
                <Checkbox.Content>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                  <Label className="text-sm text-ink">
                    {page.name} <span className="text-ink-muted">{page.slug}</span>
                  </Label>
                </Checkbox.Content>
              </Checkbox>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
