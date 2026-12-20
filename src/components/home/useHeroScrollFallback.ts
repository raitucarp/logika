import { useEffect } from "react";
import { clamp } from "lodash-es";

/** How far the headline rises (px) and how much it fades as the hero scrolls away. */
const COPY_RISE_PIXELS = 48;
const COPY_FADE = 0.85;
const PASSIVE = { passive: true } as const;

const numberVariable = (style: CSSStyleDeclaration, name: string) => parseFloat(style.getPropertyValue(name)) || 0;

const needsScriptedScroll = () => {
  const hasScrollTimelines = typeof CSS === "undefined" || CSS.supports("animation-timeline: view()");
  const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !hasScrollTimelines && !prefersLessMotion;
};

/** Moves each layer and the headline for how far (0–1) the hero has scrolled out of view. */
function paintDepth(stage: HTMLElement, layers: readonly HTMLElement[], heroCopy: HTMLElement | null | undefined) {
  const { top, height } = stage.getBoundingClientRect();
  const stageStyle = getComputedStyle(stage);
  const fall = numberVariable(stageStyle, "--hero-fall");
  const swell = numberVariable(stageStyle, "--hero-swell");
  const progress = clamp(-top / height, 0, 1);
  const shiftLayer = ({ style }: HTMLElement) => {
    const nearness = numberVariable(style, "--d");
    style.translate = `0 ${((1 - nearness) * progress * fall).toFixed(1)}px`;
    style.scale = String(1 + nearness * swell * progress);
  };
  layers.forEach(shiftLayer);
  if (!heroCopy) return;
  heroCopy.style.translate = `0 ${(-COPY_RISE_PIXELS * progress).toFixed(1)}px`;
  heroCopy.style.opacity = String(1 - COPY_FADE * progress);
}

/**
 * For browsers without CSS scroll timelines (Firefox, older Safari): plays the hero's
 * scroll-driven depth animation (hero-depth in globals.css) in script, so the layers still part.
 * Browsers with scroll timelines, and readers who ask for less motion, skip it entirely.
 */
export const useHeroScrollFallback = (stageRef: React.RefObject<HTMLDivElement | null>) => {
  const playScrollDepth = () => {
    const { current: stage } = stageRef;
    if (!stage || !needsScriptedScroll()) return;
    const layers = [...stage.querySelectorAll<HTMLElement>(".hero-layer")];
    const heroCopy = stage.parentElement?.querySelector<HTMLElement>(".hero-copy");
    const pending = { frame: 0 };
    const paint = () => {
      pending.frame = 0;
      paintDepth(stage, layers, heroCopy);
    };
    const handleScrollOrResize = () => {
      pending.frame = pending.frame || requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", handleScrollOrResize, PASSIVE);
    window.addEventListener("resize", handleScrollOrResize, PASSIVE);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
      cancelAnimationFrame(pending.frame);
    };
  };
  return useEffect(playScrollDepth, [stageRef]);
};
