"use client";

import { useEffect, useRef, type RefObject } from "react";
import { match } from "ts-pattern";
import { zoomAround, type Cam } from "./camera-math";
import type { CameraApi } from "./useMapCamera";
import { useWheelAndKeys } from "./useWheelAndKeys";
type Point = { x: number; y: number };
const DRAG_START_PX = 6;
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * Pointer, wheel and keyboard control of the map. A press only becomes a drag after
 * moving a few pixels, so taps still reach the medallions; a drag that ends moving
 * keeps gliding. The wheel zooms once the map has been touched (or with Ctrl/⌘);
 * before that it scrolls the page and a hint says how to zoom.
 */
export function usePanZoomGestures(frame: RefObject<HTMLElement | null>, api: CameraApi) {
  const engaged = useRef(false);
  const wheelHint = useWheelAndKeys(frame, api, engaged);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const pointers = new Map<number, Point>();
    let mode: "idle" | "pending" | "drag" | "pinch" = "idle";
    let origin: { at: Point; cam: Cam } = { at: { x: 0, y: 0 }, cam: api.cam() };
    let pinch = { gap: 1, centre: { x: 0, y: 0 }, cam: api.cam() };
    let velocity = { x: 0, y: 0 };
    let last = { x: 0, y: 0, t: 0 };
    let dragged = false;

    const local = (e: PointerEvent | WheelEvent | MouseEvent): Point => {
      const rect = el.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const startDrag = (at: Point) => {
      origin = { at, cam: api.cam() };
      last = { ...at, t: performance.now() };
      velocity = { x: 0, y: 0 };
    };
    const startPinch = () => {
      const [a, b] = [...pointers.values()];
      pinch = { gap: Math.max(1, dist(a, b)), centre: mid(a, b), cam: api.cam() };
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      // Panels printed over the map (controls, the realm card) are not part of the ground.
      if ((e.target as HTMLElement).closest("[data-map-ui]")) return;
      engaged.current = true;
      api.stop();
      pointers.set(e.pointerId, local(e));
      if (pointers.size === 1) {
        mode = "pending";
        dragged = false;
        startDrag(local(e));
      } else if (pointers.size === 2) {
        mode = "pinch";
        dragged = true;
        startPinch();
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      const at = local(e);
      pointers.set(e.pointerId, at);
      if (mode === "pending" && dist(at, origin.at) > DRAG_START_PX) {
        mode = "drag";
        dragged = true;
        el.setPointerCapture(e.pointerId);
      }
      if (mode === "drag") {
        const now = performance.now();
        const dt = Math.max(1, now - last.t);
        velocity = { x: velocity.x * 0.25 + ((at.x - last.x) / dt) * 0.75, y: velocity.y * 0.25 + ((at.y - last.y) / dt) * 0.75 };
        last = { ...at, t: now };
        api.jump({ ...origin.cam, x: origin.cam.x + at.x - origin.at.x, y: origin.cam.y + at.y - origin.at.y }, true);
      } else if (mode === "pinch" && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const centre = mid(a, b);
        const zoomed = zoomAround(pinch.cam, (pinch.cam.k * dist(a, b)) / pinch.gap, pinch.centre.x, pinch.centre.y);
        api.jump({ ...zoomed, x: zoomed.x + centre.x - pinch.centre.x, y: zoomed.y + centre.y - pinch.centre.y }, true);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      const wasMoving = performance.now() - last.t < 70 && Math.hypot(velocity.x, velocity.y) > 0.12;
      match(mode)
        .with("drag", () => (wasMoving ? api.glide(velocity.x, velocity.y) : api.settle()))
        .with("pinch", () => (pointers.size === 1 ? startDrag([...pointers.values()][0]) : api.settle()))
        .otherwise(() => undefined);
      mode = pointers.size === 0 ? "idle" : pointers.size === 1 ? "drag" : "pinch";
    };
    // A drag ends with a click on whatever was under the pointer; swallow it.
    const onClickCapture = (e: MouseEvent) => {
      if (!dragged) return;
      e.stopPropagation();
      e.preventDefault();
      dragged = false;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClickCapture, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClickCapture, true);
    };
  }, [api, engaged, frame]);

  return { wheelHint };
}
