"use client";

import { useMemo } from "react";
import { countBy, fromPairs, values, map, find, flatMap } from "lodash-es";
import { useAtomValue } from "jotai";
import { gamificationAtom } from "@/store/atoms";
import { CURRICULUM_NODES, LEARNING_PATHS, membersOfEntry } from "@/lib/curriculum/graph";
import { buildProgress, nodeStatus, type LearnerProgress, type NodeStatus } from "@/lib/curriculum/mastery";
import type { CurriculumNode, LearningPath } from "@/lib/curriculum/graph-types";
import { useSkillTree, type SkillTreeModel } from "./useSkillTree";

type CreateStatusEntryResult =
  "siap" | "belum-terbit" | "belum-siap" | "jalan-pintas" | "dijejak" | "dipahami" | "dikuasai";

export interface CurriculumModel {
  progress: LearnerProgress;
  status: Record<string, NodeStatus>;
  counts: Partial<Record<NodeStatus, number>>;
  /** Chapters of the chosen path (every member of a choice counts), or null for the free path. */
  pathChapters: Set<string> | null;
  /** Every skill of the tree and where the reader stands in it. */
  skills: SkillTreeModel;
}

/** Statuses for every chapter from the learner's completed formats; recomputed only when they change. */
export function useCurriculumModel(pathId: string | null): CurriculumModel {
  const { completedKeys } = useAtomValue(gamificationAtom);
  const progressModel = useMemo(() => {
    const progress = buildProgress(completedKeys);
    const createStatusEntry = ({ id }: CurriculumNode): [string, CreateStatusEntryResult] => [
      id,
      nodeStatus(id, progress.levels),
    ];
    const status = fromPairs(map(CURRICULUM_NODES, createStatusEntry));
    const counts: CurriculumModel["counts"] = countBy(values(status));
    return { progress, status, counts };
  }, [completedKeys]);

  const pathChapters = useMemo(() => {
    const isChosenPath = ({ id }: LearningPath) => id === pathId;
    const chosenPath = find(LEARNING_PATHS, isChosenPath);
    return chosenPath ? new Set(flatMap(chosenPath.chapters, membersOfEntry)) : null;
  }, [pathId]);

  const skills = useSkillTree();
  return { ...progressModel, pathChapters, skills };
}
