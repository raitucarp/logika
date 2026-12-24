"use client";

import React from "react";
import { motion } from "motion/react";
import { PiCheckCircleFill } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { match } from "ts-pattern";
import type { FormatDefinition } from "@/data/catalog";
import { BUTTON_TYPE, GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { pill, surface, text } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { completionBanner as completionBannerStyles } from "./CompletionBanner.styles";

const { footnote } = formatsUiCopy;
const CLAIM_HOVER = { scale: 1.03 };
const CLAIM_TAP = { scale: 0.96 };

const BANNER_CLASS_NAME = joinClassNames(
  surface({ ambient: true, padding: "lg", className: completionBannerStyles.layout() }),
  GAMIFIED
);
const BADGE_CLASS_NAME = joinClassNames(pill({ tone: "gold" }), "gap-1.5");
const DETAIL_CLASS_NAME = text({ leading: "none", className: "mt-1" });

interface CompletionBannerProps {
  readonly currentFormat: FormatDefinition;
  /** Where the format sits among the formats this topic offers, counted from one. */
  readonly formatNumber: number;
  /** How many formats this topic offers. */
  readonly formatCount: number;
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
const bannerWordingOf = (isCompleted: boolean, points: number): BannerWording => {
  const whenCompleted = () => ({
    heading: footnote.completedHeading,
    detail: `${footnote.completedDetailPrefix}${points}${footnote.completedDetailSuffix}`,
    buttonLabel: `${footnote.completedButtonPrefix}${points}${footnote.pointsSuffix}`,
  });
  const whenPending = () => ({
    heading: footnote.pendingHeading,
    detail: `${footnote.pendingDetailPrefix}${points}${footnote.pendingDetailSuffix}`,
    buttonLabel: `${footnote.pendingButtonPrefix}${points}${footnote.pointsSuffix}`,
  });
  return match(isCompleted).with(true, whenCompleted).with(false, whenPending).exhaustive();
};

interface BannerMessageProps {
  readonly badgeLabel: string;
  readonly heading: string;
  readonly detail: string;
}

/** Which format this is, and where the reader stands with it. */
const BannerMessage = ({ badgeLabel, heading, detail }: BannerMessageProps) => (
  <div>
    <span className={BADGE_CLASS_NAME}>
      <GiSparkles className={ICON_SIZES.sm} />
      {badgeLabel}
    </span>
    <h3 className={completionBannerStyles.heading()}>{heading}</h3>
    <p className={DETAIL_CLASS_NAME}>{detail}</p>
  </div>
);

type ClaimButtonProps = Pick<CompletionBannerProps, "isCompleted" | "onClaimPoints"> & { readonly buttonLabel: string };

/** Marks the format done; once claimed it stays still and cannot be pressed again. */
function ClaimButton({ isCompleted, onClaimPoints, buttonLabel }: ClaimButtonProps) {
  const claimClassName = completionBannerStyles.claim({ completed: isCompleted });
  const claimHover = isCompleted ? undefined : CLAIM_HOVER;
  const claimTap = isCompleted ? undefined : CLAIM_TAP;
  return (
    <motion.button
      type={BUTTON_TYPE}
      whileHover={claimHover}
      whileTap={claimTap}
      onClick={onClaimPoints}
      disabled={isCompleted}
      className={claimClassName}
    >
      <PiCheckCircleFill className={ICON_SIZES.md} />
      {buttonLabel}
    </motion.button>
  );
}

interface BannerFrameProps {
  readonly children: React.ReactNode;
}

const BannerFrame = ({ children }: BannerFrameProps) => <div className={BANNER_CLASS_NAME}>{children}</div>;

export function CompletionBanner(props: CompletionBannerProps) {
  const { currentFormat, formatNumber, formatCount, points, isCompleted, onClaimPoints } = props;
  const { title: formatTitle } = currentFormat;
  const { heading, detail, buttonLabel } = bannerWordingOf(isCompleted, points);
  const badgeLabel = `${footnote.badgePrefix} ${formatNumber} ${footnote.badgeMiddle} ${formatCount} · ${formatTitle}`;
  return (
    <BannerFrame>
      <BannerMessage badgeLabel={badgeLabel} heading={heading} detail={detail} />
      <ClaimButton isCompleted={isCompleted} onClaimPoints={onClaimPoints} buttonLabel={buttonLabel} />
    </BannerFrame>
  );
}
