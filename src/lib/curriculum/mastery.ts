/**
 * How far a learner has come in each chapter, and whether a chapter is ready by its prerequisites.
 * Nothing is ever locked: an unready chapter can still be opened, and doing so is a "jalan pintas".
 */
import { countBy, every, fromPairs, groupBy, mapValues, max, min, some } from "lodash-es";
import { match } from "ts-pattern";
import { FORMAT_SEQUENCE, PATHWAY_GROUPS } from "@/data/catalog";
import type { SectionNode } from "@/data/catalog";
import { CURRICULUM_NODES, NODE_BY_ID, PUBLISHED_SECTIONS, PUBLISHED_SECTION_BY_OL_ID, type PrereqClause } from "./graph";

/** 0 untouched · 1 dijejak (any format) · 2 dipahami (one format from every group) · 3 dikuasai (all formats). */
export type MasteryLevel = 0 | 1 | 2 | 3;

export type NodeStatus =
  | "belum-terbit"
  | "belum-siap"
  | "siap"
  | "jalan-pintas"
  | "dijejak"
  | "dipahami"
  | "dikuasai";

const GROUP_OF = fromPairs(PATHWAY_GROUPS.flatMap((g) => g.slugs.map((slug) => [slug, g.key])));

/** Formats done per catalogue section id. */
export const formatsBySection = (completedKeys: string[]): Record<string, string[]> =>
  mapValues(
    groupBy(completedKeys, (key) => key.split(":")[0]),
    (keys) => keys.map((key) => key.split(":")[1])
  );

export const topicLevel = (formats: string[] = []): MasteryLevel => {
  if (formats.length >= FORMAT_SEQUENCE.length) return 3;
  const groups = countBy(formats, (f) => GROUP_OF[f]);
  if (every(PATHWAY_GROUPS, (g) => groups[g.key] > 0)) return 2;
  return formats.length > 0 ? 1 : 0;
};

/** A chapter is as far along as its least-studied published topic; touching any topic counts as level 1. */
export const chapterLevel = (sections: SectionNode[], done: Record<string, string[]>): MasteryLevel => {
  if (sections.length === 0) return 0;
  const levels = sections.map((s) => topicLevel(done[s.id]));
  const floor = min(levels) as MasteryLevel;
  return floor > 0 ? floor : some(levels, (l) => l > 0) ? 1 : 0;
};

export interface LearnerProgress {
  done: Record<string, string[]>;
  levels: Record<string, MasteryLevel>;
}

export const buildProgress = (completedKeys: string[]): LearnerProgress => {
  const done = formatsBySection(completedKeys);
  return {
    done,
    levels: fromPairs(CURRICULUM_NODES.map((n) => [n.id, chapterLevel(PUBLISHED_SECTIONS[n.id], done)])),
  };
};

/** Level of one OpenLogic section; 0 while it is unpublished. */
export const sectionLevel = (olSectionId: string, progress: LearnerProgress): MasteryLevel => {
  const section = PUBLISHED_SECTION_BY_OL_ID[olSectionId];
  return section ? topicLevel(progress.done[section.id]) : 0;
};

/** A clause holds once one of its chapters is understood; one still unpublished never holds anyone back. */
export const clauseMet = (clause: PrereqClause, levels: Record<string, MasteryLevel>) =>
  clause.any.some((id) => levels[id] >= 2 || (PUBLISHED_SECTIONS[id]?.length ?? 0) === 0);

export const nodeReady = (id: string, levels: Record<string, MasteryLevel>) =>
  NODE_BY_ID[id].prereqs.filter((c) => c.strength === "wajib").every((c) => clauseMet(c, levels));

export const nodeStatus = (id: string, levels: Record<string, MasteryLevel>): NodeStatus => {
  if ((PUBLISHED_SECTIONS[id]?.length ?? 0) === 0) return "belum-terbit";
  const ready = nodeReady(id, levels);
  return match<MasteryLevel, NodeStatus>(levels[id])
    .with(3, () => "dikuasai")
    .with(2, () => "dipahami")
    .with(1, () => (ready ? "dijejak" : "jalan-pintas"))
    .otherwise(() => (ready ? "siap" : "belum-siap"));
};

/** Lowest level across a set of chapters, with `@group` entries taking their best member. */
export const entriesLevel = (entries: string[][], levels: Record<string, MasteryLevel>): MasteryLevel =>
  (min(entries.map((members) => max(members.map((m) => levels[m] ?? 0)) ?? 0)) ?? 0) as MasteryLevel;
