"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { clamp } from "lodash-es";
import {
  centreOn,
  clampCamera,
  easeInOut,
  interpolateCamera,
  openingZoom,
  stretchCamera,
  zoomAround,
  zoomLimits,
  type Camera,
  type CameraApi,
  type Size,
} from "./camera-math";
import type { Focus } from "./use-map-camera-types";
import { paint, paintCamera, type Stage } from "./use-map-camera-helpers";

export type { CameraApi };

/**
 * Drives the camera through CSS variables (--tx, --ty, --k) on the frame, or a stage's own transform with the variables
 * caught up when the motion rests; never a React render per frame. `zoom` changes in 5 % steps for the labels.
 */
export function useMapCamera(frame: RefObject<HTMLElement | null>, world: Size, focus: Focus, stage?: Stage) {
  const camera = useRef<Camera>({ x: 0, y: 0, scale: 1 });
  const view = useRef<Size>({ width: 1, height: 1 });
  const raf = useRef(0);
  const restTimer = useRef(0);
  const inset = useRef(0);
  const [zoom, setZoom] = useState(0);
  const [moving, setMoving] = useState(false);

  const markMoving = useCallback(() => {
    setMoving(true); // `moving` flips only at the start and the end of a motion, never per frame.
    window.clearTimeout(restTimer.current);
    const updateTimeout = () => {
      setMoving(false);
      if (stage) paint(frame, camera.current);
    };
    restTimer.current = window.setTimeout(updateTimeout, 180);
  }, [frame, stage]);

  const write = useCallback(
    (next: Camera) => {
      camera.current = next;
      paintCamera(frame, stage, next);
      const relation = Math.round((next.scale / zoomLimits(view.current, world).min) * 20) / 20;
      const updateZoom = (z: number) => (z === relation ? z : relation);
      setZoom(updateZoom);
      markMoving();
    },
    [frame, markMoving, stage, world]
  );

  const stop = useCallback(() => cancelAnimationFrame(raf.current), []);

  const animate = useCallback(
    (target: Camera, milliseconds: number) => {
      stop();
      const from = camera.current;
      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / milliseconds);
        write(interpolateCamera(from, target, easeInOut(progress), view.current));
        if (progress < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [stop, write]
  );

  const api = useMemo<CameraApi>(() => {
    const fit = (next: Camera) => clampCamera(next, view.current, world);
    const aim = (worldX: number, worldY: number, scale: number) =>
      centreOn(worldX, worldY + inset.current / (2 * scale), scale, view.current);
    return {
      camera: () => camera.current,
      view: () => view.current,
      stop,
      jump: (next, stretch = false) => write(stretch ? stretchCamera(next, view.current, world) : fit(next)),
      settle: () => animate(fit(camera.current), 240),
      glide: (valueX0, valueY0) => {
        stop();
        const flight = { current: { valueX: valueX0, valueY: valueY0, last: performance.now() } };
        const step = (now: number) => {
          const deltaTime = Math.min(32, now - flight.current.last);
          const decay = Math.exp(-deltaTime / 280);
          flight.current = { valueX: flight.current.valueX * decay, valueY: flight.current.valueY * decay, last: now };
          const { valueX, valueY } = flight.current;
          const otherCamera = camera.current;
          write(fit({ ...otherCamera, x: otherCamera.x + valueX * deltaTime, y: otherCamera.y + valueY * deltaTime }));
          if (Math.hypot(valueX, valueY) > 0.02) raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
      },
      flyTo: (worldX, worldY, scale) => {
        const { min, max } = zoomLimits(view.current, world);
        const target = clamp(scale ?? Math.max(camera.current.scale, min * 1.8), min, max);
        animate(fit(aim(worldX, worldY, target)), 720);
      },
      zoomBy: (factor, pixels = view.current.width / 2, screenY = view.current.height / 2) =>
        animate(fit(zoomAround(camera.current, camera.current.scale * factor, pixels, screenY)), 260),
      reset: () => animate(fit(aim(focus.x, focus.y, openingZoom(view.current, world))), 620),
      setInset: (pixels) => {
        const shift = pixels - inset.current;
        inset.current = pixels;
        if (shift) write(fit({ ...camera.current, y: camera.current.y - shift / 2 }));
      },
    };
  }, [animate, focus.x, focus.y, stop, world, write]);
  const watchFrameSize = () => {
    const current = frame.current;
    if (!current) return;
    const firstFit = { current: true };
    const refitCamera = ([entry]: ResizeObserverEntry[]) => {
      const { width, height } = entry.contentRect;
      const before = view.current;
      const mid = {
        x: (before.width / 2 - camera.current.x) / camera.current.scale,
        y: (before.height / 2 - camera.current.y) / camera.current.scale,
      };
      view.current = { width, height };
      const opening = centreOn(focus.x, focus.y, openingZoom(view.current, world), view.current);
      write(
        clampCamera(
          firstFit.current ? opening : centreOn(mid.x, mid.y, camera.current.scale, view.current),
          view.current,
          world
        )
      );
      firstFit.current = false;
    };
    const observer = new ResizeObserver(refitCamera);
    observer.observe(current);
    return () => {
      observer.disconnect();
      stop();
      window.clearTimeout(restTimer.current);
    };
  };

  useEffect(watchFrameSize, [focus.x, focus.y, frame, stop, world, write]);

  return { api, zoom, moving };
}
