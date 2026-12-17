"use client";

import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform } from "framer-motion";
import { ambientBackdrop as s } from "./AmbientBackdrop.styles";

/**
 * Global Ambient Atmosphere for logika.raitucarp.name:
 * 1. Ultra-fine editorial hairline grid across the entire viewport (never empty/plain).
 * 2. Multi-stop living ambient gradient orbs with gentle scroll-linked parallax motion.
 * 3. Smooth spring-interpolated mouse-follow spotlight aura that illuminates the grid.
 * 4. Hairline top scroll-progress indicator.
 */
const OFFSCREEN_POINTER = -600;
const SPOTLIGHT_SPRING = { stiffness: 120, damping: 24, mass: 0.5 };
const PROGRESS_SPRING = { stiffness: 180, damping: 30 };
const SCROLL_RANGE = [0, 1];
const TOP_ORB_DRIFT = [0, -140];
const BOTTOM_ORB_DRIFT = [0, 120];
const PASSIVE_LISTENER = { passive: true };

/** A spotlight position that eases after the pointer. */
function usePointerSpotlight() {
  const pointerX = useMotionValue(OFFSCREEN_POINTER);
  const pointerY = useMotionValue(OFFSCREEN_POINTER);
  const spotlightX = useSpring(pointerX, SPOTLIGHT_SPRING);
  const spotlightY = useSpring(pointerY, SPOTLIGHT_SPRING);

  useEffect(() => {
    const handlePointerMove = ({ clientX, clientY }: PointerEvent) => {
      pointerX.set(clientX);
      pointerY.set(clientY);
    };
    window.addEventListener("pointermove", handlePointerMove, PASSIVE_LISTENER);
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [pointerX, pointerY]);

  return { spotlightX, spotlightY };
}

export function AmbientBackdrop() {
  const { spotlightX, spotlightY } = usePointerSpotlight();
  const { scrollYProgress } = useScroll();
  const orbTopY = useTransform(scrollYProgress, SCROLL_RANGE, TOP_ORB_DRIFT);
  const orbBottomY = useTransform(scrollYProgress, SCROLL_RANGE, BOTTOM_ORB_DRIFT);
  const progressScaleX = useSpring(scrollYProgress, PROGRESS_SPRING);
  const progressStyle = { scaleX: progressScaleX };
  const topOrbStyle = { y: orbTopY };
  const bottomOrbStyle = { y: orbBottomY };
  const spotlightStyle = { left: spotlightX, top: spotlightY };

  return (
    <>
      {/* Ultra-slim Scroll Progress Hairline at very top */}
      <motion.div aria-hidden="true" className={s.progress()} style={progressStyle} />

      {/* Fixed Atmospheric Backdrop Layer */}
      <div aria-hidden="true" className={s.layer()}>
        {/* 1. Ultra-Fine Editorial Grid across entire page */}
        <div className={s.grid()} />

        {/* 2. Scroll-Parallax Ambient Gradient Orbs */}
        <motion.div style={topOrbStyle} className={s.orb({ place: "top" })}>
          <div className={s.glow({ at: "topRight" })} />
          <div className={s.glow({ at: "topLeft" })} />
        </motion.div>
        <motion.div style={bottomOrbStyle} className={s.orb({ place: "bottom" })}>
          <div className={s.glow({ at: "bottom" })} />
        </motion.div>

        {/* 3. Interactive Mouse-Follow Soft Spotlight Aura */}
        <motion.div className={s.spotlight()} style={spotlightStyle} />
      </div>
    </>
  );
}
