"use client";

import React, { useEffect, useState, type ChangeEvent } from "react";
import { useAtom } from "jotai";
import { PiClockDuotone } from "react-icons/pi";
import { themeSettingsAtom } from "@/store/atoms";
import formatsUi from "@/data/copy/formats-ui.json";
import { FONTS, SCALES, type ScalePreset } from "@/components/header/presets";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { container, flexBox, iconStyle } from "@/components/ui/recipes";
import { trackAppearance } from "@/lib/analytics/activity";
import { shortStory as shortStoryStyles } from "./ShortStoryFormat.styles";
import type { FontPreset } from "@/components/header/presets";
import type { ThemeSettings } from "@/store/atoms";
import { find, map } from "lodash-es";
import { Box, Span } from "@/components/ui/Blocks";

const ui = formatsUi.shortStory;
const CLASS_NAMES = {
  controls: flexBox(),
  barInner: container({ width: "3xl", className: shortStoryStyles.barInner() }),
  clock: iconStyle({ size: "3.5", tone: "primary" }),
  progressTrack: "h-1 w-full bg-black/5 dark:bg-white/5",
} as const;
/** From this share of the page on, the story counts as read. */
const DONE_PERCENT = 95;

/** How far down the page the reader is, as a whole percent. */
export function useScrollPercent() {
  const [scrollPercent, setScrollPercent] = useState(0);
  const trackScrollPercent = () => {
    const onScroll = () => {
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollRange > 0) setScrollPercent(Math.min(100, Math.round((window.scrollY / scrollRange) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  };
  useEffect(trackScrollPercent, []);
  return scrollPercent;
}

const renderFontOption = ({ id, shortLabel }: FontPreset) => (
  <option key={id} value={id}>
    {shortLabel}
  </option>
);

/** The reader's font and text size, from the same theme the appearance drawer sets. */
function ReadingControls() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  const changeFont = ({ target: { value } }: ChangeEvent<HTMLSelectElement>) => {
    const isChosenFont = ({ id }: FontPreset) => id === value;
    const chosenFont = find(FONTS, isChosenFont);
    if (!chosenFont) return;
    const { id: font } = chosenFont;
    trackAppearance({ font });
    const updateFont = (settings: ThemeSettings) => ({ ...settings, font });
    setTheme(updateFont);
  };
  const fontOptions = map(FONTS, renderFontOption);
  const renderScale = ({ id, compactLabel }: ScalePreset) => {
    const chooseScale = () => {
      trackAppearance({ textScale: id });
      const updateTextScale = (settings: ThemeSettings) => ({ ...settings, textScale: id });
      setTheme(updateTextScale);
    };
    const isChosen = theme.textScale === id;
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        onClick={chooseScale}
        aria-pressed={isChosen}
        className={shortStoryStyles.scale({ active: isChosen })}
      >
        {compactLabel}
      </button>
    );
  };
  const scaleButtons = map(SCALES, renderScale);
  return (
    <div className={CLASS_NAMES.controls}>
      <select
        aria-label={ui.fontSelectAria}
        value={theme.font}
        onChange={changeFont}
        className={shortStoryStyles.select()}
      >
        {fontOptions}
      </select>
      <div className={shortStoryStyles.scaleGroup()}>{scaleButtons}</div>
    </div>
  );
}

interface ShortStoryBarProps {
  readonly scrollPercent: number;
  readonly totalMinutes: number;
}

/** The sticky reading bar: time left, reading controls and a progress line. */
export function ShortStoryBar({ scrollPercent, totalMinutes }: ShortStoryBarProps) {
  const remainingMinutes = Math.max(1, Math.ceil((totalMinutes * (100 - scrollPercent)) / 100));
  const isDone = scrollPercent >= DONE_PERCENT;
  const timeLeft = isDone ? ui.doneLabel : `${ui.remainingPrefix}${remainingMinutes}${ui.remainingSuffix}`;
  const progressStyle = { width: `${scrollPercent}%` };
  return (
    <Box className={shortStoryStyles.bar()}>
      <Box className={CLASS_NAMES.barInner}>
        <Box className={shortStoryStyles.status()}>
          <PiClockDuotone className={CLASS_NAMES.clock} />
          <Span>
            {timeLeft} ({scrollPercent}%)
          </Span>
        </Box>
        <ReadingControls />
      </Box>
      <Box className={CLASS_NAMES.progressTrack}>
        <Box className={shortStoryStyles.progress()} style={progressStyle} />
      </Box>
    </Box>
  );
}
