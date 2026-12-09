import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** How long to keep the section in view while the rest of the page is still loading. */
const SETTLE_MS = 1500;

/**
 * Scrolls to the element with this id when the address ends in `#<id>`, once `ready` (the section
 * loads after the page, so the browser's own jump to the hash finds nothing). Content loading above it
 * would push it out of view again, so it is kept in view for a moment, until the visitor scrolls.
 */
export function useScrollToHash(id: string, ready: boolean): void {
  const { hash } = useLocation();
  useEffect(() => {
    if (!ready || hash !== `#${id}`) return;
    const target = document.getElementById(id);
    if (!target) return;
    const jump = () => target.scrollIntoView({ block: "start" });
    jump();
    const observer = new ResizeObserver(jump);
    observer.observe(target.parentElement ?? document.body);
    const stop = () => observer.disconnect();
    const timer = setTimeout(stop, SETTLE_MS);
    window.addEventListener("wheel", stop, { once: true });
    window.addEventListener("touchstart", stop, { once: true });
    return () => {
      stop();
      clearTimeout(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [id, ready, hash]);
}
