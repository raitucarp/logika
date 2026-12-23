/**
 * The near view: one chapter's skills as small seals growing upward to the peak, each with its name to its right, and
 * the chapters it builds on as gates along the foot of the tree. No row holds more than a few seals, so names keep
 * their room and the drawing stays narrow enough to read on a phone.
 */
import { filter, flatMap, fromPairs, map, max, uniq, values } from "lodash-es";
import { classTitleOf } from "@/lib/skills/skill-classes";
import type { SkillChaptersById } from "@/lib/skills/skill-source";
import type { Skill, SkillChapter, SkillKind } from "@/lib/skills/skill-types";
import { layOutColumn } from "./column-layout";
import { brushStroke, seedOf, stampOutline, type BrushWidths, type StampCut } from "./ink-shapes";
import { NARROW_WIDTH } from "./middle-column";
import type { GraphLink } from "./layered-placement";
import { roomForWords } from "./reading-scale";
import { routeLayers, stationsAlong } from "./routed-layout";
import type { GateSeal, InkStroke, NearLayout, PlacedSeal } from "./sample-layout-types";

const WORDS_GAP = 7;
const WORDS_WIDTH = 116;
const BAND = 34;
const SEALS_PER_ROW = 5;
const GATE_HALF = 20;
const LAYERS = { laneReach: 5, rowGap: 88, gap: 16, laneGap: 6, width: 1150, room: [44, 24, 44, 24] } as const;
const COLUMN = { rowGap: 64, laneGap: 5, room: { above: 34, below: 34, left: 8 } } as const;
const RIGHT_ROOM = 16;
const GATE_CUT: StampCut = { squareness: 4.5, roughness: 2.4 };
const NO_IDS: readonly string[] = [];

/** Small passives are round, notables rounder-square, the peak a square seal. */
const CUT_BY_KIND: Readonly<Record<SkillKind, StampCut>> = {
  kecil: { squareness: 2, roughness: 3 },
  utama: { squareness: 2.6, roughness: 2.6 },
  puncak: { squareness: 5, roughness: 2 },
};
/** Half of each seal's width, matching the button sizes in stamp.styles.ts. */
const HALF_BY_KIND: Readonly<Record<SkillKind, number>> = { kecil: 15, utama: 20, puncak: 27 };

interface ChapterLink {
  readonly from: string;
  readonly to: string;
  readonly isAlternative: boolean;
}

const linksInto = (skill: Skill): readonly ChapterLink[] => {
  const { id: to, requires, requiresAny = NO_IDS } = skill;
  const plainLink = (from: string) => ({ from, to, isAlternative: false });
  const alternativeLink = (from: string) => ({ from, to, isAlternative: true });
  return [...map(requires, plainLink), ...map(requiresAny, alternativeLink)];
};

/** The near view of one chapter. */
export const layOutNear = (
  chapter: SkillChapter,
  chapters: SkillChaptersById,
  chapterOfSkill: Readonly<Record<string, string>>,
  isNarrow = false
): NearLayout => {
  const { chapter: chapterId, skills } = chapter;
  const skillIds = map(skills, "id");
  const ownIds = new Set(skillIds);
  const isOwnLink = ({ from }: ChapterLink) => ownIds.has(from);
  const allLinks = flatMap(skills, linksInto);
  const ownLinks = filter(allLinks, isOwnLink);
  const gateOf = ({ from }: ChapterLink) => chapterOfSkill[from];
  const isGateLink = (link: ChapterLink) => !isOwnLink(link) && gateOf(link) !== undefined;
  const toGateLink = (link: ChapterLink) => ({ ...link, from: gateOf(link) });
  const gateLinks = uniqueLinks(map(filter(allLinks, isGateLink), toGateLink));
  const gateIds = uniq(map(gateLinks, "from"));
  const skillsById = fromPairs(map(skills, pairSkillWithId));
  const halfOf = (nodeId: string) => (ownIds.has(nodeId) ? HALF_BY_KIND[skillsById[nodeId].kind] : GATE_HALF);
  const reachOf = (nodeId: string) => ({
    left: halfOf(nodeId) + 4,
    right: halfOf(nodeId) + WORDS_GAP + roomForWords(WORDS_WIDTH),
  });
  const skillFloor = gateIds.length > 0 ? 1 : 0;
  const lowestRowOf = (nodeId: string) => (ownIds.has(nodeId) ? skillFloor : 0);
  const links = [...gateLinks, ...ownLinks];
  const limits = { capacity: SEALS_PER_ROW, lowestRowOf };
  const nodeIds = [...gateIds, ...skillIds];
  const placeWide = () => {
    const layers = routeLayers({ ...LAYERS, nodeIds, links, reachOf, limits });
    const outlineOf = (link: GraphLink, widths: BrushWidths, seed: number) => {
      const clearance = { leave: halfOf(link.from), arrive: halfOf(link.to), band: BAND };
      return brushStroke(stationsAlong(layers.routeOf(link), clearance), widths, seed);
    };
    const size = { width: layers.width, height: layers.height };
    return { points: layers.points, outlineOf, size, wordsWidth: WORDS_WIDTH };
  };
  const placeNarrow = () => {
    const column = layOutColumn({ ...COLUMN, nodeIds, links, halfOf });
    const widestHalf = max(map(nodeIds, halfOf)) ?? 0;
    const wordsWidth = NARROW_WIDTH - column.columnX - widestHalf - WORDS_GAP - RIGHT_ROOM;
    const { points, outlineOf } = column;
    return { points, outlineOf, size: { width: NARROW_WIDTH, height: column.height }, wordsWidth };
  };
  const { points, outlineOf, size, wordsWidth } = isNarrow ? placeNarrow() : placeWide();
  const placeSeal = (skill: Skill): PlacedSeal => {
    const { x, y } = points[skill.id];
    return { skill, outline: stampOutline(seedOf(skill.id), CUT_BY_KIND[skill.kind]), x, y };
  };
  const placeGate = (gateId: string): GateSeal => {
    const { x, y } = points[gateId];
    const classTitle = classTitleOf(gateId, chapters[gateId]?.group.name ?? gateId);
    return { chapterId: gateId, classTitle, outline: stampOutline(seedOf(gateId), GATE_CUT), x, y };
  };
  const drawLink = (link: ChapterLink): InkStroke => {
    const { from, to, isAlternative } = link;
    const key = `${from}-${to}`;
    const widths = isAlternative ? { start: 1.8, end: 0.6 } : { start: 3.4, end: 1 };
    const outline = outlineOf(link, widths, seedOf(key));
    return { key, from, to, outline, weight: 1, isAlternative };
  };
  return {
    chapterId,
    size,
    wordsWidth,
    isColumn: isNarrow,
    seals: map(skills, placeSeal),
    gates: map(gateIds, placeGate),
    strokes: map(links, drawLink),
  };
};

const linkKey = ({ from, to }: ChapterLink) => `${from}>${to}`;
const uniqueLinks = (links: readonly ChapterLink[]) => {
  const byKey = fromPairs(map(links, pairWithKey));
  return values(byKey);
  function pairWithKey(link: ChapterLink): [string, ChapterLink] {
    return [linkKey(link), link];
  }
};

function pairSkillWithId(skill: Skill): [string, Skill] {
  return [skill.id, skill];
}
