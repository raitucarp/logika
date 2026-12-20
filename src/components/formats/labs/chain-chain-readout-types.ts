import type { ChainChainConfiguration, ChainMember, ChainNames } from "@/data/schema/chains-lab";
import { type Assignment } from "./function-kind-kind-math";
import { type ChainSets, type Leg } from "./chain-chain-math";
import type { ChainState } from "./use-chain-chain";

export interface ChainChainReadoutProps {
  readonly configuration: ChainChainConfiguration;
  readonly state: ChainState;
  readonly members: ChainMember[];
  readonly names: ChainNames;
  readonly onTrace: (x: string) => void;
}

export interface ComposedArrowsProps {
  readonly sets: ChainSets;
  readonly firstAssignment: Assignment;
  readonly secondAssignment: Assignment;
  readonly traced: Leg | undefined;
  readonly configuration: ChainChainConfiguration;
  readonly members: ChainMember[];
  readonly names: ChainNames;
}

export interface LegTableProps {
  readonly legs: Leg[];
  readonly onTrace: (x: string) => void;
  readonly state: ChainState;
  readonly names: ChainNames;
}
