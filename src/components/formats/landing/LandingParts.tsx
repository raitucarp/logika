"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { PiCheckBold, PiShuffleBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { landing as s } from "../LandingFormat.styles";

type Landing = TopicContent["landing"];
type Takeaway = Landing["takeaways"][number];
type QuickDemo = NonNullable<Landing["quickDemo"]>;

const SWAP_TAP = { scale: 0.95 };

export function TakeawayItem({ takeaway: { title, detail } }: { readonly takeaway: Takeaway }) {
  return (
    <li className={s.takeaway()}>
      <span className={s.check()}>
        <PiCheckBold className="h-3 w-3" />
      </span>
      <div className="min-w-0">
        <div className="text-xs font-semibold leading-snug">
          <RichMathText text={title} />
        </div>
        <p className={text({ size: "sm", className: "mt-1" })}>
          <RichMathText text={detail} />
        </p>
      </div>
    </li>
  );
}

/** A formula the reader can flip to its swapped form and back, when the topic has one. */
export function QuickDemoSwap({ quickDemo }: { readonly quickDemo?: QuickDemo }) {
  const [isSwapped, setIsSwapped] = useState(false);
  if (!quickDemo) return null;
  const { initialTex, swappedTex, swapLabel } = quickDemo;
  const demoTex = isSwapped ? swappedTex : initialTex;
  const toggleSwap = () => setIsSwapped((wasSwapped) => !wasSwapped);
  return (
    <div className={s.demo()}>
      <div className="text-xs sm:text-sm">
        <MathTex tex={demoTex} />
      </div>
      <motion.button type="button" whileTap={SWAP_TAP} onClick={toggleSwap} className={s.swap()}>
        <PiShuffleBold className="h-3.5 w-3.5" />
        {swapLabel}
      </motion.button>
    </div>
  );
}
