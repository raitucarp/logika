"use client";

import { useEffect, useRef, type RefObject } from "react";
import { match } from "ts-pattern";
import { zoomAround, type Camera } from "./camera-math";
import type { CameraApi } from "./useMapCamera";
import { useWheelAndKeys } from "./useWheelAndKeys";
import { constant } from "lodash-es";
type Point = { x: number; y: number };
const DRAG_START_PIXELS = 6;
const distance = (firstPoint: Point, secondPoint: Point) =>
  Math.hypot(firstPoint.x - secondPoint.x, firstPoint.y - secondPoint.y);
const mid = (firstPoint: Point, secondPoint: Point) => ({
  x: (firstPoint.x + secondPoint.x) / 2,
  y: (firstPoint.y + secondPoint.y) / 2,
});

/**
 * Pointer, wheel and keyboard control of the map. A press only becomes a drag after
 * moving a few pixels, so taps still reach the medallions; a drag that ends moving
 * keeps gliding. The wheel zooms once the map has been touched (or with Ctrl/⌘);
 * before that it scrolls the page and a hint says how to zoom.
 */
export function usePanZoomGestures(frame: RefObject<HTMLElement | null>, api: CameraApi) {
  const engaged = useRef(false);
  const wheelHint = useWheelAndKeys(frame, api, engaged);
  const listenForGestures = () => {
    const current = frame.current;
    if (!current) return;
    const pointers = new Map<number, Point>();
    let mode: "idle" | "pending" | "drag" | "pinch" = "idle";
    let origin: { at: Point; camera: Camera } = { at: { x: 0, y: 0 }, camera: api.camera() };
    let pinch = { gap: 1, centre: { x: 0, y: 0 }, camera: api.camera() };
    let velocity = { x: 0, y: 0 };
    let last = { x: 0, y: 0, age: 0 };
    let dragged = false;

    const local = (event: PointerEvent | WheelEvent | MouseEvent): Point => {
      const rectangle = current.getBoundingClientRect();
      return { x: event.clientX - rectangle.left, y: event.clientY - rectangle.top };
    };
    const startDrag = (at: Point) => {
      origin = { at, camera: api.camera() };
      last = { ...at, age: performance.now() };
      velocity = { x: 0, y: 0 };
    };
    const startPinch = () => {
      const [firstPoint, secondPoint] = [...pointers.values()];
      pinch = {
        gap: Math.max(1, distance(firstPoint, secondPoint)),
        centre: mid(firstPoint, secondPoint),
        camera: api.camera(),
      };
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      // Panels printed over the map (controls, the realm card) are not part of the ground.
      if ((event.target as HTMLElement).closest("[data-map-ui]")) return;
      engaged.current = true;
      api.stop();
      pointers.set(event.pointerId, local(event));
      if (pointers.size === 1) {
        mode = "pending";
        dragged = false;
        startDrag(local(event));
      } else if (pointers.size === 2) {
        mode = "pinch";
        dragged = true;
        startPinch();
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      const at = local(event);
      pointers.set(event.pointerId, at);
      if (mode === "pending" && distance(at, origin.at) > DRAG_START_PIXELS) {
        mode = "drag";
        dragged = true;
        current.setPointerCapture(event.pointerId);
      }
      if (mode === "drag") {
        const now = performance.now();
        const deltaTime = Math.max(1, now - last.age);
        velocity = {
          x: velocity.x * 0.25 + ((at.x - last.x) / deltaTime) * 0.75,
          y: velocity.y * 0.25 + ((at.y - last.y) / deltaTime) * 0.75,
        };
        last = { ...at, age: now };
        api.jump(
          { ...origin.camera, x: origin.camera.x + at.x - origin.at.x, y: origin.camera.y + at.y - origin.at.y },
          true
        );
      } else if (mode === "pinch" && pointers.size >= 2) {
        const [firstPoint, secondPoint] = [...pointers.values()];
        const centre = mid(firstPoint, secondPoint);
        const zoomed = zoomAround(
          pinch.camera,
          (pinch.camera.scale * distance(firstPoint, secondPoint)) / pinch.gap,
          pinch.centre.x,
          pinch.centre.y
        );
        api.jump({ ...zoomed, x: zoomed.x + centre.x - pinch.centre.x, y: zoomed.y + centre.y - pinch.centre.y }, true);
      }
    };
    const onUp = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return;
      const wasMoving = performance.now() - last.age < 70 && Math.hypot(velocity.x, velocity.y) > 0.12;
      const whenDrag = () => (wasMoving ? api.glide(velocity.x, velocity.y) : api.settle());
      const whenPinch = () => (pointers.size === 1 ? startDrag([...pointers.values()][0]) : api.settle());
      match(mode).with("drag", whenDrag).with("pinch", whenPinch).otherwise(constant(undefined));
      mode = pointers.size === 0 ? "idle" : pointers.size === 1 ? "drag" : "pinch";
    };
    // A drag ends with a click on whatever was under the pointer; swallow it.
    const onClickCapture = (event: MouseEvent) => {
      if (!dragged) return;
      event.stopPropagation();
      event.preventDefault();
      dragged = false;
    };

    current.addEventListener("pointerdown", onDown);
    current.addEventListener("pointermove", onMove);
    current.addEventListener("pointerup", onUp);
    current.addEventListener("pointercancel", onUp);
    current.addEventListener("click", onClickCapture, true);
    return () => {
      current.removeEventListener("pointerdown", onDown);
      current.removeEventListener("pointermove", onMove);
      current.removeEventListener("pointerup", onUp);
      current.removeEventListener("pointercancel", onUp);
      current.removeEventListener("click", onClickCapture, true);
    };
  };

  useEffect(listenForGestures, [api, engaged, frame]);

  return { wheelHint };
}
