import { flatMap, map } from "lodash-es";
import { glossaryEntryPathOf } from "@/components/glossary/glossary-addresses";
import { plainMeaning, type GlossaryCardData, type GlossaryGroup } from "@/components/glossary/glossaryData";
import pagesCopy from "@/data/copy/pages.json";
import type { GlossaryEntry } from "@/data/glossary";
import { SITE_ROUTES } from "@/data/routes";
import { absoluteUrl } from "./urls";

interface GlossaryPage {
  readonly name: string;
  readonly description: string;
  readonly path: string;
}

type GlossaryPlace = Omit<GlossaryPage, "description">;

const SCHEMA_CONTEXT = "https://schema.org";
const PAGE_LANGUAGE = "id";

/** The glossary itself: the set every entry's term belongs to, named and placed the same on every page. */
export const GLOSSARY_PLACE: GlossaryPlace = { name: pagesCopy.kamus.eyebrow, path: SITE_ROUTES.glossary };

/**
 * Every node's "@id" is the absolute address of the page that describes it in full: the glossary page for the set,
 * an entry's own page for its term. Addresses never change, so neither do the identifiers.
 */
const entryIdOf = (id: string) => absoluteUrl(glossaryEntryPathOf(id));

/** One entry as schema.org reads it, at the address of its own page. */
const definedTermOf = (entry: GlossaryEntry) => {
  const { id, name, english: alternateName } = entry;
  const url = entryIdOf(id);
  const description = plainMeaning(entry);
  return { "@id": url, "@type": "DefinedTerm", name, alternateName, description, url };
};

/**
 * On the glossary page an entry is named and pointed at by the "@id" its own page gives its full DefinedTerm: the
 * glossary page lists all of them, and does not send their meanings a second time.
 */
const definedTermReferenceOfCard = ({ entry: { id, name } }: GlossaryCardData) => ({ "@id": entryIdOf(id), name });

/** schema.org DefinedTermSet: the glossary page and each entry on it. */
export function glossaryJsonLinkedData({ name, description, path }: GlossaryPage, groups: readonly GlossaryGroup[]) {
  const url = absoluteUrl(path);
  const defineGroupTerms = ({ cards }: GlossaryGroup) => map(cards, definedTermReferenceOfCard);
  const hasDefinedTerm = flatMap(groups, defineGroupTerms);
  const inLanguage = PAGE_LANGUAGE;
  const set = { "@id": url, "@type": "DefinedTermSet", name, description, url, inLanguage, hasDefinedTerm };
  return { "@context": SCHEMA_CONTEXT, ...set };
}

/** schema.org DefinedTerm for an entry's own page, pointing back at the glossary it belongs to by that set's "@id". */
export function definedTermJsonLinkedData(entry: GlossaryEntry, { name, path }: GlossaryPlace) {
  const url = absoluteUrl(path);
  const inDefinedTermSet = { "@id": url, "@type": "DefinedTermSet", name, url };
  const inLanguage = PAGE_LANGUAGE;
  return { "@context": SCHEMA_CONTEXT, ...definedTermOf(entry), inDefinedTermSet, inLanguage };
}
