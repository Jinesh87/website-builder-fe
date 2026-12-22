/**
 * Where and how a multi-language website shows its language button. Mirrored in the backend's
 * site-content.types.ts; the live site's menu itself is built by the backend (live-site-languages.ts).
 */

export const LANGUAGE_BUTTON_POSITIONS = ["auto", "header", "floating-left", "floating-right", "footer", "manual"] as const;
export type LanguageButtonPosition = (typeof LANGUAGE_BUTTON_POSITIONS)[number];

export const LANGUAGE_LABEL_STYLES = ["name", "code"] as const;
/** "name" shows हिन्दी, "code" shows HI. */
export type LanguageLabelStyle = (typeof LANGUAGE_LABEL_STYLES)[number];

/** Site-wide language button, kept on the site header. */
export type LanguageButtonSettings = {
  /** Unset is "auto": in the header on wide screens, floating bottom-left on phones. "manual" shows it only in Language switcher blocks. */
  position?: LanguageButtonPosition;
  label?: LanguageLabelStyle;
  /** Globe icon before the language; unset is on. */
  icon?: boolean;
};

export const LANGUAGE_SWITCHER_VARIANTS = ["dropdown", "inline"] as const;
export type LanguageSwitcherVariant = (typeof LANGUAGE_SWITCHER_VARIANTS)[number];

/** "Language switcher" block: the language menu wherever the owner places it. */
export type LanguageSwitcherData = {
  /** "dropdown" is 🌐 English ▾; "inline" is English | हिन्दी | മലയാളം. */
  variant?: LanguageSwitcherVariant;
  align?: "left" | "center" | "right";
  label?: LanguageLabelStyle;
  icon?: boolean;
  /** Optional small text before the menu, e.g. "Language". */
  heading?: string;
};
