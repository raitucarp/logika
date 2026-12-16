/** How big each chapter's medal is on the tree. */
import { DEPENDENTS, type CurriculumNode } from "@/lib/curriculum/graph";

/** Keystones open many chapters, notables are long or well used; the rest are small passives. */
export type NodeSize = "keystone" | "notable" | "small";
export const nodeSize = (n: CurriculumNode): NodeSize => {
  const opens = DEPENDENTS[n.id]?.length ?? 0;
  if (n.optional) return "small";
  if (opens >= 5) return "keystone";
  return opens >= 3 || n.sections.length >= 12 ? "notable" : "small";
};
export const SIZE_R: Record<NodeSize, number> = { keystone: 46, notable: 36, small: 27 };

