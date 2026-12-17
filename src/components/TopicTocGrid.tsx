"use client";

import React from "react";
import { useAtomValue } from "jotai";
import { motion } from "framer-motion";
import { GiSparkles } from "react-icons/gi";
import { PiCheckCircleFill, PiArrowRightBold } from "react-icons/pi";
import { FORMAT_SEQUENCE, PATHWAY_GROUPS, getSectionUrl, type SectionNode } from "@/data/catalog";
import { gamificationAtom } from "@/store/atoms";
import { formatPoints } from "@/lib/gamification";
import { AppLink } from "@/components/ui/primitives";
import { cardFooter, coverImage, heading } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import pagesCopy from "@/data/copy/pages.json";
import { topicCardsFor } from "@/data/topic-cards";
import { FORMAT_CARD_OBJECT_POS, FORMAT_ICONS, getFormatCardImage } from "./topic/format-card-meta";
import { topicTocGrid as s } from "./TopicTocGrid.styles";

export function TopicTocGrid({ section }: { section: SectionNode }) {
  const gamification = useAtomValue(gamificationAtom);
  const doneCount = gamification.completedKeys.filter((k) => k.startsWith(`${section.id}:`)).length;
  const formatMap = new Map(FORMAT_SEQUENCE.map((f) => [f.slug, f]));
  const { topic } = pagesCopy;
  const themed = topicCardsFor(section.slug);

  return (
    <div className="space-y-12">
      <div className={s.progressBar()}>
        <div className="text-sm font-semibold">
          {topic.progressLabel}{" "}
          <span className="text-secondary">
            {doneCount} {topic.progressMiddle} {FORMAT_SEQUENCE.length} {topic.progressSuffix}
          </span>
        </div>
        <AppLink href={getSectionUrl(section, "landing")} className={s.startCta()}>
          {topic.startCta} <PiArrowRightBold className="h-3.5 w-3.5" />
        </AppLink>
      </div>

      {PATHWAY_GROUPS.map((group) => (
        <section key={group.title} className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold">{group.title}</h2>
            <p className={s.groupSubtitle()}>{themed?.groups[group.key] ?? group.subtitle}</p>
          </div>
          <div className={s.grid()}>
            {group.slugs.map((slug) => {
              const fmt = formatMap.get(slug)!;
              const Icon = FORMAT_ICONS[slug];
              const done = gamification.completedKeys.includes(`${section.id}:${fmt.slug}`);
              const img = getFormatCardImage(section, fmt.slug);
              const objPos = FORMAT_CARD_OBJECT_POS[fmt.slug] ?? "object-center";
              const own = themed?.cards[fmt.slug];
              return (
                <motion.div
                  key={fmt.slug}
                  whileHover={{ y: -3 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                >
                  <AppLink
                    href={getSectionUrl(section, fmt.slug)}
                    className={s.card({ done, className: fmt.gradient })}
                  >
                    <div className={s.media()}>
                      <img src={img} alt={`${fmt.title} — ${section.title}`} className={coverImage({ className: objPos })} />
                      <div className={s.scrim()} />
                      <div className={s.indexBadge()}>
                        <Icon className="h-3.5 w-3.5 text-amber-300" />
                        <span>{String(fmt.index).padStart(2, "0")}</span>
                      </div>
                      {done && (
                        <div className={s.doneBadge()}>
                          <PiCheckCircleFill className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className={s.body()}>
                      <div>
                        {own && <span className={s.formatLabel()}>{own.label ?? fmt.title}</span>}
                        <h3 className={heading({ level: "sm", className: "leading-snug" })}>{own?.title ?? fmt.title}</h3>
                        <p className={s.description()}>{own?.description ?? fmt.description}</p>
                      </div>
                      <div className={cn(cardFooter({ size: "sm" }), "text-[12px]")}>
                        <span className={s.xp()}>
                          <GiSparkles className="h-3 w-3" /> +{formatPoints(section.id, fmt.slug)} {topic.pointsUnit}
                        </span>
                        <span className="text-ink-muted">~{fmt.minutes} {topic.minutesUnit}</span>
                      </div>
                    </div>
                  </AppLink>
                </motion.div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
