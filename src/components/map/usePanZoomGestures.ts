"use client";

import { useEffect, useRef, type RefObject } from "react";
import { match } from "ts-pattern";
import { noop } from "lodash-es";
import { zoomAround } from "./camera-math";
import {
  blendVelocity,
  createGestureState,
  distance,
  DRAG_START_PIXELS,
  mid,
  modeForPointerCount,
  type GestureCell,
  type GestureState,
  type Point,
  type PointerCell,
  withoutPointer,
  withPointer,
} from "./pan-zoom-gesture-state";
import type { CameraApi } from "./useMapCamera";
import { useWheelAndKeys } from "./useWheelAndKeys";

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
    const pointers: PointerCell = { current: new Map() };
    const gesture: GestureCell = { current: createGestureState(api.camera()) };
    const update = (changes: Partial<GestureState>) => {
      gesture.current = { ...gesture.current, ...changes };
    };

    const local = (event: PointerEvent | WheelEvent | MouseEvent): Point => {
      const rectangle = current.getBoundingClientRect();
      return { x: event.clientX - rectangle.left, y: event.clientY - rectangle.top };
    };
    const startDrag = (at: Point) =>
      update({
        origin: { at, camera: api.camera() },
        last: { ...at, age: performance.now() },
        velocity: { x: 0, y: 0 },
      });
    const startPinch = () => {
      const [firstPoint, secondPoint] = [...pointers.current.values()];
      update({
        pinch: {
          gap: Math.max(1, distance(firstPoint, secondPoint)),
          centre: mid(firstPoint, secondPoint),
          camera: api.camera(),
        },
      });
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      // Panels printed over the map (controls, the realm card) are not part of the ground.
      if ((event.target as HTMLElement).closest("[data-map-ui]")) return;
      engaged.current = true;
      api.stop();
      pointers.current = withPointer(pointers.current, event.pointerId, local(event));
      const beginPress = () => {
        update({ mode: "pending", dragged: false });
        startDrag(local(event));
      };
      const beginPinch = () => {
        update({ mode: "pinch", dragged: true });
        startPinch();
      };
      match(pointers.current.size).with(1, beginPress).with(2, beginPinch).otherwise(noop);
    };
    const onMove = (event: PointerEvent) => {
      if (!pointers.current.has(event.pointerId)) return;
      const at = local(event);
      pointers.current = withPointer(pointers.current, event.pointerId, at);
      if (gesture.current.mode === "pending" && distance(at, gesture.current.origin.at) > DRAG_START_PIXELS) {
        update({ mode: "drag", dragged: true });
        current.setPointerCapture(event.pointerId);
      }
      const moveDrag = () => {
        const now = performance.now();
        update({ velocity: blendVelocity(gesture.current, at, now), last: { ...at, age: now } });
        const { origin } = gesture.current;
        api.jump(
          { ...origin.camera, x: origin.camera.x + at.x - origin.at.x, y: origin.camera.y + at.y - origin.at.y },
          true
        );
      };
      const movePinch = () => {
        if (pointers.current.size < 2) return;
        const { pinch } = gesture.current;
        const [firstPoint, secondPoint] = [...pointers.current.values()];
        const centre = mid(firstPoint, secondPoint);
        const zoomed = zoomAround(
          pinch.camera,
          (pinch.camera.scale * distance(firstPoint, secondPoint)) / pinch.gap,
          pinch.centre.x,
          pinch.centre.y
        );
        api.jump({ ...zoomed, x: zoomed.x + centre.x - pinch.centre.x, y: zoomed.y + centre.y - pinch.centre.y }, true);
      };
      match(gesture.current.mode).with("drag", moveDrag).with("pinch", movePinch).otherwise(noop);
    };
    const onUp = (event: PointerEvent) => {
      if (!pointers.current.has(event.pointerId)) return;
      pointers.current = withoutPointer(pointers.current, event.pointerId);
      const { last, velocity, mode } = gesture.current;
      const wasMoving = performance.now() - last.age < 70 && Math.hypot(velocity.x, velocity.y) > 0.12;
      const whenDrag = () => (wasMoving ? api.glide(velocity.x, velocity.y) : api.settle());
      const whenPinch = () =>
        pointers.current.size === 1 ? startDrag([...pointers.current.values()][0]) : api.settle();
      match(mode).with("drag", whenDrag).with("pinch", whenPinch).otherwise(noop);
      update({ mode: modeForPointerCount(pointers.current.size) });
    };
    // A drag ends with a click on whatever was under the pointer; swallow it.
    const onClickCapture = (event: MouseEvent) => {
      if (!gesture.current.dragged) return;
      event.stopPropagation();
      event.preventDefault();
      update({ dragged: false });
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
