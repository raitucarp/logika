import type { CountCompareConfiguration } from "@/data/schema/cantor-lab";
import type { useCountBench } from "./use-count-bench";
import type { CountPairPreset } from "@/data/schema/cantor-lab-bench";

export type Bench = ReturnType<typeof useCountBench>;

export interface ArrowBoardProps {
  readonly state: Bench["state"];
  readonly preset: CountPairPreset;
  readonly isFixed: boolean;
  readonly configuration: CountCompareConfiguration;
  readonly bench: Bench;
}

export interface CountComparePanelProps {
  readonly configuration: CountCompareConfiguration;
  readonly bench: Bench;
}
