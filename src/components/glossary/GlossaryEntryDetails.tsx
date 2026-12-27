import React from "react";
import type { IconType } from "react-icons";
import { PiLightbulbBold, PiSailboatBold } from "react-icons/pi";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { iconTile } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryExtra } from "@/data/glossary-extras";
import { glossaryEntry as entryStyles, glossaryStory as storyStyles } from "./GlossaryEntry.styles";
import type { GlossaryCardData } from "./glossaryData";
import { GlossaryTopicLine } from "./GlossaryTopicLine";
import { GlossaryRichText } from "./GlossaryRichText";

const { meaningHeading, comparisonHeading, storyHeading } = pagesCopy.kamus.entry;
const STORY_TONES = { comparison: "comparison", story: "story" } as const;
const ICON_TONES = { comparison: "gold", story: "primary" } as const;
const ICON_TILE_SIZE = "sm";

type StoryTone = keyof typeof STORY_TONES;

interface BlockProps {
  readonly heading: string;
  readonly children: React.ReactNode;
}

/** A plain block of the page under its own heading. */
const DetailBlock = ({ heading, children }: BlockProps) => (
  <section className={entryStyles.block()}>
    <h2 className={entryStyles.blockHeading()}>{heading}</h2>
    {children}
  </section>
);

interface StoryPanelProps extends BlockProps {
  readonly tone: StoryTone;
  readonly icon: IconType;
}

/** One of the two ways in, tinted and marked with its own icon. */
function StoryPanel({ heading, tone, icon: PanelIcon, children }: StoryPanelProps) {
  const tileClassName = iconTile({ tone: ICON_TONES[tone], size: ICON_TILE_SIZE });
  return (
    <section className={storyStyles.panel({ tone })}>
      <h2 className={storyStyles.heading()}>
        <span className={tileClassName}>
          <PanelIcon className={storyStyles.icon()} aria-hidden={IS_HIDDEN_FROM_READERS} />
        </span>
        {heading}
      </h2>
      {children}
    </section>
  );
}

interface StoryTextProps {
  readonly text: string;
}

const StoryText = ({ text }: StoryTextProps) => <GlossaryRichText text={text} className={storyStyles.text()} />;

interface ExtraPanelsProps {
  readonly extra?: GlossaryExtra;
}

/** The picture from daily life, then the short story; an entry without them shows neither. */
function ExtraPanels({ extra }: ExtraPanelsProps) {
  if (!extra) return null;
  const { comparison, story } = extra;
  return (
    <>
      <StoryPanel heading={comparisonHeading} tone={STORY_TONES.comparison} icon={PiLightbulbBold}>
        <StoryText text={comparison} />
      </StoryPanel>
      <StoryPanel heading={storyHeading} tone={STORY_TONES.story} icon={PiSailboatBold}>
        <StoryText text={story} />
      </StoryPanel>
    </>
  );
}

interface DetailColumnProps {
  readonly children: React.ReactNode;
}

const DetailColumn = ({ children }: DetailColumnProps) => <div className={entryStyles.details()}>{children}</div>;

interface GlossaryEntryDetailsProps {
  readonly card: GlossaryCardData;
  readonly extra?: GlossaryExtra;
}

/** What the entry means, the topic that introduces it, and the two ways in beside the meaning. */
export function GlossaryEntryDetails({ card: { entry, topic }, extra }: GlossaryEntryDetailsProps) {
  const { id, meaning } = entry;
  const meaningClassName = entryStyles.meaning();
  return (
    <DetailColumn>
      <DetailBlock heading={meaningHeading}>
        <GlossaryRichText text={meaning} className={meaningClassName} />
        <GlossaryTopicLine entryId={id} topic={topic} />
      </DetailBlock>
      <ExtraPanels extra={extra} />
    </DetailColumn>
  );
}
