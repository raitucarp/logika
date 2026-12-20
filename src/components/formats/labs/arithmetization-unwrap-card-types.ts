import type { ArithmetizationTex, ArithmetizationUnwrapConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import type { ArithmetizationChildren, ArithmetizationNode, ArithmetizationNumber } from "./arithmetization-set-types";

export interface WhenAliasInput {
  alias: ArithmetizationNumber;
}

export interface Layer {
  node: ArithmetizationNode;
  kind: "set" | "empty" | "rational" | "natural" | "integer" | "real" | "pair";
  depth: number;
  kids: ArithmetizationChildren;
  opened: number;
}

export interface ArithmetizationUnwrapCardProps {
  readonly configuration: ArithmetizationUnwrapConfiguration;
  readonly tex: ArithmetizationTex;
}
