"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { GiSparkles, GiLightBulb } from "react-icons/gi";
import { PiCheckBold, PiQuotesDuotone, PiShuffleBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

export function LandingFormat({ topic }: { topic: TopicContent }) {
  const { landing } = topic;
  const [quickDemoSwapped, setQuickDemoSwapped] = useState(false);

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 space-y-8">
      {/* COMPACT HERO */}
      <header
        className="relative rounded-3xl almanac-hero-mesh p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border"
        style={{ borderColor: "var(--border-hairline)" }}
      >
        <div className="lg:col-span-7 space-y-3.5">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide"
            style={{
              backgroundColor: "color-mix(in srgb, var(--accent-primary) 14%, transparent)",
              color: "var(--accent-primary)",
            }}
          >
            <GiSparkles className="h-3.5 w-3.5" />
            {landing.eyebrow}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-[1.12] tracking-tight">
            {landing.headline}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {landing.subheadline}
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38 }}
          className="lg:col-span-5"
        >
          <div className="paper-card rounded-2xl overflow-hidden p-1.5">
            <img
              src={landing.heroImage}
              alt={landing.headline}
              className="w-full h-48 sm:h-56 object-cover rounded-xl art-adaptive"
            />
          </div>
        </motion.div>
      </header>

      {/* COMPACT 3-COLUMN KEY TAKEAWAYS */}
      <section className="paper-card ambient-surface-gradient rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <GiLightBulb className="h-4 w-4" style={{ color: "var(--accent-gold)" }} />
          <h2 className="font-display text-xl font-bold">Intisari Singkat</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {landing.takeaways.map((item, idx) => (
            <li
              key={idx}
              className="rounded-xl p-3.5 flex items-start gap-2.5"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: "var(--accent-secondary)" }}
              >
                <PiCheckBold className="h-3 w-3" />
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-xs leading-snug"><RichMathText text={item.title} /></div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  <RichMathText text={item.detail} />
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* COMPACT ANECDOTE + MINI INTERACTIVE CHECK */}
      <section className="paper-inset rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
            <PiQuotesDuotone className="h-3.5 w-3.5" />
            Cerita Sehari-hari
          </div>
          <h3 className="font-display text-xl font-bold mt-1">{landing.openingAnecdote.title}</h3>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--ink-secondary)" }}>
            <RichMathText text={landing.openingAnecdote.body} />
          </p>
        </div>

        <div
          className="rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}
        >
          <div className="text-xs sm:text-sm">
            {topic.slug === "ekstensionalitas" ? (
              <MathTex
                tex={
                  quickDemoSwapped
                    ? "\\{\\text{Tempe}, \\text{Bawang}, \\text{Cabai}, \\text{Cabai}\\} = \\{\\text{Cabai}, \\text{Bawang}, \\text{Tempe}\\}"
                    : "\\{\\text{Cabai}, \\text{Bawang}, \\text{Tempe}\\} = \\{\\text{Cabai}, \\text{Bawang}, \\text{Tempe}\\}"
                }
              />
            ) : topic.slug === "himpunan-penting" ? (
              <MathTex
                tex={
                  quickDemoSwapped
                    ? "\\mathbb{N} \\subsetneq \\mathbb{Z} \\subsetneq \\mathbb{Q} \\subsetneq \\mathbb{R}, \\quad \\tfrac{1}{2} \\in \\mathbb{Q} \\setminus \\mathbb{Z}"
                    : "\\mathbb{B}^* = \\{\\Lambda, 0, 1, 00, 01, 10, 11, \\dots\\}, \\quad \\operatorname{len}(\\Lambda) = 0"
                }
              />
            ) : topic.slug === "gabungan-dan-irisan" ? (
              <MathTex
                tex={
                  quickDemoSwapped
                    ? "\\{\\text{bawang}, \\text{cabai}\\} \\cap \\{\\text{bawang}, \\text{tahu}\\} = \\{\\text{bawang}\\}"
                    : "\\{\\text{bawang}, \\text{cabai}\\} \\cup \\{\\text{bawang}, \\text{tahu}\\} = \\{\\text{bawang}, \\text{cabai}, \\text{tahu}\\}"
                }
              />
            ) : (
              <MathTex
                tex={
                  quickDemoSwapped
                    ? "\\{\\text{Cokelat}, \\text{Keju}\\} \\subseteq \\{\\text{Cokelat}, \\text{Keju}, \\text{Kacang}\\}"
                    : "\\emptyset \\subseteq \\{\\text{Cokelat}, \\text{Keju}, \\text{Kacang}\\}"
                }
              />
            )}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setQuickDemoSwapped((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer shrink-0"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            <PiShuffleBold className="h-3.5 w-3.5" />
            {topic.slug === "ekstensionalitas" ? "Acak & Gandakan" : "Ganti Contoh"}
          </motion.button>
        </div>
      </section>

      {/* COMPACT CONCEPT SECTIONS */}
      <div className="space-y-6">
        {landing.sections.map((sec, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <motion.section
              key={sec.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.3 }}
              className="paper-card rounded-3xl p-5 sm:p-7"
            >
              <div className={`grid grid-cols-1 ${sec.image ? "lg:grid-cols-12" : ""} gap-6 items-center`}>
                <div className={`${sec.image ? "lg:col-span-7" : ""} ${reversed && sec.image ? "lg:order-2" : ""} space-y-3`}>
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-primary)" }}
                    >
                      {sec.badge}
                    </span>
                    <span className="text-[11px] font-mono-code" style={{ color: "var(--ink-muted)" }}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                    {sec.title}
                  </h3>

                  <div
                    className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed"
                    style={{
                      backgroundColor: "color-mix(in srgb, var(--accent-gold) 10%, var(--bg-canvas))",
                      border: "1px solid var(--border-hairline)",
                    }}
                  >
                    <strong className="uppercase tracking-wider text-[10px] mr-1.5" style={{ color: "var(--accent-gold)" }}>
                      Analogi:
                    </strong>
                    <RichMathText text={sec.analogy} />
                  </div>

                  <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--ink-secondary)" }}>
                    <RichMathText text={sec.explanation} />
                  </p>

                  {sec.formula && (
                    <div
                      className="rounded-xl px-4 py-2.5"
                      style={{
                        backgroundColor: "var(--bg-canvas)",
                        border: "1px solid var(--border-strong)",
                      }}
                    >
                      <MathTex tex={sec.formula} display />
                      {sec.formulaCaption && (
                        <p className="text-[11px] text-center mt-0.5" style={{ color: "var(--ink-muted)" }}>
                          {sec.formulaCaption}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {sec.image && (
                  <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
                    <figure className="rounded-2xl overflow-hidden paper-inset p-1.5">
                      <img
                        src={sec.image}
                        alt={sec.title}
                        className="w-full h-48 sm:h-56 object-cover rounded-xl art-adaptive"
                      />
                      {sec.imageCaption && (
                        <figcaption className="text-[11px] text-center mt-1.5 px-2 pb-1" style={{ color: "var(--ink-muted)" }}>
                          {sec.imageCaption}
                        </figcaption>
                      )}
                    </figure>
                  </div>
                )}
              </div>
            </motion.section>
          );
        })}
      </div>
    </article>
  );
}
