"use client";

import { useEffect, useState } from "react";
import { clamp } from "lodash-es";

/** A step counter 0 … max that can also run by itself, one step per `tick` milliseconds, stopping at max. */
export function useZigPlay(max: number, initial: number, tick = 420) {
  const [steps, setRaw] = useState(clamp(initial, 0, max));
  const [isPlaying, setPlaying] = useState(false);
  const isRunning = isPlaying && steps < max;

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => setRaw((s) => Math.min(max, s + 1)), tick);
    return () => window.clearInterval(id);
  }, [isRunning, max, tick]);

  const setSteps = (v: number) => {
    setPlaying(false);
    setRaw(clamp(v, 0, max));
  };
  const toggle = () => {
    if (!isRunning && steps >= max) setRaw(0);
    setPlaying(!isRunning);
  };
  return { steps, setSteps, isRunning, toggle };
}
