import { useEffect, useState } from "react";

/** The editor canvas renders inside an iframe (same origin): look there first, then in this page. */
function findInCanvas(selector: string): HTMLElement | null {
  for (const frame of Array.from(document.querySelectorAll("iframe"))) {
    try {
      const found = frame.contentDocument?.querySelector<HTMLElement>(selector);
      if (found) return found;
    } catch {
      // A cross-origin iframe (embed, video) is not the canvas.
    }
  }
  return document.querySelector<HTMLElement>(selector);
}

export type CanvasImageSize = { width: number; height: number; fit: string };

/**
 * The size one imported image is shown at on the editor canvas (layout px, so the canvas zoom
 * doesn't change it). Re-measured when the image or the page layout changes size.
 */
export function useCanvasImageSize(sectionId: string | undefined, mediaKey: string): CanvasImageSize | null {
  const [size, setSize] = useState<CanvasImageSize | null>(null);

  useEffect(() => {
    if (!sectionId || typeof document === "undefined") return;
    let observer: ResizeObserver | null = null;
    let observed: HTMLElement | null = null;

    const measure = () => {
      const img = findInCanvas(`[data-section-id="${CSS.escape(sectionId)}"] [data-wb-media-key="${CSS.escape(mediaKey)}"]`);
      if (img !== observed) {
        observer?.disconnect();
        observed = img;
        if (img && typeof ResizeObserver !== "undefined") {
          observer = new ResizeObserver(measure);
          observer.observe(img);
        }
      }
      // The space the image fills on the page and how it fills it (cover crops, contain fits whole).
      const fit = img ? (img.ownerDocument.defaultView ?? window).getComputedStyle(img).objectFit || "fill" : "fill";
      const next = img && img.offsetWidth > 0 ? { width: img.offsetWidth, height: img.offsetHeight, fit } : null;
      setSize((prev) => (prev?.width === next?.width && prev?.height === next?.height && prev?.fit === next?.fit ? prev : next));
    };

    measure();
    // The canvas can re-render the section (new image, device switch), so look again now and then.
    const timer = window.setInterval(measure, 1500);
    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
    };
  }, [sectionId, mediaKey]);

  return size;
}

/** "1040 × 800 px" — about 2× the shown size, so the photo stays sharp on retina screens (like the other templates). */
export function recommendedUploadSize(size: CanvasImageSize): string {
  return `${size.width * 2} × ${size.height * 2} px`;
}
