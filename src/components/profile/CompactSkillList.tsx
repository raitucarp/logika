"use client";

import React from "react";
import { GiPadlock } from "react-icons/gi";
import { PiCheckCircleFill, PiArrowRightBold } from "react-icons/pi";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, getLiveSections, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { eyebrow, surface } from "@/components/ui/recipes";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { skillList as s } from "./CompactSkillList.styles";

export function CompactSkillList({ completedKeys }: { completedKeys: string[] }) {
  const liveSections = getLiveSections();
  const upcomingSections = OPENLOGIC_PARTS.flatMap((p) => p.chapters)
    .flatMap((c) => c.sections)
    .filter((s) => s.status === "coming-soon");
  const { compactList } = skilltreeCopy;

  const upcomingTitle =
    upcomingSections.length > 0
      ? `${compactList.branchPrefix} ${liveSections.length + 1}–${liveSections.length + upcomingSections.length}: ${upcomingSections.map((s) => s.shortTitle || s.title).join(" & ")}`
      : `${compactList.branchPrefix} ${liveSections.length + 1}+`;

  return (
    <div className={s.timeline()}>
      {liveSections.map((sec, sIdx) => {
        const doneForSec = completedKeys.filter((k) => k.startsWith(`${sec.id}:`));
        const pct = Math.round((doneForSec.length / FORMAT_SEQUENCE.length) * 100);
        return (
          <div key={sec.id} className="relative">
            <span className={s.node({ state: pct > 0 ? "started" : "fresh" })} />
            <div className={surface({ variant: "canvas", radius: "2xl", className: "p-5" })}>
              <div className={s.header()}>
                <div>
                  <span className={eyebrow({ layout: "text", size: "kicker" })}>
                    {compactList.branchPrefix} {sIdx + 1} · {sec.questName}
                  </span>
                  <h3 className="font-display text-xl font-bold">{sec.title}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold">
                    {doneForSec.length}/{FORMAT_SEQUENCE.length} {compactList.doneSuffix} ({pct}%)
                  </span>
                  <AppLink href={getSectionUrl(sec)} className={s.open()}>
                    {compactList.openLabel} <PiArrowRightBold className="h-3.5 w-3.5" />
                  </AppLink>
                </div>
              </div>
              <div className={s.formats()}>
                {FORMAT_SEQUENCE.map((fmt) => {
                  const done = completedKeys.includes(`${sec.id}:${fmt.slug}`);
                  return (
                    <AppLink key={fmt.slug} href={getSectionUrl(sec, fmt.slug)} className={s.format({ done })}>
                      <span className={s.formatIndex({ done })}>{fmt.index}</span>
                      <span className={s.formatTitle()}>{fmt.shortTitle}</span>
                      {done ? (
                        <PiCheckCircleFill className="h-3.5 w-3.5 text-secondary" />
                      ) : (
                        <span className="text-[10px] text-gold">+{fmt.xp}</span>
                      )}
                    </AppLink>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}

      <div className="relative opacity-65">
        <span className={s.node({ state: "upcoming" })} />
        <div className={s.upcoming()}>
          <GiPadlock className="h-4 w-4 shrink-0" />
          <div>
            <div className="text-sm font-semibold">{upcomingTitle}</div>
            <div className="text-xs text-ink-muted">{compactList.upcomingSubtitle}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
