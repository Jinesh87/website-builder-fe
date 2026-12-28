import { useEffect } from "react";

/** Loads the given Google fonts into the dashboard, only for `text`'s letters, so previews show them. */
export function useFontPreview(fonts: { family: string; weight: number }[], text: string) {
  const families = [...new Set(fonts.map((font) => `${font.family}:wght@${font.weight}`))].sort();
  const key = families.join("|");
  useEffect(() => {
    if (!key) return;
    const params = key
      .split("|")
      .map((family) => `family=${encodeURIComponent(family).replace(/%20/g, "+").replace(/%3A/g, ":").replace(/%40/g, "@")}`)
      .join("&");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${params}&text=${encodeURIComponent(text)}&display=swap`;
    document.head.appendChild(link);
    return () => link.remove();
  }, [key, text]);
}
