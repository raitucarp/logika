/**
 * What both middle layouts draw: one part's chapters, the links between them, the links that leave the part counted
 * per part they reach, and one bundled link from every chapter that feeds another part to the trunk they share.
 */
import { filter, groupBy, keys, map, sumBy } from "lodash-es";
import { NODES_BY_PART } from "@/lib/curriculum/graph";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import { classTitleOf } from "@/lib/skills/skill-classes";
import type { SkillChaptersById } from "@/lib/skills/skill-source";
import { EXIT_HUB } from "./exit-fan";
import { seedOf, stampOutline, type Point } from "./ink-shapes";
import type { PlacedStamp } from "./sample-layout-types";
import { partOfChapter, type WeightedLink } from "./skill-links";

const STAMP_CUT = { squareness: 4.5, roughness: 2.4 } as const;

const readChapterId = ({ id }: CurriculumNode) => id;

/** A stroke's widths for a bundle of links between chapters. */
export const middleWidthsFor = (weight: number) => ({ start: 2.4 + Math.min(weight, 16) * 0.5, end: 1.1 });

/** The chapters of a part and every link the middle view draws. */
export const middleGraphOf = (chapterLinks: readonly WeightedLink[], partId: string) => {
  const chapterIds = map(NODES_BY_PART[partId], readChapterId);
  const isInPart = (chapterId: string) => partOfChapter(chapterId) === partId;
  const isInside = ({ from, to }: WeightedLink) => isInPart(from) && isInPart(to);
  const isLeaving = ({ from, to }: WeightedLink) => isInPart(from) && !isInPart(to);
  const toPartLink = ({ from, to, weight }: WeightedLink) => ({ from, to: partOfChapter(to), weight });
  const inside = filter(chapterLinks, isInside);
  const leaving = map(filter(chapterLinks, isLeaving), toPartLink);
  const leavingBySource = groupBy(leaving, "from");
  const toHub = (from: string): WeightedLink => ({
    from,
    to: EXIT_HUB,
    weight: sumBy(leavingBySource[from], "weight"),
  });
  const hubLinks = map(keys(leavingBySource), toHub);
  return { chapterIds, inside, leaving, hubLinks };
};

/** A chapter as a stamp at a point, named by what it lets the reader do. */
export const stampAt = (chapters: SkillChaptersById, chapterId: string, { x, y }: Point): PlacedStamp => {
  const { group, skills } = chapters[chapterId];
  const classTitle = classTitleOf(chapterId, group.name);
  const outline = stampOutline(seedOf(chapterId), STAMP_CUT);
  return { chapterId, classTitle, ability: group.label, outline, skillCount: skills.length, x, y };
};
