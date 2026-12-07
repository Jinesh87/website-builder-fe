import { useEffect, useRef, useState } from "react";
import { chatbotApi, type ChatbotSettings } from "../../api/chatbot.ts";
import { CHATBOT_EXTRAS_ENABLED } from "../../config/features.ts";
import "../../features/chat-widget/chat-widget.js";
import type { ChatWidgetConfig } from "../../features/chat-widget/chat-widget.js";

type Props = { websiteId: string; pageSlug: string; siteUrl: string };

/**
 * The website's chat button over the draft preview, as visitors would see it on this page.
 * Uses the saved chatbot settings; shows nothing when the chatbot is off or hidden on the page.
 * Place inside a positioned element that does not scroll.
 */
export default function ChatbotSitePreview({ websiteId, pageSlug, siteUrl }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState<ChatbotSettings | null>(null);

  useEffect(() => {
    let cancelled = false;
    chatbotApi(websiteId)
      .get()
      .then((overview) => !cancelled && setSettings(overview.settings))
      // Not available for this company, or no access: the preview just has no chat button.
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [websiteId]);

  const shown = Boolean(settings?.enabled && !settings.hiddenOnSlugs.includes(pageSlug));

  useEffect(() => {
    if (!shown || !settings || !box.current || !window.WbChat) return;
    const config: ChatWidgetConfig = {
      botName: settings.botName,
      welcomeMessage: settings.welcomeMessage,
      appearance: CHATBOT_EXTRAS_ENABLED ? settings.appearance : { ...settings.appearance, avatarUrl: "", suggestions: [] },
      basePath: siteUrl,
      // Messages go to the owner's test chat; until it's released the preview chat only shows the look.
      ...(CHATBOT_EXTRAS_ENABLED ? chatbotApi(websiteId).testUrls() : { messageUrl: "", historyUrl: "" }),
      storageKey: `wb-chat-test:${websiteId}`,
    };
    const widget = window.WbChat.mount(config, { container: box.current, credentials: "include" });
    // The overlay lets clicks through to the page; only the widget itself takes them.
    box.current.querySelector<HTMLElement>("[data-wb-chat]")?.style.setProperty("pointer-events", "auto");
    return () => widget.destroy();
  }, [shown, settings, siteUrl, websiteId]);

  if (!shown) return null;
  return <div ref={box} className="pointer-events-none absolute inset-0 z-40 overflow-hidden" />;
}
