"use client";

import React from "react";
import { GiWaves } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export function StreamOfConsciousnessFormat({ topic }: { topic: TopicContent }) {
  const { streamOfConsciousness: soc } = topic;
  const numerals = ["I", "II", "III", "IV"];

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
      <header className="mb-8 pb-6 border-b space-y-5" style={{ borderColor: "var(--border-hairline)" }}>
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-secondary)" }}>
            <GiWaves className="h-4 w-4" /> Aliran Pikiran
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-3 leading-tight">{soc.title}</h1>
          <p className="text-base mt-2 italic font-literary" style={{ color: "var(--ink-muted)" }}>{soc.subtitle}</p>
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img src="/images/ornaments/kesadaran-waves.webp" alt="Ilustrasi aliran pikiran" className="w-full h-44 sm:h-52 object-cover rounded-2xl art-adaptive" />
        </div>
      </header>

      <div className="space-y-8 font-literary text-lg sm:text-xl leading-[2.0]">
        {soc.paragraphs.map((p, idx) => (
          <section key={idx} className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-10 space-y-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-bold"
                style={{ backgroundColor: "color-mix(in srgb, var(--accent-secondary) 16%, transparent)", color: "var(--accent-secondary)" }}
              >
                {numerals[idx] ?? idx + 1}
              </span>
              <span className="h-px flex-1" style={{ backgroundColor: "var(--border-hairline)" }} />
            </div>
            <p className="text-left sm:text-justify">
              <RichMathText text={p} />
            </p>
          </section>
        ))}
      </div>
    </article>
  );
}
