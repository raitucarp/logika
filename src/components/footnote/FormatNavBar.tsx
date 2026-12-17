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
import { formatNav as s } from "./FormatNavBar.styles";

const { prevLabel, topicPageLabel, tocLabel, nextLabel, topicDoneLabel, backToMapLabel } = navCopy.formatNav;
const MAP_URL = "/peta/";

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
      <div className="min-w-0">
        <div className={s.kicker()}>{kicker}</div>
        <div className={s.title()}>{title}</div>
      </div>
      {trailingIcon}
    </AppLink>
  );
}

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
      icon: <PiSquaresFourDuotone className={s.arrow({ tone: "secondary" })} />,
    }));
  const nextCard = match(next)
    .with(P.nonNullable, ({ slug, title }) => ({
      href: getSectionUrl(section, slug),
      kicker: nextLabel,
      title,
      icon: <PiArrowRightBold className={s.arrow()} />,
    }))
    .otherwise(() => ({
      href: MAP_URL,
      kicker: topicDoneLabel,
      title: backToMapLabel,
      icon: <PiArrowRightBold className={s.arrow({ tone: "secondary" })} />,
    }));

  return (
    <div className={s.grid()}>
      <NavCard {...previousCard} isEnd={false} />

      <AppLink href={topicUrl} className={s.toc()}>
        <PiSquaresFourDuotone className={s.tocIcon()} />
        <span className="text-xs font-semibold">{tocLabel}</span>
        <span className={s.tocSub()}>{shortTitle}</span>
      </AppLink>

      <NavCard {...nextCard} isEnd />
    </div>
  );
}
