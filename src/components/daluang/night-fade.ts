import { useEffect, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";

/** Dusk or dawn takes this long when the reader switches between light and dark. */
const FADE_SECONDS = 1.5;
const DARK_CLASS = "dark";

const isPageDark = () => typeof document !== "undefined" && document.documentElement.classList.contains(DARK_CLASS);

/** Whether the page is in dark mode, kept up to date as the reader switches it. */
function usePageDark(): boolean {
  const [isDark, setDark] = useState(isPageDark);
  const watch = () => {
    const update = () => setDark(isPageDark());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    update();
    const stop = () => observer.disconnect();
    return stop;
  };
  useEffect(watch, []);
  return isDark;
}

/**
 * How far into the night the scene is, from 0 at noon to 1 at full night: light mode is day, dark mode is night, and a
 * switch between them passes through dusk or dawn. A reader who asks for less motion gets the change at once.
 */
export function useNightFade(): RefObject<number> {
  const isDark = usePageDark();
  const isReducedMotion = useReducedMotion() ?? false;
  const night = useRef(Number(isDark));
  const step = (_state: unknown, delta: number) => {
    const target = Number(isDark);
    if (isReducedMotion) {
      night.current = target;
      return;
    }
    const reach = Math.min(1, delta / FADE_SECONDS);
    night.current += Math.sign(target - night.current) * Math.min(Math.abs(target - night.current), reach);
  };
  useFrame(step);
  return night;
}
