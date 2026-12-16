"use client";

import { useMemo } from "react";
import { countBy, fromPairs } from "lodash-es";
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
  const base = useMemo(() => {
    const progress = buildProgress(completedKeys);
    const status = fromPairs(CURRICULUM_NODES.map((n) => [n.id, nodeStatus(n.id, progress.levels)]));
    return { progress, status, counts: countBy(Object.values(status)) as CurriculumModel["counts"] };
  }, [completedKeys]);

  const pathChapters = useMemo(() => {
    const path = LEARNING_PATHS.find((p) => p.id === pathId);
    return path ? new Set(path.chapters.flatMap(membersOfEntry)) : null;
  }, [pathId]);

  return { ...base, pathChapters };
}
