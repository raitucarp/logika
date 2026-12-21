import React from "react";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import { glossaryCard as glossaryCardStyles } from "./Glossary.styles";
import type { GlossaryCardData } from "./glossaryData";

const { readingPrefix, topicPrefix } = pagesCopy.kamus;
const ENGLISH = "en";

interface EntryPartProps {
  readonly entry: GlossaryEntry;
}

/** The symbol itself, large; a term has none. */
function EntrySymbol({ entry }: EntryPartProps) {
  if (entry.kind !== "simbol") return null;
  return (
    <div className={glossaryCardStyles.symbol()}>
      <MathTex tex={entry.tex} />
    </div>
  );
}

/** How the symbol is read aloud; a term reads as it is written. */
function EntryReading({ entry }: EntryPartProps) {
  if (entry.kind !== "simbol") return null;
  const quotedReading = `“${entry.reading}”`;
  return (
    <p className={glossaryCardStyles.reading()}>
      {readingPrefix} <span className={glossaryCardStyles.readingWords()}>{quotedReading}</span>
    </p>
  );
}

const EntryName = ({ entry: { name, english } }: EntryPartProps) => (
  <h3 className={glossaryCardStyles.name()}>
    {name}
    <span lang={ENGLISH} className={glossaryCardStyles.english()}>
      {english}
    </span>
  </h3>
);

type TopicLineProps = Pick<GlossaryCardData, "topicTitle" | "topicHref">;

const TopicLine = ({ topicTitle, topicHref }: TopicLineProps) => (
  <p className={glossaryCardStyles.topic()}>
    {topicPrefix}{" "}
    <AppLink href={topicHref} className={glossaryCardStyles.topicLink()}>
      {topicTitle}
    </AppLink>
  </p>
);

const EntryMeaning = ({ meaning }: Pick<GlossaryCardData["entry"], "meaning">) => (
  <p className={glossaryCardStyles.meaning()}>
    <RichMathText text={meaning} />
  </p>
);

interface CardArticleProps {
  readonly id: string;
  readonly children: React.ReactNode;
}

/** The card is an anchor target, so a symbol can be linked to by its id. */
const CardArticle = ({ id, children }: CardArticleProps) => (
  <article id={id} className={glossaryCardStyles.root()}>
    {children}
  </article>
);

interface GlossaryCardProps {
  readonly card: GlossaryCardData;
}

/** One symbol or term, with its meaning and the topic that introduces it. */
export function GlossaryCard({ card: { entry, topicTitle, topicHref } }: GlossaryCardProps) {
  const { id, meaning } = entry;
  return (
    <CardArticle id={id}>
      <EntrySymbol entry={entry} />
      <EntryName entry={entry} />
      <EntryReading entry={entry} />
      <EntryMeaning meaning={meaning} />
      <TopicLine topicTitle={topicTitle} topicHref={topicHref} />
    </CardArticle>
  );
}
