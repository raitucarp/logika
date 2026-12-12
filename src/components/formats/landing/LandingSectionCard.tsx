"use client";

import React from "react";
import { motion } from "framer-motion";
import type { LandingSectionBlock } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

export function LandingSectionCard({
  sec,
  idx,
}: {
  sec: LandingSectionBlock;
  idx: number;
}) {
  const reversed = idx % 2 === 1;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.3 }}
      className="paper-card rounded-3xl p-5 sm:p-7"
    >
      <div className={`grid grid-cols-1 ${sec.image ? "lg:grid-cols-12" : ""} gap-6 items-center`}>
        <div className={`${sec.image ? "lg:col-span-7" : ""} ${reversed && sec.image ? "lg:order-2" : ""} space-y-3`}>
          <div className="flex items-center gap-2">
            <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-primary)" }}>
              {sec.badge}
            </span>
            <span className="text-[11px] font-mono-code" style={{ color: "var(--ink-muted)" }}>
              {String(idx + 1).padStart(2, "0")}
            </span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
            <RichMathText text={sec.title} />
          </h3>

          <div className="rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed" style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 10%, var(--bg-canvas))", border: "1px solid var(--border-hairline)" }}>
            <strong className="uppercase tracking-wider text-[10px] mr-1.5" style={{ color: "var(--accent-gold)" }}>Analogi:</strong>
            <RichMathText text={sec.analogy} />
          </div>

          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--ink-secondary)" }}>
            <RichMathText text={sec.explanation} />
          </p>

          {sec.formula && (
            <div className="rounded-xl px-4 py-2.5" style={{ backgroundColor: "var(--bg-canvas)", border: "1px solid var(--border-strong)" }}>
              <MathTex tex={sec.formula} display />
              {sec.formulaCaption && (
                <p className="text-[11px] text-center mt-0.5" style={{ color: "var(--ink-muted)" }}>
                  <RichMathText text={sec.formulaCaption} />
                </p>
              )}
            </div>
          )}
        </div>

        {sec.image && (
          <div className={`lg:col-span-5 ${reversed ? "lg:order-1" : ""}`}>
            <figure className="rounded-2xl overflow-hidden paper-inset p-1.5">
              <img src={sec.image} alt={sec.title} className="w-full h-48 sm:h-56 object-cover rounded-xl art-adaptive" />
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
}
