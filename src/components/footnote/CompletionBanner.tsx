"use client";

import React from "react";
import { motion } from "framer-motion";
import { PiCheckCircleFill } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { FORMAT_SEQUENCE, type FormatDefinition } from "@/data/catalog";
import { pill, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { completionBanner as s } from "./CompletionBanner.styles";

export function CompletionBanner({
  currentFormat,
  isCompleted,
  onClaimPoints,
}: {
  currentFormat: FormatDefinition;
  isCompleted: boolean;
  onClaimPoints: () => void;
}) {
  const { footnote } = formatsUiCopy;

  return (
    <div className={surface({ ambient: true, padding: "lg", className: s.layout() })}>
      <div>
        <span className={cn(pill({ tone: "gold" }), "gap-1.5")}>
          <GiSparkles className="h-3.5 w-3.5" />
          {footnote.badgePrefix} {currentFormat.index} {footnote.badgeMiddle} {FORMAT_SEQUENCE.length} · {currentFormat.title}
        </span>
        <h3 className={s.heading()}>
          {isCompleted ? footnote.completedHeading : footnote.pendingHeading}
        </h3>
        <p className={text({ leading: "none", className: "mt-1" })}>
          {isCompleted
            ? `${footnote.completedDetailPrefix}${currentFormat.xp}${footnote.completedDetailSuffix}`
            : `${footnote.pendingDetailPrefix}${currentFormat.xp}${footnote.pendingDetailSuffix}`}
        </p>
      </div>

      <motion.button
        type="button"
        whileHover={isCompleted ? undefined : { scale: 1.03 }}
        whileTap={isCompleted ? undefined : { scale: 0.96 }}
        onClick={onClaimPoints}
        disabled={isCompleted}
        className={s.claim({ completed: isCompleted })}
      >
        <PiCheckCircleFill className="h-4 w-4" />
        {isCompleted
          ? `${footnote.completedButtonPrefix}${currentFormat.xp}${footnote.pointsSuffix}`
          : `${footnote.pendingButtonPrefix}${currentFormat.xp}${footnote.pointsSuffix}`}
      </motion.button>
    </div>
  );
}
