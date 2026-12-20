"use client";

import { useEffect, useState } from "react";
import { clamp } from "lodash-es";

/** A step counter 0 … max that can also run by itself, one step per `tick` milliseconds, stopping at max. */
export function useZigPlay(max: number, initial: number, tick = 420) {
  const [steps, setRaw] = useState(clamp(initial, 0, max));
  const [isPlaying, setPlaying] = useState(false);
  const isRunning = isPlaying && steps < max;
  const startAutomaticSteps = () => {
    if (!isRunning) return;
    const updateInterval = () => {
      const updateRaw = (current: number) => Math.min(max, current + 1);
      return setRaw(updateRaw);
    };
    const id = window.setInterval(updateInterval, tick);
    return () => window.clearInterval(id);
  };

  useEffect(startAutomaticSteps, [isRunning, max, tick]);

  const setSteps = (nextSteps: number) => {
    setPlaying(false);
    setRaw(clamp(nextSteps, 0, max));
  };
  const toggle = () => {
    if (!isRunning && steps >= max) setRaw(0);
    setPlaying(!isRunning);
  };
  return { steps, setSteps, isRunning, toggle };
}
