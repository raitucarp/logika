/** Which chapters a part, the whole book or a learning path asks for, as badge rules and scopes count them. */
import { map } from "lodash-es";
import { CURRICULUM_NODES, LEARNING_PATHS, NODES_BY_PART, type CurriculumNode } from "@/lib/curriculum/graph";
import type { LearningPath } from "@/lib/curriculum/graph-types";

const NO_CHAPTERS: readonly string[] = [];
const NO_NODES: readonly CurriculumNode[] = [];

const isCoreNode = ({ optional }: CurriculumNode) => !optional;

/** Required chapters of a part: optional side chapters do not count, unless the whole part is optional. */
export const coreChaptersOf = (part: string): readonly string[] => {
  const partNodes = NODES_BY_PART[part] ?? NO_NODES;
  const coreNodes = partNodes.filter(isCoreNode);
  const hasCoreNodes = coreNodes.length > 0;
  const countedNodes = hasCoreNodes ? coreNodes : partNodes;
  return map(countedNodes, "id");
};

export const allCoreChapters = (): readonly string[] => {
  const coreNodes = CURRICULUM_NODES.filter(isCoreNode);
  return map(coreNodes, "id");
};

export const pathEntries = (pathId: string): readonly string[] => {
  const isRequestedPath = ({ id }: LearningPath) => id === pathId;
  const learningPath = LEARNING_PATHS.find(isRequestedPath);
  return learningPath?.chapters ?? NO_CHAPTERS;
};
