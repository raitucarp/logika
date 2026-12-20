import React from "react";
import type { FunctionKindMember } from "@/data/schema/function-kinds-lab";
import type { KindVerdict } from "./function-kind-kind-math";

export interface RolledMaterialProps {
  readonly rugs: FunctionKindMember[];
  readonly rowIndex: number;
  readonly name: string;
}

export interface MaterialNodeProps {
  readonly verdict: KindVerdict;
  readonly id: string;
  readonly isShared: (seat: string) => boolean;
  readonly isReadOnly: boolean;
  readonly onRug: ((id: string) => void) | undefined;
  readonly press: (mapping: VoidFunction) => (event: React.KeyboardEvent) => void;
  readonly rowIndex: number;
  readonly name: string;
}

export interface DancerNodeProps {
  readonly isReadOnly: boolean;
  readonly onDancer: ((id: string) => void) | undefined;
  readonly id: string;
  readonly press: (mapping: VoidFunction) => (event: React.KeyboardEvent) => void;
  readonly selected: string | null;
  readonly rowIndex: number;
  readonly name: string;
}
