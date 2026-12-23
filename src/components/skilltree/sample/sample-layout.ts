/**
 * Lays out the whole sample once, while the page is built, so the browser receives finished coordinates and outlines
 * rather than the skill files and a layout engine.
 */
import { fromPairs, map } from "lodash-es";
import { NODES_BY_PART } from "@/lib/curriculum/graph";
import type { CurriculumNode } from "@/lib/curriculum/graph-types";
import { partClassOf } from "@/lib/skills/skill-classes";
import type { SkillChaptersById } from "@/lib/skills/skill-source";
import { layOutFar } from "./far-layout";
import { layOutMiddleColumn } from "./middle-column";
import { layOutMiddle } from "./middle-layout";
import { layOutNear } from "./near-layout";
import type { NearLayout, PlacedCluster, SampleLayout } from "./sample-layout-types";
import { chapterLinksOf, chapterOfEverySkill, partLinksOf } from "./skill-links";

/** The far, middle and near views of one part, wide and narrow, from every chapter's skills. */
export const buildSampleLayout = (chapters: SkillChaptersById, partId: string): SampleLayout => {
  const chapterLinks = chapterLinksOf(chapters);
  const chapterOfSkill = chapterOfEverySkill(chapters);
  const partLinks = partLinksOf(chapterLinks);
  const far = layOutFar(partLinks, partId);
  const farPlaces = fromPairs(map(far.clusters, pairClusterWithPlace));
  const middle = layOutMiddle(chapters, chapterLinks, partId, farPlaces);
  const nearViews = (isNarrow: boolean) => {
    const pairWithNear = ({ id }: CurriculumNode): [string, NearLayout] => [
      id,
      layOutNear(chapters[id], chapters, chapterOfSkill, isNarrow),
    ];
    return fromPairs(map(NODES_BY_PART[partId], pairWithNear));
  };
  const narrowMiddle = layOutMiddleColumn(chapters, chapterLinks, partId, farPlaces);
  const narrow = { far: layOutFar(partLinks, partId, true), middle: narrowMiddle, near: nearViews(true) };
  const partTitle = partClassOf(partId, partId);
  return { partId, partTitle, far, middle, near: nearViews(false), narrow };
};

function pairClusterWithPlace({ partId, x }: PlacedCluster): [string, number] {
  return [partId, x];
}
