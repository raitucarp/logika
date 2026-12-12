"use client";

import React from "react";
import { motion } from "framer-motion";
import { GiPadlock, GiSparkles } from "react-icons/gi";
import { PiArrowRightBold, PiCheckCircleFill } from "react-icons/pi";
import { OPENLOGIC_PARTS, getSectionUrl, type PartNode } from "@/data/catalog";
import { AppLink } from "@/components/ui/primitives";
import { eyebrow, surface, text } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { realmPanel as s } from "./RealmDetailPanel.styles";

export function RealmDetailPanel({
  selectedPart,
  completedKeys,
  onSelectPart,
}: {
  selectedPart: PartNode;
  completedKeys: string[];
  onSelectPart: (part: PartNode) => void;
}) {
  const { panel } = pagesCopy.peta;
  const isLive = selectedPart.status === "live";
  const statTile = surface({ variant: "inset", radius: "2xl", padding: "xs" });

  return (
    <motion.div
      key={selectedPart.id}
      initial={{ opacity: 0.7, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={surface({ ambient: true, padding: "base", className: "space-y-5 lg:col-span-4" })}
    >
      <div>
        <span className={s.status({ live: isLive })}>
          {isLive ? (
            <><GiSparkles className="h-3 w-3" /> {panel.liveStatusPrefix} {selectedPart.order}</>
          ) : (
            <><GiPadlock className="h-3 w-3" /> {panel.lockedStatusPrefix} {selectedPart.order}</>
          )}
        </span>
        <h3 className={s.title()}>{selectedPart.realmName}</h3>
        <p className={text({ tone: "primary", size: "sm", weight: "semibold", leading: "none", className: "mt-0.5" })}>
          {selectedPart.title}
        </p>
      </div>

      <p className={text()}>{selectedPart.description}</p>

      <div className={s.stats()}>
        <div className={statTile}>
          <div className="text-ink-muted">{panel.biomeLabel}</div>
          <div className="mt-0.5 font-semibold">{selectedPart.biome}</div>
        </div>
        <div className={statTile}>
          <div className="text-ink-muted">{panel.scopeLabel}</div>
          <div className="mt-0.5 font-semibold">
            {selectedPart.chapterCount} {panel.chapterUnit} · {selectedPart.sectionCount} {panel.sectionUnit}
          </div>
        </div>
      </div>

      {isLive ? (
        <div className={s.quests()}>
          <div className={eyebrow({ layout: "text", tone: "muted", size: "kicker", className: "block" })}>{panel.questsHeading}</div>
          {selectedPart.chapters
            .flatMap((c) => c.sections)
            .filter((sec) => sec.status === "live")
            .map((sec) => {
              const doneCount = completedKeys.filter((k) => k.startsWith(`${sec.id}:`)).length;
              return (
                <AppLink key={sec.id} href={getSectionUrl(sec)} className={s.quest()}>
                  <div className={s.questHead()}>
                    <div>
                      <div className={s.questName()}>{sec.questName}</div>
                      <div className={s.questTitle()}>{sec.title}</div>
                    </div>
                    <PiArrowRightBold className="h-4 w-4 shrink-0 text-primary" />
                  </div>
                  <div className={s.questMeta()}>
                    <span className="flex items-center gap-1">
                      <PiCheckCircleFill className="h-3.5 w-3.5 text-secondary" />
                      {doneCount}{panel.doneSuffix}
                    </span>
                    <span>{panel.pointsPrefix} {sec.estimatedTotalXp} {panel.pointsUnit}</span>
                  </div>
                </AppLink>
              );
            })}
          <AppLink href={`/${selectedPart.slug}`} className={s.enter()}>
            {panel.enterPartPrefix} {selectedPart.title} <PiArrowRightBold className="h-4 w-4" />
          </AppLink>
        </div>
      ) : (
        <div className={surface({ variant: "inset", radius: "2xl", padding: "sm", className: "text-xs leading-relaxed text-ink-soft" })}>
          {panel.lockedNotePrefix}{" "}
          <button type="button" onClick={() => onSelectPart(OPENLOGIC_PARTS[0])} className={s.fallbackLink()}>
            {panel.lockedFallbackRealm}
          </button>
          .
        </div>
      )}
    </motion.div>
  );
}
