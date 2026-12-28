import React from "react";
import { isEmpty, map } from "lodash-es";
import pagesCopy from "@/data/copy/pages.json";
import { GlossaryCard } from "./GlossaryCard";
import { glossaryRelated as relatedStyles } from "./GlossaryEntry.styles";
import type { GlossaryCardData } from "./glossaryData";

const { relatedHeading } = pagesCopy.kamus.entry;

interface RelatedItemProps {
  readonly card: GlossaryCardData;
}

const RelatedItem = ({ card: { entry } }: RelatedItemProps) => (
  <li className={relatedStyles.item()}>
    <GlossaryCard entry={entry} />
  </li>
);

interface RelatedSectionProps {
  readonly children: React.ReactNode;
}

const RelatedSection = ({ children }: RelatedSectionProps) => (
  <section className={relatedStyles.section()}>
    <h2 className={relatedStyles.heading()}>{relatedHeading}</h2>
    <ul className={relatedStyles.list()}>{children}</ul>
  </section>
);

const renderRelatedItem = (card: GlossaryCardData) => <RelatedItem key={card.entry.id} card={card} />;

interface GlossaryEntryRelatedProps {
  readonly cards: readonly GlossaryCardData[];
}

/** The entries worth reading next, as small cards that each open their own page; nothing when none is related. */
export function GlossaryEntryRelated({ cards }: GlossaryEntryRelatedProps) {
  if (isEmpty(cards)) return null;
  const relatedItems = map(cards, renderRelatedItem);
  return <RelatedSection>{relatedItems}</RelatedSection>;
}
