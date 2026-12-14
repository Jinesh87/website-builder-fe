import { useEffect, useRef } from "react";
import { Button } from "@heroui/react";
import { RotateCcw } from "lucide-react";
import { chatbotApi, type ChatbotSettings } from "../../api/chatbot.ts";
// Voice first: the widget picks up window.WbChatVoice when it mounts.
import "../../features/chat-widget/chat-voice.js";
import "../../features/chat-widget/chat-widget.js";
import type { ChatWidgetConfig, ChatWidgetHandle } from "../../features/chat-widget/chat-widget.js";

/**
 * The real widget, mounted inside a mock page, showing unsaved changes as you type.
 * Messages go to the owner's test chat, which uses the saved settings and knowledge.
 */
export default function ChatbotPreview({
  websiteId,
  settings,
  siteUrl,
}: {
  websiteId: string;
  settings: ChatbotSettings;
  siteUrl: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<ChatWidgetHandle | null>(null);

  const config: ChatWidgetConfig = {
    botName: settings.botName || "Assistant",
    welcomeMessage: settings.welcomeMessage || "Hi! How can I help you today?",
    appearance: settings.appearance,
    basePath: siteUrl,
    ...chatbotApi(websiteId).testUrls(),
    storageKey: `wb-chat-test:${websiteId}`,
  };
  const configKey = JSON.stringify(config);

  useEffect(() => {
    if (!box.current || !window.WbChat) return;
    widget.current = window.WbChat.mount(JSON.parse(configKey) as ChatWidgetConfig, {
      container: box.current,
      credentials: "include",
      open: true,
    });
    return () => {
      widget.current?.destroy();
      widget.current = null;
    };
    // Mounted once per website; later changes go through update() so the test chat survives edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [websiteId]);

  useEffect(() => {
    widget.current?.update(JSON.parse(configKey) as ChatWidgetConfig);
  }, [configKey]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-ink">Live preview</p>
        <Button size="sm" variant="ghost" onPress={() => widget.current?.reset()}>
          <RotateCcw className="size-3.5" aria-hidden />
          Restart chat
        </Button>
      </div>
      <div
        ref={box}
        className="relative h-[620px] overflow-hidden rounded-xl border border-line bg-[linear-gradient(180deg,#f1f5f9,#e2e8f0)]"
      >
        <div className="space-y-3 p-5" aria-hidden>
          <div className="h-3 w-24 rounded bg-white/80" />
          <div className="h-24 rounded-lg bg-white/70" />
          <div className="h-3 w-3/4 rounded bg-white/70" />
          <div className="h-3 w-1/2 rounded bg-white/70" />
        </div>
      </div>
      <p className="text-xs text-ink-muted">
        Test messages use your saved settings and knowledge, and cost connects like visitor chats. Save to try new
        instructions.
      </p>
    </div>
  );
}
