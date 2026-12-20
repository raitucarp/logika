import React from "react";
import type {
  FunctionGraphBenchConfiguration,
  FunctionGraphGridCopy,
  FunctionGraphMember,
  FunctionGraphNames,
} from "@/data/schema/function-graphs-lab";

export interface FunctionGraphBenchCardProps {
  readonly configuration: FunctionGraphBenchConfiguration;
  readonly domain: FunctionGraphMember[];
  readonly codomain: FunctionGraphMember[];
  readonly names: FunctionGraphNames;
  readonly copy: FunctionGraphGridCopy;
}

export interface MemberPickerProps {
  readonly domain: FunctionGraphMember[];
  readonly setPicked: React.Dispatch<React.SetStateAction<string[]>>;
  readonly chosen: string[];
  readonly isWhole: boolean;
  readonly configuration: FunctionGraphBenchConfiguration;
  readonly pickAll: () => void;
  readonly pickNone: () => void;
}
