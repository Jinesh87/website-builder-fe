/** Side-effect script: installs window.WbChat (see chat-widget.js). */

export type ChatWidgetAppearance = {
  launcherStyle: "bubble" | "pill" | "bar" | "minimal";
  position: "right" | "left";
  primaryColor: string;
  buttonLabel: string;
  subtitle: string;
  avatarUrl: string;
  suggestions: string[];
  hideOnMobile: boolean;
};

export type ChatWidgetConfig = {
  botName: string;
  welcomeMessage: string;
  appearance: ChatWidgetAppearance;
  basePath: string;
  messageUrl: string;
  historyUrl: string;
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
