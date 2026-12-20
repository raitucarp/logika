import type { CauchySameConfiguration } from "@/data/schema/cauchy-lab";
import { useCauchySame } from "./use-cauchy-same";
import type { CauchySamePair } from "@/data/schema/cauchy-lab-same";
import type { CauchySameResult } from "./cauchy-same";

export interface SameReadoutProps {
  readonly state: ReturnType<typeof useCauchySame>;
  readonly configuration: CauchySameConfiguration;
  readonly slots: ReturnType<typeof useCauchySame>["slots"];
  readonly result: CauchySameResult;
  readonly pair: CauchySamePair;
}

export interface TuningChartsProps {
  readonly state: ReturnType<typeof useCauchySame>;
  readonly mark: string;
  readonly configuration: CauchySameConfiguration;
  readonly slots: ReturnType<typeof useCauchySame>["slots"];
  readonly pair: CauchySamePair;
}
