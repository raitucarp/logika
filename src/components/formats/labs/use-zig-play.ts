"use client";

import { useEffect, useState } from "react";
import { clamp } from "lodash-es";

/** A step counter 0 … max that can also run by itself, one step per `tick` milliseconds, stopping at max. */
export function useZigPlay(max: number, initial: number, tick = 420) {
  const [steps, setRaw] = useState(clamp(initial, 0, max));
  const [playing, setPlaying] = useState(false);
  const running = playing && steps < max;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setRaw((s) => Math.min(max, s + 1)), tick);
    return () => window.clearInterval(id);
  }, [running, max, tick]);

  const setSteps = (v: number) => {
    setPlaying(false);
    setRaw(clamp(v, 0, max));
  };
  const toggle = () => {
    if (!running && steps >= max) setRaw(0);
    setPlaying(!running);
  };
  return { steps, setSteps, running, toggle };
}
