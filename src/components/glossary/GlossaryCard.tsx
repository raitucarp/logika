import React from "react";
import { replace, size } from "lodash-es";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import { glossaryPictureSource } from "@/data/glossary-pictures";
import { glossaryCard as glossaryCardStyles } from "./Glossary.styles";
import { plainMeaning, type GlossaryCardData } from "./glossaryData";

const { readingPrefix, topicPrefix, pictureDescription } = pagesCopy.kamus;
const ENGLISH = "en";
/** The width and height are fixed, so the card keeps its shape while the picture loads. */
const PICTURE_FRAME = { width: 104, height: 104, loading: LAZY_LOADING, decoding: "async" } as const;

interface EntryPartProps {
  readonly entry: GlossaryEntry;
}

/** The entry's small paper-card picture in the top corner; an entry without one shows nothing here. */
function EntryPicture({ entry }: EntryPartProps) {
  const { id } = entry;
  const source = glossaryPictureSource(id);
  if (!source) return null;
  const description = replace(pictureDescription, "{meaning}", plainMeaning(entry));
  const isEvenLength = size(id) % 2 === 0;
  const tilt = isEvenLength ? "left" : "right";
  const pictureClassName = glossaryCardStyles.picture({ tilt });
  return <img src={source} alt={description} {...PICTURE_FRAME} className={pictureClassName} />;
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

interface CardBodyProps {
  readonly children: React.ReactNode;
}

/** Everything above the topic line, which wraps around the picture. */
const CardBody = ({ children }: CardBodyProps) => <div className={glossaryCardStyles.body()}>{children}</div>;

interface GlossaryCardProps {
  readonly card: GlossaryCardData;
}

/** One symbol or term, with its meaning and the topic that introduces it. */
export function GlossaryCard({ card: { entry, topicTitle, topicHref } }: GlossaryCardProps) {
  const { id, meaning } = entry;
  return (
    <CardArticle id={id}>
      <CardBody>
        <EntryPicture entry={entry} />
        <EntrySymbol entry={entry} />
        <EntryName entry={entry} />
        <EntryReading entry={entry} />
        <EntryMeaning meaning={meaning} />
      </CardBody>
      <TopicLine topicTitle={topicTitle} topicHref={topicHref} />
    </CardArticle>
  );
}
