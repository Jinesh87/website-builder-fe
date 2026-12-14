// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { ChatWidgetConfig } from "./chat-widget.js";

beforeAll(async () => {
  await import("./chat-widget.js");
});

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
  vi.restoreAllMocks();
});

const config: ChatWidgetConfig = {
  botName: "Maya",
  welcomeMessage: "Hi! Ask me **anything**.",
  appearance: {
    launcherStyle: "pill",
    position: "left",
    primaryColor: "#fde047",
    buttonLabel: "Ask Maya",
    subtitle: "Replies instantly",
    avatarUrl: "",
    suggestions: ["Opening hours?"],
    hideOnMobile: false,
    voiceInput: true,
  },
  basePath: "/live/acme",
  messageUrl: "/live/acme/_wb/chat/message",
  historyUrl: "/live/acme/_wb/chat/history",
  storageKey: "wb-chat:test",
};

const md = (text: string, base?: string) => window.WbChat!.renderMarkdown(text, base);

function shadow(): ShadowRoot {
  return document.querySelector("[data-wb-chat]")!.shadowRoot!;
}

function ndjson(lines: object[]): Response {
  const body = new ReadableStream({
    start(controller) {
      for (const line of lines) controller.enqueue(new TextEncoder().encode(`${JSON.stringify(line)}\n`));
      controller.close();
    },
  });
  return new Response(body, { status: 200, headers: { "Content-Type": "application/x-ndjson" } });
}

describe("renderMarkdown", () => {
  it("escapes HTML the model writes", () => {
    expect(md('<img src=x onerror="alert(1)">')).toBe("<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</p>");
  });

  it("renders bold, lists and paragraphs", () => {
    expect(md("We open **9am**.\n\n- Mon\n- Tue")).toBe("<p>We open <strong>9am</strong>.</p><ul><li>Mon</li><li>Tue</li></ul>");
    expect(md("1. One\n2. Two")).toBe("<ol><li>One</li><li>Two</li></ol>");
  });

  it("links site pages through the base path and opens other sites in a new tab", () => {
    expect(md("See [Contact](/contact)", "/live/acme")).toBe('<p>See <a href="/live/acme/contact">Contact</a></p>');
    expect(md("Visit https://example.com.")).toContain('<a href="https://example.com" target="_blank" rel="noopener noreferrer">');
  });

  it("drops unsafe link targets", () => {
    expect(md("[click](javascript:void0)")).toBe("<p>click</p>");
    expect(md("[x](//evil.test)")).toBe("<p>x</p>");
  });
});

describe("widget", () => {
  it("mounts the launcher with the owner's label, colour and corner", () => {
    window.WbChat!.mount(config);
    const root = shadow();
    const launcher = root.querySelector<HTMLButtonElement>(".launcher")!;
    expect(launcher.className).toContain("l-pill");
    expect(launcher.textContent).toContain("Ask Maya");
    const wrap = root.querySelector<HTMLElement>(".wbc")!;
    expect(wrap.dataset.pos).toBe("left");
    // A light colour gets dark text.
    expect(wrap.style.getPropertyValue("--pt")).toBe("#111827");
  });

  it("puts the chat halfway down the edge for the middle positions, and falls back to bottom right", () => {
    for (const position of ["middle-left", "middle-right"] as const) {
      const widget = window.WbChat!.mount({ ...config, appearance: { ...config.appearance, position } });
      expect(shadow().querySelector<HTMLElement>(".wbc")!.dataset.pos).toBe(position);
      widget.destroy();
    }
    const bad = { ...config.appearance, position: "top" as never };
    window.WbChat!.mount({ ...config, appearance: bad });
    expect(shadow().querySelector<HTMLElement>(".wbc")!.dataset.pos).toBe("right");
  });

  it("shows the welcome and suggestions on open without calling the server", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const widget = window.WbChat!.mount(config);
    widget.open();
    const root = shadow();
    expect(root.querySelector(".msg.bot")!.innerHTML).toContain("<strong>anything</strong>");
    expect(root.querySelector(".chip")!.textContent).toBe("Opening hours?");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("streams a reply and remembers the conversation token", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        ndjson([{ type: "session", token: "tok-1" }, { type: "delta", text: "We open " }, { type: "delta", text: "at **9am**." }, { type: "done" }]),
      );
    const widget = window.WbChat!.mount(config);
    widget.open();
    const root = shadow();
    root.querySelector<HTMLButtonElement>(".chip")!.click();

    await vi.waitFor(() => expect(root.querySelectorAll(".msg.bot")[1]?.innerHTML).toBe("<p>We open at <strong>9am</strong>.</p>"));
    expect(root.querySelector(".msg.me")!.textContent).toBe("Opening hours?");
    expect(root.querySelector(".chip")).toBeNull();
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("/live/acme/_wb/chat/message");
    expect(JSON.parse(String(init!.body))).toMatchObject({ token: null, message: "Opening hours?" });
    await vi.waitFor(() => expect(JSON.parse(localStorage.getItem("wb-chat:test")!).token).toBe("tok-1"));
  });

  it("shows the server's error message", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      ndjson([{ type: "error", code: "BUSY", message: "The chat is busy right now." }]),
    );
    const widget = window.WbChat!.mount(config);
    widget.open();
    const root = shadow();
    const input = root.querySelector("textarea")!;
    input.value = "hello";
    root.querySelector("form")!.dispatchEvent(new Event("submit", { cancelable: true }));
    await vi.waitFor(() => expect(root.querySelector(".msg.err")?.textContent).toBe("The chat is busy right now."));
  });

  it("update() restyles without losing messages", () => {
    const widget = window.WbChat!.mount(config);
    widget.open();
    widget.update({ ...config, botName: "Leo", appearance: { ...config.appearance, launcherStyle: "bubble" } });
    const root = shadow();
    expect(root.querySelector(".who b")!.textContent).toBe("Leo");
    expect(root.querySelector(".launcher")!.className).toContain("l-bubble");
    expect(root.querySelectorAll(".msg").length).toBe(1);
  });
});
