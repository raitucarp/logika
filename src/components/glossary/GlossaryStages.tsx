import React from "react";
import { map } from "lodash-es";
import { hueWash, hueWashStyleOf } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import { stageHueOf } from "@/data/stage-tints";
import { glossary as glossaryStyles } from "./Glossary.styles";
import { partAnchorOf } from "./glossary-addresses";
import type { GlossaryStage } from "./glossary-stages";
import { GlossaryDeck } from "./GlossaryDeck";
import type { GlossaryDeckView } from "./glossary-deck-data";
import type { DeckControl } from "./useGlossaryDecks";

const { jumpLabel, stagePrefix } = pagesCopy.kamus;

interface StageChipProps {
  readonly stage: GlossaryStage;
}

const CHIP_CLASS_NAME = glossaryStyles.partChip({ className: hueWash() });

/** A shortcut down the page to one stage of the book, washed in the stage's own hue; its full name shows on hover. */
function StageChip({ stage: { part } }: StageChipProps) {
  const { slug, order, title } = part;
  const stageHref = `#${partAnchorOf(slug)}`;
  const fullName = `${stagePrefix} ${order} ${title}`;
  const washStyle = hueWashStyleOf(stageHueOf(slug));
  return (
    <a href={stageHref} title={fullName} aria-label={fullName} className={CHIP_CLASS_NAME} style={washStyle}>
      <span className={glossaryStyles.partChipStage()}>{stagePrefix}</span>
      <span className={glossaryStyles.partChipNumber()}>{order}</span>
      <span className={glossaryStyles.partChipTitle()}>{title}</span>
    </a>
  );
}

interface StagesProps {
  readonly stages: readonly GlossaryStage[];
}

interface ChipRowProps {
  readonly children: React.ReactNode;
}

const ChipRow = ({ children }: ChipRowProps) => (
  <nav aria-label={jumpLabel} className={glossaryStyles.parts()}>
    {children}
  </nav>
);

const renderStageChip = (stage: GlossaryStage) => <StageChip key={stage.part.slug} stage={stage} />;

/** The row of stages that stays under the site header while the reader scrolls. */
export function GlossaryStageChips({ stages }: StagesProps) {
  const stageChips = map(stages, renderStageChip);
  return <ChipRow>{stageChips}</ChipRow>;
}

interface StageSectionProps {
  readonly id: string;
  readonly stageNumber: string;
  readonly title: string;
  readonly children: React.ReactNode;
}

/** One stage: its number and name, then its chapters' decks in a grid of one, two or three columns. */
const StageSection = ({ id, stageNumber, title, children }: StageSectionProps) => (
  <section id={id} className={glossaryStyles.stage()}>
    <h2 className={glossaryStyles.stageTitle()}>
      <span className={glossaryStyles.stageNumber()}>{stageNumber}</span>
      {title}
    </h2>
    <div className={glossaryStyles.decks()}>{children}</div>
  </section>
);

interface DeckBehaviourProps {
  readonly deckControl: DeckControl;
  readonly isSearching: boolean;
}

interface GlossaryStageProps extends DeckBehaviourProps {
  readonly stage: GlossaryStage;
}

/** One stage of the book with every chapter's deck. */
function GlossaryStageDecks({ stage: { part, groups }, deckControl, isSearching }: GlossaryStageProps) {
  const { slug, order, title } = part;
  const anchor = partAnchorOf(slug);
  const stageNumber = `${stagePrefix} ${order}`;
  const renderDeck = (group: GlossaryDeckView) => (
    <GlossaryDeck key={group.slug} group={group} deckControl={deckControl} isSearching={isSearching} />
  );
  const decks = map(groups, renderDeck);
  return (
    <StageSection id={anchor} stageNumber={stageNumber} title={title}>
      {decks}
    </StageSection>
  );
}

interface StageListProps {
  readonly children: React.ReactNode;
}

const StageList = ({ children }: StageListProps) => <div className={glossaryStyles.stages()}>{children}</div>;

type GlossaryStageListProps = StagesProps & DeckBehaviourProps;

/** Every stage in book order, each with its decks. */
export function GlossaryStageList({ stages, deckControl, isSearching }: GlossaryStageListProps) {
  const renderStage = (stage: GlossaryStage) => (
    <GlossaryStageDecks key={stage.part.slug} stage={stage} deckControl={deckControl} isSearching={isSearching} />
  );
  const stageSections = map(stages, renderStage);
  return <StageList>{stageSections}</StageList>;
}
