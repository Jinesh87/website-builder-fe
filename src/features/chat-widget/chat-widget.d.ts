/** Side-effect script: installs window.WbChat (see chat-widget.js). */

export type ChatWidgetAppearance = {
  launcherStyle: "bubble" | "pill" | "bar" | "minimal";
  /** Bottom corner ("right"/"left") or halfway down that edge ("middle-right"/"middle-left"). */
  position: "right" | "left" | "middle-right" | "middle-left";
  primaryColor: string;
  buttonLabel: string;
  subtitle: string;
  avatarUrl: string;
  suggestions: string[];
  hideOnMobile: boolean;
  /** Mic button for voice messages (shown only when the config also has a voiceUrl). */
  voiceInput: boolean;
};

export type ChatWidgetConfig = {
  botName: string;
  welcomeMessage: string;
  appearance: ChatWidgetAppearance;
  basePath: string;
  messageUrl: string;
  historyUrl: string;
  /** Where recordings go to be turned into text; absent = no mic button. */
  voiceUrl?: string;
  storageKey: string;
};

export type ChatWidgetHandle = {
  update(config: ChatWidgetConfig): void;
  open(): void;
  close(): void;
  reset(): void;
  destroy(): void;
};

declare global {
  interface Window {
    WbChat?: {
      mount(config: ChatWidgetConfig, options?: { container?: HTMLElement; credentials?: RequestCredentials; open?: boolean }): ChatWidgetHandle;
      renderMarkdown(text: string, basePath?: string): string;
    };
  }
}
