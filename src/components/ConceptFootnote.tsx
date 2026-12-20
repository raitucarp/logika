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
import { READING_END } from "@/lib/analytics/watch-reading";
import { cn } from "@/lib/utils";
import { conceptFootnote as s } from "./ConceptFootnote.styles";

export type { TexConceptItem } from "./footnote/ConceptCard";

const { footnote } = formatsUiCopy;
const { accordionTitlePrefix, accordionTitleSuffix, accordionNote, readMoreLink } = footnote;

const CLASS_NAMES = {
  root: cn(container({ width: "5xl" }), s.root()),
  concepts: "pt-4",
  trigger: "py-4",
  triggerIcon: "h-4 w-4 shrink-0 text-primary",
  note: "text-xs text-ink-muted",
} as const;
/** One item that opens and closes again. */
const ACCORDION = { type: "single", collapsible: true } as const;
const ACCORDION_ITEM = "concept-footnote";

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

interface ConceptAccordionProps {
  readonly concepts: readonly TexConceptItem[];
  readonly studyUrl: string;
}

const AccordionTitle = ({ conceptCount }: { readonly conceptCount: number }) => (
  <div className={s.triggerLabel()}>
    <PiBookBookmarkDuotone className={CLASS_NAMES.triggerIcon} />
    <span>{`${accordionTitlePrefix}${conceptCount}${accordionTitleSuffix}`}</span>
  </div>
);

const ReadMoreBar = ({ studyUrl }: Pick<ConceptAccordionProps, "studyUrl">) => (
  <div className={s.noteBar()}>
    <p className={CLASS_NAMES.note}>{accordionNote}</p>
    <AppLink href={studyUrl} className={s.readMore()}>
      {readMoreLink}
    </AppLink>
  </div>
);

/** The OpenLogic concepts behind the page, folded away until the reader opens them. */
function ConceptAccordion({ concepts, studyUrl }: ConceptAccordionProps) {
  const conceptCards = concepts.map((concept) => <ConceptCard key={concept.id} concept={concept} />);
  return (
    <AlmanacAccordion {...ACCORDION}>
      <AlmanacAccordionItem value={ACCORDION_ITEM}>
        <AlmanacAccordionTrigger className={CLASS_NAMES.trigger}>
          <AccordionTitle conceptCount={concepts.length} />
        </AlmanacAccordionTrigger>
        <AlmanacAccordionContent>
          <ReadMoreBar studyUrl={studyUrl} />
          <div className={s.grid()}>{conceptCards}</div>
        </AlmanacAccordionContent>
      </AlmanacAccordionItem>
    </AlmanacAccordion>
  );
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
  const studyUrl = getSectionUrl(section, "pelajari");

  return (
    <section {...READING_END} className={CLASS_NAMES.root}>
      <CompletionBanner
        currentFormat={currentFormat}
        points={formatPointValue}
        isCompleted={isCompleted}
        onClaimPoints={claimPoints}
      />
      <FormatNavBar section={section} formatSlug={formatSlug} />
      <div className={CLASS_NAMES.concepts}>
        <ConceptAccordion concepts={concepts} studyUrl={studyUrl} />
      </div>
    </section>
  );
}
