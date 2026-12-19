"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { PiShuffleBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { landing as s } from "../LandingFormat.styles";

type QuickDemo = NonNullable<TopicContent["landing"]["quickDemo"]>;

const FORMULA_CLASS_NAME = "text-xs sm:text-sm";
const SWAP_TAP = { scale: 0.95 };

/** A formula the reader can flip to its swapped form and back, when the topic has one. */
export function QuickDemoSwap({ quickDemo }: { readonly quickDemo?: QuickDemo }) {
  const [isSwapped, setIsSwapped] = useState(false);
  if (!quickDemo) return null;
  const { initialTex, swappedTex, swapLabel } = quickDemo;
  const demoTex = isSwapped ? swappedTex : initialTex;
  const toggleSwap = () => setIsSwapped((wasSwapped) => !wasSwapped);
  return (
    <div className={s.demo()}>
      <div className={FORMULA_CLASS_NAME}>
        <MathTex tex={demoTex} />
      </div>
      <motion.button type={BUTTON_TYPE} whileTap={SWAP_TAP} onClick={toggleSwap} className={s.swap()}>
        <PiShuffleBold className={ICON_SIZES.sm} />
        {swapLabel}
      </motion.button>
    </div>
  );
}
