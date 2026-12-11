"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GiOpenBook,
  GiFairyWand,
  GiQuillInk,
  GiScrollUnfurled,
  GiCrystalBall,
  GiWaves,
} from "react-icons/gi";
import { useAtom } from "jotai";
import { themeSettingsAtom, type FontPresetId, type TextScaleId } from "@/store/atoms";
import { PiCaretLeftBold, PiCaretRightBold, PiClockDuotone } from "react-icons/pi";
import type { TopicContent } from "@/data/topic-schema";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";

/* =========================================================
   3. SHORT STORY
   ========================================================= */
export function ShortStoryFormat({ topic }: { topic: TopicContent }) {
  const { shortStory } = topic;
  const [scrollPct, setScrollPct] = useState(0);
  const [theme, setTheme] = useAtom(themeSettingsAtom);

  useEffect(() => {
    function onScroll() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0) setScrollPct(Math.min(100, Math.round((window.scrollY / h) * 100)));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wordCount = shortStory.paragraphs
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const totalMinutes = Math.max(2, Math.round(wordCount / 185));
  const remainingMinutes = Math.max(1, Math.ceil((totalMinutes * (100 - scrollPct)) / 100));

  const intermezzoMap = new Map(
    shortStory.intermezzos.map((im) => [im.afterParagraphIndex, im])
  );

  return (
    <div className="relative">
      {/* Sticky Literary Reading Studio Bar (Progress + Remaining Minutes + Inline Font & Size Controls) */}
      <div
        className="sticky top-[61px] z-30 backdrop-blur-md border-b"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-canvas) 90%, transparent)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 font-medium" style={{ color: "var(--ink-secondary)" }}>
            <PiClockDuotone className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
            <span>
              {scrollPct >= 95 ? "Selesai dibaca" : `~${remainingMinutes} mnt tersisa`} ({scrollPct}%)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Pilih jenis huruf cerita"
              value={theme.font}
              onChange={(e) => setTheme((t) => ({ ...t, font: e.target.value as FontPresetId }))}
              className="rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
            >
              <option value="editorial">Klasik</option>
              <option value="sastra">Sastra Serif</option>
              <option value="naskah">Naskah Puitis</option>
              <option value="geometris">Modern</option>
            </select>

            <div className="inline-flex rounded-lg border overflow-hidden" style={{ borderColor: "var(--border-strong)" }}>
              {(
                [
                  { id: "normal", label: "A-" },
                  { id: "nyaman", label: "A" },
                  { id: "besar", label: "A+" },
                ] as { id: TextScaleId; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTheme((t) => ({ ...t, textScale: s.id }))}
                  className="px-2 py-1 text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      theme.textScale === s.id ? "var(--accent-primary)" : "var(--bg-surface)",
                    color: theme.textScale === s.id ? "#fff" : "var(--ink-primary)",
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="h-1 w-full bg-black/5 dark:bg-white/5">
          <div
            className="h-full transition-all duration-150"
            style={{ width: `${scrollPct}%`, backgroundColor: "var(--accent-primary)" }}
          />
        </div>
      </div>

      <div
        className="fixed inset-0 -z-10 opacity-[0.06] dark:opacity-[0.04] pointer-events-none bg-cover bg-center"
        style={{ backgroundImage: `url('${shortStory.bgImage}')` }}
      />

      <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
        <header className="text-center pb-10 border-b" style={{ borderColor: "var(--border-hairline)" }}>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-widest"
            style={{
              backgroundColor: "var(--bg-elevated)",
              color: "var(--accent-primary)",
            }}
          >
            <GiOpenBook className="h-3.5 w-3.5" />
            Cerita Pendek · ~{totalMinutes} Menit Baca
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-4 leading-tight">
            {shortStory.title}
          </h1>
          <p className="font-literary italic text-lg mt-3" style={{ color: "var(--ink-secondary)" }}>
            {shortStory.subtitle}
          </p>
          <p className="text-xs tracking-wide mt-4 max-w-md mx-auto" style={{ color: "var(--ink-muted)" }}>
            Latar: {shortStory.setting}
          </p>
        </header>

        {/* Story Prose with Paragraph Hover Focus/Contrast */}
        <div className="story-prose-group mt-10 space-y-5 font-literary text-lg sm:text-[1.15rem] leading-[1.92]">
          {shortStory.paragraphs.map((para, idx) => {
            const intermezzo = intermezzoMap.get(idx);
            return (
              <React.Fragment key={idx}>
                <p className={`story-para ${idx === 0 ? "literary-dropcap" : ""}`}>{para}</p>
                {intermezzo && (
                  <figure className="my-10 py-3">
                    <div className="paper-card rounded-3xl overflow-hidden p-2.5">
                      <img
                        src={intermezzo.image}
                        alt={intermezzo.caption}
                        className="w-full h-60 sm:h-72 object-cover rounded-2xl art-adaptive"
                      />
                    </div>
                    <blockquote
                      className="mt-4 text-center font-display italic text-lg px-4"
                      style={{ color: "var(--accent-primary)" }}
                    >
                      “{intermezzo.quote}”
                    </blockquote>
                    <figcaption className="text-center text-xs mt-1.5 font-sans" style={{ color: "var(--ink-muted)" }}>
                      {intermezzo.caption}
                    </figcaption>
                  </figure>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Fixed Responsive 2-Row Card Layout for Kaitan Kisah (NO narrow cramped middle column!) */}
        <section className="mt-16 paper-card rounded-3xl p-6 sm:p-8 font-sans">
          <h2 className="font-display text-2xl font-bold">
            Kaitan Kisah dengan Gagasan Logika
          </h2>
          <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>
            Begini cara setiap metafora dan peristiwa di dalam kisah tadi beresonansi dengan pokok bahasan {topic.title}.
          </p>

          <div className="mt-6 space-y-4">
            {shortStory.mappings.map((m, i) => (
              <div
                key={i}
                className="rounded-2xl p-5 space-y-3"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b" style={{ borderColor: "var(--border-hairline)" }}>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--accent-primary)" }}>
                      Alegori di Dalam Cerpen
                    </div>
                    <div className="font-semibold text-sm mt-0.5 leading-snug">{m.storyElement}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--accent-secondary)" }}>
                      Gagasan Logika
                    </div>
                    <div className="font-semibold text-sm mt-0.5 leading-snug">{m.texConcept}</div>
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
      </article>
    </div>
  );
}

/* =========================================================
   4. FABEL PICTURE BOOK (FITS CLEANLY IN 1280x800 VIEWPORT!)
   ========================================================= */
export function FabelFormat({ topic }: { topic: TopicContent }) {
  const { fabel } = topic;
  const [pageIdx, setPageIdx] = useState(0);
  const page = fabel.pages[pageIdx];
  const isLastPage = pageIdx === fabel.pages.length - 1;

  return (
    <article className="mx-auto max-w-5xl px-4 sm:px-6 pt-6">
      <header className="text-center max-w-2xl mx-auto mb-5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider"
          style={{
            backgroundColor: "color-mix(in srgb, var(--accent-gold) 18%, transparent)",
            color: "var(--accent-gold)",
          }}
        >
          <GiFairyWand className="h-3.5 w-3.5" />
          Dongeng Bergambar · {fabel.ageLabel}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">{fabel.title}</h1>
        <p className="text-sm mt-1.5" style={{ color: "var(--ink-secondary)" }}>
          {fabel.subtitle}
        </p>
      </header>

      {/* Compact Picture-Book Spread so controls stay visible in 1280x800 */}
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
                <img
                  src={page.image}
                  alt={page.title}
                  className="w-full h-56 sm:h-[330px] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-primary)" }}>
                  Halaman {page.pageNumber} dari {fabel.pages.length}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1.5">
                  {page.title}
                </h2>
                <p className="mt-3 text-lg sm:text-xl leading-[1.7] font-medium">
                  {page.text}
                </p>
              </div>

              <div className="paper-inset rounded-2xl p-3.5 text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                <strong className="block mb-1" style={{ color: "var(--accent-secondary)" }}>
                  Catatan untuk Orang Tua / Pendamping:{" "}
                </strong>
                <span><RichMathText text={page.parentTip} /></span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Page Flipper Controls */}
        <div className="mt-6 pt-4 border-t flex flex-wrap items-center justify-between gap-4" style={{ borderColor: "var(--border-hairline)" }}>
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold disabled:opacity-35 cursor-pointer"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <PiCaretLeftBold className="h-4 w-4" /> Sebelumnya
          </button>

          <div className="flex items-center gap-2">
            {fabel.pages.map((p, idx) => (
              <button
                key={p.pageNumber}
                type="button"
                onClick={() => setPageIdx(idx)}
                className="h-2.5 rounded-full transition-all cursor-pointer"
                style={{
                  width: idx === pageIdx ? "26px" : "10px",
                  backgroundColor:
                    idx === pageIdx ? "var(--accent-primary)" : "var(--border-strong)",
                }}
                aria-label={`Buka halaman ${p.pageNumber}`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={isLastPage}
            onClick={() => setPageIdx((i) => Math.min(fabel.pages.length - 1, i + 1))}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-white disabled:opacity-35 cursor-pointer"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            Berikutnya <PiCaretRightBold className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Reveal Moral ONLY on the final page so Page 1 doesn't spoil the ending! */}
      {isLastPage && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 paper-inset rounded-3xl p-6 text-center max-w-3xl mx-auto"
        >
          <div className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent-secondary)" }}>
            Hikmah Kecil untuk Diingat
          </div>
          <p className="font-display text-lg sm:text-xl font-medium mt-2">{fabel.moral}</p>
        </motion.div>
      )}
    </article>
  );
}

/* =========================================================
   5. POEM (HARMONIOUS DARK-MODE ADAPTIVE FRAMING)
   ========================================================= */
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
            <h1 className="font-display text-4xl sm:text-5xl font-bold mt-3 leading-tight">
              {poem.title}
            </h1>
            <p className="font-literary italic text-base mt-2" style={{ color: "var(--ink-muted)" }}>
              {poem.subtitle}
            </p>
          </header>

          <div className="space-y-8 font-literary text-xl leading-[2.05] pt-2">
            {poem.stanzas.map((stanza, sIdx) => (
              <div key={sIdx} className="space-y-1">
                {stanza.lines.map((line, lIdx) => (
                  <p key={lIdx}>{line}</p>
                ))}
              </div>
            ))}
          </div>

          <div className="paper-inset rounded-2xl p-5 text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            <strong className="block text-xs uppercase tracking-wider mb-1.5" style={{ color: "var(--ink-primary)" }}>
              Catatan Puitika & Diksi{" "}
            </strong>
            <span>{poem.literaryNote}</span>
          </div>
        </div>

        <aside className="md:col-span-5 md:sticky md:top-24">
          <div className="paper-card rounded-3xl overflow-hidden p-3 relative">
            <div className="relative rounded-2xl overflow-hidden">
              <img
                src={poem.image}
                alt={poem.title}
                className="w-full h-80 sm:h-96 object-cover object-bottom art-adaptive"
              />
              <div
                className="absolute inset-0 pointer-events-none dark:opacity-35 opacity-0"
                style={{
                  background: "radial-gradient(circle at 50% 70%, transparent 35%, #0f131b 100%)",
                }}
              />
            </div>
          </div>
        </aside>
      </div>
    </article>
  );
}

/* =========================================================
   6. VERSE / AYAT RENUNGAN (TAFSIR OPT-IN BY DEFAULT)
   ========================================================= */
export function VerseFormat({ topic }: { topic: TopicContent }) {
  const { verse } = topic;
  const [showGloss, setShowGloss] = useState(false);

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
      <div className="paper-card ambient-surface-gradient rounded-[2rem] p-7 sm:p-12">
        <div className="mb-8 rounded-2xl overflow-hidden">
          <img
            src="/images/ornaments/ayat-scroll.webp"
            alt="Ornamen alegoris ayat renungan"
            className="w-full h-44 sm:h-52 object-cover art-adaptive"
          />
        </div>
        <header className="text-center pb-8 border-b" style={{ borderColor: "var(--border-hairline)" }}>
          <GiScrollUnfurled className="h-7 w-7 mx-auto mb-3" style={{ color: "var(--accent-gold)" }} />
          <div className="text-xs uppercase tracking-[0.22em] font-semibold" style={{ color: "var(--accent-gold)" }}>
            Ayat Renungan
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold mt-2">
            {verse.surahTitle}
          </h1>
          <p className="text-sm mt-2" style={{ color: "var(--ink-muted)" }}>
            {verse.subtitle}
          </p>
          <p className="font-literary italic text-lg mt-6" style={{ color: "var(--accent-primary)" }}>
            “{verse.invocation}”
          </p>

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
                <p className="font-literary text-xl leading-[1.9]">{v.text}</p>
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

/* =========================================================
   9. APHORISMS (NO DUPLICATE HERO/CARD REDUNDANCY + DIRECTIONAL NAV)
   ========================================================= */
export function AphorismFormat({ topic }: { topic: TopicContent }) {
  const { aphorisms } = topic;
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const current = aphorisms.items[featuredIdx];

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 pt-10">
      <header className="text-center max-w-2xl mx-auto mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-primary)" }}>
          <GiCrystalBall className="h-4 w-4" /> Untaian Singkat
        </span>
        <h1 className="font-display text-4xl font-bold mt-2">{topic.title}</h1>
        <p className="text-sm mt-2" style={{ color: "var(--ink-secondary)" }}>
          {aphorisms.intro}
        </p>
      </header>

      <div className="mb-6 paper-card rounded-3xl overflow-hidden p-1.5">
        <img
          src="/images/ornaments/aforisme-prism.webp"
          alt="Ilustrasi prisma untaian singkat"
          className="w-full h-40 sm:h-48 object-cover rounded-2xl art-adaptive"
        />
      </div>

      {/* Focused Stage with Directional Navigation */}
      <div className="paper-card ambient-surface-gradient rounded-[2rem] p-8 sm:p-12 text-center mb-8 editorial-dots-bg">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.number}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
          >
            <div className="text-xs font-mono-code uppercase tracking-widest" style={{ color: "var(--accent-gold)" }}>
              Untaian {current.number} dari {String(aphorisms.items.length).padStart(2, "0")}
            </div>
            <blockquote className="font-display text-2xl sm:text-4xl font-bold leading-snug mt-4 max-w-2xl mx-auto">
              “{current.text}”
            </blockquote>
            <p className="text-sm mt-4 max-w-xl mx-auto" style={{ color: "var(--ink-secondary)" }}>
              <RichMathText text={current.resonance} />
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              setFeaturedIdx((i) => (i - 1 + aphorisms.items.length) % aphorisms.items.length)
            }
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer hover:bg-black/5 dark:hover:bg-white/5"
            style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)" }}
          >
            <PiCaretLeftBold className="h-3.5 w-3.5" /> Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => setFeaturedIdx((i) => (i + 1) % aphorisms.items.length)}
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: "var(--accent-primary)" }}
          >
            Berikutnya <PiCaretRightBold className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Compact Number Selector Strip (no duplicate wall of repeated text!) */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {aphorisms.items.map((item, idx) => (
          <button
            key={item.number}
            type="button"
            onClick={() => setFeaturedIdx(idx)}
            className="h-10 w-10 rounded-full text-xs font-mono-code font-bold cursor-pointer transition-all"
            style={{
              backgroundColor: idx === featuredIdx ? "var(--accent-primary)" : "var(--bg-surface)",
              color: idx === featuredIdx ? "#fff" : "var(--ink-secondary)",
              border: `1px solid ${idx === featuredIdx ? "var(--accent-primary)" : "var(--border-hairline)"}`,
            }}
          >
            {item.number}
          </button>
        ))}
      </div>
    </article>
  );
}

/* =========================================================
   10. STREAM OF CONSCIOUSNESS (BREATHING EDITORIAL RHYTHM)
   ========================================================= */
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
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-3 leading-tight">
            {soc.title}
          </h1>
          <p className="text-base mt-2 italic font-literary" style={{ color: "var(--ink-muted)" }}>
            {soc.subtitle}
          </p>
        </div>
        <div className="paper-card rounded-3xl overflow-hidden p-1.5">
          <img
            src="/images/ornaments/kesadaran-waves.webp"
            alt="Ilustrasi aliran pikiran"
            className="w-full h-44 sm:h-52 object-cover rounded-2xl art-adaptive"
          />
        </div>
      </header>

      <div className="space-y-8 font-literary text-lg sm:text-xl leading-[2.0]">
        {soc.paragraphs.map((p, idx) => (
          <section key={idx} className="paper-card ambient-surface-gradient rounded-3xl p-6 sm:p-10 space-y-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-bold"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--accent-secondary) 16%, transparent)",
                  color: "var(--accent-secondary)",
                }}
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
