import { request } from "./http.ts";

export type FestivalStatus = "scheduled" | "live" | "ended" | "paused";
export type FestivalEffect = "none" | "petals" | "konna" | "snow" | "confetti" | "stars" | "diyas" | "lanterns" | "hearts" | "balloons" | "fireworks";
export type FestivalDecoration = "none" | "lights" | "marigold" | "bunting" | "stars" | "lanterns";
export type FestivalRibbon = "classic" | "gradient" | "soft" | "dark" | "floating";

/** What the form sends; times are ISO strings, colours #rrggbb. */
export type FestivalInput = {
  occasion: string;
  greeting: string;
  message: string;
  showGreeting: boolean;
  ribbon: FestivalRibbon;
  effect: FestivalEffect;
  decoration: FestivalDecoration;
  color: string;
  accent: string;
  startsAt: string;
  endsAt: string;
  paused: boolean;
};

export type Festival = Omit<FestivalInput, "message"> & {
  id: string;
  message: string | null;
  status: FestivalStatus;
  updatedAt: string;
};

/** The look the form preview needs. */
export type FestivalPreviewInput = Pick<FestivalInput, "greeting" | "message" | "showGreeting" | "ribbon" | "effect" | "decoration" | "color" | "accent">;

export function festivalsApi(websiteId: string) {
  const base = `/websites/${websiteId}/festivals`;
  return {
    list: () => request<{ festivals: Festival[] }>(base).then((data) => data.festivals),
    create: (input: FestivalInput) => request<{ festival: Festival }>(base, { method: "POST", body: input }).then((data) => data.festival),
    update: (id: string, input: FestivalInput) =>
      request<{ festival: Festival }>(`${base}/${id}`, { method: "PUT", body: input }).then((data) => data.festival),
    setPaused: (id: string, paused: boolean) =>
      request<{ festival: Festival }>(`${base}/${id}/paused`, { method: "PATCH", body: { paused } }).then((data) => data.festival),
    preview: (input: FestivalPreviewInput) => request<{ html: string }>(`${base}/preview`, { method: "POST", body: input }),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),
  };
}
