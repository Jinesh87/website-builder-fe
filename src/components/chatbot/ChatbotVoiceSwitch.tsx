import { Label, Switch } from "@heroui/react";
import type { ChatbotSettings } from "../../api/chatbot.ts";

type Props = {
  value: ChatbotSettings;
  onChange: (patch: Partial<ChatbotSettings>) => void;
};

/** Lets visitors speak to the bot; stored with the widget look so the live widget reads it. */
export default function ChatbotVoiceSwitch({ value, onChange }: Props) {
  const look = value.appearance;
  return (
    <div>
      <Switch
        isSelected={look.voiceInput !== false}
        onChange={(voiceInput) => onChange({ appearance: { ...look, voiceInput } })}
      >
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Label className="text-sm font-medium text-ink">Voice messages</Label>
        </Switch.Content>
      </Switch>
      <p className="mt-1 text-xs text-ink-muted">
        A mic button lets visitors speak instead of type (up to 4 minutes). Their words appear in the message box to check
        before sending. Uses connects, like chat replies.
      </p>
    </div>
  );
}
