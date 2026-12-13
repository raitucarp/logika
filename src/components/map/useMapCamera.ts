"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { clamp } from "lodash-es";
import {
  centreOn,
  clampCam,
  easeInOut,
  lerpCam,
  openingZoom,
  stretchCam,
  zoomAround,
  zoomLimits,
  type Cam,
  type CameraApi,
  type Size,
} from "./camera-math";

export type { CameraApi };

const paint = (frame: RefObject<HTMLElement | null>, { x, y, k }: Cam) => {
  const style = frame.current?.style;
  style?.setProperty("--tx", `${x}px`);
  style?.setProperty("--ty", `${y}px`);
  style?.setProperty("--k", `${k}`);
};

/**
 * Drives the map camera by writing CSS variables (--tx, --ty, --k) on the frame,
 * so moving the map never re-renders React. `zoom` (k relative to the widest view)
 * changes only in steps of 5 % and is what the label layout listens to.
 */
export function useMapCamera(frame: RefObject<HTMLElement | null>, world: Size, focus: { x: number; y: number }) {
  const cam = useRef<Cam>({ x: 0, y: 0, k: 1 });
  const view = useRef<Size>({ w: 1, h: 1 });
  const raf = useRef(0);
  const restTimer = useRef(0);
  const inset = useRef(0);
  const [zoom, setZoom] = useState(0);
  const [moving, setMoving] = useState(false);

  // `moving` flips only at the start and the end of a motion, never per frame.
  const markMoving = useCallback(() => {
    setMoving(true);
    window.clearTimeout(restTimer.current);
    restTimer.current = window.setTimeout(() => setMoving(false), 180);
  }, []);

  const write = useCallback(
    (next: Cam) => {
      cam.current = next;
      paint(frame, next);
      const rel = Math.round((next.k / zoomLimits(view.current, world).min) * 20) / 20;
      setZoom((z) => (z === rel ? z : rel));
      markMoving();
    },
    [frame, markMoving, world]
  );

  const stop = useCallback(() => cancelAnimationFrame(raf.current), []);

  const animate = useCallback(
    (target: Cam, ms: number) => {
      stop();
      const from = cam.current;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / ms);
        write(lerpCam(from, target, easeInOut(t), view.current));
        if (t < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [stop, write]
  );

  const api = useMemo<CameraApi>(() => {
    const fit = (next: Cam) => clampCam(next, view.current, world);
    const aim = (wx: number, wy: number, k: number) => centreOn(wx, wy + inset.current / (2 * k), k, view.current);
    return {
      cam: () => cam.current,
      view: () => view.current,
      stop,
      jump: (next, stretch = false) => write(stretch ? stretchCam(next, view.current, world) : fit(next)),
      settle: () => animate(fit(cam.current), 240),
      glide: (vx0, vy0) => {
        stop();
        let [vx, vy, last] = [vx0, vy0, performance.now()];
        const step = (now: number) => {
          const dt = Math.min(32, now - last);
          last = now;
          const decay = Math.exp(-dt / 280);
          [vx, vy] = [vx * decay, vy * decay];
          const c = cam.current;
          write(fit({ ...c, x: c.x + vx * dt, y: c.y + vy * dt }));
          if (Math.hypot(vx, vy) > 0.02) raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
      },
      flyTo: (wx, wy, k) => {
        const { min, max } = zoomLimits(view.current, world);
        const target = clamp(k ?? Math.max(cam.current.k, min * 1.8), min, max);
        animate(fit(aim(wx, wy, target)), 720);
      },
      zoomBy: (factor, px = view.current.w / 2, py = view.current.h / 2) =>
        animate(fit(zoomAround(cam.current, cam.current.k * factor, px, py)), 260),
      reset: () => animate(fit(aim(focus.x, focus.y, openingZoom(view.current, world))), 620),
      setInset: (px) => {
        const shift = px - inset.current;
        inset.current = px;
        if (shift) write(fit({ ...cam.current, y: cam.current.y - shift / 2 }));
      },
    };
  }, [animate, focus.x, focus.y, stop, world, write]);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let first = true;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      const before = view.current;
      const mid = { x: (before.w / 2 - cam.current.x) / cam.current.k, y: (before.h / 2 - cam.current.y) / cam.current.k };
      view.current = { w, h };
      const opening = centreOn(focus.x, focus.y, openingZoom(view.current, world), view.current);
      write(clampCam(first ? opening : centreOn(mid.x, mid.y, cam.current.k, view.current), view.current, world));
      first = false;
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop();
      window.clearTimeout(restTimer.current);
    };
  }, [focus.x, focus.y, frame, stop, world, write]);

  return { api, zoom, moving };
}
