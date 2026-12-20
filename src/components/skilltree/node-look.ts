/** How big each chapter's medal is on the tree. */
import { DEPENDENTS, type CurriculumNode } from "@/lib/curriculum/graph";

/** A chapter that opens this many others is a keystone. */
const KEYSTONE_OPENS = 5;
/** A chapter that opens this many others, or has this many topics, is notable. */
const NOTABLE_OPENS = 3;
const NOTABLE_SECTIONS = 12;

/** Keystones open many chapters, notables are long or well used; the rest are small passives. */
export type NodeSize = "keystone" | "notable" | "small";
export const nodeSize = ({ id, optional: isOptional, sections }: CurriculumNode): NodeSize => {
  const opensCount = DEPENDENTS[id]?.length ?? 0;
  if (isOptional) return "small";
  if (opensCount >= KEYSTONE_OPENS) return "keystone";
  const isNotable = opensCount >= NOTABLE_OPENS || sections.length >= NOTABLE_SECTIONS;
  return isNotable ? "notable" : "small";
};
export const RADIUS_BY_SIZE: Record<NodeSize, number> = { keystone: 46, notable: 36, small: 27 };
