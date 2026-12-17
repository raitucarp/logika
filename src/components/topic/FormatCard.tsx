"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiSparkles } from "react-icons/gi";
import { PiCheckCircleFill } from "react-icons/pi";
import { getSectionUrl, type FormatDefinition, type SectionNode } from "@/data/catalog";
import { formatPoints } from "@/lib/gamification";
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

/** A tick on the picture once the format is done. */
function DoneBadge({ isDone }: { readonly isDone: boolean }) {
  if (!isDone) return null;
  return (
    <div className={s.doneBadge()}>
      <PiCheckCircleFill className="h-4 w-4" />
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

/** One format on a topic's contents page: picture, number, title, and the points and minutes it takes. */
export function FormatCard({ section, format, isDone, ownCard }: FormatCardProps) {
  const { slug, title, description, index, minutes, gradient } = format;
  const { id: sectionId, title: sectionTitle } = section;
  const FormatIcon = FORMAT_ICONS[slug];
  const formatUrl = getSectionUrl(section, slug);
  const cardImage = getFormatCardImage(section, slug);
  const imageAlt = `${title} — ${sectionTitle}`;
  const imageClassName = coverImage({ className: FORMAT_CARD_OBJECT_POS[slug] ?? DEFAULT_OBJECT_POSITION });
  const cardClassName = s.card({ done: isDone, className: gradient });
  const titleClassName = heading({ level: "sm", className: "leading-snug" });
  const footerClassName = cn(cardFooter({ size: "sm" }), "text-[12px]");
  const formatNumber = String(index).padStart(INDEX_DIGITS, "0");
  const pointsLine = `+${formatPoints(sectionId, slug)} ${pointsUnit}`;
  const minutesLine = `~${minutes} ${minutesUnit}`;
  const shownTitle = ownCard?.title ?? title;
  const shownDescription = ownCard?.description ?? description;

  return (
    <motion.div whileHover={CARD_HOVER} transition={CARD_SPRING}>
      <AppLink href={formatUrl} className={cardClassName}>
        <div className={s.media()}>
          <img src={cardImage} alt={imageAlt} className={imageClassName} />
          <div className={s.scrim()} />
          <div className={s.indexBadge()}>
            <FormatIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>{formatNumber}</span>
          </div>
          <DoneBadge isDone={isDone} />
        </div>
        <div className={s.body()}>
          <div>
            <OwnFormatLabel ownCard={ownCard} formatTitle={title} />
            <h3 className={titleClassName}>{shownTitle}</h3>
            <p className={s.description()}>{shownDescription}</p>
          </div>
          <div className={footerClassName}>
            <span className={s.xp()}>
              <GiSparkles className="h-3 w-3" /> {pointsLine}
            </span>
            <span className="text-ink-muted">{minutesLine}</span>
          </div>
        </div>
      </AppLink>
    </motion.div>
  );
}
