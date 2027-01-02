import { every, flatMap, intersection, isEmpty, isUndefined, map, reject } from "lodash-es";
import { describe, expect, it } from "vitest";
import { buildGlossaryGroups } from "@/components/glossary/glossaryData";
import { OPENLOGIC_PARTS } from "@/data/catalog";
import { UPCOMING_CHAPTERS } from "@/data/upcoming-chapters";
import type { ChapterNode, PartNode } from "@/data/catalog";
import type { GlossaryCardData, GlossaryGroup } from "@/components/glossary/glossaryData";
import type { UpcomingChapter, UpcomingSection } from "@/data/upcoming-chapters";

interface Slugged {
  readonly slug: string;
}

const readSlug = ({ slug }: Slugged) => slug;
const readChapters = ({ chapters }: PartNode) => chapters;
const readSections = ({ sections }: ChapterNode) => sections;
const readUpcomingSections = ({ sections }: UpcomingChapter) => sections;
const hasSections = ({ sections }: ChapterNode) => sections.length > 0;
const readCards = ({ cards }: GlossaryGroup) => cards;

const catalogChapters = flatMap(OPENLOGIC_PARTS, readChapters);
const publishedChapterSlugs = map(catalogChapters.filter(hasSections), readSlug);
const publishedTopicSlugs = map(flatMap(catalogChapters, readSections), readSlug);
const upcomingTopics: readonly UpcomingSection[] = flatMap(UPCOMING_CHAPTERS, readUpcomingSections);
const upcomingTopicSlugs = map(upcomingTopics, readSlug);
const cards: readonly GlossaryCardData[] = flatMap(buildGlossaryGroups(), readCards);

describe("chapters still being written", () => {
  it("each belong to a part of the catalogue", () => {
    const partSlugs = map(OPENLOGIC_PARTS, readSlug);
    const readPartSlug = ({ partSlug }: UpcomingChapter) => partSlug;
    expect(partSlugs).toEqual(expect.arrayContaining(map(UPCOMING_CHAPTERS, readPartSlug)));
  });

  it("leave the list once they are published", () => {
    expect(intersection(map(UPCOMING_CHAPTERS, readSlug), publishedChapterSlugs)).toEqual([]);
    expect(intersection(upcomingTopicSlugs, publishedTopicSlugs)).toEqual([]);
  });

  it("give glossary cards a topic without a link, and published topics keep theirs", () => {
    const isUpcomingCard = ({ entry }: GlossaryCardData) => upcomingTopicSlugs.includes(entry.topic);
    const upcomingCards = cards.filter(isUpcomingCard);
    const publishedCards = reject(cards, isUpcomingCard);
    const readHref = ({ topic }: GlossaryCardData) => topic.href;
    // Once every written chapter is published the list is empty, and so are its cards.
    expect(isEmpty(upcomingCards)).toBe(isEmpty(UPCOMING_CHAPTERS));
    expect(every(map(upcomingCards, readHref), isUndefined)).toBe(true);
    expect(every(map(publishedCards, readHref), Boolean)).toBe(true);
  });
});
