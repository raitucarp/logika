import type { FunctionKindMember } from "@/data/schema/function-kinds-lab";
import type { Assignment, KindVerdict } from "./function-kind-kind-math";

export interface FunctionKindArrowDiagramProps {
  readonly dancers: FunctionKindMember[];
  /** The codomain as shown (rolled mats are left out). */
  readonly rugs: FunctionKindMember[];
  /** Mats rolled away from the codomain, drawn faded under the row. */
  readonly rolled?: FunctionKindMember[];
  readonly assignment: Assignment;
  readonly verdict: KindVerdict;
  readonly domainLabel: string;
  readonly codomainLabel: string;
  readonly selected?: string | null;
  readonly onDancer?: (id: string) => void;
  readonly onRug?: (id: string) => void;
}

export type Tone = "idle" | "warn" | "pick";
