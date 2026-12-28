import { flatMap, map } from "lodash-es";
import { glossaryEntryPathOf } from "@/components/glossary/glossary-addresses";
import { plainMeaning, type GlossaryCardData, type GlossaryGroup } from "@/components/glossary/glossaryData";
import type { GlossaryEntry } from "@/data/glossary";
import { absoluteUrl } from "./urls";

interface GlossaryPage {
  readonly name: string;
  readonly description: string;
  readonly path: string;
}

type GlossaryPlace = Omit<GlossaryPage, "description">;

const SCHEMA_CONTEXT = "https://schema.org";
const PAGE_LANGUAGE = "id";

/** One entry as schema.org reads it, at the address of its own page, which is also its "@id". */
const definedTermOf = (entry: GlossaryEntry) => {
  const { id, name, english: alternateName } = entry;
  const url = absoluteUrl(glossaryEntryPathOf(id));
  const description = plainMeaning(entry);
  return { "@id": url, "@type": "DefinedTerm", name, alternateName, description, url };
};

/**
 * On the glossary page an entry is only pointed at, by the "@id" its own page gives its full DefinedTerm: the glossary
 * page lists all of them, and sends neither their meanings nor their names a second time.
 */
const definedTermReferenceOfCard = ({ entry: { id } }: GlossaryCardData) => {
  const url = absoluteUrl(glossaryEntryPathOf(id));
  return { "@id": url };
};

/** schema.org DefinedTermSet: the glossary page and each entry on it. */
export function glossaryJsonLinkedData({ name, description, path }: GlossaryPage, groups: readonly GlossaryGroup[]) {
  const url = absoluteUrl(path);
  const defineGroupTerms = ({ cards }: GlossaryGroup) => map(cards, definedTermReferenceOfCard);
  const hasDefinedTerm = flatMap(groups, defineGroupTerms);
  const inLanguage = PAGE_LANGUAGE;
  return { "@context": SCHEMA_CONTEXT, "@type": "DefinedTermSet", name, description, url, inLanguage, hasDefinedTerm };
}

/** schema.org DefinedTerm for an entry's own page, inside the glossary it belongs to. */
export function definedTermJsonLinkedData(entry: GlossaryEntry, { name, path }: GlossaryPlace) {
  const url = absoluteUrl(path);
  const inDefinedTermSet = { "@type": "DefinedTermSet", name, url };
  const inLanguage = PAGE_LANGUAGE;
  return { "@context": SCHEMA_CONTEXT, ...definedTermOf(entry), inDefinedTermSet, inLanguage };
}
