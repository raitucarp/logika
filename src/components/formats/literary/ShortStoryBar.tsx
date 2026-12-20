"use client";

import React, { useEffect, useState, type ChangeEvent } from "react";
import { useAtom } from "jotai";
import { PiClockDuotone } from "react-icons/pi";
import { themeSettingsAtom } from "@/store/atoms";
import formatsUi from "@/data/copy/formats-ui.json";
import { FONTS, SCALES, type ScalePreset } from "@/components/header/presets";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { container } from "@/components/ui/recipes";
import { trackAppearance } from "@/lib/analytics/activity";
import { shortStory as s } from "./ShortStoryFormat.styles";

const ui = formatsUi.shortStory;
const CLASS_NAMES = {
  controls: "flex items-center gap-2",
  barInner: container({ width: "3xl", className: s.barInner() }),
  clock: "h-3.5 w-3.5 text-primary",
  progressTrack: "h-1 w-full bg-black/5 dark:bg-white/5",
} as const;
/** From this share of the page on, the story counts as read. */
const DONE_PERCENT = 95;

/** How far down the page the reader is, as a whole percent. */
export function useScrollPercent() {
  const [scrollPercent, setScrollPercent] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollRange > 0) setScrollPercent(Math.min(100, Math.round((window.scrollY / scrollRange) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return scrollPercent;
}

/** The reader's font and text size, from the same theme the appearance drawer sets. */
function ReadingControls() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const changeFont = ({ target: { value } }: ChangeEvent<HTMLSelectElement>) => {
    const chosenFont = FONTS.find(({ id }) => id === value);
    if (!chosenFont) return;
    const { id: font } = chosenFont;
    trackAppearance({ font });
    setTheme((settings) => ({ ...settings, font }));
  };
  const fontOptions = FONTS.map(({ id, shortLabel }) => (
    <option key={id} value={id}>
      {shortLabel}
    </option>
  ));
  const scaleButtons = SCALES.map(({ id, compactLabel }: ScalePreset) => {
    const chooseScale = () => {
      trackAppearance({ textScale: id });
      setTheme((settings) => ({ ...settings, textScale: id }));
    };
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseScale} className={s.scale({ active: theme.textScale === id })}>
        {compactLabel}
      </button>
    );
  });
  return (
    <div className={CLASS_NAMES.controls}>
      <select aria-label={ui.fontSelectAria} value={theme.font} onChange={changeFont} className={s.select()}>
        {fontOptions}
      </select>
      <div className={s.scaleGroup()}>{scaleButtons}</div>
    </div>
  );
}

/** The sticky reading bar: time left, reading controls and a progress line. */
export function ShortStoryBar({ scrollPercent, totalMinutes }: { readonly scrollPercent: number; readonly totalMinutes: number }) {
  const remainingMinutes = Math.max(1, Math.ceil((totalMinutes * (100 - scrollPercent)) / 100));
  const isDone = scrollPercent >= DONE_PERCENT;
  const timeLeft = isDone ? ui.doneLabel : `${ui.remainingPrefix}${remainingMinutes}${ui.remainingSuffix}`;
  const progressStyle = { width: `${scrollPercent}%` };
  return (
    <div className={s.bar()}>
      <div className={CLASS_NAMES.barInner}>
        <div className={s.status()}>
          <PiClockDuotone className={CLASS_NAMES.clock} />
          <span>
            {timeLeft} ({scrollPercent}%)
          </span>
        </div>
        <ReadingControls />
      </div>
      <div className={CLASS_NAMES.progressTrack}>
        <div className={s.progress()} style={progressStyle} />
      </div>
    </div>
  );
}
