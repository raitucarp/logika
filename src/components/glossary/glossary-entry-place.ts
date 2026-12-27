import { find, findIndex, flatMap, get, map, some } from "lodash-es";
import { buildGlossaryGroups, type GlossaryCardData, type GlossaryGroup } from "./glossaryData";

/** Where one entry sits in the glossary: its chapter, and the entries just before and after it. */
export interface GlossaryEntryPlace {
  readonly card: GlossaryCardData;
  readonly group: GlossaryGroup;
  readonly previous?: GlossaryCardData;
  readonly next?: GlossaryCardData;
}

const readCards = ({ cards }: GlossaryGroup) => cards;
const readCardId = ({ entry }: GlossaryCardData) => entry.id;

/** The glossary's chapters, built once for every entry page. */
export const GLOSSARY_GROUPS: readonly GlossaryGroup[] = buildGlossaryGroups();

/** Every card in the glossary's own order: chapter by chapter, topic by topic. */
export const GLOSSARY_CARDS: readonly GlossaryCardData[] = flatMap(GLOSSARY_GROUPS, readCards);

/** The id of every entry, each of which has its own page. */
export const GLOSSARY_ENTRY_IDS: readonly string[] = map(GLOSSARY_CARDS, readCardId);

/** The entry with this id, its chapter and its neighbours in the glossary; nothing when there is no such entry. */
export function findGlossaryEntryPlace(id: string): GlossaryEntryPlace | undefined {
  const isThisEntry = (card: GlossaryCardData) => readCardId(card) === id;
  const index = findIndex(GLOSSARY_CARDS, isThisEntry);
  if (index < 0) return undefined;
  const card = GLOSSARY_CARDS[index];
  const holdsThisEntry = ({ cards }: GlossaryGroup) => some(cards, isThisEntry);
  const group = find(GLOSSARY_GROUPS, holdsThisEntry);
  if (!group) return undefined;
  const previous: GlossaryCardData | undefined = get(GLOSSARY_CARDS, [index - 1]);
  const next: GlossaryCardData | undefined = get(GLOSSARY_CARDS, [index + 1]);
  return { card, group, previous, next };
}
