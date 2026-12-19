"use client";

import React, { useState } from "react";
import { motion, type Transition } from "framer-motion";
import type { ExtLabConfig } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";
import { extSieve as s } from "./ExtSieveCard.styles";

const TAP_SHRINK = { scale: 0.96 };
const PASSING_LOOK = { scale: 1.05, opacity: 1 };
const FILTERED_LOOK = { scale: 0.94, opacity: 0.38 };
const ENTRY_TRANSITION: Transition = { type: "spring", stiffness: 320, damping: 22 };

export function ExtSieveCard({ sieve }: { readonly sieve: ExtLabConfig["sieve"] }) {
  const [sieveRule, setSieveRule] = useState<"perfect" | "even" | "lt4">("perfect");

  const filtered = sieve.universe.filter((n) => {
    if (sieveRule === "perfect") return n === 6;
    if (sieveRule === "even") return n % 2 === 0;
    return n < 4;
  });

  const ruleButtons = sieve.rules.map(({ id, label }) => {
    const chooseSieveRule = () => setSieveRule(id);
    return (
      <motion.button
        key={id}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={chooseSieveRule}
        className={lab.toggle({ active: sieveRule === id, shape: "pill" })}
      >
        {label}
      </motion.button>
    );
  });
  const numberTiles = sieve.universe.map((n) => {
    const isPassing = filtered.includes(n);
    const tileLook = isPassing ? PASSING_LOOK : FILTERED_LOOK;
    return (
      <motion.div
        key={n}
        animate={tileLook}
        transition={ENTRY_TRANSITION}
        className={s.cell({ pass: isPassing })}
      >
        {n}
      </motion.div>
    );
  });
  const perfectNote = sieveRule === "perfect" ? <span className="ml-2 text-xs text-ink-soft">— {sieve.perfectNote}</span> : null;
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "secondary" })}>{sieve.eyebrow}</span>
        <h2 className={lab.title()}>
          <RichMathText text={sieve.title} />
        </h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {ruleButtons}
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {numberTiles}
      </div>

      <div className={surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-sm" })}>
        {sieve.resultPrefix}{" "}
        <strong className="font-mono-code">
          {"{"}{filtered.join(", ")}{"}"}
        </strong>
        {perfectNote}
      </div>
    </section>
  );
}
