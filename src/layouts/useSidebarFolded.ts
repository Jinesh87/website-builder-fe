import { useState } from "react";

const STORAGE_KEY = "wb.sidebar.folded";

function readFolded(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Whether the whole sidebar is folded down to icons, remembered in this browser. */
export function useSidebarFolded() {
  const [folded, setFolded] = useState<boolean>(readFolded);

  function toggle() {
    setFolded((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Storage blocked: the choice just lasts until reload.
      }
      return next;
    });
  }

  return { folded, toggle };
}
