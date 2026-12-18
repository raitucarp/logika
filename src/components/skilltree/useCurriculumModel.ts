"use client";

import { useMemo } from "react";
import { countBy, fromPairs, values } from "lodash-es";
import { useAtomValue } from "jotai";
import { gamificationAtom } from "@/store/atoms";
import { CURRICULUM_NODES, LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import { buildProgress, nodeStatus, type LearnerProgress, type NodeStatus } from "@/lib/curriculum/mastery";

export interface CurriculumModel {
  progress: LearnerProgress;
  status: Record<string, NodeStatus>;
  counts: Partial<Record<NodeStatus, number>>;
  /** Chapters of the chosen path (every member of a choice counts), or null for the free path. */
  pathChapters: Set<string> | null;
}

/** Statuses for every chapter from the learner's completed formats; recomputed only when they change. */
export function useCurriculumModel(pathId: string | null): CurriculumModel {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const progressModel = useMemo(() => {
    const progress = buildProgress(completedKeys);
    const status = fromPairs(CURRICULUM_NODES.map(({ id }) => [id, nodeStatus(id, progress.levels)]));
    const counts: CurriculumModel["counts"] = countBy(values(status));
    return { progress, status, counts };
  }, [completedKeys]);

  const pathChapters = useMemo(() => {
    const chosenPath = LEARNING_PATHS.find(({ id }) => id === pathId);
    return chosenPath ? new Set(chosenPath.chapters.flatMap(membersOfEntry)) : null;
  }, [pathId]);

  return { ...progressModel, pathChapters };
}
