"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GiFairyWand } from "react-icons/gi";
import { PiCaretLeftBold, PiCaretRightBold } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";

export function FabelFormat({ topic }: { topic: TopicContent }) {
  const { fabel } = topic;
  const [pageIdx, setPageIdx] = useState(0);
  const page = fabel.pages[pageIdx];
  const isLastPage = pageIdx === fabel.pages.length - 1;

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-6">
      <header className="text-center max-w-2xl mx-auto mb-5">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)", color: "var(--accent-gold)" }}>
          <GiFairyWand className="h-3.5 w-3.5" /> Dongeng Bergambar · {fabel.ageLabel}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">{fabel.title}</h1>
        <p className="text-sm mt-1.5" style={{ color: "var(--ink-secondary)" }}>{fabel.subtitle}</p>
      </header>

      <div className="paper-card ambient-surface-gradient rounded-[2rem] p-4 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={page.pageNumber}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden shadow-md" style={{ border: "2px solid var(--border-hairline)" }}>
                <img src={page.image} alt={page.title} className="w-full h-56 sm:h-[330px] object-cover" />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
                  Halaman {page.pageNumber} dari {fabel.pages.length}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1.5">{page.title}</h2>
                <p className="mt-3 text-lg sm:text-xl leading-[1.7] font-medium"><RichMathText text={page.text} /></p>
              </div>
              <div className="paper-inset rounded-2xl p-3.5 text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                <strong className="block mb-1" style={{ color: "var(--accent-secondary)" }}>Catatan untuk Orang Tua / Pendamping: </strong>
                <RichMathText text={page.parentTip} />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-4" style={{ borderColor: "var(--border-hairline)" }}>
          <button type="button" disabled={pageIdx === 0} onClick={() => setPageIdx((i) => Math.max(0, i - 1))} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold disabled:opacity-35 cursor-pointer" style={{ borderColor: "var(--border-strong)" }}>
            <PiCaretLeftBold className="h-4 w-4" /> Sebelumnya
          </button>
          <div className="flex items-center gap-2">
            {fabel.pages.map((p, idx) => (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => setPageIdx(idx)}
                className="h-2.5 rounded-full transition-all cursor-pointer"
                style={{ width: idx === pageIdx ? "26px" : "10px", backgroundColor: idx === pageIdx ? "var(--accent-primary)" : "var(--border-strong)" }}
                aria-label={`Buka halaman ${p.pageNumber}`}
              />
            ))}
          </div>
          <button type="button" disabled={isLastPage} onClick={() => setPageIdx((i) => Math.min(fabel.pages.length - 1, i + 1))} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-white disabled:opacity-35 cursor-pointer" style={{ backgroundColor: "var(--accent-primary)" }}>
            Berikutnya <PiCaretRightBold className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLastPage && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 paper-inset rounded-3xl p-6 text-center max-w-3xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-secondary)" }}>Hikmah Kecil untuk Diingat</div>
          <p className="font-display text-lg sm:text-xl font-medium mt-2"><RichMathText text={fabel.moral} /></p>
        </motion.div>
      )}
    </article>
  );
}
