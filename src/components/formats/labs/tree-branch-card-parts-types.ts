import type { TreesExplorerConfiguration } from "@/data/schema/trees-lab";
import { type treeLayout, type TreeShape } from "./tree-tree-math";

export interface TreeBoardProps {
  readonly picked: string | null;
  readonly kids: string[];
  readonly above: string[];
  readonly chain: string[];
  readonly shape: TreeShape;
  readonly layout: ReturnType<typeof treeLayout>;
  readonly traced: string[];
  readonly pick: (id: string) => void;
  readonly configuration: TreesExplorerConfiguration;
  readonly branches: string[][];
}

export interface KnotDetailsProps {
  readonly picked: string | null;
  readonly configuration: TreesExplorerConfiguration;
  readonly labelOf: (id: string) => string;
  readonly shownBranches: string[][];
  readonly shape: TreeShape;
  readonly kids: string[];
  readonly chain: string[];
  readonly above: string[];
}
