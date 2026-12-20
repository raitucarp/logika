"use client";

import React, { useState } from "react";
import { motion, type Transition } from "framer-motion";
import type { ExtensionLabConfiguration } from "@/data/topic-schema";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { extensionSieve as otherExtensionSieve } from "./ExtensionSieveCard.styles";

interface RenderRuleButtonInput {
  id: "even" | "perfect" | "lt4";
  label: string;
}

const TAP_SHRINK = { scale: 0.96 };
const PASSING_LOOK = { scale: 1.05, opacity: 1 };
const FILTERED_LOOK = { scale: 0.94, opacity: 0.38 };
const ENTRY_TRANSITION: Transition = { type: "spring", stiffness: 320, damping: 22 };

const EXTENSION_SIEVE_CARD = {
  perfectNote: { className: "ml-2 text-xs text-ink-soft" },
  numberGrid: { className: "grid grid-cols-5 gap-2 sm:grid-cols-10" },
  resultBox: { className: surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-sm" }) },
  resultSet: { className: "font-mono-code" },
} as const;

interface ExtensionSieveCardProps {
  readonly sieve: ExtensionLabConfiguration["sieve"];
}

export function ExtensionSieveCard({ sieve }: ExtensionSieveCardProps) {
  const [sieveRule, setSieveRule] = useState<"perfect" | "even" | "lt4">("perfect");
  const followsSieveRule = (number: number) => {
    if (sieveRule === "perfect") return number === 6;
    if (sieveRule === "even") return number % 2 === 0;
    return number < 4;
  };

  const filtered = sieve.universe.filter(followsSieveRule);
  const renderRuleButton = ({ id, label }: RenderRuleButtonInput) => {
    const chooseSieveRule = () => setSieveRule(id);
    const sieveRuleButtonClassName = lab.toggle({ active: sieveRule === id, shape: "pill" });
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={chooseSieveRule}
        className={sieveRuleButtonClassName}
      >
        {label}
      </motion.button>
    );
  };

  const ruleButtons = sieve.rules.map(renderRuleButton);
  const renderNumberTile = (number: number) => {
    const isPassing = filtered.includes(number);
    const tileLook = isPassing ? PASSING_LOOK : FILTERED_LOOK;
    return (
      <motion.div
        key={number}
        animate={tileLook}
        transition={ENTRY_TRANSITION}
        className={otherExtensionSieve.cell({ pass: isPassing })}
      >
        {number}
      </motion.div>
    );
  };
  const numberTiles = sieve.universe.map(renderNumberTile);
  const perfectNote =
    sieveRule === "perfect" ? <span {...EXTENSION_SIEVE_CARD.perfectNote}>— {sieve.perfectNote}</span> : null;
  return (
    <section className={LAB_LOOKS.card}>
      <LabTitle eyebrow={sieve.eyebrow} title={sieve.title} look={LAB_EYEBROWS.secondary} />

      <div className={LAB_LOOKS.wrappingRow}>{ruleButtons}</div>

      <div {...EXTENSION_SIEVE_CARD.numberGrid}>{numberTiles}</div>

      <div {...EXTENSION_SIEVE_CARD.resultBox}>
        {sieve.resultPrefix}{" "}
        <strong {...EXTENSION_SIEVE_CARD.resultSet}>
          {"{"}
          {filtered.join(", ")}
          {"}"}
        </strong>
        {perfectNote}
      </div>
    </section>
  );
}
