"use client";

import React from "react";
import type { ShortStoryMapping } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

export function StoryMappingSection({
  topicTitle,
  mappings,
}: {
  topicTitle: string;
  mappings: ShortStoryMapping[];
}) {
  return (
    <section className="mt-16 paper-card rounded-3xl p-6 sm:p-8 font-sans">
      <h2 className="font-display text-2xl font-bold">Kaitan Kisah dengan Gagasan Logika</h2>
      <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>
        Begini cara setiap metafora dan peristiwa di dalam kisah tadi beresonansi dengan pokok bahasan {topicTitle}.
      </p>

      <div className="mt-6 space-y-4">
        {mappings.map((m, i) => (
          <div key={i} className="rounded-2xl p-5 space-y-3" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-hairline)" }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
              <div>
                <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--accent-primary)" }}>
                  Alegori di Dalam Cerpen
                </div>
                <div className="font-semibold text-sm mt-0.5 leading-snug"><RichMathText text={m.storyElement} /></div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--accent-secondary)" }}>
                  Gagasan Logika
                </div>
                <div className="font-semibold text-sm mt-0.5 leading-snug"><RichMathText text={m.texConcept} /></div>
              </div>
            </div>
            {m.formula && (
              <div className="rounded-xl px-4 py-2 overflow-x-auto" style={{ backgroundColor: "var(--bg-surface)" }}>
                <MathTex tex={m.formula} display />
              </div>
            )}
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <RichMathText text={m.explanation} />
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
