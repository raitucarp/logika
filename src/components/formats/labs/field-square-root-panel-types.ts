import type { FieldSquareRootWords } from "@/data/schema/ordered-fields-lab";
import { writePairs } from "./field-square-root";
import { type FieldProofState } from "./use-field-proof";

export interface RenderChainRowInput {
  lower: string;
  upper: string;
  isOk: boolean;
}

export interface ChainProps {
  readonly label: string;
  readonly lines: string[];
  readonly sides: ReturnType<typeof writePairs>;
  readonly words: FieldSquareRootWords;
}

export interface FieldSquareRootPanelProps {
  readonly words: FieldSquareRootWords;
  readonly state: FieldProofState;
}
