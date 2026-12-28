import { describe, expect, it } from "vitest";
import { GET } from "@/app/kamus/kartu.json/route";
import {
  deckCardsBySlugOf,
  deckGroupsOf,
  deckSummaryOf,
  type GlossaryDeckCard,
  type GlossaryDeckCardsBySlug,
  type GlossaryDeckGroup,
  type GlossaryDeckView,
} from "@/components/glossary/glossary-deck-data";
import { buildGlossaryGroups } from "@/components/glossary/glossaryData";
import { shownDecksOf } from "@/components/glossary/useGlossaryFilter";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { definedTermJsonLinkedData, glossaryJsonLinkedData } from "@/lib/seo/glossary-json-linked-data";

const groups = deckGroupsOf(buildGlossaryGroups());
const summaries = groups.map(deckSummaryOf);
const cardsBySlug = deckCardsBySlugOf(groups);

const readIsUpcoming = ({ isUpcoming }: GlossaryDeckCard) => isUpcoming;
const readCardName = ({ entry }: GlossaryDeckCard) => entry.name;
const readShownNames = ({ cards = [] }: GlossaryDeckView) => cards.map(readCardName);
const readEntryCount = ({ entryCount }: GlossaryDeckView) => entryCount;
const sumOf = (total: number, count: number) => total + count;

const expectSummaryOfGroup = (group: GlossaryDeckGroup, position: number) => {
  const summary = summaries[position];
  expect(summary.slug).toBe(group.slug);
  expect(summary.entryCount).toBe(group.cards.length);
  expect(summary.upcomingCount).toBe(group.cards.filter(readIsUpcoming).length);
  expect(summary.cover?.id).toBe(group.cards[0]?.entry.id);
};

describe("glossary decks without their cards in the page", () => {
  it("draws each closed deck from a summary with the same counts and cover as its cards", () => {
    groups.forEach(expectSummaryOfGroup);
    expect(summaries.map(readEntryCount).reduce(sumOf, 0)).toBe(GLOSSARY_ENTRIES.length);
  });

  it("keeps the cards out of the summaries", () => {
    const summaryText = JSON.stringify(summaries);
    const cardsText = JSON.stringify(cardsBySlug);
    expect(summaryText.length * 10).toBeLessThan(cardsText.length);
  });

  it("shows every summary unfiltered until the cards are fetched", () => {
    expect(shownDecksOf(summaries, undefined, "irisan", "simbol")).toBe(summaries);
  });

  it("searches the fetched cards and counts only the matches", () => {
    const shownDecks = shownDecksOf(summaries, cardsBySlug, "power set", "semua");
    expect(shownDecks.flatMap(readShownNames)).toEqual(["Himpunan kuasa", "Aksioma himpunan kuasa"]);
    expect(shownDecks.map(readEntryCount).reduce(sumOf, 0)).toBe(2);
    expect(shownDecks[0].cover?.name).toBe("Himpunan kuasa");
  });

  it("writes every deck's cards to kartu.json", async () => {
    const response = GET();
    const writtenCards: GlossaryDeckCardsBySlug = await response.json();
    expect(writtenCards).toEqual(JSON.parse(JSON.stringify(cardsBySlug)));
  });

  it("points at every entry's own DefinedTerm from the glossary page by its @id only", () => {
    const page = { name: "Kamus", description: "", path: "/kamus/" };
    const { hasDefinedTerm } = glossaryJsonLinkedData(page, buildGlossaryGroups());
    expect(hasDefinedTerm).toHaveLength(GLOSSARY_ENTRIES.length);
    const [firstEntry] = GLOSSARY_ENTRIES;
    const entryTerm = definedTermJsonLinkedData(firstEntry, page);
    expect(hasDefinedTerm).toContainEqual({ "@id": entryTerm["@id"] });
    expect(entryTerm.url).toBe(entryTerm["@id"]);
  });
});
