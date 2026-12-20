"use client";

import React from "react";
import { motion } from "framer-motion";
import type { RussellMirrorConfiguration } from "@/data/schema/russell-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { lab } from "./lab.styles";
import type { Assumption } from "./RussellMirrorCard-parts";
import { TAP_SHRINK } from "./russell-mirror-card-helpers";

interface AssumeButtonsProps {
  readonly assumption: Assumption | null;
  readonly assume: (next: Assumption) => void;
  readonly configuration: RussellMirrorConfiguration;
}

/** Assume that R is in itself, or that it is not. */
export function AssumeButtons({ assumption, assume, configuration }: AssumeButtonsProps) {
  const renderAssumeButton = (assumptionOption: Assumption) => {
    const pickAssumption = () => assume(assumptionOption);
    const assumeLabel = assumptionOption === "in" ? configuration.assumeInLabel : configuration.assumeOutLabel;
    const assumptionButtonClassName = lab.toggle({
      active: assumption === assumptionOption,
      shape: "block",
      outlined: true,
    });
    return (
      <motion.button
        key={assumptionOption}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={pickAssumption}
        className={assumptionButtonClassName}
      >
        <RichMathText text={assumeLabel} />
      </motion.button>
    );
  };
  return (["in", "out"] as const).map(renderAssumeButton);
}
