"use client";

import React, { useState } from "react";
import { GiScrollUnfurled } from "react-icons/gi";
import type { TopicContent, TopicFor } from "@/data/topic-schema";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import formatsUi from "@/data/copy/formats-ui.json";
import { topicOrnament } from "@/data/ornaments";
import { container, coverImage, heading, surface, text } from "@/components/ui/recipes";
import { trackActivity } from "@/lib/analytics/activity";
import { verse as verseStyles } from "./VerseFormat.styles";
import { map } from "lodash-es";
import { Article, Box, Footer, OrderedList } from "@/components/ui/Blocks";
import { SiteImage } from "@/components/ui/SiteImage";

const ui = formatsUi.verse;
const CLASS_NAMES = {
  root: container({ width: "3xl", pad: "top" }),
  scroll: surface({ ambient: true, radius: "hero", className: "p-7 sm:p-12" }),
  bannerFrame: "mb-8 overflow-hidden rounded-2xl",
  banner: coverImage({ height: "banner" }),
  emblem: "mx-auto mb-3 h-7 w-7 text-gold",
  title: heading({ level: "format", spacing: "normal" }),
  subtitle: text({ tone: "muted", leading: "none", className: "mt-2" }),
  verses: "mt-8 space-y-6",
  verse: "space-y-2",
  verseRow: "flex items-start gap-4",
  verseText: "font-literary text-xl leading-[1.9]",
  gloss: text({ tone: "muted", size: "sm", className: "ml-12" }),
} as const;

type Verse = TopicContent["verse"];
type VerseItem = Verse["verses"][number];

interface GlossProps {
  readonly isShown: boolean;
  readonly gloss: string;
}

function Gloss({ isShown, gloss }: GlossProps) {
  if (!isShown) return null;
  return (
    <p className={CLASS_NAMES.gloss}>
      <em>{ui.glossPrefix}</em> <RichMathText text={gloss} />
    </p>
  );
}

interface VerseLineProps {
  readonly item: VerseItem;
  readonly isGlossShown: boolean;
}

function VerseLine({ item: { number, text: verseText, gloss }, isGlossShown }: VerseLineProps) {
  return (
    <li className={CLASS_NAMES.verse}>
      <div className={CLASS_NAMES.verseRow}>
        <span className={verseStyles.number()}>{number}</span>
        <p className={CLASS_NAMES.verseText}>
          <RichMathText text={verseText} />
        </p>
      </div>
      <Gloss isShown={isGlossShown} gloss={gloss} />
    </li>
  );
}

interface VerseBannerProps {
  readonly ornamentImage: string;
}

const VerseBanner = ({ ornamentImage }: VerseBannerProps) => (
  <div className={CLASS_NAMES.bannerFrame}>
    <SiteImage source={ornamentImage} fallbackAlt={ui.imageAlt} className={CLASS_NAMES.banner} />
  </div>
);

interface VerseHeaderProps {
  readonly verse: Verse;
  readonly glossLabel: string;
  readonly onToggleGloss: () => void;
}

/** The title and opening words, with a button that shows or hides every gloss. */
const VerseHeader = ({ verse: { surahTitle, subtitle, invocation }, glossLabel, onToggleGloss }: VerseHeaderProps) => (
  <header className={verseStyles.header()}>
    <GiScrollUnfurled className={CLASS_NAMES.emblem} />
    <div className={verseStyles.kicker()}>{ui.kicker}</div>
    <h1 className={CLASS_NAMES.title}>{surahTitle}</h1>
    <p className={CLASS_NAMES.subtitle}>{subtitle}</p>
    <p className={verseStyles.invocation()}>“{invocation}”</p>
    <button type={BUTTON_TYPE} onClick={onToggleGloss} className={verseStyles.toggle()}>
      {glossLabel}
    </button>
  </header>
);

interface VerseFormatProps {
  readonly topic: TopicFor<"verse">;
}

/** The topic in numbered verses, each with a gloss the reader can ask for. */
export function VerseFormat({ topic: { slug, verse } }: VerseFormatProps) {
  const ornamentImage = topicOrnament(slug, "ayat");
  const { verses, closingReflection } = verse;
  const [isGlossShown, setIsGlossShown] = useState(false);
  const toggleGloss = () => {
    trackActivity(isGlossShown ? "gloss_hide" : "gloss_show");
    setIsGlossShown(!isGlossShown);
  };
  const glossLabel = isGlossShown ? ui.hideGlossLabel : ui.showGlossLabel;
  const renderVerseLine = (item: VerseItem) => <VerseLine key={item.number} item={item} isGlossShown={isGlossShown} />;
  const verseLines = map(verses, renderVerseLine);

  return (
    <Article className={CLASS_NAMES.root}>
      <Box className={CLASS_NAMES.scroll}>
        <VerseBanner ornamentImage={ornamentImage} />
        <VerseHeader verse={verse} glossLabel={glossLabel} onToggleGloss={toggleGloss} />
        <OrderedList className={CLASS_NAMES.verses}>{verseLines}</OrderedList>
        <Footer className={verseStyles.footer()}>{closingReflection}</Footer>
      </Box>
    </Article>
  );
}
