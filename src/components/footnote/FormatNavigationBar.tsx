"use client";

import React from "react";
import { PiArrowLeftBold, PiArrowRightBold, PiSquaresFourDuotone } from "react-icons/pi";
import { getAdjacentFormats, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import { P, match } from "ts-pattern";
import { AppLink } from "@/components/ui/primitives";
import navigationCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { formatNavigation as otherFormatNavigation } from "./FormatNavigationBar.styles";
import type { FormatDefinition } from "@/data/catalog/types";

const {
  prevLabel: previousLabel,
  topicPageLabel,
  tocLabel: tableOfContentsLabel,
  nextLabel,
  topicDoneLabel,
  backToMapLabel,
} = navigationCopy.formatNav;
const SECONDARY_ARROW_CLASS_NAME = otherFormatNavigation.arrow({ tone: "secondary" });
const CARD_TEXT_CLASS_NAME = "min-w-0";
const TABLE_OF_CONTENTS_LABEL_CLASS_NAME = "text-xs font-semibold";
/** The card after the topic link sits at the bar's far end. */
const IS_PREVIOUS_AT_END = false;
const IS_NEXT_AT_END = true;

interface NavigationCardProps {
  readonly href: string;
  readonly kicker: string;
  readonly title: string;
  readonly icon: React.ReactNode;
  readonly isEnd: boolean;
}

/** One side of the bar: a kicker and title with an icon on its outer edge. */
function NavigationCard({ href, kicker, title, icon, isEnd }: NavigationCardProps) {
  const cardClassName = isEnd ? otherFormatNavigation.card({ align: "end" }) : otherFormatNavigation.card();
  const leadingIcon = isEnd ? null : icon;
  const trailingIcon = isEnd ? icon : null;
  return (
    <AppLink href={href} className={cardClassName}>
      {leadingIcon}
      <div className={CARD_TEXT_CLASS_NAME}>
        <div className={otherFormatNavigation.kicker()}>{kicker}</div>
        <div className={otherFormatNavigation.title()}>{title}</div>
      </div>
      {trailingIcon}
    </AppLink>
  );
}

interface TopicTableOfContentsLinkProps {
  readonly topicUrl: string;
  readonly topicTitle: string;
}

/** The middle of the bar: back to the topic's own page. */
const TopicTableOfContentsLink = ({ topicUrl, topicTitle }: TopicTableOfContentsLinkProps) => (
  <AppLink href={topicUrl} className={otherFormatNavigation.tableOfContents()}>
    <PiSquaresFourDuotone className={otherFormatNavigation.tableOfContentsIcon()} />
    <span className={TABLE_OF_CONTENTS_LABEL_CLASS_NAME}>{tableOfContentsLabel}</span>
    <span className={otherFormatNavigation.tableOfContentsSubtitle()}>{topicTitle}</span>
  </AppLink>
);

interface FormatNavigationBarProps {
  readonly section: SectionNode;
  readonly formatSlug: FormatSlug;
}

const otherwiseNextCard = () => ({
  href: SITE_ROUTES.map,
  kicker: topicDoneLabel,
  title: backToMapLabel,
  icon: <PiArrowRightBold className={SECONDARY_ARROW_CLASS_NAME} />,
});

const NAVIGATION_GRID_CLASS_NAME = otherFormatNavigation.grid();

interface NavigationGridProps {
  readonly children: React.ReactNode;
}

const NavigationGrid = ({ children }: NavigationGridProps) => (
  <div className={NAVIGATION_GRID_CLASS_NAME}>{children}</div>
);

export function FormatNavigationBar({ section, formatSlug }: FormatNavigationBarProps) {
  const { previous, next } = getAdjacentFormats(formatSlug, section);
  const { shortTitle } = section;
  const topicUrl = getSectionUrl(section);
  const whenPreviousCard = ({ slug, title }: FormatDefinition) => ({
    href: getSectionUrl(section, slug),
    kicker: previousLabel,
    title,
    icon: <PiArrowLeftBold className={otherFormatNavigation.arrow()} />,
  });
  const otherwisePreviousCard = () => ({
    href: topicUrl,
    kicker: topicPageLabel,
    title: shortTitle,
    icon: <PiSquaresFourDuotone className={SECONDARY_ARROW_CLASS_NAME} />,
  });

  /** Before the first format the bar goes back to the topic page; after the last, on to the map. */
  const previousCard = match(previous).with(P.nonNullable, whenPreviousCard).otherwise(otherwisePreviousCard);
  const whenNextCard = ({ slug, title }: FormatDefinition) => ({
    href: getSectionUrl(section, slug),
    kicker: nextLabel,
    title,
    icon: <PiArrowRightBold className={otherFormatNavigation.arrow()} />,
  });
  const nextCard = match(next).with(P.nonNullable, whenNextCard).otherwise(otherwiseNextCard);

  return (
    <NavigationGrid>
      <NavigationCard {...previousCard} isEnd={IS_PREVIOUS_AT_END} />
      <TopicTableOfContentsLink topicUrl={topicUrl} topicTitle={shortTitle} />
      <NavigationCard {...nextCard} isEnd={IS_NEXT_AT_END} />
    </NavigationGrid>
  );
}
