"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { PiShuffleBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { landing as landingStyles } from "../LandingFormat.styles";
import { Box } from "@/components/ui/Blocks";

type QuickDemo = NonNullable<TopicContent["landing"]["quickDemo"]>;

const FORMULA_CLASS_NAME = "text-xs sm:text-sm";
const SWAP_TAP = { scale: 0.95 };

const toggleIsSwapped = (wasSwapped: boolean) => !wasSwapped;

interface QuickDemoSwapProps {
  readonly quickDemo?: QuickDemo;
}

/** A formula the reader can flip to its swapped form and back, when the topic has one. */
export function QuickDemoSwap({ quickDemo }: QuickDemoSwapProps) {
  const [isSwapped, setIsSwapped] = useState(false);
  if (!quickDemo) return null;
  const { initialTex, swappedTex, swapLabel } = quickDemo;
  const demoTex = isSwapped ? swappedTex : initialTex;
  const toggleSwap = () => setIsSwapped(toggleIsSwapped);
  return (
    <Box className={landingStyles.demo()}>
      <Box className={FORMULA_CLASS_NAME}>
        <MathTex tex={demoTex} />
      </Box>
      <motion.button type={BUTTON_TYPE} whileTap={SWAP_TAP} onClick={toggleSwap} className={landingStyles.swap()}>
        <PiShuffleBold className={ICON_SIZES.sm} />
        {swapLabel}
      </motion.button>
    </Box>
  );
}
