import type { Assignment } from "./function-kind-kind-math";
import type { ChainSets, Leg } from "./chain-chain-math";
import { type ChainColumn } from "./ChainChainDiagram-parts";

export type ArrowKind = "gold" | "firstFunction" | "secondFunction";

export type Column = "firstSet" | "thirdSet" | "secondSet";

export interface ChainChainDiagramProps {
  readonly sets: ChainSets;
  readonly firstAssignment: Assignment;
  readonly secondAssignment: Assignment;
  /** KaTeX-free letters drawn on the picture. */
  readonly labels: {
    firstSet: string;
    secondSet: string;
    thirdSet: string;
    firstFunction: string;
    secondFunction: string;
  };
  /** The walk shown in gold, if any. */
  readonly traced?: Leg | null;
  /** Which arrows are being redrawn (the other function is drawn fainter). */
  readonly editing?: "firstFunction" | "secondFunction";
  readonly selected?: { column: ChainColumn; id: string } | null;
  readonly onNode?: (column: ChainColumn, id: string) => void;
}

export type Mapping = "firstFunction" | "secondFunction";
