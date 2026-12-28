"use client";

import React from "react";
import { clamp, map, replace } from "lodash-es";
import { motion, useReducedMotion, type Transition } from "motion/react";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import { STATUS_ROLE } from "@/components/ui/attributes";
import { glossaryDeck as deckStyles } from "./GlossaryDeck.styles";
import { GlossaryCard } from "./GlossaryCard";
import type { GlossaryDeckCard } from "./glossary-deck-data";

const { deckCardsLabel, deckLoading } = pagesCopy.kamus;

/** Each card leaves the deck slightly turned and settles into its place. */
const HELD_IN_DECK = { opacity: 0, y: -18, rotate: -4, scale: 0.94 } as const;
const LAID_DOWN = { opacity: 1, y: 0, rotate: 0, scale: 1 } as const;
const DEAL_SECONDS = 0.32;
const DEAL_GAP_SECONDS = 0.035;
/** Past this card the rest arrive together, so a long chapter is not slow to open. */
const LAST_STAGGERED_CARD = 16;
const DEAL_EASE = "easeOut" as const;

interface DealtCardProps {
  readonly entry: GlossaryEntry;
  readonly position: number;
  readonly isStill: boolean;
}

/** One card, dealt into the grid after the ones before it; without motion it is simply there. */
function DealtCard({ entry, position, isStill }: DealtCardProps) {
  const delay = clamp(position, 0, LAST_STAGGERED_CARD) * DEAL_GAP_SECONDS;
  const duration = DEAL_SECONDS;
  const ease = DEAL_EASE;
  const dealing: Transition = { duration, delay, ease };
  const initial = isStill ? false : HELD_IN_DECK;
  return (
    <motion.li initial={initial} animate={LAID_DOWN} transition={dealing} className={deckStyles.dealtCard()}>
      <GlossaryCard entry={entry} />
    </motion.li>
  );
}

interface CardGridProps {
  readonly id: string;
  readonly label: string;
  readonly children: React.ReactNode;
}

const CardGrid = ({ id, label, children }: CardGridProps) => (
  <ul id={id} aria-label={label} className={deckStyles.cards()}>
    {children}
  </ul>
);

interface CardsLoadingProps {
  readonly id: string;
}

/** Where the cards will be dealt, while they are still being fetched. */
const CardsLoading = ({ id }: CardsLoadingProps) => (
  <p id={id} role={STATUS_ROLE} className={deckStyles.loading()}>
    {deckLoading}
  </p>
);

interface GlossaryDealtCardsProps {
  readonly id: string;
  readonly title: string;
  /** None yet while the cards are being fetched. */
  readonly cards?: readonly GlossaryDeckCard[];
}

/** An open deck's cards, dealt one after another into a grid of two, three or four columns. */
export function GlossaryDealtCards({ id, title, cards }: GlossaryDealtCardsProps) {
  const isStill = useReducedMotion() ?? false;
  if (!cards) return <CardsLoading id={id} />;
  const label = replace(deckCardsLabel, "{title}", title);
  const dealCard = ({ entry }: GlossaryDeckCard, position: number) => (
    <DealtCard key={entry.id} entry={entry} position={position} isStill={isStill} />
  );
  const dealtCards = map(cards, dealCard);
  return (
    <CardGrid id={id} label={label}>
      {dealtCards}
    </CardGrid>
  );
}
