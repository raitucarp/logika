"use client";

import React, { useState } from "react";
import { GiSpellBook } from "react-icons/gi";
import { PiArrowSquareOutBold, PiCodeBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

function ExcerptText({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith("$") && part.endsWith("$") ? (
          <MathTex key={idx} tex={part.slice(1, -1)} />
        ) : (
          <RichMathText key={idx} text={part} />
        )
      )}
    </>
  );
}

export function LearnMoreFormat({ topic }: { topic: TopicContent }) {
  const { learnMore } = topic;
  const ui = formatsUi.learnMore;
  const badges = ui.badges as Record<string, string>;
  const tags = ui.tags as Record<string, string>;
  const [showSource, setShowSource] = useState(false);

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <header className="pb-8 border-b space-y-6" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--accent-primary)" }}>
              <GiSpellBook className="h-4 w-4" /> {ui.eyebrow}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">{topic.title}</h1>
            <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>{learnMore.introNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {learnMore.sourceExcerpts && learnMore.sourceExcerpts.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSource((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)", color: "var(--ink-primary)" }}
              >
                <PiCodeBold className="h-3.5 w-3.5" />
                {showSource ? ui.hideSourceLabel : ui.showSourceLabel}
              </button>
            )}
            <a
              href={topic.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: "var(--accent-primary)" }}
            >
              {ui.externalSourceLabel} <PiArrowSquareOutBold className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img src={ui.image} alt={ui.imageAlt} className="w-full h-44 sm:h-52 object-cover rounded-2xl art-adaptive" />
        </div>
      </header>

      {showSource && learnMore.sourceExcerpts && learnMore.sourceExcerpts.length > 0 && (
        <section className="mt-6 paper-inset rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
            {ui.sourceSectionTitle}
          </h2>
          {learnMore.sourceExcerpts.map((ex, idx) => (
            <div key={idx} className="rounded-xl p-4 space-y-2" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}>
              <h3 className="font-display font-bold text-base">{ex.heading}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                <ExcerptText text={ex.text} />
              </p>
              {ex.formula && (
                <div className="rounded-lg px-3 py-1.5" style={{ backgroundColor: "var(--bg-canvas)" }}>
                  <MathTex tex={ex.formula} display />
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      <div className="mt-8 space-y-5">
        {learnMore.blocks.map((block, idx) => {
          if (block.kind === "paragraph") {
            return (
              <div key={idx} className="space-y-2">
                <p className="text-base leading-[1.85]" style={{ color: "var(--ink-primary)" }}><RichMathText text={block.body} /></p>
                {block.formula && (
                  <div className="rounded-xl px-4 py-2" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}>
                    <MathTex tex={block.formula} display />
                  </div>
                )}
              </div>
            );
          }

          const badge = badges[block.kind] ?? block.kind;
          const showTitle = block.title && block.title.toLowerCase() !== badge.toLowerCase();

          return (
            <div key={idx} className="paper-card rounded-2xl p-5 sm:p-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: block.kind === "defn" || block.kind === "prop" ? "color-mix(in srgb, var(--accent-primary) 15%, transparent)" : "var(--bg-elevated)",
                    color: block.kind === "defn" || block.kind === "prop" ? "var(--accent-primary)" : "var(--ink-primary)",
                  }}
                >
                  {badge}
                </span>
                {showTitle && <span className="font-display font-bold text-lg"><RichMathText text={block.title!} /></span>}
                {block.tag && (
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: "var(--bg-canvas)", color: "var(--ink-muted)" }}>
                    {tags[block.tag] ?? block.tag}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}><RichMathText text={block.body} /></p>
              {block.formula && (
                <div className="rounded-xl px-4 py-1.5" style={{ backgroundColor: "var(--bg-canvas)" }}>
                  <MathTex tex={block.formula} display />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
