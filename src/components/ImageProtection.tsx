
"use client";

import { useEffect } from "react";

export default function ImageProtection() {
  useEffect(() => {
    const preventContextMenu = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("img")) {
        e.preventDefault();
      }
    };

    const preventDrag = (e: DragEvent) => {
      if ((e.target as HTMLElement).closest("img")) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventContextMenu);
    document.addEventListener("dragstart", preventDrag);

    return () => {
      document.removeEventListener("contextmenu", preventContextMenu);
      document.removeEventListener("dragstart", preventDrag);
    };
  }, []);

  return null;
}
