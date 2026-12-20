"use client";

import React from "react";
import { motion } from "framer-motion";
import { difference } from "lodash-es";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ExtLabConfig } from "@/data/topic-schema";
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
  readonly config: ExtLabConfig;
  readonly isFlashing: boolean;
  readonly getName: (id: string) => string;
  readonly setA: string[];
  readonly setB: string[];
}

/** Whether the two vessels hold the same set, and what differs. */
export function EqualityVerdict({ isEqual, config, isFlashing, getName, setA, setB }: EqualityVerdictProps) {
  const onlyInA = difference(setA, setB);
  const onlyInB = difference(setB, setA);
  const resultIcon = isEqual ? (
    <CheckCircle2 className={lab.resultIcon({ isEqual })} />
  ) : (
    <AlertCircle className={lab.resultIcon({ isEqual })} />
  );
  const resultMessage = isEqual ? config.equalMessage : config.diffMessage;
  const onlyInAText = onlyInA.length > 0 ? `${config.onlyInAPrefix} ${onlyInA.map(getName).join(", ")}. ` : null;
  const onlyInBText = onlyInB.length > 0 ? `${config.onlyInBPrefix} ${onlyInB.map(getName).join(", ")}.` : null;
  const differenceNote = !isEqual ? (
    <span {...EXTENSIONALITY_LABS.difference}>
      {onlyInAText}
      {onlyInBText}
    </span>
  ) : null;
  const duplicateFlash = isFlashing ? <span {...EXTENSIONALITY_LABS.duplicateFlash}>{config.dupFlashMessage}</span> : null;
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
