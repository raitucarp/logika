"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The CSS width of a box, kept current on resize, so a number line can use one unit per CSS pixel and its text
 * keeps the same size on a phone and on a desktop. `fallback` is used until the box is measured.
 */
export function useCutWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}
