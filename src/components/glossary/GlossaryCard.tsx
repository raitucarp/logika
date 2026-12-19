import React from "react";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import { glossaryCard as s } from "./Glossary.styles";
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
    <div className={s.symbol()}>
      <MathTex tex={entry.tex} />
    </div>
  );
}

/** How the symbol is read aloud; a term reads as it is written. */
function EntryReading({ entry }: EntryPartProps) {
  if (entry.kind !== "simbol") return null;
  const quotedReading = `“${entry.reading}”`;
  return (
    <p className={s.reading()}>
      {readingPrefix} <span className={s.readingWords()}>{quotedReading}</span>
    </p>
  );
}

const EntryName = ({ entry: { name, english } }: EntryPartProps) => (
  <h3 className={s.name()}>
    {name}
    <span lang={ENGLISH} className={s.english()}>
      {english}
    </span>
  </h3>
);

const TopicLine = ({ topicTitle, topicHref }: Pick<GlossaryCardData, "topicTitle" | "topicHref">) => (
  <p className={s.topic()}>
    {topicPrefix}{" "}
    <AppLink href={topicHref} className={s.topicLink()}>
      {topicTitle}
    </AppLink>
  </p>
);

/** One symbol or term, with its meaning and the topic that introduces it. */
export function GlossaryCard({ card: { entry, topicTitle, topicHref } }: { readonly card: GlossaryCardData }) {
  const { id, meaning } = entry;
  return (
    <article id={id} className={s.root()}>
      <EntrySymbol entry={entry} />
      <EntryName entry={entry} />
      <EntryReading entry={entry} />
      <p className={s.meaning()}>
        <RichMathText text={meaning} />
      </p>
      <TopicLine topicTitle={topicTitle} topicHref={topicHref} />
    </article>
  );
}
