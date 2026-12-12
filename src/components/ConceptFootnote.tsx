"use client";

import React from "react";
import { useAtom, useSetAtom } from "jotai";
import { PiBookBookmarkDuotone } from "react-icons/pi";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { recordFormatCompletion } from "@/lib/gamification";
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
    const res = await recordFormatCompletion(gamification, section.id, formatSlug, currentFormat.xp);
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
    <section className="mx-auto mt-16 max-w-5xl px-4 pb-16 sm:px-6 space-y-8">
      <CompletionBanner
        currentFormat={currentFormat}
        isCompleted={isCompleted}
        onClaimPoints={handleClaimPoints}
      />

      <FormatNavBar section={section} formatSlug={formatSlug} />

      <div className="pt-4">
        <AlmanacAccordion type="single" collapsible>
          <AlmanacAccordionItem value="concept-footnote">
            <AlmanacAccordionTrigger className="py-4">
              <div className="flex items-center gap-2.5 text-sm">
                <PiBookBookmarkDuotone className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
                <span>{footnote.accordionTitlePrefix}{concepts.length}{footnote.accordionTitleSuffix}</span>
              </div>
            </AlmanacAccordionTrigger>
            <AlmanacAccordionContent>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  {footnote.accordionNote}
                </p>
                <AppLink href={getSectionUrl(section, "pelajari")} className="text-xs font-semibold underline underline-offset-4" style={{ color: "var(--accent-primary)" }}>
                  {footnote.readMoreLink}
                </AppLink>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {concepts.map((item) => (
                  <div key={item.id} className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--ink-primary)" }}>
                        {item.kind}
                      </span>
                      <span className="text-xs font-semibold text-right" style={{ color: "var(--accent-primary)" }}>
                        <RichMathText text={item.label} />
                      </span>
                    </div>
                    {item.formula && (
                      <div className="my-2 rounded-xl px-3 py-1.5 text-sm" style={{ backgroundColor: "var(--bg-surface)" }}>
                        <MathTex tex={item.formula} />
                      </div>
                    )}
                    <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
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
