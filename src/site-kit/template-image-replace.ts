/**
 * Mirrors backend/src/modules/template-images/template-image-refs.ts: a picture is `{ url, alt }`, and the
 * same photo at different sizes (`…?w=1000`, `…?w=1400`) is one picture.
 */
export function pictureId(url: string): string {
  return /^https?:\/\//i.test(url) ? url.split(/[?#]/)[0] : url;
}

function isImageRef(value: unknown): value is { url: string; alt: unknown } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const { url } = value as { url?: unknown };
  if (typeof url !== "string" || url.trim() === "") return false;
  // `{ url, alt }`, or an imported-HTML media slot `{ key, kind: "image", url }`.
  return "alt" in value || (value as { kind?: unknown }).kind === "image";
}

/** A copy of `value` with every picture whose pictureId is in `replacements` pointing at its new url. */
export function replaceImageUrls<T>(value: T, replacements: Readonly<Record<string, string>>): T {
  if (Object.keys(replacements).length === 0) return value;
  const copy = (item: unknown): unknown => {
    if (Array.isArray(item)) return item.map(copy);
    if (typeof item !== "object" || item === null) return item;
    const next = Object.fromEntries(Object.entries(item).map(([key, child]) => [key, copy(child)])) as Record<string, unknown>;
    if (isImageRef(item)) {
      const replacement = replacements[pictureId(item.url)];
      if (replacement) next.url = replacement;
    }
    return next;
  };
  return copy(value) as T;
}
