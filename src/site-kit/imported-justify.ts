/** Malayalam, Tamil, Telugu and Kannada: words so long that justified lines open wide gaps between them. */
const LONG_WORDS = /[\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]/g;
const LETTERS = /\p{L}|\p{M}/gu;
const JUSTIFIED_TAG = /<([a-z][a-z0-9]*)\b[^>]*\sstyle="[^"]*text-align:\s*justify[^"]*"[^>]*>/gi;

/** The section's own CSS, when it is the CSS that justifies and the section's words are long. */
export function easeJustifiedCss(css: string, html: string): string {
  return /text-align:\s*justify/i.test(css) && mostlyLongWords(html) ? css.replace(/text-align:\s*justify/gi, "text-align: start") : css;
}

function mostlyLongWords(html: string): boolean {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&[a-z0-9#]+;/gi, " ");
  const long = text.match(LONG_WORDS)?.length ?? 0;
  return long > 0 && long * 2 >= (text.match(LETTERS)?.length ?? 0);
}

/**
 * Draws text the owner set to "Justified" from the left when its words are Malayalam, Tamil, Telugu or Kannada.
 * A translated page shares the English page's alignment, so this is decided per text and nothing stored changes.
 */
export function easeJustifiedText(html: string): string {
  if (!/text-align:\s*justify/i.test(html)) return html;
  return html.replace(JUSTIFIED_TAG, (tag: string, name: string, at: number) => {
    const rest = html.slice(at + tag.length);
    const end = rest.search(new RegExp(`</${name}\\s*>`, "i"));
    if (!mostlyLongWords(end < 0 ? rest : rest.slice(0, end))) return tag;
    return tag.replace(/text-align:\s*justify/gi, "text-align: start");
  });
}
