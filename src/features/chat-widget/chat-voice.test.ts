// @vitest-environment happy-dom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ChatWidgetConfig } from "./chat-widget.js";

/** Minimal MediaRecorder: one chunk of audio when stopped. */
class FakeRecorder {
  static isTypeSupported = (type: string) => type === "audio/webm";
  state = "inactive";
  mimeType = "audio/webm";
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  start() {
    this.state = "recording";
  }
  stop() {
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob(["audio"], { type: "audio/webm" }) });
    this.onstop?.();
  }
}

const stopTrack = vi.fn();

beforeAll(async () => {
  Object.assign(window, { MediaRecorder: FakeRecorder });
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop: stopTrack }] }) },
  });
  await import("./chat-voice.js");
  await import("./chat-widget.js");
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
  localStorage.clear();
  vi.restoreAllMocks();
});

const config: ChatWidgetConfig = {
  botName: "Maya",
  welcomeMessage: "Hi!",
  appearance: {
    launcherStyle: "bubble",
    position: "right",
    primaryColor: "#2563eb",
    buttonLabel: "Chat",
    subtitle: "",
    avatarUrl: "",
    suggestions: [],
    hideOnMobile: false,
    voiceInput: true,
  },
  basePath: "/live/acme",
  messageUrl: "/live/acme/_wb/chat/message",
  historyUrl: "/live/acme/_wb/chat/history",
  voiceUrl: "/live/acme/_wb/chat/voice",
  storageKey: "wb-chat:voice-test",
};

const shadow = () => document.querySelector("[data-wb-chat]")!.shadowRoot!;
const mic = () => shadow().querySelector<HTMLButtonElement>(".mic")!;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

async function speak(seconds: number) {
  mic().click();
  await flush();
  vi.advanceTimersByTime(seconds * 1000);
  mic().click();
  await flush();
  await flush();
}

describe("chat voice messages", () => {
  it("shows the mic only when voice is on and there is a voice URL", () => {
    window.WbChat!.mount(config, {});
    expect(mic().style.display).toBe("");
    document.body.innerHTML = "";
    window.WbChat!.mount({ ...config, voiceUrl: undefined }, {});
    expect(mic().style.display).toBe("none");
    document.body.innerHTML = "";
    window.WbChat!.mount({ ...config, appearance: { ...config.appearance, voiceInput: false } }, {});
    expect(mic().style.display).toBe("none");
  });

  it("puts the spoken words in the message box without sending them", async () => {
    const fetchMock = vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ text: "Do you deliver on Sunday?" }), { status: 200 }));
    window.WbChat!.mount(config, { open: true });
    await speak(3);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/live/acme/_wb/chat/voice");
    expect((init.body as FormData).get("file")).toBeInstanceOf(Blob);
    expect(shadow().querySelector("textarea")!.value).toBe("Do you deliver on Sunday?");
    expect(shadow().querySelectorAll(".msg.me")).toHaveLength(0);
    expect(stopTrack).toHaveBeenCalled();
    expect(shadow().querySelector("form")!.classList.contains("rec")).toBe(false);
  });

  it("ignores a tap that is too short and shows the server's error", async () => {
    const fetchMock = vi
      .spyOn(window, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ error: { message: "We couldn't hear anything." } }), { status: 422 }));
    window.WbChat!.mount(config, { open: true });
    await speak(0.2);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(shadow().querySelector(".msg.err")!.textContent).toContain("too short");
    await speak(2);
    expect(shadow().querySelectorAll(".msg.err")[1].textContent).toBe("We couldn't hear anything.");
  });

  it("warns near the end and stops by itself after 4 minutes", async () => {
    const fetchMock = vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ text: "Hello" }), { status: 200 }));
    window.WbChat!.mount(config, { open: true });
    mic().click();
    await flush();
    vi.advanceTimersByTime(230_000);
    expect(shadow().querySelector(".recbar .rlabel")!.textContent).toBe("Stops in 10s");
    expect(fetchMock).not.toHaveBeenCalled();
    vi.advanceTimersByTime(11_000);
    await flush();
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
