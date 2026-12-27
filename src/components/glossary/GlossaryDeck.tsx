import React from "react";
import { filter, head, replace } from "lodash-es";
import { PiCaretUpBold } from "react-icons/pi";
import { BUTTON_TYPE, ICON_SIZES, IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { chapterAnchorOf, chapterCardsIdOf } from "./glossary-addresses";
import { glossaryDeck as deckStyles } from "./GlossaryDeck.styles";
import { GlossaryDealtCards } from "./GlossaryDealtCards";
import { DeckCover } from "./GlossaryDeckCover";
import type { GlossaryDeckCard, GlossaryDeckGroup } from "./glossary-deck-data";
import type { DeckControl } from "./useGlossaryDecks";

const { chapterWord, deckOpenHint, deckClose, deckEntryCount, deckUpcomingCount, deckMatchCount } = pagesCopy.kamus;
const COUNT_PLACEHOLDER = "{n}";
const COUNT_SEPARATOR = " · ";

const readIsUpcoming = ({ isUpcoming }: GlossaryDeckCard) => isUpcoming;

/** How many cards the deck holds: while searching, how many match; otherwise how many, and how many are still to come. */
function countLineOf(cards: readonly GlossaryDeckCard[], isSearching: boolean) {
  const cardCount = String(cards.length);
  if (isSearching) return replace(deckMatchCount, COUNT_PLACEHOLDER, cardCount);
  const entryLine = replace(deckEntryCount, COUNT_PLACEHOLDER, cardCount);
  const upcomingCount = filter(cards, readIsUpcoming).length;
  if (upcomingCount === 0) return entryLine;
  const upcomingLine = replace(deckUpcomingCount, COUNT_PLACEHOLDER, String(upcomingCount));
  return `${entryLine}${COUNT_SEPARATOR}${upcomingLine}`;
}

interface DeckSectionProps {
  readonly id: string;
  readonly isOpen: boolean;
  readonly children: React.ReactNode;
}

/** The chapter's place on the page, which a link to the chapter scrolls to. */
const DeckSection = ({ id, isOpen, children }: DeckSectionProps) => (
  <section id={id} className={deckStyles.root({ open: isOpen })}>
    {children}
  </section>
);

interface DeckToggleProps {
  readonly cardsId: string;
  readonly isOpen: boolean;
  readonly onToggle: VoidFunction;
  readonly children: React.ReactNode;
}

/** The deck itself is the button that deals or gathers its cards; it sits in the chapter's heading. */
const DeckToggle = ({ cardsId, isOpen, onToggle, children }: DeckToggleProps) => (
  <h3 className={deckStyles.heading()}>
    <button
      type={BUTTON_TYPE}
      aria-expanded={isOpen}
      aria-controls={cardsId}
      onClick={onToggle}
      className={deckStyles.toggle({ open: isOpen })}
    >
      {children}
    </button>
  </h3>
);

type CloseDeckProps = Omit<DeckToggleProps, "isOpen" | "children">;

/** Below the dealt cards, a second way to gather them back. */
const CloseDeck = ({ cardsId, onToggle }: CloseDeckProps) => (
  <div className={deckStyles.closeRow()}>
    <button type={BUTTON_TYPE} aria-controls={cardsId} onClick={onToggle} className={deckStyles.close()}>
      <PiCaretUpBold className={ICON_SIZES.sm} aria-hidden={IS_HIDDEN_FROM_READERS} />
      {deckClose}
    </button>
  </div>
);

interface DealtDeckProps {
  readonly group: GlossaryDeckGroup;
  readonly cardsId: string;
  readonly onToggle: VoidFunction;
}

/** An open deck's cards and the button that gathers them. */
const DealtDeck = ({ group: { title, cards }, cardsId, onToggle }: DealtDeckProps) => (
  <>
    <GlossaryDealtCards id={cardsId} title={title} cards={cards} />
    <CloseDeck cardsId={cardsId} onToggle={onToggle} />
  </>
);

interface GlossaryDeckProps {
  readonly group: GlossaryDeckGroup;
  readonly deckControl: DeckControl;
  readonly isSearching: boolean;
}

/** One chapter as a deck of cards: closed, a fanned stack; open, its cards dealt out in a grid. */
export function GlossaryDeck({ group, deckControl, isSearching }: GlossaryDeckProps) {
  const { slug, title, number, cards } = group;
  const isOpen = deckControl.isOpen(slug);
  const toggleThisDeck = () => deckControl.toggle(slug);
  const cardsId = chapterCardsIdOf(slug);
  const numberLine = `${chapterWord} ${number}`;
  const countLine = countLineOf(cards, isSearching);
  const hint = isOpen ? deckClose : deckOpenHint;
  const topEntry = head(cards)?.entry;
  const anchor = chapterAnchorOf(slug);
  const dealtDeck = isOpen ? <DealtDeck group={group} cardsId={cardsId} onToggle={toggleThisDeck} /> : null;
  return (
    <DeckSection id={anchor} isOpen={isOpen}>
      <DeckToggle cardsId={cardsId} isOpen={isOpen} onToggle={toggleThisDeck}>
        <DeckCover
          entry={topEntry}
          isOpen={isOpen}
          numberLine={numberLine}
          title={title}
          countLine={countLine}
          hint={hint}
        />
      </DeckToggle>
      {dealtDeck}
    </DeckSection>
  );
}
