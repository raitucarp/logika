import { findIndex } from "lodash-es";
import { getSectionUrl, OPENLOGIC_PARTS, type PartNode } from "@/data/catalog";
import pagesCopy from "@/data/copy/pages.json";
import { sectionPotential } from "@/lib/gamification/points";

const copy = pagesCopy.home.topics;
const headings = copy.headings as Record<string, string>;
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
  /** Lower-cased, accent-free text the search matches against. */
  haystack: string;
}

export const foldText = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const gateOf = (part: PartNode) => `${copy.gateWord} ${copy.ordinals[part.order - 1] ?? part.order}`;
const soonHeading = (name: string) => copy.headingSoon.replace("{name}", name);
const liveHeading = (name: string) => copy.headingLive.replace("{name}", name);

const scopesOf = (part: PartNode): TopicScope[] => {
  const base = { gate: gateOf(part), group: `${gateOf(part)} · ${part.title}` };
  if (!part.chapters.length) {
    const live = part.status === "live";
    return [{ ...base, key: part.slug, label: part.title, menuLabel: copy.wholePart, live, heading: soonHeading(part.realmName), description: part.description }];
  }
  return part.chapters.map((chap) => {
    const live = chap.status === "live" && chap.sections.some((sec) => sec.status === "live");
    const fallback = live ? liveHeading : soonHeading;
    return {
      ...base,
      key: chap.slug,
      label: `${copy.chapterWord} ${chap.title}`,
      menuLabel: chap.title,
      live,
      heading: headings[chap.slug] ?? fallback(`${copy.chapterWord} ${chap.title}`),
      description: chap.description,
    };
  });
};

export const buildTopicScopes = (): TopicScope[] => {
  const first = OPENLOGIC_PARTS[0];
  const all: TopicScope = {
    key: ALL_SCOPE,
    label: copy.allChapters,
    menuLabel: copy.allChapters,
    gate: gateOf(first),
    group: "",
    live: true,
    heading: headings[ALL_SCOPE],
    description: first.description,
  };
  return [all, ...OPENLOGIC_PARTS.flatMap(scopesOf)];
};

export const buildTopicCards = (partPrefix: string): TopicCardData[] =>
  OPENLOGIC_PARTS.flatMap((part) =>
    part.chapters.flatMap((chap) =>
      chap.sections
        .filter((sec) => sec.status === "live")
        .map((sec) => {
          const term = sec.formalTitle ?? sec.term;
          const n = findIndex(chap.sections, { id: sec.id }) + 1;
          return {
            id: sec.id,
            scope: chap.slug,
            href: getSectionUrl(sec),
            image: sec.heroImage,
            title: sec.title,
            term,
            summary: sec.summary,
            tag: `${partPrefix} ${n} · ${sec.questName}`,
            points: sectionPotential(sec),
            haystack: foldText([sec.title, term, sec.originalTitle, sec.summary, sec.questName, chap.title].join(" ")),
          };
        })
    )
  );
