"use client";

import { useMemo, useState } from "react";
import { indexOf } from "lodash-es";
import type { NodeStatus } from "@/lib/curriculum/mastery";
import { skillStanding, type OwnershipById } from "@/lib/skills/skill-tree";
import type { Skill } from "@/lib/skills/skill-types";
import { useCurriculumModel } from "../useCurriculumModel";
import { inkOfChapter, inkOfSkill, type InkLevel } from "./ink-level";
import { pathTo } from "./layered-placement";
import type { InkStroke, SampleLayout } from "./sample-layout-types";
import { sampleOwnershipOf, sampleStatusOf } from "./sample-progress";

export type ZoomLevel = "far" | "middle" | "near";
export const ZOOM_LEVELS: readonly ZoomLevel[] = ["far", "middle", "near"];

/** Closer moves the camera in, farther pulls it back; the drawing grows or shrinks into place to match. */
export type ZoomDirection = "closer" | "farther";

const NOTHING_CHOSEN: ReadonlySet<string> = new Set();
const UNPUBLISHED: NodeStatus = "belum-terbit";

const litPath = (chosenId: string | null, strokes: readonly InkStroke[]) =>
  chosenId ? pathTo(chosenId, strokes) : NOTHING_CHOSEN;

/** Which ink a chapter and a skill are drawn in, from the reader's progress or the made-up one. */
function useInks(layout: SampleLayout, isSampleProgress: boolean) {
  const { status, skills } = useCurriculumModel(null);
  const sampleOwnership = useMemo(() => sampleOwnershipOf(layout.near), [layout]);
  const ownership: OwnershipById = isSampleProgress ? sampleOwnership : skills.ownership;
  const statusOf = (chapterId: string): NodeStatus =>
    isSampleProgress ? sampleStatusOf(chapterId) : (status[chapterId] ?? UNPUBLISHED);
  const chapterInk = (chapterId: string): InkLevel => inkOfChapter(statusOf(chapterId));
  const skillInk = (skill: Skill): InkLevel => inkOfSkill(skillStanding(skill, ownership), skill.kind);
  return { ownership, statusOf, chapterInk, skillInk };
}

/** The sample's state: zoom level, whose progress is shown, what is chosen at each level, and the paths it lights. */
export function useSampleTree(layout: SampleLayout) {
  const [level, setLevel] = useState<ZoomLevel>("middle");
  const [direction, setDirection] = useState<ZoomDirection>("closer");
  const [isSampleProgress, chooseProgress] = useState(true);
  const [chosenPart, setChosenPart] = useState<string | null>(layout.partId);
  const [chosenChapter, setChosenChapter] = useState<string | null>(null);
  const [chosenSkill, setChosenSkill] = useState<string | null>(null);
  const [nearChapterId, setNearChapterId] = useState(layout.middle.stamps[0].chapterId);
  const inks = useInks(layout, isSampleProgress);

  const chooseLevel = (nextLevel: ZoomLevel) => {
    const isCloser = indexOf(ZOOM_LEVELS, nextLevel) > indexOf(ZOOM_LEVELS, level);
    setDirection(isCloser ? "closer" : "farther");
    setLevel(nextLevel);
  };
  const choosePart = (partId: string) => setChosenPart(partId);
  const chooseChapter = (chapterId: string) => {
    setChosenChapter(chapterId);
    setNearChapterId(chapterId);
    setChosenSkill(null);
  };
  const chooseSkill = (skillId: string) => setChosenSkill(skillId);
  const openMiddle = () => chooseLevel("middle");
  const openNear = () => chooseLevel("near");

  const nearLayout = layout.near[nearChapterId];
  const farPath = useMemo(() => litPath(chosenPart, layout.far.strokes), [chosenPart, layout]);
  const middlePath = useMemo(() => litPath(chosenChapter, layout.middle.strokes), [chosenChapter, layout]);
  const nearPath = useMemo(() => litPath(chosenSkill, nearLayout.strokes), [chosenSkill, nearLayout]);

  return {
    level,
    direction,
    isSampleProgress,
    chooseLevel,
    chooseProgress,
    chosenPart,
    chosenChapter,
    chosenSkill,
    choosePart,
    chooseChapter,
    chooseSkill,
    openMiddle,
    openNear,
    nearLayout,
    farPath,
    middlePath,
    nearPath,
    ...inks,
  };
}

export type SampleTree = ReturnType<typeof useSampleTree>;
