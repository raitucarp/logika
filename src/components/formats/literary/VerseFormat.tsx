"use client";

import React, { useState } from "react";
import { GiScrollUnfurled } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export function VerseFormat({ topic }: { topic: TopicContent }) {
  const { verse } = topic;
  const [showGloss, setShowGloss] = useState(false);

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
      <div className="paper-card ambient-surface-gradient rounded-[2rem] p-7 sm:p-12">
        <div className="mb-8 rounded-2xl overflow-hidden">
          <img src="/images/ornaments/ayat-scroll.webp" alt="Ornamen alegoris ayat renungan" className="w-full h-44 sm:h-52 object-cover art-adaptive" />
        </div>
        <header className="text-center pb-8 border-b" style={{ borderColor: "var(--border-hairline)" }}>
          <GiScrollUnfurled className="h-7 w-7 mx-auto mb-3" style={{ color: "var(--accent-gold)" }} />
          <div className="text-xs uppercase tracking-[0.22em] font-semibold" style={{ color: "var(--accent-gold)" }}>Ayat Renungan</div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">{verse.surahTitle}</h1>
          <p className="text-sm mt-2" style={{ color: "var(--ink-muted)" }}>{verse.subtitle}</p>
          <p className="font-literary italic text-lg mt-6" style={{ color: "var(--accent-primary)" }}>“{verse.invocation}”</p>
          <button
            type="button"
            onClick={() => setShowGloss((v) => !v)}
            className="mt-5 rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            {showGloss ? "Sembunyikan Catatan Makna" : "Tampilkan Catatan Makna Logika"}
          </button>
        </header>

        <ol className="mt-8 space-y-6">
          {verse.verses.map((v) => (
            <li key={v.number} className="space-y-2">
              <div className="flex items-start gap-4">
                <span
                  className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold font-display"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)",
                    color: "var(--accent-gold)",
                    border: "1px solid color-mix(in srgb, var(--accent-gold) 45%, transparent)",
                  }}
                >
                  {v.number}
                </span>
                <p className="font-literary text-xl leading-[1.9]"><RichMathText text={v.text} /></p>
              </div>
              {showGloss && (
                <p className="ml-12 text-xs leading-relaxed" style={{ color: "var(--ink-muted)" }}>
                  <em>Makna logika:</em> <RichMathText text={v.gloss} />
                </p>
              )}
            </li>
          ))}
        </ol>

        <footer className="mt-10 pt-6 border-t text-center font-literary italic text-base" style={{ borderColor: "var(--border-hairline)", color: "var(--ink-secondary)" }}>
          {verse.closingReflection}
        </footer>
      </div>
    </article>
  );
}
