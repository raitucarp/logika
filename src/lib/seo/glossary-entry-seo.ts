/**
 * Everything an entry's own page tells search engines: its title and description, its trail back to the glossary,
 * and the term it defines. The trail on screen is drawn from the same crumbs.
 */
import { replace, truncate } from "lodash-es";
import { match } from "ts-pattern";
import type { Metadata } from "next";
import { chapterPathOf, glossaryEntryPathOf } from "@/components/glossary/glossary-addresses";
import type { GlossaryEntryPlace } from "@/components/glossary/glossary-entry-place";
import { plainMeaning } from "@/components/glossary/glossaryData";
import { normalizeInlineLatex } from "@/components/math/latex-normalizer";
import pagesCopy from "@/data/copy/pages.json";
import type { SymbolEntry, TermEntry } from "@/data/glossary";
import { SITE_ROUTES } from "@/data/routes";
import { definedTermJsonLinkedData } from "./glossary-json-linked-data";
import { breadcrumbJsonLinkedData, type Crumb } from "./json-linked-data";
import { buildPageMetadata } from "./page-metadata";
import { HOME_CRUMB, crumbOf, pageLinkOf } from "./route-seo-copy";

const { eyebrow: glossaryName, chapterWord } = pagesCopy.kamus;
const { metadataTitleSymbol, metadataTitleTerm } = pagesCopy.kamus.entry;
const NAME_PLACEHOLDER = "{name}";
const SYMBOL_PLACEHOLDER = "{symbol}";
/** Search engines show about this many characters of a description. */
const DESCRIPTION_LENGTH = { length: 158 } as const;
const GLOSSARY_PLACE = { name: glossaryName, path: SITE_ROUTES.glossary } as const;

/** Home, the glossary, the chapter's deck, then this entry. */
export const glossaryEntryCrumbs = ({ card, group }: GlossaryEntryPlace): readonly Crumb[] => {
  const chapterName = `${chapterWord} ${group.title}`;
  return [
    HOME_CRUMB,
    pageLinkOf(glossaryName, SITE_ROUTES.glossary),
    pageLinkOf(chapterName, chapterPathOf(group.slug)),
    crumbOf(card.entry.name),
  ];
};

const symbolTitleOf = ({ name, tex }: SymbolEntry) =>
  replace(replace(metadataTitleSymbol, NAME_PLACEHOLDER, name), SYMBOL_PLACEHOLDER, normalizeInlineLatex(tex));

const termTitleOf = ({ name }: TermEntry) => replace(metadataTitleTerm, NAME_PLACEHOLDER, name);

/** A symbol's title names the symbol too, since that is what readers type into a search engine. */
export function glossaryEntryMetadata({ card }: GlossaryEntryPlace): Metadata {
  const { entry } = card;
  const title = match(entry)
    .with({ kind: "simbol" }, symbolTitleOf)
    .with({ kind: "istilah" }, termTitleOf)
    .exhaustive();
  const description = truncate(plainMeaning(entry), DESCRIPTION_LENGTH);
  const path = glossaryEntryPathOf(entry.id);
  const pageMetadataInput = { title, description, path };
  return buildPageMetadata(pageMetadataInput);
}

/** The trail and the defined term, as structured data. */
export function glossaryEntryJsonLinkedData(place: GlossaryEntryPlace) {
  const crumbs = glossaryEntryCrumbs(place);
  return [breadcrumbJsonLinkedData(crumbs), definedTermJsonLinkedData(place.card.entry, GLOSSARY_PLACE)];
}
