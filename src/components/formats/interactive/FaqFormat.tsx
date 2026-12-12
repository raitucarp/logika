"use client";

import React, { useState } from "react";
import { GiHelp } from "react-icons/gi";
import { PiMagnifyingGlassDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import formatsUi from "@/data/copy/formats-ui.json";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import {
  AlmanacAccordion,
  AlmanacAccordionContent,
  AlmanacAccordionItem,
  AlmanacAccordionTrigger,
} from "@/components/ui/primitives";

const FAQ_CAT_COLORS: Record<string, string> = {
  Dasar: "var(--accent-secondary)",
  Analogi: "var(--accent-gold)",
  "Notasi & Rumus": "#6366f1",
  "Jebakan Umum": "var(--accent-primary)",
  Lanjutan: "#a855f7",
};

export function FaqFormat({ topic }: { topic: TopicContent }) {
  const { faq } = topic;
  const ui = formatsUi.faq;
  const [selectedCat, setSelectedCat] = useState<string>(ui.allCategory);
  const [query, setQuery] = useState("");

  const indexed = faq.items.map((item, idx) => ({ ...item, stableNumber: idx + 1 }));
  const filtered = indexed.filter((item) => {
    const matchCat = selectedCat === ui.allCategory || item.category === selectedCat;
    const matchQ =
      !query.trim() ||
      item.question.toLowerCase().includes(query.toLowerCase()) ||
      item.answer.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <article className="mx-auto max-w-6xl px-4 sm:px-6 pt-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 lg:sticky lg:top-24 paper-card rounded-3xl p-6 space-y-5">
          <div className="rounded-2xl overflow-hidden">
            <img src="/images/ornaments/faq-compass.webp" alt="Ilustrasi kompas tanya jawab" className="w-full h-36 object-cover art-adaptive" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
              <GiHelp className="h-4 w-4" /> {faq.items.length} {ui.countSuffix}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2">{ui.titlePrefix} {topic.title}</h1>
            <p className="text-xs mt-2 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              <RichMathText text={faq.intro} />
            </p>
          </div>

          <div className="relative">
            <PiMagnifyingGlassDuotone className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full rounded-xl border pl-10 pr-4 py-2 text-sm focus:outline-none"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-canvas)" }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ui.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className="rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: selectedCat === cat ? "var(--accent-primary)" : "var(--bg-elevated)",
                  color: selectedCat === cat ? "#fff" : "var(--ink-secondary)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="text-xs pt-3 border-t" style={{ borderColor: "var(--border-hairline)", color: "var(--ink-muted)" }}>
            {ui.showingPrefix} <strong>{filtered.length}</strong> {ui.showingMiddle} {faq.items.length} {ui.showingSuffix}
          </div>
        </aside>

        <div className="lg:col-span-8">
          <AlmanacAccordion type="multiple" defaultValue={[filtered[0]?.id ?? ""]} className="space-y-3">
            {filtered.map((item) => (
              <AlmanacAccordionItem key={item.id} value={item.id}>
                <AlmanacAccordionTrigger>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-mono-code font-bold shrink-0" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-primary)" }}>
                      Q{String(item.stableNumber).padStart(2, "0")}
                    </span>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider block mb-0.5" style={{ color: FAQ_CAT_COLORS[item.category] ?? "var(--ink-muted)" }}>
                        {item.category}
                      </span>
                      <span><RichMathText text={item.question} /></span>
                    </div>
                  </div>
                </AlmanacAccordionTrigger>
                <AlmanacAccordionContent>
                  <p className="whitespace-pre-line"><RichMathText text={item.answer} /></p>
                  {item.formula && (
                    <div className="mt-3 rounded-xl px-4 py-1.5" style={{ backgroundColor: "var(--bg-canvas)" }}>
                      <MathTex tex={item.formula} display />
                    </div>
                  )}
                </AlmanacAccordionContent>
              </AlmanacAccordionItem>
            ))}
          </AlmanacAccordion>
        </div>
      </div>
    </article>
  );
}
