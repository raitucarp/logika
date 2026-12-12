"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GiSparkles, GiLightBulb } from "react-icons/gi";
import { PiCheckBold, PiQuotesDuotone, PiShuffleBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { LandingSectionCard } from "./landing/LandingSectionCard";

function getQuickDemoTex(slug: string, swapped: boolean): string {
  if (slug === "ekstensionalitas") {
    return swapped
      ? "\\{\\text{Tempe}, \\text{Bawang}, \\text{Cabai}, \\text{Cabai}\\} = \\{\\text{Cabai}, \\text{Bawang}, \\text{Tempe}\\}"
      : "\\{\\text{Cabai}, \\text{Bawang}, \\text{Tempe}\\} = \\{\\text{Cabai}, \\text{Bawang}, \\text{Tempe}\\}";
  }
  if (slug === "himpunan-penting") {
    return swapped
      ? "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}, \\quad \\tfrac{1}{2} \\in \\mathbb{Q} \\setminus \\mathbb{Z}"
      : "\\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, \\dots\\}, \\quad \\operatorname{len}(\\Lambda) = 0";
  }
  if (slug === "gabungan-dan-irisan") {
    return swapped
      ? "\\{\\text{bawang}, \\text{cabai}\\} \\cap \\{\\text{bawang}, \\text{tahu}\\} = \\{\\text{bawang}\\}"
      : "\\{\\text{bawang}, \\text{cabai}\\} \\cup \\{\\text{bawang}, \\text{tahu}\\} = \\{\\text{bawang}, \\text{cabai}, \\text{tahu}\\}";
  }
  return swapped
    ? "\\{\\text{Cokelat}, \\text{Keju}\\} \\subseteq \\{\\text{Cokelat}, \\text{Keju}, \\text{Kacang}\\}"
    : "\\emptyset \\subseteq \\{\\text{Cokelat}, \\text{Keju}, \\text{Kacang}\\}";
}

export function LandingFormat({ topic }: { topic: TopicContent }) {
  const { landing } = topic;
  const [swapped, setSwapped] = useState(false);

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 space-y-8">
      <header className="relative rounded-3xl almanac-hero-mesh p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="lg:col-span-7 space-y-3.5">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide" style={{ backgroundColor: "color-mix(in srgb, var(--accent-primary) 14%, transparent)", color: "var(--accent-primary)" }}>
            <GiSparkles className="h-3.5 w-3.5" /> {landing.eyebrow}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-[1.12] tracking-tight">{landing.headline}</h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>{landing.subheadline}</p>
        </div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38 }} className="lg:col-span-5">
          <div className="paper-card rounded-2xl overflow-hidden p-1.5">
            <img src={landing.heroImage} alt={landing.headline} className="w-full h-48 sm:h-56 object-cover rounded-xl art-adaptive" />
          </div>
        </motion.div>
      </header>

      <section className="paper-card ambient-surface-gradient rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <GiLightBulb className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />
          <h2 className="font-display text-xl font-bold">Intisari Singkat</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {landing.takeaways.map((item, idx) => (
            <li key={idx} className="rounded-xl p-3.5 flex items-start gap-2.5" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}>
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white" style={{ backgroundColor: "var(--accent-secondary)" }}>
                <PiCheckBold className="h-3 w-3" />
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-xs leading-snug"><RichMathText text={item.title} /></div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}><RichMathText text={item.detail} /></p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="paper-inset rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
            <PiQuotesDuotone className="h-3.5 w-3.5" /> Cerita Sehari-hari
          </div>
          <h3 className="font-display text-xl font-bold mt-1">{landing.openingAnecdote.title}</h3>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--ink-secondary)" }}>
            <RichMathText text={landing.openingAnecdote.body} />
          </p>
        </div>
        <div className="rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}>
          <div className="text-xs sm:text-sm"><MathTex tex={getQuickDemoTex(topic.slug, swapped)} /></div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setSwapped((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer shrink-0"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            <PiShuffleBold className="h-3.5 w-3.5" />
            {topic.slug === "ekstensionalitas" ? "Acak & Gandakan" : "Ganti Contoh"}
          </motion.button>
        </div>
      </section>

      <div className="space-y-6">
        {landing.sections.map((sec, idx) => (
          <LandingSectionCard key={sec.id} sec={sec} idx={idx} />
        ))}
      </div>
    </article>
  );
}
