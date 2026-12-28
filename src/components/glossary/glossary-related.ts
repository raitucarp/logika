import {
  at,
  compact,
  filter,
  flatMap,
  get,
  includes,
  keyBy,
  map,
  partition,
  size,
  sortBy,
  take,
  uniqBy,
} from "lodash-es";
import { GLOSSARY_KIN_FAMILIES } from "@/data/glossary-kin";
import { mentionIndexOf, type GlossaryMention } from "./glossary-mention-index";
import type { GlossaryCardData, GlossaryGroup } from "./glossaryData";

/** At most this many related cards under an entry. */
export const MAXIMUM_RELATED_CARDS = 6;

/**
 * An entry named in more than this share of all meanings ("struktur", "kalimat", "anggota") is part of the vocabulary
 * every meaning is written in: when a meaning names it, the entry is a prerequisite, worth offering only after closer
 * kin.
 */
const EVERYDAY_SHARE = 1 / 32;

const NO_MENTIONS: readonly GlossaryMention[] = [];

const readCardId = ({ entry }: GlossaryCardData) => entry.id;
const readNamed = ({ named }: GlossaryMention) => named;
const readNaming = ({ naming }: GlossaryMention) => naming;
const readPosition = ({ position }: GlossaryMention) => position;

/** The entry's kin from every family it belongs to, closest families first, each family in its own order. */
const kinCardsOf = (id: string, cards: readonly GlossaryCardData[]): readonly GlossaryCardData[] => {
  const holdsEntry = (family: readonly string[]) => includes(family, id);
  const families = sortBy(filter(GLOSSARY_KIN_FAMILIES, holdsEntry), size);
  return compact(at(keyBy(cards, readCardId), flatMap(families)));
};

/**
 * The cards worth reading next to this one, and only those that are truly related to it: first the entries its
 * meaning names, in the order it names them; then its kin, whatever chapter they are in; then the entries whose
 * meanings name it, those of its own chapter first; last the everyday entries its meaning names. An entry is never
 * offered for merely sharing a topic or standing nearby, so a short list is kept short. Never the entry itself, never
 * twice.
 */
export function relatedCardsOf(
  card: GlossaryCardData,
  group: GlossaryGroup,
  cards: readonly GlossaryCardData[]
): readonly GlossaryCardData[] {
  const id = readCardId(card);
  const { mentionsIn, mentionsOf } = mentionIndexOf(cards);
  const everydayCount = size(cards) * EVERYDAY_SHARE;
  const isEveryday = (other: GlossaryCardData) => size(get(mentionsOf, [readCardId(other)])) > everydayCount;
  const namedCards = map(get(mentionsIn, [id], NO_MENTIONS), readNamed);
  const [everydayCards, tellingCards] = partition(namedCards, isEveryday);
  const chapterIds: ReadonlySet<string> = new Set(map(group.cards, readCardId));
  const isFromOtherChapter = ({ naming }: GlossaryMention) => !chapterIds.has(readCardId(naming));
  const namingMentions = sortBy(get(mentionsOf, [id], NO_MENTIONS), [isFromOtherChapter, readPosition]);
  const namingCards = map(namingMentions, readNaming);
  const isOtherEntry = (other: GlossaryCardData) => readCardId(other) !== id;
  const kinCards = filter(kinCardsOf(id, cards), isOtherEntry);
  const candidates = [...tellingCards, ...kinCards, ...namingCards, ...everydayCards];
  return take(uniqBy(candidates, readCardId), MAXIMUM_RELATED_CARDS);
}
