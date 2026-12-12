"use client";

import React, { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { GiOpenBook } from "react-icons/gi";
import { PiClockDuotone } from "react-icons/pi";
import { themeSettingsAtom, type FontPresetId, type TextScaleId } from "@/store/atoms";
import type { TopicContent } from "@/data/topic-schema";
import appearance from "@/data/copy/appearance.json";
import formatsUi from "@/data/copy/formats-ui.json";
import { container, coverImage, heading, surface } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import { StoryMappingSection } from "./StoryMappingSection";
import { shortStory as s } from "./ShortStoryFormat.styles";

export function ShortStoryFormat({ topic }: { topic: TopicContent }) {
  const { shortStory } = topic;
  const ui = formatsUi.shortStory;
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
      <div className={s.bar()}>
        <div className={container({ width: "3xl", className: s.barInner() })}>
          <div className={s.status()}>
            <PiClockDuotone className="h-3.5 w-3.5 text-primary" />
            <span>{scrollPct >= 95 ? ui.doneLabel : `${ui.remainingPrefix}${remainingMinutes}${ui.remainingSuffix}`} ({scrollPct}%)</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label={ui.fontSelectAria}
              value={theme.font}
              onChange={(e) => setTheme((t) => ({ ...t, font: e.target.value as FontPresetId }))}
              className={s.select()}
            >
              {appearance.fonts.map((f) => (
                <option key={f.id} value={f.id}>{f.shortLabel}</option>
              ))}
            </select>
            <div className={s.scaleGroup()}>
              {appearance.scales.map((scale) => {
                const scaleId = scale.id as TextScaleId;
                return (
                  <button
                    key={scale.id}
                    type="button"
                    onClick={() => setTheme((t) => ({ ...t, textScale: scaleId }))}
                    className={s.scale({ active: theme.textScale === scaleId })}
                  >
                    {scale.compactLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="h-1 w-full bg-black/5 dark:bg-white/5">
          <div className={s.progress()} style={{ width: `${scrollPct}%` }} />
        </div>
      </div>

      <div className={s.backdrop()} style={{ backgroundImage: `url('${shortStory.bgImage}')` }} />

      <article className={container({ width: "3xl", pad: "top" })}>
        <header className={s.header()}>
          <span className={s.badge()}>
            <GiOpenBook className="h-3.5 w-3.5" /> {ui.badgePrefix}{totalMinutes}{ui.badgeSuffix}
          </span>
          <h1 className={heading({ level: "page", className: "mt-4" })}>{shortStory.title}</h1>
          <p className={s.subtitle()}>{shortStory.subtitle}</p>
          <p className={s.setting()}>{ui.settingPrefix} {shortStory.setting}</p>
        </header>

        <div className={s.prose()}>
          {shortStory.paragraphs.map((para, idx) => {
            const intermezzo = intermezzoMap.get(idx);
            return (
              <React.Fragment key={idx}>
                <p className={s.para({ dropcap: idx === 0 })}>{para}</p>
                {intermezzo && (
                  <figure className="my-10 py-3">
                    <div className={surface({ clip: true, className: "p-2.5" })}>
                      <img src={intermezzo.image} alt={intermezzo.caption} className={cn(coverImage({ rounded: "2xl" }), "h-60 sm:h-72")} />
                    </div>
                    <blockquote className={s.quote()}>“{intermezzo.quote}”</blockquote>
                    <figcaption className={s.caption()}>{intermezzo.caption}</figcaption>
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
