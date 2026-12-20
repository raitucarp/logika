import type { CutCheckConfiguration } from "@/data/schema/cuts-lab";
import type { Fraction } from "./cut-fraction";

export interface WhenOutInput {
  fraction: Fraction;
}

export interface WhenProbeInsideInput {
  fraction: Fraction;
  up: Fraction;
}

export interface CutCheckCardProps {
  readonly configuration: CutCheckConfiguration;
}
