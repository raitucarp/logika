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
export function AmbientBackdrop() {
  const mouseX = useMotionValue(-600);
  const mouseY = useMotionValue(-600);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.5 });

  const { scrollYProgress } = useScroll();
  const orbTopY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const orbBottomY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const progressScaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30 });

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [mouseX, mouseY]);

  return (
    <>
      {/* Ultra-slim Scroll Progress Hairline at very top */}
      <motion.div aria-hidden="true" className={s.progress()} style={{ scaleX: progressScaleX }} />

      {/* Fixed Atmospheric Backdrop Layer */}
      <div aria-hidden="true" className={s.layer()}>
        {/* 1. Ultra-Fine Editorial Grid across entire page */}
        <div className={s.grid()} />

        {/* 2. Scroll-Parallax Ambient Gradient Orbs */}
        <motion.div style={{ y: orbTopY }} className={s.orb({ place: "top" })}>
          <div className={s.glow({ at: "topRight" })} />
          <div className={s.glow({ at: "topLeft" })} />
        </motion.div>
        <motion.div style={{ y: orbBottomY }} className={s.orb({ place: "bottom" })}>
          <div className={s.glow({ at: "bottom" })} />
        </motion.div>

        {/* 3. Interactive Mouse-Follow Soft Spotlight Aura */}
        <motion.div className={s.spotlight()} style={{ left: smoothX, top: smoothY }} />
      </div>
    </>
  );
}
