"use client";

import React from "react";
import { motion } from "framer-motion";
import { PiCheckCircleFill } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { match } from "ts-pattern";
import { FORMAT_SEQUENCE, type FormatDefinition } from "@/data/catalog";
import { pill, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { completionBanner as s } from "./CompletionBanner.styles";

const { footnote } = formatsUiCopy;
const CLAIM_HOVER = { scale: 1.03 };
const CLAIM_TAP = { scale: 0.96 };

interface CompletionBannerProps {
  readonly currentFormat: FormatDefinition;
  /** What this format pays in this topic. */
  readonly points: number;
  readonly isCompleted: boolean;
  readonly onClaimPoints: () => void;
}

interface BannerWording {
  readonly heading: string;
  readonly detail: string;
  readonly buttonLabel: string;
}

/** The banner's words before and after the format is marked done. */
const bannerWordingOf = (isCompleted: boolean, points: number): BannerWording =>
  match(isCompleted)
    .with(true, () => ({
      heading: footnote.completedHeading,
      detail: `${footnote.completedDetailPrefix}${points}${footnote.completedDetailSuffix}`,
      buttonLabel: `${footnote.completedButtonPrefix}${points}${footnote.pointsSuffix}`,
    }))
    .with(false, () => ({
      heading: footnote.pendingHeading,
      detail: `${footnote.pendingDetailPrefix}${points}${footnote.pendingDetailSuffix}`,
      buttonLabel: `${footnote.pendingButtonPrefix}${points}${footnote.pointsSuffix}`,
    }))
    .exhaustive();

export function CompletionBanner({ currentFormat, points, isCompleted, onClaimPoints }: CompletionBannerProps) {
  const { index: formatNumber, title: formatTitle } = currentFormat;
  const { heading, detail, buttonLabel } = bannerWordingOf(isCompleted, points);
  const badgeLabel = `${footnote.badgePrefix} ${formatNumber} ${footnote.badgeMiddle} ${FORMAT_SEQUENCE.length} · ${formatTitle}`;
  const bannerClassName = surface({ ambient: true, padding: "lg", className: s.layout() });
  const badgeClassName = cn(pill({ tone: "gold" }), "gap-1.5");
  const detailClassName = text({ leading: "none", className: "mt-1" });
  const claimClassName = s.claim({ completed: isCompleted });
  /** A claimed button stays still. */
  const claimHover = isCompleted ? undefined : CLAIM_HOVER;
  const claimTap = isCompleted ? undefined : CLAIM_TAP;

  return (
    <div className={bannerClassName}>
      <div>
        <span className={badgeClassName}>
          <GiSparkles className="h-3.5 w-3.5" />
          {badgeLabel}
        </span>
        <h3 className={s.heading()}>{heading}</h3>
        <p className={detailClassName}>{detail}</p>
      </div>

      <motion.button
        type="button"
        whileHover={claimHover}
        whileTap={claimTap}
        onClick={onClaimPoints}
        disabled={isCompleted}
        className={claimClassName}
      >
        <PiCheckCircleFill className="h-4 w-4" />
        {buttonLabel}
      </motion.button>
    </div>
  );
}
