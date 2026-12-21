import { flatMap, map } from "lodash-es";
import { plainMeaning, type GlossaryCardData, type GlossaryGroup } from "@/components/glossary/glossaryData";
import { absoluteUrl } from "./urls";

interface GlossaryPage {
  readonly name: string;
  readonly description: string;
  readonly path: string;
}

const SCHEMA_CONTEXT = "https://schema.org";
const PAGE_LANGUAGE = "id";

/** schema.org DefinedTermSet: the glossary page and each entry on it. */
export function glossaryJsonLinkedData({ name, description, path }: GlossaryPage, groups: readonly GlossaryGroup[]) {
  const url = absoluteUrl(path);
  const definedTermOf = ({ entry }: GlossaryCardData) => {
    const { id, name: termName, english: alternateName } = entry;
    const termUrl = `${url}#${id}`;
    const termDescription = plainMeaning(entry);
    return { "@type": "DefinedTerm", name: termName, alternateName, description: termDescription, url: termUrl };
  };
  const defineGroupTerms = ({ cards }: GlossaryGroup) => map(cards, definedTermOf);
  const hasDefinedTerm = flatMap(groups, defineGroupTerms);
  const inLanguage = PAGE_LANGUAGE;
  return { "@context": SCHEMA_CONTEXT, "@type": "DefinedTermSet", name, description, url, inLanguage, hasDefinedTerm };
}
