"use client";

import React from "react";
import Link from "next/link";
import { useAtom, useSetAtom } from "jotai";
import { motion } from "framer-motion";
import { PiCheckCircleFill, PiBookBookmarkDuotone } from "react-icons/pi";
import { GiSparkles } from "react-icons/gi";
import { FORMAT_SEQUENCE, getSectionUrl, type FormatSlug, type SectionNode } from "@/data/catalog";
import { gamificationAtom, xpToastAtom } from "@/store/atoms";
import { recordFormatCompletion } from "@/lib/gamification";
import { MathTex } from "./MathTex";
import { RichMathText } from "./RichMathText";
import { FormatNavBar } from "./footnote/FormatNavBar";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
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
      <div className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 16%, transparent)", color: "var(--accent-gold)" }}
          >
            <GiSparkles className="h-3.5 w-3.5" />
            Bagian {currentFormat.index} dari {FORMAT_SEQUENCE.length} · {currentFormat.title}
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-bold mt-2">
            {isCompleted ? "Bagian ini sudah kamu tuntaskan!" : "Sudah selesai menyimak bagian ini?"}
          </h3>
          <p className="text-sm mt-1" style={{ color: "var(--ink-secondary)" }}>
            {isCompleted
              ? `Kamu telah meraih +${currentFormat.xp} Poin. Lanjutkan perjalanan ke bagian berikutnya.`
              : `Catat kemajuan belajarmu untuk meraih +${currentFormat.xp} Poin dan menjaga rangkaian hari.`}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={isCompleted ? undefined : { scale: 1.03 }}
          whileTap={isCompleted ? undefined : { scale: 0.96 }}
          onClick={handleClaimPoints}
          disabled={isCompleted}
          className={`shrink-0 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-all ${
            isCompleted ? "opacity-80 cursor-default" : "cursor-pointer shadow-md"
          }`}
          style={{ backgroundColor: isCompleted ? "var(--accent-secondary)" : "var(--accent-primary)" }}
        >
          <PiCheckCircleFill className="h-4 w-4" />
          {isCompleted ? `Tuntas (+${currentFormat.xp} Poin)` : `Tandai Selesai (+${currentFormat.xp} Poin)`}
        </motion.button>
      </div>

      <FormatNavBar section={section} formatSlug={formatSlug} />

      <div className="pt-4">
        <AlmanacAccordion type="single" collapsible>
          <AlmanacAccordionItem value="concept-footnote">
            <AlmanacAccordionTrigger className="py-4">
              <div className="flex items-center gap-2.5 text-sm">
                <PiBookBookmarkDuotone className="h-4 w-4 shrink-0" style={{ color: "var(--accent-primary)" }} />
                <span>Catatan Kaki: Keterhubungan dengan Definisi, Contoh & Proposisi ({concepts.length} butir)</span>
              </div>
            </AlmanacAccordionTrigger>
            <AlmanacAccordionContent>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b" style={{ borderColor: "var(--border-hairline)" }}>
                <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                  Rujukan ringkas agar setiap gagasan di halaman ini tetap terhubung utuh dengan rumus dan pokok bahasan formalnya.
                </p>
                <Link href={getSectionUrl(section, "pelajari")} className="text-xs font-semibold underline underline-offset-4" style={{ color: "var(--accent-primary)" }}>
                  Lihat Bacaan Lengkap →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {concepts.map((item) => (
                  <div key={item.id} className="rounded-2xl p-4" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--ink-primary)" }}>
                        {item.kind}
                      </span>
                      <span className="text-xs font-semibold text-right" style={{ color: "var(--accent-primary)" }}>
                        {item.label}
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
