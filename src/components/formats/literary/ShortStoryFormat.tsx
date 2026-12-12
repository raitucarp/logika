"use client";

import React, { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { GiOpenBook } from "react-icons/gi";
import { PiClockDuotone } from "react-icons/pi";
import { themeSettingsAtom, type FontPresetId, type TextScaleId } from "@/store/atoms";
import type { TopicContent } from "@/data/topic-schema";
import { StoryMappingSection } from "./StoryMappingSection";

const SCALES: { id: TextScaleId; label: string }[] = [
  { id: "normal", label: "A-" },
  { id: "nyaman", label: "A" },
  { id: "besar", label: "A+" },
];

export function ShortStoryFormat({ topic }: { topic: TopicContent }) {
  const { shortStory } = topic;
  const [scrollPct, setScrollPct] = useState(0);
  const [theme, setTheme] = useAtom(themeSettingsAtom);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0) setScrollPct(Math.min(100, Math.round((window.scrollY / h) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wordCount = shortStory.paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  const totalMinutes = Math.max(2, Math.round(wordCount / 185));
  const remainingMinutes = Math.max(1, Math.ceil((totalMinutes * (100 - scrollPct)) / 100));
  const intermezzoMap = new Map(shortStory.intermezzos.map((im) => [im.afterParagraphIndex, im]));

  return (
    <div className="relative">
      <div className="sticky top-[61px] z-30 backdrop-blur-md border-b" style={{ backgroundColor: "color-mix(in srgb, var(--bg-canvas) 90%, transparent)", borderColor: "var(--border-hairline)" }}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-2 font-medium" style={{ color: "var(--ink-secondary)" }}>
            <PiClockDuotone className="h-3.5 w-3.5" style={{ color: "var(--accent-primary)" }} />
            <span>{scrollPct >= 95 ? "Selesai dibaca" : `~${remainingMinutes} mnt tersisa`} ({scrollPct}%)</span>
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
              {SCALES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setTheme((t) => ({ ...t, textScale: s.id }))}
                  className="px-2 py-1 text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: theme.textScale === s.id ? "var(--accent-primary)" : "var(--bg-surface)",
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
          <div className="h-full transition-all duration-150" style={{ width: `${scrollPct}%`, backgroundColor: "var(--accent-primary)" }} />
        </div>
      </div>

      <div className="fixed inset-0 -z-10 opacity-[0.06] dark:opacity-[0.04] pointer-events-none bg-cover bg-center" style={{ backgroundImage: `url('${shortStory.bgImage}')` }} />

      <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10">
        <header className="text-center pb-10 border-b" style={{ borderColor: "var(--border-hairline)" }}>
          <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-widest" style={{ backgroundColor: "var(--bg-elevated)", color: "var(--accent-primary)" }}>
            <GiOpenBook className="h-3.5 w-3.5" /> Cerita Pendek · ~{totalMinutes} Menit Baca
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-4 leading-tight">{shortStory.title}</h1>
          <p className="font-literary italic text-lg mt-3" style={{ color: "var(--ink-secondary)" }}>{shortStory.subtitle}</p>
          <p className="text-xs tracking-wide mt-4 max-w-md mx-auto" style={{ color: "var(--ink-muted)" }}>Latar: {shortStory.setting}</p>
        </header>

        <div className="story-prose-group mt-10 space-y-5 font-literary text-lg sm:text-[1.15rem] leading-[1.92]">
          {shortStory.paragraphs.map((para, idx) => {
            const intermezzo = intermezzoMap.get(idx);
            return (
              <React.Fragment key={idx}>
                <p className={`story-para ${idx === 0 ? "literary-dropcap" : ""}`}>{para}</p>
                {intermezzo && (
                  <figure className="my-10 py-3">
                    <div className="paper-card rounded-3xl overflow-hidden p-2.5">
                      <img src={intermezzo.image} alt={intermezzo.caption} className="w-full h-60 sm:h-72 object-cover rounded-2xl art-adaptive" />
                    </div>
                    <blockquote className="mt-4 text-center font-display italic text-lg px-4" style={{ color: "var(--accent-primary)" }}>“{intermezzo.quote}”</blockquote>
                    <figcaption className="text-center text-xs mt-1.5 font-sans" style={{ color: "var(--ink-muted)" }}>{intermezzo.caption}</figcaption>
                  </figure>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <StoryMappingSection topicTitle={topic.title} mappings={shortStory.mappings} />
      </article>
    </div>
  );
}
