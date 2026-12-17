"use client";

import React from "react";
import { useAtom, useSetAtom } from "jotai";
import { PiBookBookmarkDuotone } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { formatPoints, recordFormatCompletion } from "@/lib/gamification";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import { MathTex } from "./MathTex";
import { RichMathText } from "./RichMathText";
import { FormatNavBar } from "./footnote/FormatNavBar";
import { CompletionBanner } from "./footnote/CompletionBanner";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
  AppLink,
} from "@/components/ui/primitives";
import { container, surface, text } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { conceptFootnote as s } from "./ConceptFootnote.styles";

export interface TexConceptItem {
  id: string;
  kind: "Definisi" | "Proposisi" | "Contoh" | "Latihan" | "Penjelasan";
  label: string;
  formula?: string;
  summary: string;
  connectionNote?: string;
}

export function ConceptFootnote({
  section,
  formatSlug,
  concepts,
}: {
  section: SectionNode;
  formatSlug: FormatSlug;
  concepts: TexConceptItem[];
}) {
  const [gamification, setGamification] = useAtom(gamificationAtom);
  const setToast = useSetAtom(xpToastAtom);
  const currentFormat = FORMAT_SEQUENCE.find((f) => f.slug === formatSlug)!;
  const isCompleted = gamification.completedKeys.includes(`${section.id}:${formatSlug}`);
  const { footnote } = formatsUiCopy;

  async function handleClaimPoints() {
    if (isCompleted) return;
    const res = await recordFormatCompletion(gamification, section.id, formatSlug);
    setGamification(res.snapshot);
    if (res.newlyEarnedXp > 0) {
      setToast({
        id: Date.now(),
        title: `${currentFormat.title} — ${section.title}`,
        xp: res.newlyEarnedXp,
        badgeName: res.newBadges[0]?.name,
      });
    }
  }

  return (
    <section className={cn(container({ width: "5xl" }), s.root())}>
      <CompletionBanner
        currentFormat={currentFormat}
        points={formatPoints(section.id, formatSlug)}
        isCompleted={isCompleted}
        onClaimPoints={handleClaimPoints}
      />

      <FormatNavBar section={section} formatSlug={formatSlug} />

      <div className="pt-4">
        <AlmanacAccordion type="single" collapsible>
          <AlmanacAccordionItem value="concept-footnote">
            <AlmanacAccordionTrigger className="py-4">
              <div className={s.triggerLabel()}>
                <PiBookBookmarkDuotone className="h-4 w-4 shrink-0 text-primary" />
                <span>{footnote.accordionTitlePrefix}{concepts.length}{footnote.accordionTitleSuffix}</span>
              </div>
            </AlmanacAccordionTrigger>
            <AlmanacAccordionContent>
              <div className={s.noteBar()}>
                <p className="text-xs text-ink-muted">
                  {footnote.accordionNote}
                </p>
                <AppLink href={getSectionUrl(section, "pelajari")} className={s.readMore()}>
                  {footnote.readMoreLink}
                </AppLink>
              </div>
              <div className={s.grid()}>
                {concepts.map((item) => (
                  <div key={item.id} className={surface({ variant: "canvas", radius: "2xl", padding: "sm" })}>
                    <div className={s.cardHead()}>
                      <span className={s.kind()}>{item.kind}</span>
                      <span className={s.label()}>
                        <RichMathText text={item.label} />
                      </span>
                    </div>
                    {item.formula && (
                      <div className={s.formula()}>
                        <MathTex tex={item.formula} />
                      </div>
                    )}
                    <p className={text({ size: "sm" })}>
                      <RichMathText text={item.summary} />
                    </p>
                  </div>
                ))}
              </div>
            </AlmanacAccordionContent>
          </AlmanacAccordionItem>
        </AlmanacAccordion>
      </div>
    </section>
  );
}
