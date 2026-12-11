"use client";

import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform } from "framer-motion";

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
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] origin-left pointer-events-none"
        style={{
          scaleX: progressScaleX,
          background:
            "linear-gradient(90deg, var(--accent-primary), var(--accent-gold), var(--accent-secondary))",
        }}
      />

      {/* Fixed Atmospheric Backdrop Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        {/* 1. Ultra-Fine Editorial Grid across entire page */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            opacity: 0.85,
          }}
        />

        {/* 2. Scroll-Parallax Ambient Gradient Orbs */}
        <motion.div
          style={{
            y: orbTopY,
            background:
              "radial-gradient(circle at 18% 14%, color-mix(in srgb, var(--accent-primary) 14%, transparent) 0%, transparent 52%), radial-gradient(circle at 86% 18%, color-mix(in srgb, var(--accent-secondary) 14%, transparent) 0%, transparent 50%)",
          }}
          className="absolute -inset-x-24 -top-24 h-[85vh]"
        />
        <motion.div
          style={{
            y: orbBottomY,
            background:
              "radial-gradient(circle at 52% 88%, color-mix(in srgb, var(--accent-gold) 15%, transparent) 0%, transparent 54%)",
          }}
          className="absolute -inset-x-24 -bottom-24 h-[75vh]"
        />

        {/* 3. Interactive Mouse-Follow Soft Spotlight Aura */}
        <motion.div
          className="hidden md:block absolute w-[540px] h-[540px] rounded-full -translate-x-1/2 -translate-y-1/2"
          style={{
            left: smoothX,
            top: smoothY,
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent-gold) 13%, transparent) 0%, color-mix(in srgb, var(--accent-primary) 6%, transparent) 38%, transparent 70%)",
          }}
        />
      </div>
    </>
  );
}
