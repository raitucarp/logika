"use client";

import React from "react";
import { PiArrowLeftBold, PiArrowRightBold, PiSquaresFourDuotone } from "react-icons/pi";
import {
  getAdjacentFormats,
  getSectionUrl,
  type FormatSlug,
  type SectionNode,
} from "@/data/catalog";
import { P, match } from "ts-pattern";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { SITE_ROUTES } from "@/data/routes";
import { formatNav as s } from "./FormatNavBar.styles";

const { prevLabel, topicPageLabel, tocLabel, nextLabel, topicDoneLabel, backToMapLabel } = navCopy.formatNav;
const SECONDARY_ARROW_CLASS_NAME = s.arrow({ tone: "secondary" });
const CARD_TEXT_CLASS_NAME = "min-w-0";
const TOC_LABEL_CLASS_NAME = "text-xs font-semibold";
/** The card after the topic link sits at the bar's far end. */
const IS_PREVIOUS_AT_END = false;
const IS_NEXT_AT_END = true;

interface NavCardProps {
  readonly href: string;
  readonly kicker: string;
  readonly title: string;
  readonly icon: React.ReactNode;
  readonly isEnd: boolean;
}

/** One side of the bar: a kicker and title with an icon on its outer edge. */
function NavCard({ href, kicker, title, icon, isEnd }: NavCardProps) {
  const cardClassName = isEnd ? s.card({ align: "end" }) : s.card();
  const leadingIcon = isEnd ? null : icon;
  const trailingIcon = isEnd ? icon : null;
  return (
    <AppLink href={href} className={cardClassName}>
      {leadingIcon}
      <div className={CARD_TEXT_CLASS_NAME}>
        <div className={s.kicker()}>{kicker}</div>
        <div className={s.title()}>{title}</div>
      </div>
      {trailingIcon}
    </AppLink>
  );
}

interface TopicTocLinkProps {
  readonly topicUrl: string;
  readonly topicTitle: string;
}

/** The middle of the bar: back to the topic's own page. */
const TopicTocLink = ({ topicUrl, topicTitle }: TopicTocLinkProps) => (
  <AppLink href={topicUrl} className={s.toc()}>
    <PiSquaresFourDuotone className={s.tocIcon()} />
    <span className={TOC_LABEL_CLASS_NAME}>{tocLabel}</span>
    <span className={s.tocSub()}>{topicTitle}</span>
  </AppLink>
);

interface FormatNavBarProps {
  readonly section: SectionNode;
  readonly formatSlug: FormatSlug;
}

export function FormatNavBar({ section, formatSlug }: FormatNavBarProps) {
  const { prev, next } = getAdjacentFormats(formatSlug);
  const { shortTitle } = section;
  const topicUrl = getSectionUrl(section);

  /** Before the first format the bar goes back to the topic page; after the last, on to the map. */
  const previousCard = match(prev)
    .with(P.nonNullable, ({ slug, title }) => ({
      href: getSectionUrl(section, slug),
      kicker: prevLabel,
      title,
      icon: <PiArrowLeftBold className={s.arrow()} />,
    }))
    .otherwise(() => ({
      href: topicUrl,
      kicker: topicPageLabel,
      title: shortTitle,
      icon: <PiSquaresFourDuotone className={SECONDARY_ARROW_CLASS_NAME} />,
    }));
  const nextCard = match(next)
    .with(P.nonNullable, ({ slug, title }) => ({
      href: getSectionUrl(section, slug),
      kicker: nextLabel,
      title,
      icon: <PiArrowRightBold className={s.arrow()} />,
    }))
    .otherwise(() => ({
      href: SITE_ROUTES.map,
      kicker: topicDoneLabel,
      title: backToMapLabel,
      icon: <PiArrowRightBold className={SECONDARY_ARROW_CLASS_NAME} />,
    }));

  return (
    <div className={s.grid()}>
      <NavCard {...previousCard} isEnd={IS_PREVIOUS_AT_END} />
      <TopicTocLink topicUrl={topicUrl} topicTitle={shortTitle} />
      <NavCard {...nextCard} isEnd={IS_NEXT_AT_END} />
    </div>
  );
}
