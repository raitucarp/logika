/**
 * The middle view on a phone: the part's chapters stacked in one column, each stamp with its full words to its right,
 * links bundled in a gutter on the left, and the parts it feeds listed above the tree instead of on an arc.
 */
import { map } from "lodash-es";
import type { SkillChaptersById } from "@/lib/skills/skill-source";
import { placeExitFan } from "./exit-fan";
import { seedOf } from "./ink-shapes";
import { layOutColumn } from "./column-layout";
import { middleGraphOf, stampAt } from "./middle-graph";
import type { InkStroke, MiddleLayout } from "./sample-layout-types";
import type { WeightedLink } from "./skill-links";

/** The width a phone gives the drawing, inside the page's margins and the frame's border. */
export const NARROW_WIDTH = 340;
const STAMP_HALF = 38;
const WORDS_GAP = 12;
const RIGHT_ROOM = 16;
const COLUMN = { rowGap: 112, laneGap: 7, room: { above: 60, below: 52, left: 8 } } as const;
const STAMP_HALF_OF = () => STAMP_HALF;
const NO_PLACES: Readonly<Record<string, number>> = {};
/** Lanes in the gutter stand close, so strokes there stay thin whatever they carry. */
const widthsFor = (weight: number) => ({ start: 1.8 + Math.min(weight, 16) * 0.16, end: 1 });

/** The middle view in one column; far places order the list as the far view does. */
export const layOutMiddleColumn = (
  chapters: SkillChaptersById,
  chapterLinks: readonly WeightedLink[],
  partId: string,
  farPlaces: Readonly<Record<string, number>> = NO_PLACES
): MiddleLayout => {
  const { chapterIds, inside, leaving, hubLinks } = middleGraphOf(chapterLinks, partId);
  const column = layOutColumn({
    ...COLUMN,
    nodeIds: chapterIds,
    links: [...inside, ...hubLinks],
    halfOf: STAMP_HALF_OF,
  });
  const placeStamp = (chapterId: string) => stampAt(chapters, chapterId, column.points[chapterId]);
  const drawLink = (link: WeightedLink): InkStroke => {
    const { from, to, weight } = link;
    const key = `${from}-${to}`;
    const outline = column.outlineOf(link, widthsFor(weight), seedOf(key));
    return { key, from, to, outline, weight, isAlternative: false };
  };
  const exits = placeExitFan(leaving, column.points[chapterIds[0]], farPlaces).spots;
  const wordsWidth = NARROW_WIDTH - column.columnX - STAMP_HALF - WORDS_GAP - RIGHT_ROOM;
  return {
    size: { width: NARROW_WIDTH, height: column.height },
    wordsWidth,
    isColumn: true,
    stamps: map(chapterIds, placeStamp),
    strokes: map(inside, drawLink),
    exits,
    exitStrokes: map(hubLinks, drawLink),
  };
};
