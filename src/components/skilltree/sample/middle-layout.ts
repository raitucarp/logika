/**
 * The middle view: one part's chapters as stamps growing upward, links between them gathered into one stroke per pair,
 * and every link that leaves the part climbing to one trunk above the tree, where it branches out in a fan to the parts
 * it feeds.
 */
import { map } from "lodash-es";
import type { SkillChaptersById } from "@/lib/skills/skill-source";
import { branchOutline, EXIT_HUB, placeExitFan } from "./exit-fan";
import { brushStroke, seedOf, type Point } from "./ink-shapes";
import { middleGraphOf, middleWidthsFor, stampAt } from "./middle-graph";
import { roomForWords } from "./reading-scale";
import { routeLayers, stationsAlong, type StrokeClearance } from "./routed-layout";
import type { ExitTag, InkStroke, MiddleLayout } from "./sample-layout-types";
import type { WeightedLink } from "./skill-links";

const STAMP_HALF = 38;
const WORDS_GAP = 12;
const WORDS_WIDTH = 176;
const MARGIN = 28;
const STAMP_REACH = { left: STAMP_HALF + 6, right: STAMP_HALF + WORDS_GAP + roomForWords(WORDS_WIDTH) } as const;
const HUB_REACH = { left: 12, right: 12 } as const;
const INSIDE_CLEARANCE: StrokeClearance = { leave: STAMP_HALF, arrive: STAMP_HALF, band: 46 };
const TRUNK_CLEARANCE: StrokeClearance = { leave: STAMP_HALF, arrive: 0, band: 46, rise: 56 };
const LAYERS = { laneReach: 7, rowGap: 118, gap: 26, laneGap: 8, width: 720, room: [0, 0, 44, 0] } as const;

/** The middle view for the sample part; far places order the fan so it reads like the far view. */
export const layOutMiddle = (
  chapters: SkillChaptersById,
  chapterLinks: readonly WeightedLink[],
  partId: string,
  farPlaces: Readonly<Record<string, number>>
): MiddleLayout => {
  const { chapterIds, inside, leaving, hubLinks } = middleGraphOf(chapterLinks, partId);
  const reachOf = (nodeId: string) => (nodeId === EXIT_HUB ? HUB_REACH : STAMP_REACH);
  const nodeIds = [...chapterIds, EXIT_HUB];
  const tree = routeLayers({ ...LAYERS, nodeIds, links: [...inside, ...hubLinks], reachOf });
  const fan = placeExitFan(leaving, tree.points[EXIT_HUB], farPlaces);
  const left = Math.min(0, fan.left);
  const shift = MARGIN - left;
  const lift = MARGIN - Math.min(0, fan.top);
  const moved = ({ x, y }: Point): Point => ({ x: x + shift, y: y + lift });
  const hub = moved(tree.points[EXIT_HUB]);
  const placeStamp = (chapterId: string) => stampAt(chapters, chapterId, moved(tree.points[chapterId]));
  const drawRouted =
    (clearance: StrokeClearance) =>
    (link: WeightedLink): InkStroke => {
      const { from, to, weight } = link;
      const key = `${from}-${to}`;
      const stations = stationsAlong(map(tree.routeOf(link), moved), clearance);
      const outline = brushStroke(stations, middleWidthsFor(weight), seedOf(key));
      return { key, from, to, outline, weight, isAlternative: false };
    };
  const moveExit = (exit: ExitTag): ExitTag => ({ ...exit, ...moved(exit) });
  const exits = map(fan.spots, moveExit);
  const drawBranch = (exit: ExitTag): InkStroke => {
    const { partId: to, linkCount: weight } = exit;
    const outline = branchOutline(hub, exit);
    return { key: `${EXIT_HUB}-${to}`, from: EXIT_HUB, to, outline, weight, isAlternative: false };
  };
  const exitStrokes = [...map(hubLinks, drawRouted(TRUNK_CLEARANCE)), ...map(exits, drawBranch)];
  const width = Math.max(tree.width, fan.right) - left + MARGIN * 2;
  const size = { width, height: tree.height + lift };
  return {
    size,
    wordsWidth: WORDS_WIDTH,
    isColumn: false,
    stamps: map(chapterIds, placeStamp),
    strokes: map(inside, drawRouted(INSIDE_CLEARANCE)),
    exits,
    exitStrokes,
  };
};
