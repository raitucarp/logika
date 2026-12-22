"use client";

import React from "react";
import { motion } from "motion/react";
import { difference } from "lodash-es";
import { PiWarningCircleBold, PiCheckCircleBold } from "react-icons/pi";
import type { ExtensionLabConfiguration } from "@/data/topic-schema";
import { surface } from "@/components/ui/recipes";
import { lab } from "./lab.styles";

export const EXTENSIONALITY_LABS = {
  difference: { className: "ml-1.5 font-normal text-ink-soft" },
  duplicateFlash: { className: "animate-pulse text-xs font-semibold text-gold" },
  card: { className: surface({ padding: "lg", ambient: true, className: "space-y-6" }) },
  result: { layout: true },
  resultRow: { className: "flex items-center gap-2.5" },
  resultMessage: { className: "text-sm font-semibold" },
  vesselGrid: { className: "grid grid-cols-1 gap-5 md:grid-cols-2" },
} as const;

interface EqualityVerdictProps {
  readonly isEqual: boolean;
  readonly configuration: ExtensionLabConfiguration;
  readonly isFlashing: boolean;
  readonly getName: (id: string) => string;
  readonly firstSet: string[];
  readonly secondSet: string[];
}

/** Whether the two vessels hold the same set, and what differs. */
export function EqualityVerdict({
  isEqual,
  configuration,
  isFlashing,
  getName,
  firstSet,
  secondSet,
}: EqualityVerdictProps) {
  const onlyInFirst = difference(firstSet, secondSet);
  const onlyInSecond = difference(secondSet, firstSet);
  const resultIcon = isEqual ? (
    <PiCheckCircleBold className={lab.resultIcon({ isEqual })} />
  ) : (
    <PiWarningCircleBold className={lab.resultIcon({ isEqual })} />
  );
  const resultMessage = isEqual ? configuration.equalMessage : configuration.differentMessage;
  const onlyInFirstText =
    onlyInFirst.length > 0 ? `${configuration.onlyInFirstPrefix} ${onlyInFirst.map(getName).join(", ")}. ` : null;
  const onlyInSecondText =
    onlyInSecond.length > 0 ? `${configuration.onlyInSecondPrefix} ${onlyInSecond.map(getName).join(", ")}.` : null;
  const differenceNote = !isEqual ? (
    <span {...EXTENSIONALITY_LABS.difference}>
      {onlyInFirstText}
      {onlyInSecondText}
    </span>
  ) : null;
  const duplicateFlash = isFlashing ? (
    <span {...EXTENSIONALITY_LABS.duplicateFlash}>{configuration.duplicateFlashMessage}</span>
  ) : null;
  return (
    <motion.div {...EXTENSIONALITY_LABS.result} className={lab.resultBanner({ isEqual })}>
      <div {...EXTENSIONALITY_LABS.resultRow}>
        {resultIcon}
        <div {...EXTENSIONALITY_LABS.resultMessage}>
          {resultMessage}
          {differenceNote}
        </div>
      </div>
      {duplicateFlash}
    </motion.div>
  );
}
