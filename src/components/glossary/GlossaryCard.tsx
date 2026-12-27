import React from "react";
import { replace } from "lodash-es";
import { match } from "ts-pattern";
import { LAZY_LOADING } from "@/components/ui/attributes";
import { AppLink } from "@/components/ui/primitives";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry, SymbolEntry } from "@/data/glossary";
import { glossaryPictureSource } from "@/data/glossary-picture-source";
import { glossaryCard as glossaryCardStyles } from "./Glossary.styles";
import { glossaryEntryPathOf } from "./glossary-addresses";
import { GlossaryFormula } from "./formula/GlossaryFormula";
import { plainMeaning } from "./glossary-plain-meaning";
import { GlossaryRichText } from "./GlossaryRichText";

const { pictureDescription } = pagesCopy.kamus;
const { kinds } = pagesCopy.kamus.entry;
const ENGLISH = "en";
const CARD_LOOK = "card";
/** The width and height are fixed, so the card keeps its shape while the picture loads. */
const PICTURE_FRAME = { width: 96, height: 96, loading: LAZY_LOADING, decoding: "async" } as const;

interface EntryPartProps {
  readonly entry: GlossaryEntry;
}

/** The entry's small ink picture in the top corner; an entry without one shows nothing here. */
function CardPicture({ entry }: EntryPartProps) {
  const { id } = entry;
  const source = glossaryPictureSource(id);
  if (!source) return null;
  const description = replace(pictureDescription, "{meaning}", plainMeaning(entry));
  const pictureClassName = glossaryCardStyles.picture();
  return <img src={source} alt={description} {...PICTURE_FRAME} className={pictureClassName} />;
}

interface FaceProps {
  readonly children: React.ReactNode;
}

const CardFace = ({ children }: FaceProps) => <span className={glossaryCardStyles.face()}>{children}</span>;

const TermBadge = () => <span className={glossaryCardStyles.termBadge()}>{kinds.istilah}</span>;

/** The symbol itself, large; a term shows that it is a term instead, so every card's name starts at the same height. */
function CardSymbol({ entry }: EntryPartProps) {
  const drawSymbol = ({ tex }: SymbolEntry) => <GlossaryFormula tex={tex} look={CARD_LOOK} />;
  const markTerm = () => <TermBadge />;
  const face = match(entry).with({ kind: "simbol" }, drawSymbol).with({ kind: "istilah" }, markTerm).exhaustive();
  return <CardFace>{face}</CardFace>;
}

const CardName = ({ entry: { name, english } }: EntryPartProps) => (
  <>
    <span className={glossaryCardStyles.name()}>{name}</span>
    <span lang={ENGLISH} className={glossaryCardStyles.english()}>
      {english}
    </span>
  </>
);

const CardMeaning = ({ entry: { meaning } }: EntryPartProps) => (
  <GlossaryRichText text={meaning} className={glossaryCardStyles.meaning()} />
);

interface CardLinkProps {
  readonly id: string;
  readonly children: React.ReactNode;
}

/** The whole card is one link to the entry's own page. */
function CardLink({ id, children }: CardLinkProps) {
  const entryPath = glossaryEntryPathOf(id);
  return (
    <AppLink href={entryPath} className={glossaryCardStyles.root()}>
      {children}
    </AppLink>
  );
}

interface GlossaryCardProps {
  readonly entry: GlossaryEntry;
}

/** One symbol or term on a small card: picture, symbol, names and the start of its meaning, linking to its page. */
export function GlossaryCard({ entry }: GlossaryCardProps) {
  const { id } = entry;
  return (
    <CardLink id={id}>
      <CardPicture entry={entry} />
      <CardSymbol entry={entry} />
      <CardName entry={entry} />
      <CardMeaning entry={entry} />
    </CardLink>
  );
}
