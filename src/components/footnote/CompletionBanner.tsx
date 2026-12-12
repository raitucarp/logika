"use client";

import React from "react";
import { motion } from "framer-motion";
import { PiCheckCircleFill } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { FORMAT_SEQUENCE, type FormatDefinition } from "@/data/catalog";
import formatsUiCopy from "@/data/copy/formats-ui.json";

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
    <div className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
      <div>
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 16%, transparent)", color: "var(--accent-gold)" }}
        >
          <GiSparkles className="h-3.5 w-3.5" />
          {footnote.badgePrefix} {currentFormat.index} {footnote.badgeMiddle} {FORMAT_SEQUENCE.length} · {currentFormat.title}
        </span>
        <h3 className="font-display text-xl sm:text-2xl font-bold mt-2">
          {isCompleted ? footnote.completedHeading : footnote.pendingHeading}
        </h3>
        <p className="text-sm mt-1" style={{ color: "var(--ink-secondary)" }}>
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
        className={`shrink-0 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-all ${
          isCompleted ? "opacity-80 cursor-default" : "cursor-pointer shadow-md"
        }`}
        style={{ backgroundColor: isCompleted ? "var(--accent-secondary)" : "var(--accent-primary)" }}
      >
        <PiCheckCircleFill className="h-4 w-4" />
        {isCompleted
          ? `${footnote.completedButtonPrefix}${currentFormat.xp}${footnote.pointsSuffix}`
          : `${footnote.pendingButtonPrefix}${currentFormat.xp}${footnote.pointsSuffix}`}
      </motion.button>
    </div>
  );
}
