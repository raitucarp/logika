"use client";

import React from "react";
import { GiPadlock } from "react-icons/gi";
import { PiCheckCircleFill, PiArrowRightBold } from "react-icons/pi";
import { FORMAT_SEQUENCE, OPENLOGIC_PARTS, getLiveSections, getSectionUrl } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import skilltreeCopy from "@/data/copy/skilltree.json";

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
    <div className="relative pl-6 sm:pl-8 space-y-8 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-[var(--border-strong)]">
      {liveSections.map((sec, sIdx) => {
        const doneForSec = completedKeys.filter((k) => k.startsWith(`${sec.id}:`));
        const pct = Math.round((doneForSec.length / FORMAT_SEQUENCE.length) * 100);
        return (
          <div key={sec.id} className="relative">
            <span
              className="absolute -left-[25px] sm:-left-[31px] top-5 flex h-5 w-5 items-center justify-center rounded-full border-2"
              style={{ backgroundColor: pct > 0 ? "var(--accent-secondary)" : "var(--accent-primary)", borderColor: "var(--bg-surface)" }}
            />
            <div className="rounded-2xl p-5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
                    {compactList.branchPrefix} {sIdx + 1} · {sec.questName}
                  </span>
                  <h3 className="font-display text-xl font-bold">{sec.title}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold">
                    {doneForSec.length}/{FORMAT_SEQUENCE.length} {compactList.doneSuffix} ({pct}%)
                  </span>
                  <AppLink href={getSectionUrl(sec)} className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white" style={{ backgroundColor: "var(--accent-primary)" }}>
                    {compactList.openLabel} <PiArrowRightBold className="h-3.5 w-3.5" />
                  </AppLink>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
                {FORMAT_SEQUENCE.map((fmt) => {
                  const done = completedKeys.includes(`${sec.id}:${fmt.slug}`);
                  return (
                    <AppLink
                      key={fmt.slug}
                      href={getSectionUrl(sec, fmt.slug)}
                      className="rounded-xl p-2.5 text-center transition-all hover:-translate-y-0.5 flex flex-col items-center justify-between gap-1"
                      style={{
                        backgroundColor: done ? "color-mix(in srgb, var(--accent-secondary) 18%, var(--bg-surface))" : "var(--bg-surface)",
                        border: `1px solid ${done ? "var(--accent-secondary)" : "var(--border-hairline)"}`,
                      }}
                    >
                      <span className="text-[10px] font-bold" style={{ color: done ? "var(--accent-secondary)" : "var(--ink-muted)" }}>{fmt.index}</span>
                      <span className="text-[11px] font-medium leading-tight line-clamp-2">{fmt.shortTitle}</span>
                      {done ? <PiCheckCircleFill className="h-3.5 w-3.5" style={{ color: "var(--accent-secondary)" }} /> : <span className="text-[10px]" style={{ color: "var(--accent-gold)" }}>+{fmt.xp}</span>}
                    </AppLink>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}

      <div className="relative opacity-65">
        <span className="absolute -left-[25px] sm:-left-[31px] top-4 flex h-5 w-5 items-center justify-center rounded-full border-2" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }} />
        <div className="rounded-2xl p-4 flex items-center gap-3" style={{ backgroundColor: "var(--bg-elevated)", border: "1px dashed var(--border-strong)" }}>
          <GiPadlock className="h-4 w-4 shrink-0" />
          <div>
            <div className="text-sm font-semibold">{upcomingTitle}</div>
            <div className="text-xs" style={{ color: "var(--ink-muted)" }}>{compactList.upcomingSubtitle}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
