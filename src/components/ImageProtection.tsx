
"use client";

import { useEffect } from "react";

export default function ImageProtection() {
  useEffect(() => {
    const isImageTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;

      return Boolean(
        target.closest(
          "img, picture, svg image, [role='img']"
        )
      );
    };

    const preventImageContextMenu = (event: Event) => {
      if (isImageTarget(event.target)) {
        event.preventDefault();
      }
    };

    const preventImageDrag = (event: DragEvent) => {
      if (isImageTarget(event.target)) {
        event.preventDefault();
      }
    };

    const preventImageSelection = (event: Event) => {
      if (isImageTarget(event.target)) {
        event.preventDefault();
      }
    };

    document.addEventListener(
      "contextmenu",
      preventImageContextMenu,
      true
    );

    document.addEventListener(
      "dragstart",
      preventImageDrag,
      true
    );

    document.addEventListener(
      "selectstart",
      preventImageSelection,
      true
    );

    document.addEventListener(
      "copy",
      preventImageSelection,
      true
    );

    return () => {
      document.removeEventListener(
        "contextmenu",
        preventImageContextMenu,
        true
      );

      document.removeEventListener(
        "dragstart",
        preventImageDrag,
        true
      );

      document.removeEventListener(
        "selectstart",
        preventImageSelection,
        true
      );

      document.removeEventListener(
        "copy",
        preventImageSelection,
        true
      );
    };
  }, []);

  return null;
}
