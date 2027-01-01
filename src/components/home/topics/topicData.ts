import { findIndex, replace, some, map, flatMap, join, filter } from "lodash-es";
import { getSectionUrl, OPENLOGIC_PARTS, type PartNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { foldText } from "@/lib/fold-text";
import { sectionPotential } from "@/lib/gamification/points";
import { isSectionPreview } from "@/data/section-preview";

const copy = pagesCopy.home.topics;
const { gateWord, ordinals, headingSoon, headingLive, wholePart, chapterWord, allChapters } = copy;
/** Hand-written shelf headings by chapter slug; chapters without one get a generic heading. */
const headings: Record<string, string> = copy.headings;
export const ALL_SCOPE = "semua";

/** One choice in the chapter menu: a chapter, or a whole stage that has no chapters mapped yet. */
export interface TopicScope {
  key: string;
  label: string;
  /** How the choice reads inside its stage's group in the menu. */
  menuLabel: string;
  gate: string;
  group: string;
  live: boolean;
  heading: string;
  description: string;
}

export interface TopicCardData {
  id: string;
  scope: string;
  href: string;
  image?: string;
  title: string;
  term?: string;
  summary: string;
  tag: string;
  points: number;
  /** Published with its pictures still being painted: the card says "Pratinjau". */
  isPreview: boolean;
  /** Lower-cased, accent-free text the search matches against. */
  haystack: string;
}

const gateOf = ({ order }: PartNode) => `${gateWord} ${ordinals[order - 1] ?? order}`;
const soonHeading = (name: string) => replace(headingSoon, "{name}", name);
const liveHeading = (name: string) => replace(headingLive, "{name}", name);

type ChapterNode = PartNode["chapters"][number];

/** A stage with no chapters mapped yet is one choice of its own. */
const wholePartScope = (part: PartNode): TopicScope => {
  const { slug, title, status, realmName, description } = part;
  const gate = gateOf(part);
  return {
    gate,
    group: `${gate} · ${title}`,
    key: slug,
    label: title,
    menuLabel: wholePart,
    live: status === "live",
    heading: soonHeading(realmName),
    description,
  };
};

const hasLiveStatus = ({ status: sectionStatus }: SectionNode) => sectionStatus === "live";

/** A chapter is live once it is published and has at least one published topic. */
const chapterScope =
  (part: PartNode) =>
  (chapter: ChapterNode): TopicScope => {
    const { slug, title, status, sections, description } = chapter;
    const gate = gateOf(part);
    const isLive = status === "live" && some(sections, hasLiveStatus);
    const chapterName = `${chapterWord} ${title}`;
    const genericHeading = isLive ? liveHeading : soonHeading;
    return {
      gate,
      group: `${gate} · ${part.title}`,
      key: slug,
      label: chapterName,
      menuLabel: title,
      live: isLive,
      heading: headings[slug] ?? genericHeading(chapterName),
      description,
    };
  };

const scopesOf = (part: PartNode): TopicScope[] =>
  part.chapters.length ? map(part.chapters, chapterScope(part)) : [wholePartScope(part)];

export const buildTopicScopes = (): TopicScope[] => {
  const [firstPart] = OPENLOGIC_PARTS;
  const allChaptersScope: TopicScope = {
    key: ALL_SCOPE,
    label: allChapters,
    menuLabel: allChapters,
    gate: gateOf(firstPart),
    group: "",
    live: true,
    heading: headings[ALL_SCOPE],
    description: firstPart.description,
  };
  return [allChaptersScope, ...flatMap(OPENLOGIC_PARTS, scopesOf)];
};

type SectionNode = ChapterNode["sections"][number];

const topicCardOf =
  (chapter: ChapterNode, partPrefix: string) =>
  (section: SectionNode): TopicCardData => {
    const { id, title, formalTitle, term: plainTerm, originalTitle, summary, questName, heroImage } = section;
    const term = formalTitle ?? plainTerm;
    const sectionNumber = findIndex(chapter.sections, { id }) + 1;
    const searchableText = join([title, term, originalTitle, summary, questName, chapter.title], " ");
    const isPreview = isSectionPreview(section);
    return {
      id,
      scope: chapter.slug,
      href: getSectionUrl(section),
      image: heroImage,
      title,
      term,
      summary,
      tag: `${partPrefix} ${sectionNumber} · ${questName}`,
      points: sectionPotential(section),
      isPreview,
      haystack: foldText(searchableText),
    };
  };

const isLiveSection = ({ status }: SectionNode) => status === "live";

export const buildTopicCards = (partPrefix: string): TopicCardData[] => {
  const createBuildTopicCard = ({ chapters }: PartNode) => {
    const createChapterCards = (chapter: ChapterNode) =>
      map(filter(chapter.sections, isLiveSection), topicCardOf(chapter, partPrefix));
    return flatMap(chapters, createChapterCards);
  };
  return flatMap(OPENLOGIC_PARTS, createBuildTopicCard);
};
