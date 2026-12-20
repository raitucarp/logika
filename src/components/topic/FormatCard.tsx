"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiSparkles } from "react-icons/gi";
import { PiCheckCircleFill } from "react-icons/pi";
import { getSectionUrl, type FormatDefinition, type SectionNode } from "@/data/catalog";
import { formatPoints } from "@/lib/gamification";
import { GAMIFIED, ICON_SIZES } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, coverImage, heading } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import pagesCopy from "@/data/copy/pages.json";
import type { TopicCard } from "@/data/topic-cards";
import { FORMAT_CARD_OBJECT_POS, FORMAT_ICONS, getFormatCardImage } from "./format-card-meta";
import { topicTocGrid as s } from "../TopicTocGrid.styles";

const { pointsUnit, minutesUnit } = pagesCopy.topic;
const CARD_HOVER = { y: -3 };
const CARD_SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;
const DEFAULT_OBJECT_POSITION = "object-center";
const INDEX_DIGITS = 2;

const CLASS_NAMES = {
  formatIcon: "h-3.5 w-3.5 text-amber-300",
  title: heading({ level: "sm", className: "leading-snug" }),
  footer: cn(cardFooter({ size: "sm" }), "text-[12px]"),
  minutes: "text-ink-muted",
} as const;

/** A tick on the picture once the format is done. */
function DoneBadge({ isDone }: { readonly isDone: boolean }) {
  if (!isDone) return null;
  return (
    <div className={s.doneBadge()}>
      <PiCheckCircleFill className={ICON_SIZES.md} />
    </div>
  );
}

/** The topic's own name for the format (the kind of game, say), when it gives one. */
function OwnFormatLabel({ ownCard, formatTitle }: { readonly ownCard?: TopicCard; readonly formatTitle: string }) {
  if (!ownCard) return null;
  return <span className={s.formatLabel()}>{ownCard.label ?? formatTitle}</span>;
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
  const imageClassName = coverImage({ className: FORMAT_CARD_OBJECT_POS[slug] ?? DEFAULT_OBJECT_POSITION });
  const formatNumber = String(index).padStart(INDEX_DIGITS, "0");
  return (
    <div className={s.media()}>
      <img src={cardImage} alt={imageAlt} className={imageClassName} />
      <div className={s.scrim()} />
      <div className={s.indexBadge()}>
        <FormatIcon className={CLASS_NAMES.formatIcon} />
        <span>{formatNumber}</span>
      </div>
      <DoneBadge isDone={isDone} />
    </div>
  );
}

/** What the format is worth and how long it takes. */
function FormatCardFooter({ section, format }: Pick<FormatCardProps, "section" | "format">) {
  const { slug, minutes } = format;
  const pointsLine = `+${formatPoints(section.id, slug)} ${pointsUnit}`;
  const minutesLine = `~${minutes} ${minutesUnit}`;
  return (
    <div className={CLASS_NAMES.footer}>
      <span className={s.xp({ className: GAMIFIED })}>
        <GiSparkles className={ICON_SIZES.xs} /> {pointsLine}
      </span>
      <span className={CLASS_NAMES.minutes}>{minutesLine}</span>
    </div>
  );
}

function FormatCardText({ format, ownCard }: Pick<FormatCardProps, "format" | "ownCard">) {
  const { title, description } = format;
  const shownTitle = ownCard?.title ?? title;
  const shownDescription = ownCard?.description ?? description;
  return (
    <div>
      <OwnFormatLabel ownCard={ownCard} formatTitle={title} />
      <h3 className={CLASS_NAMES.title}>{shownTitle}</h3>
      <p className={s.description()}>{shownDescription}</p>
    </div>
  );
}

/** One format on a topic's contents page: picture, number, title, and the points and minutes it takes. */
export function FormatCard({ section, format, isDone, ownCard }: FormatCardProps) {
  const formatUrl = getSectionUrl(section, format.slug);
  const cardClassName = s.card({ done: isDone, className: format.gradient });
  return (
    <motion.div whileHover={CARD_HOVER} transition={CARD_SPRING}>
      <AppLink href={formatUrl} className={cardClassName}>
        <FormatCardMedia section={section} format={format} isDone={isDone} />
        <div className={s.body()}>
          <FormatCardText format={format} ownCard={ownCard} />
          <FormatCardFooter section={section} format={format} />
        </div>
      </AppLink>
    </motion.div>
  );
}
