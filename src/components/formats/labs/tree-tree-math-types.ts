import type { TreesLink, TreesNode } from "@/data/schema/trees-lab";

export interface WhenLinksInput {
  nodes: TreesNode[];
  links: TreesLink[];
}

export interface WhenBinaryInput {
  depth: number;
}

export interface IsRootNodeInput {
  id: string;
}
