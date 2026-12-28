import React from "react";
import { replace } from "lodash-es";
import { match } from "ts-pattern";
import { hueWash, hueWashStyleOf } from "@/components/ui/recipes";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry, SymbolEntry } from "@/data/glossary";
import { glossaryPictureSource } from "@/data/glossary-pictures";
import { topicHueOf } from "@/data/stage-tints";
import { glossaryEntry as entryStyles } from "./GlossaryEntry.styles";
import { GlossaryFormula } from "./formula/GlossaryFormula";
import { plainMeaning } from "./glossaryData";

const { readingPrefix, pictureDescription } = pagesCopy.kamus;
const { kinds } = pagesCopy.kamus.entry;
const ENGLISH = "en";
const SPECIMEN_LOOK = "specimen";
/** The picture is the first thing on the page, so it loads at once, at a fixed size that keeps the card steady. */
const PICTURE_FRAME = { width: 256, height: 256, decoding: "async" } as const;

interface EntryPartProps {
  readonly entry: GlossaryEntry;
}

const KindBadge = ({ entry: { kind } }: EntryPartProps) => <span className={entryStyles.kind()}>{kinds[kind]}</span>;

/** The entry's ink picture, large; an entry without one shows nothing here. */
function SpecimenPicture({ entry }: EntryPartProps) {
  const source = glossaryPictureSource(entry.id);
  if (!source) return null;
  const description = replace(pictureDescription, "{meaning}", plainMeaning(entry));
  const pictureClassName = entryStyles.picture();
  return <img src={source} alt={description} title={description} {...PICTURE_FRAME} className={pictureClassName} />;
}

const SymbolFace = ({ tex }: Pick<SymbolEntry, "tex">) => (
  <div className={entryStyles.symbol()}>
    <GlossaryFormula tex={tex} look={SPECIMEN_LOOK} />
  </div>
);

/** The symbol itself, very large; a term has none. */
function SpecimenSymbol({ entry }: EntryPartProps) {
  const drawSymbol = ({ tex }: SymbolEntry) => <SymbolFace tex={tex} />;
  const noSymbol = () => null;
  return match(entry).with({ kind: "simbol" }, drawSymbol).with({ kind: "istilah" }, noSymbol).exhaustive();
}

/** The name with its English counterpart right beneath it, as one heading. */
const SpecimenName = ({ entry: { name, english } }: EntryPartProps) => (
  <hgroup className={entryStyles.title()}>
    <h1 className={entryStyles.name()}>{name}</h1>
    <p lang={ENGLISH} className={entryStyles.english()}>
      {english}
    </p>
  </hgroup>
);

/** How the symbol is read aloud; a term reads as it is written. */
function SpecimenReading({ entry }: EntryPartProps) {
  if (entry.kind !== "simbol") return null;
  const quotedReading = `“${entry.reading}”`;
  return (
    <p className={entryStyles.reading()}>
      {readingPrefix} <span className={entryStyles.readingWords()}>{quotedReading}</span>
    </p>
  );
}

interface SpecimenFrameProps {
  readonly topic: string;
  readonly children: React.ReactNode;
}

/** The card is washed faintly in the hue of the chapter that introduces the entry, like its small card in the deck. */
function SpecimenFrame({ topic, children }: SpecimenFrameProps) {
  const specimenClassName = entryStyles.specimen({ className: hueWash() });
  const washStyle = hueWashStyleOf(topicHueOf(topic));
  return (
    <div className={entryStyles.specimenColumn()}>
      <article className={specimenClassName} style={washStyle}>
        {children}
      </article>
    </div>
  );
}

/** The entry as one large card: what kind it is, its picture, symbol, names and how it is read. */
export function GlossaryEntrySpecimen({ entry }: EntryPartProps) {
  return (
    <SpecimenFrame topic={entry.topic}>
      <KindBadge entry={entry} />
      <SpecimenPicture entry={entry} />
      <SpecimenSymbol entry={entry} />
      <SpecimenName entry={entry} />
      <SpecimenReading entry={entry} />
    </SpecimenFrame>
  );
}
