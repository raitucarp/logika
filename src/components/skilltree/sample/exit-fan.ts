/**
 * The parts a part feeds, spread on an arc above its trunk like the crown of a tree. Each part's name sits just outside
 * the arc, turned away from the trunk, so the branches that reach it never cross its words.
 */
import { filter, map, max, min, sortBy, sumBy, uniq } from "lodash-es";
import { partClassOf } from "@/lib/skills/skill-classes";
import { bendLine, brushAlong, seedOf, type Point } from "./ink-shapes";
import { roomForWords } from "./reading-scale";
import type { ExitTag } from "./sample-layout-types";
import type { WeightedLink } from "./skill-links";

/** The point where every link that leaves the part gathers before it branches. */
export const EXIT_HUB = "batang-keluar";

const ARC_WIDE = 520;
const ARC_HIGH = 150;
const FIRST_ANGLE = 200;
const LAST_ANGLE = -20;
const WORDS_GAP = 8;
/** Branches stop a little short of the words they lead to. */
const BRANCH_SHORTFALL = 10;
/** The size the words of one part are expected to take, for keeping the drawing's edges clear of them. */
const WORDS_BOX = { width: roomForWords(112), height: roomForWords(38) } as const;

export interface ExitFan {
  readonly spots: readonly ExitTag[];
  readonly left: number;
  readonly right: number;
  readonly top: number;
}

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Every part fed, on the arc in the order of the far view, with the room its words take. */
export const placeExitFan = (
  leaving: readonly WeightedLink[],
  hub: Point,
  farPlaces: Readonly<Record<string, number>>
): ExitFan => {
  const readFarPlace = (partId: string) => farPlaces[partId] ?? 0;
  const ordered = sortBy(uniq(map(leaving, "to")), readFarPlace);
  const step = (FIRST_ANGLE - LAST_ANGLE) / Math.max(1, ordered.length - 1);
  const placeSpot = (partId: string, index: number): ExitTag => {
    const angle = radians(FIRST_ANGLE - step * index);
    const across = Math.cos(angle);
    const upward = Math.sin(angle);
    const toPart = filter(leaving, { to: partId });
    return {
      partId,
      title: partClassOf(partId, partId),
      linkCount: sumBy(toPart, "weight"),
      sources: uniq(map(toPart, "from")),
      x: hub.x + across * ARC_WIDE,
      y: hub.y - upward * ARC_HIGH,
      shiftX: -50 + 50 * across,
      shiftY: -50 - 50 * upward,
    };
  };
  const spots = map(ordered, placeSpot);
  const wordsLeft = ({ x, shiftX }: ExitTag) => x + (shiftX / 100) * WORDS_BOX.width - WORDS_GAP;
  const wordsRight = ({ x, shiftX }: ExitTag) => x + (1 + shiftX / 100) * WORDS_BOX.width + WORDS_GAP;
  const wordsTop = ({ y, shiftY }: ExitTag) => y + (shiftY / 100) * WORDS_BOX.height - WORDS_GAP;
  return {
    spots,
    left: min(map(spots, wordsLeft)) ?? hub.x,
    right: max(map(spots, wordsRight)) ?? hub.x,
    top: min(map(spots, wordsTop)) ?? hub.y,
  };
};

/** The branch from the trunk to one part: it rises first, then leans out to the part, thicker for more links. */
export const branchOutline = (hub: Point, { partId, linkCount, x, y, shiftX, shiftY }: ExitTag): string => {
  const across = (shiftX + 50) / 50;
  const upward = -(shiftY + 50) / 50;
  const end = { x: x - across * BRANCH_SHORTFALL, y: y + upward * BRANCH_SHORTFALL };
  const pull = { x: hub.x + (end.x - hub.x) * 0.18, y: hub.y - ARC_HIGH * 0.9 };
  const widths = { start: 1.6 + Math.log2(linkCount + 1) * 1.2, end: 0.8 };
  return brushAlong(bendLine(hub, pull, end), widths, seedOf(partId));
};
