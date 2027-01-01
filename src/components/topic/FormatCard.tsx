"use client";

import React from "react";
import { motion } from "motion/react";
import { PiCheckCircleFill } from "react-icons/pi";
import { getSectionUrl, type FormatDefinition, type SectionNode } from "@/data/catalog";
import { formatPoints } from "@/lib/gamification";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { MaskIcon } from "@/components/ui/MaskIcon";
import { cardFooter, coverImage, heading, iconStyle } from "@/components/ui/recipes";
import { joinClassNames } from "@/lib/class-names";
import pagesCopy from "@/data/copy/pages.json";
import type { TopicCard } from "@/data/topic-cards";
import { FORMAT_CARD_OBJECT_POSITION, FORMAT_ICONS, getFormatCardImage } from "./format-card-meta";
import { topicTableOfContentsGrid as otherTopicTableOfContentsGrid } from "../TopicTableOfContentsGrid.styles";
import { padStart } from "lodash-es";
import { TopicImage } from "@/components/preview/TopicImage";

const { pointsUnit, minutesUnit } = pagesCopy.topic;
const CARD_HOVER = { y: -3 };
const CARD_SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;
const DEFAULT_OBJECT_POSITION = "object-center";
const INDEX_DIGITS = 2;
/** Every format card shows it, so it is a CSS mask rather than a repeated inline path. */
const POINTS_ICON = "sparkles";

const CLASS_NAMES = {
  formatIcon: iconStyle({ size: "3.5", tone: "amber" }),
  title: heading({ level: "sm", className: "leading-snug" }),
  footer: joinClassNames(cardFooter({ size: "sm" }), "text-[12px]"),
  minutes: "text-ink-muted",
} as const;

interface DoneBadgeProps {
  readonly isDone: boolean;
}

/** A tick on the picture once the format is done. */
function DoneBadge({ isDone }: DoneBadgeProps) {
  if (!isDone) return null;
  return (
    <div className={otherTopicTableOfContentsGrid.doneBadge()}>
      <PiCheckCircleFill className={ICON_SIZES.md} />
    </div>
  );
}

interface OwnFormatLabelProps {
  readonly ownCard?: TopicCard;
  readonly formatTitle: string;
}

/** The topic's own name for the format (the kind of game, say), when it gives one. */
function OwnFormatLabel({ ownCard, formatTitle }: OwnFormatLabelProps) {
  if (!ownCard) return null;
  const cardLabel = ownCard.label ?? formatTitle;
  return <span className={otherTopicTableOfContentsGrid.formatLabel()}>{cardLabel}</span>;
}

export interface FormatCardProps {
  readonly section: SectionNode;
  readonly format: FormatDefinition;
  readonly isDone: boolean;
  /** This topic's own wording for the card, if it has any. */
  readonly ownCard?: TopicCard;
}

/** The format's picture with its number, and a tick once done. */
function FormatCardMedia({ section, format, isDone }: Omit<FormatCardProps, "ownCard">) {
  const { slug, title, index } = format;
  const FormatIcon = FORMAT_ICONS[slug];
  const cardImage = getFormatCardImage(section, slug);
  const imageAlt = `${title} — ${section.title}`;
  const imageClassName = coverImage({ className: FORMAT_CARD_OBJECT_POSITION[slug] ?? DEFAULT_OBJECT_POSITION });
  const formatNumber = padStart(String(index), INDEX_DIGITS, "0");
  return (
    <div className={otherTopicTableOfContentsGrid.media()}>
      <TopicImage source={cardImage} fallbackAlt={imageAlt} className={imageClassName} />
      <div className={otherTopicTableOfContentsGrid.scrim()} />
      <div className={otherTopicTableOfContentsGrid.indexBadge()}>
        <FormatIcon className={CLASS_NAMES.formatIcon} />
        <span>{formatNumber}</span>
      </div>
      <DoneBadge isDone={isDone} />
    </div>
  );
}

type FormatCardFooterProps = Pick<FormatCardProps, "section" | "format">;

/** What the format is worth and how long it takes. */
function FormatCardFooter({ section, format }: FormatCardFooterProps) {
  const { slug, minutes } = format;
  const pointsLine = `+${formatPoints(section.id, slug)} ${pointsUnit}`;
  const minutesLine = `~${minutes} ${minutesUnit}`;
  return (
    <div className={CLASS_NAMES.footer}>
      <span className={otherTopicTableOfContentsGrid.xp({ className: GAMIFIED })}>
        <MaskIcon name={POINTS_ICON} className={ICON_SIZES.xs} /> {pointsLine}
      </span>
      <span className={CLASS_NAMES.minutes}>{minutesLine}</span>
    </div>
  );
}

type FormatCardTextProps = Pick<FormatCardProps, "format" | "ownCard">;

function FormatCardText({ format, ownCard }: FormatCardTextProps) {
  const { title, description } = format;
  const shownTitle = ownCard?.title ?? title;
  const shownDescription = ownCard?.description ?? description;
  return (
    <div>
      <OwnFormatLabel ownCard={ownCard} formatTitle={title} />
      <h3 className={CLASS_NAMES.title}>{shownTitle}</h3>
      <p className={otherTopicTableOfContentsGrid.description()}>{shownDescription}</p>
    </div>
  );
}

interface CardBodyProps {
  readonly children: React.ReactNode;
}

const CardBody = ({ children }: CardBodyProps) => (
  <div className={otherTopicTableOfContentsGrid.body()}>{children}</div>
);

/** One format on a topic's contents page: picture, number, title, and the points and minutes it takes. */
export function FormatCard({ section, format, isDone, ownCard }: FormatCardProps) {
  const formatUrl = getSectionUrl(section, format.slug);
  const cardClassName = otherTopicTableOfContentsGrid.card({ done: isDone, className: format.gradient });
  return (
    <motion.div whileHover={CARD_HOVER} transition={CARD_SPRING}>
      <AppLink href={formatUrl} className={cardClassName}>
        <FormatCardMedia section={section} format={format} isDone={isDone} />
        <CardBody>
          <FormatCardText format={format} ownCard={ownCard} />
          <FormatCardFooter section={section} format={format} />
        </CardBody>
      </AppLink>
    </motion.div>
  );
}
