"use client";

import React from "react";
import { motion } from "framer-motion";
import { size } from "lodash-es";
import type { RussellMirrorConfiguration } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_BADGES, LAB_BUTTONS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as russellStyles } from "./RussellLabs.styles";

export type Assumption = "in" | "out";

const ENTRY_FROM = { opacity: 0, x: -10 };

const ENTRY_TO = { opacity: 1, x: 0 };

interface MirrorButtonsProps {
  readonly assumption: Assumption | null;
  readonly hasReachedEnd: boolean;
  readonly advance: () => void;
  readonly configuration: RussellMirrorConfiguration;
  readonly reset: () => void;
  readonly explored: Assumption[];
}

/** Take the next step of the argument, or start again. */
export function MirrorButtons({
  assumption,
  hasReachedEnd,
  advance,
  configuration,
  reset,
  explored,
}: MirrorButtonsProps) {
  const isNextDisabled = assumption === null || hasReachedEnd;
  const nextButtonClassName = lab.toggle({ active: !hasReachedEnd && assumption !== null, shape: "pill" });
  return (
    <div className={russellStyles.choiceRow()}>
      <button type={BUTTON_TYPE} onClick={advance} disabled={isNextDisabled} className={nextButtonClassName}>
        {configuration.nextLabel}
      </button>
      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
        {configuration.resetLabel}
      </button>
      <span className={LAB_BADGES.selection}>
        {configuration.exploredPrefix} {size(explored)}/2
      </span>
    </div>
  );
}

interface ChainLineProps {
  readonly hasReachedEnd: boolean;
  readonly index: number;
  readonly chain: string[];
  readonly line: string;
}

/** One line of the argument. */
export function ChainLine({ hasReachedEnd, index, chain, line }: ChainLineProps) {
  const chainLineClassName = russellStyles.chainStep({ final: hasReachedEnd && index === size(chain) - 1 });
  return (
    <motion.li initial={ENTRY_FROM} animate={ENTRY_TO} className={chainLineClassName}>
      <span className={russellStyles.chainIndex()}>{index + 1}</span>
      <span>
        <RichMathText text={line} />
      </span>
    </motion.li>
  );
}
