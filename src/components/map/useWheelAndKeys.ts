"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { match } from "ts-pattern";
import { zoomAround } from "./camera-math";
import type { CameraApi } from "./useMapCamera";

/**
 * Wheel, double-click and keyboard control. The wheel zooms only once the map has been
 * pressed (or with Ctrl/⌘), so scrolling past the map never gets caught by it; until then
 * a short hint appears. Returns whether that hint is showing.
 */
export function useWheelAndKeys(frame: RefObject<HTMLElement | null>, api: CameraApi, engaged: RefObject<boolean>) {
  const [hint, setHint] = useState(false);
  const hintTimer = useRef<number>(0);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const local = (e: WheelEvent | MouseEvent) => {
      const rect = el.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onWheel = (e: WheelEvent) => {
      if (!(engaged.current || e.ctrlKey || e.metaKey)) {
        setHint(true);
        window.clearTimeout(hintTimer.current);
        hintTimer.current = window.setTimeout(() => setHint(false), 1600);
        return;
      }
      e.preventDefault();
      const at = local(e);
      const scale = (e.ctrlKey ? 0.01 : 0.0016) * (e.deltaMode === 1 ? 16 : 1);
      api.jump(zoomAround(api.cam(), api.cam().k * Math.exp(-e.deltaY * scale), at.x, at.y));
    };
    const onDouble = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("button, a, [data-map-ui]")) return;
      const at = local(e);
      api.zoomBy(1.8, at.x, at.y);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== el) return;
      const c = api.cam();
      const step = 90;
      const handled = match(e.key)
        .with("ArrowLeft", () => api.jump({ ...c, x: c.x + step }))
        .with("ArrowRight", () => api.jump({ ...c, x: c.x - step }))
        .with("ArrowUp", () => api.jump({ ...c, y: c.y + step }))
        .with("ArrowDown", () => api.jump({ ...c, y: c.y - step }))
        .with("+", "=", () => api.zoomBy(1.4))
        .with("-", "_", () => api.zoomBy(1 / 1.4))
        .with("0", () => api.reset())
        .otherwise(() => false);
      if (handled !== false) e.preventDefault();
    };
    const onLeave = () => {
      engaged.current = false;
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("dblclick", onDouble);
    el.addEventListener("keydown", onKey);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("dblclick", onDouble);
      el.removeEventListener("keydown", onKey);
      el.removeEventListener("mouseleave", onLeave);
      window.clearTimeout(hintTimer.current);
    };
  }, [api, engaged, frame]);

  return hint;
}
