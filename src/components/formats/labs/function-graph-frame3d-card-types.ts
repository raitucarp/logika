import type { FunctionGraphFrameConfiguration, FunctionGraphMember } from "@/data/schema/function-graphs-lab";

export interface PairColumnWithCountInput {
  x: string;
  dotCount: number;
}

export interface FunctionGraphFrame3DCardProps {
  readonly configuration: FunctionGraphFrameConfiguration;
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
}
