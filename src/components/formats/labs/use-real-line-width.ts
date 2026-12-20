"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The CSS width of a box, kept current on resize, so an SVG can use one unit per CSS pixel and its text keeps
 * the same size on a phone and on a desktop. `fallback` is used until the box is measured.
 */
export function useBoxWidth<Value extends HTMLElement>(fallback: number) {
  const ref = useRef<Value>(null);
  const [width, setWidth] = useState(fallback);
  const observeBoxWidth = () => {
    const current = ref.current;
    if (!current) return;
    const measureBoxWidth = (entries: ResizeObserverEntry[]) => {
      const measuredWidth = Math.round(entries[0]?.contentRect.width ?? 0);
      if (measuredWidth > 0) setWidth(measuredWidth);
    };
    const resizeObserver = new ResizeObserver(measureBoxWidth);
    resizeObserver.observe(current);
    return () => resizeObserver.disconnect();
  };
  useEffect(observeBoxWidth, []);
  return { ref, width };
}
