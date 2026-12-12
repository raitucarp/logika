"use client";

import React from "react";
import { GiQuillInk } from "react-icons/gi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export function PoemFormat({ topic }: { topic: TopicContent }) {
  const { poem } = topic;
  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        <div className="md:col-span-7 space-y-8">
          <header>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-primary)" }}>
              <GiQuillInk className="h-4 w-4" /> Puisi
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold mt-3 leading-tight">{poem.title}</h1>
            <p className="font-literary italic text-base mt-2" style={{ color: "var(--ink-muted)" }}>{poem.subtitle}</p>
          </header>

          <div className="space-y-8 font-literary text-xl leading-[2.05] pt-2">
            {poem.stanzas.map((stanza, sIdx) => (
              <div key={sIdx} className="space-y-1">
                {stanza.lines.map((line, lIdx) => <p key={lIdx}>{line}</p>)}
              </div>
            ))}
          </div>

          <div className="paper-inset rounded-2xl p-5 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            <strong className="block text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--ink-primary)" }}>
              Catatan Puitika & Diksi
            </strong>
            <RichMathText text={poem.literaryNote} />
          </div>
        </div>

        <aside className="md:col-span-5 md:sticky md:top-24">
          <div className="paper-card rounded-3xl overflow-hidden p-3 relative">
            <div className="relative rounded-2xl overflow-hidden">
              <img src={poem.image} alt={poem.title} className="w-full h-80 sm:h-96 object-cover object-bottom art-adaptive" />
              <div className="absolute inset-0 pointer-events-none dark:opacity-35 opacity-0" style={{ background: "radial-gradient(circle at 50% 70%, transparent 35%, #0f131b 100%)" }} />
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}
