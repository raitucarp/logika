/**
 * The far view: every part of the curriculum as a cluster of chapter dots, its name written to its right, joined by one
 * brush stroke per pair of parts. Strokes that climb several rows share a lane with the others from the same part.
 */
import { keys, map, max } from "lodash-es";
import { NODES_BY_PART } from "@/lib/curriculum/graph";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import { partClassOf } from "@/lib/skills/skill-classes";
import { layOutColumn } from "./column-layout";
import { brushStroke, seedOf, type BrushWidths, type Point } from "./ink-shapes";
import type { GraphLink } from "./layered-placement";
import { NARROW_WIDTH } from "./middle-column";
import { roomForWords } from "./reading-scale";
import { routeLayers, stationsAlong } from "./routed-layout";
import type { ClusterDot, FarLayout, InkStroke, PlacedCluster } from "./sample-layout-types";
import type { WeightedLink } from "./skill-links";

const CLUSTER_BASE_RADIUS = 20;
const RADIUS_PER_CHAPTER = 2.8;
const WORDS_GAP = 10;
const WORDS_WIDTH = 128;
const BAND = 54;
const CLUSTERS_PER_ROW = 4;
const ANY_ROW = () => 0;
const LAYERS = { laneReach: 6, rowGap: 128, gap: 22, laneGap: 8, width: 1100, room: [64, 28, 64, 28] } as const;

const COLUMN = { rowGap: 92, laneGap: 6, room: { above: 52, below: 52, left: 8 } } as const;
const NARROW_RING = 0.72;
const RIGHT_ROOM = 16;

const radiusOf = (chapterCount: number) => CLUSTER_BASE_RADIUS + chapterCount * RADIUS_PER_CHAPTER;

/** Chapters sit on a ring around the cluster's middle, the first one at the top. */
const dotsAround = (centre: Point, radius: number, chapters: readonly CurriculumNode[]): readonly ClusterDot[] => {
  const ringRadius = chapters.length === 1 ? 0 : radius * 0.56;
  const placeDot = ({ id }: CurriculumNode, index: number): ClusterDot => {
    const angle = (index / chapters.length) * Math.PI * 2 - Math.PI / 2;
    const x = centre.x + Math.cos(angle) * ringRadius;
    const y = centre.y + Math.sin(angle) * ringRadius;
    return { chapterId: id, x, y };
  };
  return map(chapters, placeDot);
};

/** A stroke's width grows with the links it carries, slowly, so heavy bundles do not swamp the page. */
const widthsFor = (weight: number) => ({ start: 3 + Math.log2(weight + 1) * 2.1, end: 1 });
/** In a phone's gutter lanes stand close, so strokes there grow far less. */
const narrowWidthsFor = (weight: number) => ({ start: 1.6 + Math.log2(weight + 1) * 0.6, end: 0.9 });

/** The far view's clusters and strokes, with the sample part marked. */
export const layOutFar = (partLinks: readonly WeightedLink[], samplePartId: string, isNarrow = false): FarLayout => {
  const partIds = keys(NODES_BY_PART);
  const ringScale = isNarrow ? NARROW_RING : 1;
  const radiusOfPart = (partId: string) => radiusOf(NODES_BY_PART[partId].length) * ringScale;
  const reachOf = (partId: string) => {
    const radius = radiusOfPart(partId);
    return { left: radius + 4, right: radius + WORDS_GAP + roomForWords(WORDS_WIDTH) };
  };
  const placeWide = () => {
    const limits = { capacity: CLUSTERS_PER_ROW, lowestRowOf: ANY_ROW };
    const layers = routeLayers({ ...LAYERS, nodeIds: partIds, links: partLinks, reachOf, limits });
    const outlineOf = (link: GraphLink, widths: BrushWidths, seed: number) => {
      const clearance = { leave: radiusOfPart(link.from), arrive: radiusOfPart(link.to), band: BAND };
      return brushStroke(stationsAlong(layers.routeOf(link), clearance), widths, seed);
    };
    const size = { width: layers.width, height: layers.height };
    return { points: layers.points, outlineOf, size, wordsWidth: WORDS_WIDTH };
  };
  const placeNarrow = () => {
    const column = layOutColumn({ ...COLUMN, nodeIds: partIds, links: partLinks, halfOf: radiusOfPart });
    const widest = max(map(partIds, radiusOfPart)) ?? 0;
    const wordsWidth = NARROW_WIDTH - column.columnX - widest - WORDS_GAP - RIGHT_ROOM;
    const { points, outlineOf } = column;
    return { points, outlineOf, size: { width: NARROW_WIDTH, height: column.height }, wordsWidth };
  };
  const { points, outlineOf, size, wordsWidth } = isNarrow ? placeNarrow() : placeWide();
  const strokeWidthsFor = isNarrow ? narrowWidthsFor : widthsFor;
  const placeCluster = (partId: string): PlacedCluster => {
    const chapters = NODES_BY_PART[partId];
    const radius = radiusOfPart(partId);
    const { x, y } = points[partId];
    const dots = dotsAround(points[partId], radius, chapters);
    const title = partClassOf(partId, partId);
    const isSample = partId === samplePartId;
    return { partId, title, radius, dots, isSample, x, y };
  };
  const drawLink = (link: WeightedLink): InkStroke => {
    const { from, to, weight } = link;
    const key = `${from}-${to}`;
    const outline = outlineOf(link, strokeWidthsFor(weight), seedOf(key));
    return { key, from, to, outline, weight, isAlternative: false };
  };
  return {
    size,
    wordsWidth,
    isColumn: isNarrow,
    clusters: map(partIds, placeCluster),
    strokes: map(partLinks, drawLink),
  };
};
