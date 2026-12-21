"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { match } from "ts-pattern";
import { zoomAround } from "./camera-math";
import type { CameraApi } from "./useMapCamera";
import { constant } from "lodash-es";

/**
 * Wheel, double-click and keyboard control. The wheel zooms only once the map has been
 * pressed (or with Ctrl/⌘), so scrolling past the map never gets caught by it; until then
 * a short hint appears. Returns whether that hint is showing.
 */
export function useWheelAndKeys(frame: RefObject<HTMLElement | null>, api: CameraApi, engaged: RefObject<boolean>) {
  const [hint, setHint] = useState(false);
  const hintTimer = useRef<number>(0);
  const listenForWheelAndKeys = () => {
    const current = frame.current;
    if (!current) return;
    const local = (event: WheelEvent | MouseEvent) => {
      const rectangle = current.getBoundingClientRect();
      return { x: event.clientX - rectangle.left, y: event.clientY - rectangle.top };
    };
    const onWheel = (event: WheelEvent) => {
      // A panel printed over the map (the chapter card) scrolls itself; the map stays still.
      if ((event.target as HTMLElement).closest("[data-map-ui]")) return;
      if (!(engaged.current || event.ctrlKey || event.metaKey)) {
        setHint(true);
        window.clearTimeout(hintTimer.current);
        const updateTimeout = () => setHint(false);
        hintTimer.current = window.setTimeout(updateTimeout, 1600);
        return;
      }
      event.preventDefault();
      const at = local(event);
      const scale = (event.ctrlKey ? 0.01 : 0.0016) * (event.deltaMode === 1 ? 16 : 1);
      api.jump(zoomAround(api.camera(), api.camera().scale * Math.exp(-event.deltaY * scale), at.x, at.y));
    };
    const onDouble = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest("button, a, [data-map-ui]")) return;
      const at = local(event);
      api.zoomBy(1.8, at.x, at.y);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.target !== current) return;
      const camera = api.camera();
      const step = 90;
      const whenArrowLeft = () => api.jump({ ...camera, x: camera.x + step });
      const whenArrowRight = () => api.jump({ ...camera, x: camera.x - step });
      const whenArrowUp = () => api.jump({ ...camera, y: camera.y + step });
      const whenArrowDown = () => api.jump({ ...camera, y: camera.y - step });
      const whenPlus = () => api.zoomBy(1.4);
      const whenMinus = () => api.zoomBy(1 / 1.4);
      const whenZero = () => api.reset();
      const handled = match(event.key)
        .with("ArrowLeft", whenArrowLeft)
        .with("ArrowRight", whenArrowRight)
        .with("ArrowUp", whenArrowUp)
        .with("ArrowDown", whenArrowDown)
        .with("+", "=", whenPlus)
        .with("-", "_", whenMinus)
        .with("0", whenZero)
        .otherwise(constant(false));
      if (handled !== false) event.preventDefault();
    };
    const onLeave = () => {
      engaged.current = false;
    };

    current.addEventListener("wheel", onWheel, { passive: false });
    current.addEventListener("dblclick", onDouble);
    current.addEventListener("keydown", onKey);
    current.addEventListener("mouseleave", onLeave);
    return () => {
      current.removeEventListener("wheel", onWheel);
      current.removeEventListener("dblclick", onDouble);
      current.removeEventListener("keydown", onKey);
      current.removeEventListener("mouseleave", onLeave);
      window.clearTimeout(hintTimer.current);
    };
  };

  useEffect(listenForWheelAndKeys, [api, engaged, frame]);

  return hint;
}
