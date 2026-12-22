import type { FestivalDecoration, FestivalEffect, FestivalRibbon } from "../../api/festivals.ts";

export type FestivalPreset = {
  occasion: string;
  label: string;
  emoji: string;
  greeting: string;
  message: string;
  effect: FestivalEffect;
  decoration: FestivalDecoration;
  color: string;
  accent: string;
  /** Same dates every year: [month, day] of the first and last day (Indian time). Others use the dates in the form. */
  days?: [[number, number], [number, number]];
};

export const FESTIVAL_PRESETS: FestivalPreset[] = [
  { occasion: "onam", label: "Onam", emoji: "🌼", greeting: "Happy Onam!", message: "Wishing you a joyful harvest season.", effect: "petals", decoration: "marigold", color: "#f5b400", accent: "#15803d" },
  { occasion: "vishu", label: "Vishu", emoji: "🌕", greeting: "Happy Vishu!", message: "May the new year bring prosperity.", effect: "konna", decoration: "marigold", color: "#ca8a04", accent: "#fde047", days: [[4, 13], [4, 15]] },
  { occasion: "christmas", label: "Christmas", emoji: "🎄", greeting: "Merry Christmas!", message: "Season's greetings from all of us.", effect: "snow", decoration: "lights", color: "#b91c1c", accent: "#15803d", days: [[12, 23], [12, 26]] },
  { occasion: "new-year", label: "New Year", emoji: "🎉", greeting: "Happy New Year!", message: "Thank you for being with us this year.", effect: "fireworks", decoration: "stars", color: "#1e1b4b", accent: "#facc15", days: [[12, 31], [1, 2]] },
  { occasion: "diwali", label: "Diwali", emoji: "🪔", greeting: "Happy Diwali!", message: "May the festival of lights brighten your home.", effect: "diyas", decoration: "lights", color: "#7c2d12", accent: "#f59e0b" },
  { occasion: "eid", label: "Eid", emoji: "🌙", greeting: "Eid Mubarak!", message: "Warm wishes to you and your family.", effect: "lanterns", decoration: "lanterns", color: "#065f46", accent: "#fbbf24" },
  { occasion: "pongal", label: "Pongal", emoji: "🌾", greeting: "Happy Pongal!", message: "Wishing you a bountiful harvest.", effect: "petals", decoration: "marigold", color: "#c2410c", accent: "#65a30d", days: [[1, 13], [1, 16]] },
  { occasion: "independence", label: "Independence Day", emoji: "🎆", greeting: "Happy Independence Day!", message: "", effect: "confetti", decoration: "bunting", color: "#ea580c", accent: "#15803d", days: [[8, 14], [8, 16]] },
  { occasion: "republic", label: "Republic Day", emoji: "🏛️", greeting: "Happy Republic Day!", message: "", effect: "confetti", decoration: "bunting", color: "#ea580c", accent: "#15803d", days: [[1, 25], [1, 27]] },
  { occasion: "valentine", label: "Valentine's Day", emoji: "💖", greeting: "Happy Valentine's Day!", message: "Something special for someone special.", effect: "hearts", decoration: "bunting", color: "#be123c", accent: "#fda4af", days: [[2, 13], [2, 15]] },
  { occasion: "custom", label: "Other occasion", emoji: "✨", greeting: "", message: "", effect: "stars", decoration: "lights", color: "#4338ca", accent: "#f59e0b" },
];

export const EFFECTS: { value: FestivalEffect; label: string }[] = [
  { value: "none", label: "No effect" },
  { value: "petals", label: "Falling flower petals" },
  { value: "konna", label: "Falling konna flowers" },
  { value: "snow", label: "Snowfall" },
  { value: "confetti", label: "Confetti" },
  { value: "stars", label: "Twinkling stars" },
  { value: "diyas", label: "Rising diya sparks" },
  { value: "lanterns", label: "Floating lanterns" },
  { value: "hearts", label: "Falling hearts" },
  { value: "balloons", label: "Rising balloons" },
  { value: "fireworks", label: "Fireworks" },
];

export const DECORATIONS: { value: FestivalDecoration; label: string }[] = [
  { value: "none", label: "No decoration" },
  { value: "lights", label: "String lights" },
  { value: "marigold", label: "Marigold & mango-leaf toran" },
  { value: "bunting", label: "Flag bunting" },
  { value: "stars", label: "Hanging stars" },
  { value: "lanterns", label: "Hanging lanterns" },
];

export const RIBBONS: { value: FestivalRibbon; label: string }[] = [
  { value: "classic", label: "Classic band" },
  { value: "gradient", label: "Two-colour blend" },
  { value: "soft", label: "Soft and light" },
  { value: "dark", label: "Dark with glow" },
  { value: "floating", label: "Floating pill" },
];

export function presetFor(occasion: string): FestivalPreset {
  return FESTIVAL_PRESETS.find((preset) => preset.occasion === occasion) ?? FESTIVAL_PRESETS[FESTIVAL_PRESETS.length - 1];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Next dates for a fixed-date festival that hasn't ended yet: start 00:00 to end 23:59, Indian time. */
export function nextDates(preset: FestivalPreset, now = new Date()): { startDate: string; endDate: string } | null {
  if (!preset.days) return null;
  const [[sm, sd], [em, ed]] = preset.days;
  const year = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric" }).format(now));
  for (const y of [year - 1, year, year + 1]) {
    const endYear = em < sm ? y + 1 : y;
    const endsAt = new Date(`${endYear}-${pad(em)}-${pad(ed)}T23:59:00+05:30`);
    if (endsAt.getTime() > now.getTime()) return { startDate: `${y}-${pad(sm)}-${pad(sd)}`, endDate: `${endYear}-${pad(em)}-${pad(ed)}` };
  }
  return null;
}
