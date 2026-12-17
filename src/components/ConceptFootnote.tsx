"use client";

import React from "react";
import { useAtom, useSetAtom } from "jotai";
import { PiBookBookmarkDuotone } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatDefinition, type FormatSlug, type SectionNode } from "@/data/catalog";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { formatPoints, recordFormatCompletion } from "@/lib/gamification";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { ConceptCard, type TexConceptItem } from "./footnote/ConceptCard";
import { FormatNavBar } from "./footnote/FormatNavBar";
import { CompletionBanner } from "./footnote/CompletionBanner";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
  AppLink,
} from "@/components/ui/primitives";
import { container } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { conceptFootnote as s } from "./ConceptFootnote.styles";

export type { TexConceptItem } from "./footnote/ConceptCard";

const { footnote } = formatsUiCopy;
const { accordionTitlePrefix, accordionTitleSuffix, accordionNote, readMoreLink } = footnote;

const formatOf = (formatSlug: FormatSlug): FormatDefinition => {
  const format = FORMAT_SEQUENCE.find(({ slug }) => slug === formatSlug);
  if (!format) throw new Error(`Unknown format: ${formatSlug}`);
  return format;
};

/** Marks the format done once, saves the new progress and shows the reward toast. */
function useClaimFormatPoints(section: SectionNode, format: FormatDefinition) {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const { id: sectionId, title: sectionTitle } = section;
  const { slug: formatSlug, title: formatTitle } = format;
  const isCompleted = gamification.completedKeys.includes(`${sectionId}:${formatSlug}`);

  const claimPoints = async () => {
    if (isCompleted) return;
    const { snapshot, newlyEarnedXp, newBadges } = await recordFormatCompletion(gamification, sectionId, formatSlug);
    setGamification(snapshot);
    const hasEarnedPoints = newlyEarnedXp > 0;
    if (!hasEarnedPoints) return;
    const [firstNewBadge] = newBadges;
    const rewardToast = {
      id: Date.now(),
      title: `${formatTitle} — ${sectionTitle}`,
      xp: newlyEarnedXp,
      badgeName: firstNewBadge?.name,
    };
    setToast(rewardToast);
  };
  return { isCompleted, claimPoints };
}

interface ConceptFootnoteProps {
  readonly section: SectionNode;
  readonly formatSlug: FormatSlug;
  readonly concepts: readonly TexConceptItem[];
}

export function ConceptFootnote({ section, formatSlug, concepts }: ConceptFootnoteProps) {
  const currentFormat = formatOf(formatSlug);
  const { isCompleted, claimPoints } = useClaimFormatPoints(section, currentFormat);
  const formatPointValue = formatPoints(section.id, formatSlug);
  const accordionTitle = `${accordionTitlePrefix}${concepts.length}${accordionTitleSuffix}`;
  const studyUrl = getSectionUrl(section, "pelajari");
  const rootClassName = cn(container({ width: "5xl" }), s.root());
  const conceptCards = concepts.map((concept) => <ConceptCard key={concept.id} concept={concept} />);

  return (
    <section className={rootClassName}>
      <CompletionBanner
        currentFormat={currentFormat}
        points={formatPointValue}
        isCompleted={isCompleted}
        onClaimPoints={claimPoints}
      />

      <FormatNavBar section={section} formatSlug={formatSlug} />

      <div className="pt-4">
        <AlmanacAccordion type="single" collapsible>
          <AlmanacAccordionItem value="concept-footnote">
            <AlmanacAccordionTrigger className="py-4">
              <div className={s.triggerLabel()}>
                <PiBookBookmarkDuotone className="h-4 w-4 shrink-0 text-primary" />
                <span>{accordionTitle}</span>
              </div>
            </AlmanacAccordionTrigger>
            <AlmanacAccordionContent>
              <div className={s.noteBar()}>
                <p className="text-xs text-ink-muted">{accordionNote}</p>
                <AppLink href={studyUrl} className={s.readMore()}>
                  {readMoreLink}
                </AppLink>
              </div>
              <div className={s.grid()}>{conceptCards}</div>
            </AlmanacAccordionContent>
          </AlmanacAccordionItem>
        </AlmanacAccordion>
      </div>
    </section>
  );
}
