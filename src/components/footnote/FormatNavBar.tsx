"use client";

import React from "react";
import { PiArrowLeftBold, PiArrowRightBold, PiSquaresFourDuotone } from "react-icons/pi";
import {
  getAdjacentFormats,
  getSectionUrl,
  type FormatSlug,
  type SectionNode,
} from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import navCopy from "@/data/copy/navigation.json";
import { formatNav as s } from "./FormatNavBar.styles";

export function FormatNavBar({
  section,
  formatSlug,
}: {
  section: SectionNode;
  formatSlug: FormatSlug;
}) {
  const { prev, next } = getAdjacentFormats(formatSlug);
  const ui = navCopy.formatNav;

  return (
    <div className={s.grid()}>
      {prev ? (
        <AppLink
          href={getSectionUrl(section, prev.slug)}
          className={s.card()}
        >
          <PiArrowLeftBold className={s.arrow()} />
          <div className="min-w-0">
            <div className={s.kicker()}>
              {ui.prevLabel}
            </div>
            <div className={s.title()}>{prev.title}</div>
          </div>
        </AppLink>
      ) : (
        <AppLink
          href={getSectionUrl(section)}
          className={s.card()}
        >
          <PiSquaresFourDuotone className={s.arrow({ tone: "secondary" })} />
          <div className="min-w-0">
            <div className={s.kicker()}>
              {ui.topicPageLabel}
            </div>
            <div className={s.title()}>{section.shortTitle}</div>
          </div>
        </AppLink>
      )}

      <AppLink
        href={getSectionUrl(section)}
        className={s.toc()}
      >
        <PiSquaresFourDuotone className={s.tocIcon()} />
        <span className="text-xs font-semibold">{ui.tocLabel}</span>
        <span className={s.tocSub()}>
          {section.shortTitle}
        </span>
      </AppLink>

      {next ? (
        <AppLink
          href={getSectionUrl(section, next.slug)}
          className={s.card({ align: "end" })}
        >
          <div className="min-w-0">
            <div className={s.kicker()}>
              {ui.nextLabel}
            </div>
            <div className={s.title()}>{next.title}</div>
          </div>
          <PiArrowRightBold className={s.arrow()} />
        </AppLink>
      ) : (
        <AppLink
          href="/peta/"
          className={s.card({ align: "end" })}
        >
          <div className="min-w-0">
            <div className={s.kicker()}>
              {ui.topicDoneLabel}
            </div>
            <div className={s.title()}>{ui.backToMapLabel}</div>
          </div>
          <PiArrowRightBold className={s.arrow({ tone: "secondary" })} />
        </AppLink>
      )}
    </div>
  );
}
