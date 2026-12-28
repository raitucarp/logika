import React from "react";
import { PiCaretDownBold } from "react-icons/pi";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { hueWash, hueWashStyleOf } from "@/components/ui/recipes";
import type { GlossaryEntry } from "@/data/glossary";
import { glossaryPictureSource } from "@/data/glossary-picture-source";
import { topicHueOf } from "@/data/stage-tints";
import { glossaryDeck as deckStyles } from "./GlossaryDeck.styles";
import { plainMeaning } from "./glossary-plain-meaning";
import pagesCopy from "@/data/copy/pages.json";
import { replace } from "lodash-es";

/** The top card's picture is small; it says what the first card's own picture says. */
const { pictureDescription } = pagesCopy.kamus;
const TOP_PICTURE_FRAME = { width: 72, height: 72, decoding: "async" } as const;
const BACK_LAYERS = { far: "far", near: "near" } as const;

interface TopCardProps {
  readonly entry?: GlossaryEntry;
}

/** The deck's first card, face up: its picture and name, washed in the chapter's hue like every card it holds. */
function TopCard({ entry }: TopCardProps) {
  const source = entry ? glossaryPictureSource(entry.id) : undefined;
  const pictureClassName = deckStyles.topPicture();
  const pictureAlt = entry ? replace(pictureDescription, "{meaning}", plainMeaning(entry)) : "";
  const picture = source ? (
    <img src={source} alt={pictureAlt} title={pictureAlt} {...TOP_PICTURE_FRAME} className={pictureClassName} />
  ) : null;
  const name = entry?.name;
  const topCardClassName = deckStyles.topCard({ className: hueWash() });
  const washStyle = entry ? hueWashStyleOf(topicHueOf(entry.topic)) : undefined;
  return (
    <span className={topCardClassName} style={washStyle}>
      {picture}
      <span className={deckStyles.topFace()}>{name}</span>
    </span>
  );
}

interface DeckStackProps extends TopCardProps {
  readonly isOpen: boolean;
}

/** Two cards fanned behind the top one; once the deck is dealt, they are gone. */
function DeckStack({ entry, isOpen }: DeckStackProps) {
  const farCardClassName = deckStyles.backCard({ layer: BACK_LAYERS.far, open: isOpen });
  const nearCardClassName = deckStyles.backCard({ layer: BACK_LAYERS.near, open: isOpen });
  return (
    <span className={deckStyles.stack()} aria-hidden={IS_HIDDEN_FROM_READERS}>
      <span className={farCardClassName} />
      <span className={nearCardClassName} />
      <TopCard entry={entry} />
    </span>
  );
}

interface DeckLabelProps {
  readonly numberLine: string;
  readonly title: string;
  readonly countLine: string;
  readonly hint: string;
  readonly isOpen: boolean;
}

/** The chapter's number and name, how many cards it holds, and what pressing the deck does. */
function DeckLabel({ numberLine, title, countLine, hint, isOpen }: DeckLabelProps) {
  const hintIconClassName = deckStyles.hintIcon({ open: isOpen });
  return (
    <span className={deckStyles.label()}>
      <span className={deckStyles.number()}>{numberLine}</span>
      <span className={deckStyles.title()}>{title}</span>
      <span className={deckStyles.counts()}>{countLine}</span>
      <span className={deckStyles.hint()}>
        {hint}
        <PiCaretDownBold className={hintIconClassName} aria-hidden={IS_HIDDEN_FROM_READERS} />
      </span>
    </span>
  );
}

type DeckCoverProps = DeckStackProps & DeckLabelProps;

/** A closed deck's face: the fanned cards beside the chapter's label. */
export function DeckCover({ entry, isOpen, numberLine, title, countLine, hint }: DeckCoverProps) {
  return (
    <>
      <DeckStack entry={entry} isOpen={isOpen} />
      <DeckLabel numberLine={numberLine} title={title} countLine={countLine} hint={hint} isOpen={isOpen} />
    </>
  );
}
