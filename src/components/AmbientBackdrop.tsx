"use client";

import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform, type MotionValue } from "motion/react";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { ambientBackdrop as ambientBackdropStyles } from "./AmbientBackdrop.styles";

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

const CLASS_NAMES = {
  topOrb: ambientBackdropStyles.orb({ place: "top" }),
  bottomOrb: ambientBackdropStyles.orb({ place: "bottom" }),
  topRightGlow: ambientBackdropStyles.glow({ at: "topRight" }),
  topLeftGlow: ambientBackdropStyles.glow({ at: "topLeft" }),
  bottomGlow: ambientBackdropStyles.glow({ at: "bottom" }),
} as const;

/** A spotlight position that eases after the pointer. */
function usePointerSpotlight() {
  const pointerX = useMotionValue(OFFSCREEN_POINTER);
  const pointerY = useMotionValue(OFFSCREEN_POINTER);
  const spotlightX = useSpring(pointerX, SPOTLIGHT_SPRING);
  const spotlightY = useSpring(pointerY, SPOTLIGHT_SPRING);
  const trackPointerSpotlight = () => {
    const handlePointerMove = ({ clientX, clientY }: PointerEvent) => {
      pointerX.set(clientX);
      pointerY.set(clientY);
    };
    window.addEventListener("pointermove", handlePointerMove, PASSIVE_LISTENER);
    return () => window.removeEventListener("pointermove", handlePointerMove);
  };

  useEffect(trackPointerSpotlight, [pointerX, pointerY]);

  return { spotlightX, spotlightY };
}

interface ScrollLinkedProps {
  readonly scrollYProgress: MotionValue<number>;
}

/** The hairline at the very top that fills as the page scrolls. */
function ScrollProgress({ scrollYProgress }: ScrollLinkedProps) {
  const scaleX = useSpring(scrollYProgress, PROGRESS_SPRING);
  const progressStyle = { scaleX };
  return (
    <motion.div
      aria-hidden={IS_HIDDEN_FROM_READERS}
      className={ambientBackdropStyles.progress()}
      style={progressStyle}
    />
  );
}

/** Soft coloured glows that drift slowly against the scroll. */
function GradientOrbs({ scrollYProgress }: ScrollLinkedProps) {
  const topOrbY = useTransform(scrollYProgress, SCROLL_RANGE, TOP_ORB_DRIFT);
  const bottomOrbY = useTransform(scrollYProgress, SCROLL_RANGE, BOTTOM_ORB_DRIFT);
  const topOrbStyle = { y: topOrbY };
  const bottomOrbStyle = { y: bottomOrbY };
  return (
    <>
      <motion.div style={topOrbStyle} className={CLASS_NAMES.topOrb}>
        <div className={CLASS_NAMES.topRightGlow} />
        <div className={CLASS_NAMES.topLeftGlow} />
      </motion.div>
      <motion.div style={bottomOrbStyle} className={CLASS_NAMES.bottomOrb}>
        <div className={CLASS_NAMES.bottomGlow} />
      </motion.div>
    </>
  );
}

/** The light that follows the pointer across the grid. */
function PointerSpotlight() {
  const { spotlightX: left, spotlightY: top } = usePointerSpotlight();
  const spotlightStyle = { left, top };
  return <motion.div className={ambientBackdropStyles.spotlight()} style={spotlightStyle} />;
}

type BackdropLayerProps = React.PropsWithChildren;

/** The fixed layer behind every page that holds the grid, the orbs and the pointer's glow. */
const BackdropLayer = ({ children }: BackdropLayerProps) => (
  <div aria-hidden={IS_HIDDEN_FROM_READERS} className={ambientBackdropStyles.layer()}>
    <div className={ambientBackdropStyles.grid()} />
    {children}
  </div>
);

export function AmbientBackdrop() {
  const { scrollYProgress } = useScroll();
  return (
    <>
      <ScrollProgress scrollYProgress={scrollYProgress} />
      <BackdropLayer>
        <GradientOrbs scrollYProgress={scrollYProgress} />
        <PointerSpotlight />
      </BackdropLayer>
    </>
  );
}
