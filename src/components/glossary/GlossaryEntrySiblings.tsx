import React from "react";
import type { IconType } from "react-icons";
import { PiArrowLeftBold, PiArrowRightBold } from "react-icons/pi";
import { IS_HIDDEN_FROM_READERS } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import { glossaryEntryPathOf } from "./glossary-addresses";
import { GlossaryArrowKeys } from "./GlossaryArrowKeys";
import { glossarySiblings as siblingStyles } from "./GlossaryEntry.styles";
import type { GlossaryCardData } from "./glossaryData";

const { siblingsLabel, previousLabel, nextLabel, keyboardHint } = pagesCopy.kamus.entry;
const DIRECTIONS = { previous: "previous", next: "next" } as const;

type Direction = keyof typeof DIRECTIONS;

interface SiblingLinkProps {
  readonly card?: GlossaryCardData;
  readonly direction: Direction;
  readonly label: string;
  readonly icon: IconType;
}

/** A large button to the neighbouring entry; at either end of the glossary there is none. */
function SiblingLink({ card, direction, label, icon: ArrowIcon }: SiblingLinkProps) {
  if (!card) return null;
  const { id, name } = card.entry;
  const siblingPath = glossaryEntryPathOf(id);
  return (
    <AppLink href={siblingPath} className={siblingStyles.link({ direction })}>
      <ArrowIcon className={siblingStyles.icon()} aria-hidden={IS_HIDDEN_FROM_READERS} />
      <span className={siblingStyles.words()}>
        <span className={siblingStyles.label()}>{label}</span>
        <span className={siblingStyles.name()}>{name}</span>
      </span>
    </AppLink>
  );
}

interface SiblingRowProps {
  readonly children: React.ReactNode;
}

const SiblingRow = ({ children }: SiblingRowProps) => (
  <nav aria-label={siblingsLabel}>
    <div className={siblingStyles.row()}>{children}</div>
    <p className={siblingStyles.hint()}>{keyboardHint}</p>
  </nav>
);

interface GlossaryEntrySiblingsProps {
  readonly previous?: GlossaryCardData;
  readonly next?: GlossaryCardData;
}

const pathOf = (card?: GlossaryCardData) => (card ? glossaryEntryPathOf(card.entry.id) : undefined);

/** The entries just before and after this one in the glossary, by button or by arrow key. */
export function GlossaryEntrySiblings({ previous, next }: GlossaryEntrySiblingsProps) {
  const previousPath = pathOf(previous);
  const nextPath = pathOf(next);
  return (
    <SiblingRow>
      <SiblingLink card={previous} direction={DIRECTIONS.previous} label={previousLabel} icon={PiArrowLeftBold} />
      <SiblingLink card={next} direction={DIRECTIONS.next} label={nextLabel} icon={PiArrowRightBold} />
      <GlossaryArrowKeys previousPath={previousPath} nextPath={nextPath} />
    </SiblingRow>
  );
}
