import { useEffect } from "react";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * For browsers without CSS scroll timelines (Firefox, older Safari): plays the hero's
 * scroll-driven depth animation (hero-depth in globals.css) in script, so the layers still part.
 * Browsers with scroll timelines, and readers who ask for less motion, skip it entirely.
 */
export const useHeroScrollFallback = (stage: React.RefObject<HTMLDivElement | null>) =>
  useEffect(() => {
    const el = stage.current;
    const unsupported = typeof CSS !== "undefined" && !CSS.supports("animation-timeline: view()");
    if (!el || !unsupported || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = [...el.querySelectorAll<HTMLElement>(".hero-layer")];
    const copy = el.parentElement?.querySelector<HTMLElement>(".hero-copy");
    const state = { frame: 0 };
    const paint = () => {
      state.frame = 0;
      const box = el.getBoundingClientRect();
      const look = getComputedStyle(el);
      const fall = parseFloat(look.getPropertyValue("--hero-fall")) || 0;
      const swell = parseFloat(look.getPropertyValue("--hero-swell")) || 0;
      const p = clamp01(-box.top / box.height);
      layers.forEach((layer) => {
        const d = parseFloat(layer.style.getPropertyValue("--d")) || 0;
        layer.style.translate = `0 ${((1 - d) * p * fall).toFixed(1)}px`;
        layer.style.scale = String(1 + d * swell * p);
      });
      if (copy) {
        copy.style.translate = `0 ${(-48 * p).toFixed(1)}px`;
        copy.style.opacity = String(1 - 0.85 * p);
      }
    };
    const onScroll = () => {
      state.frame = state.frame || requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(state.frame);
    };
  }, [stage]);
