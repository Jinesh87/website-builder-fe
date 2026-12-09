import { blankOption, type OptionDraft } from "./product-draft.ts";

/**
 * Nakshatra master: the 27 birth stars, in order, as Kerala temples write them.
 * Temple Connect poojas add them as one option in a click instead of typing all 27 for every pooja.
 */
export const NAKSHATRAS = [
  "Ashwathi",
  "Bharani",
  "Karthika",
  "Rohini",
  "Makayiram",
  "Thiruvathira",
  "Punartham",
  "Pooyam",
  "Ayilyam",
  "Makam",
  "Pooram",
  "Uthram",
  "Atham",
  "Chithira",
  "Chothi",
  "Vishakham",
  "Anizham",
  "Thrikketta",
  "Moolam",
  "Pooradam",
  "Uthradam",
  "Thiruvonam",
  "Avittam",
  "Chathayam",
  "Pooruruttathi",
  "Uthrattathi",
  "Revathi",
] as const;

export const BIRTH_STAR_OPTION = "Birth Star (Nakshatra)";

/** Whether an option is already the birth-star option (so the button isn't offered twice). */
export function isBirthStarOption(option: OptionDraft): boolean {
  return /birth\s*star|nakshatra|nakshathra|janma/i.test(option.name);
}

/** The group's options with the birth-star option filled in: reuses an empty option row, else adds one. */
export function withBirthStar(options: OptionDraft[]): OptionDraft[] {
  const star = { name: BIRTH_STAR_OPTION, values: [...NAKSHATRAS] };
  const emptyIndex = options.findIndex((option) => !option.name.trim() && option.values.length === 0);
  if (emptyIndex >= 0) return options.map((option, index) => (index === emptyIndex ? { ...option, ...star } : option));
  return [...options, { ...blankOption(), ...star }];
}
